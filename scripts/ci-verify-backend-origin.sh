#!/usr/bin/env bash
set -euo pipefail

# ci-verify-backend-origin.sh — fail-closed gate: aborts the Cloud Run deploy when
# vars.VITE_API_URL does not match any origin gcloud resolves for the backend service.
#
# Why this exists (D-13): VITE_API_URL is baked into the frontend Docker image at
# build time and read as a module-level const for the life of that bundle (see
# CLAUDE.md § "Team branding env vars"). A stale VITE_API_URL does NOT fail the
# deploy on its own — the pipeline succeeds, the frontend bundle points at the old
# API origin, and the breakage only appears in the browser. This script closes
# that silent-success case by comparing the configured VITE_API_URL against what
# gcloud says the backend service's real origin(s) actually are, before any
# `docker build` runs.
#
# What this script deliberately does NOT do: it does not rename or reconcile
# BACKEND_URL (used locally by scripts/deploy-cloudrun.sh) and VITE_API_URL (used
# in CI) into a single name. Both names stay exactly as they are — this is a
# cross-path consistency assertion over the same underlying fact (the originating
# todo's option 2), not a rename and not a published-variable-contract change.
#
# Implements: D-13
# (.planning/todos/pending/2026-08-07-backend-origin-named-twice-across-deploy-paths.md)

# ── Required inputs (fail-closed on missing config, no silent default) ─────────
: "${PROJECT_ID:?must export PROJECT_ID before running this script (D-13)}"
: "${REGION:?must export REGION before running this script (D-13)}"
: "${BACKEND_SERVICE:?must export BACKEND_SERVICE before running this script (D-13)}"
: "${VITE_API_URL:?must export VITE_API_URL before running this script (D-13)}"

strip_trailing_slash() {
  local value="$1"
  printf '%s' "${value%/}"
}

EXPECTED_ORIGIN="$(strip_trailing_slash "${VITE_API_URL}")"

# ── Resolve candidate origins (two read-only lookups, no error suppression) ────
# Plain command substitution: a non-zero gcloud exit propagates under `set -e`.
# No `|| true`, no `|| echo` fallback and no `2>/dev/null` on either assignment —
# a suppressed failure would become an empty result, and an empty result compared
# against anything is a gate that certifies while measuring nothing.
MAPPED_ROWS="$(gcloud beta run domain-mappings list --region="${REGION}" --project="${PROJECT_ID}" --format='value(metadata.name,spec.routeName)')"
RUN_URL="$(gcloud run services describe "${BACKEND_SERVICE}" --region="${REGION}" --project="${PROJECT_ID}" --platform=managed --format='value(status.url)')"

echo "Domain mappings lookup (metadata.name, spec.routeName):"
echo "${MAPPED_ROWS}"
echo ""
echo "Backend service run.app URL: ${RUN_URL}"
echo ""

# ── Assemble candidates ──────────────────────────────────────────────────────
# Initialised before the loop so it is defined under `set -u` even when no
# mapping belongs to this service.
CANDIDATES=()

while IFS=$'\t' read -r mapped_domain mapped_route; do
  [[ -z "${mapped_domain}" ]] && continue
  # A mapping belonging to a sibling service (e.g. the frontend) must never
  # satisfy the backend check.
  if [[ "${mapped_route}" == "${BACKEND_SERVICE}" ]]; then
    CANDIDATES+=("https://$(strip_trailing_slash "${mapped_domain}")")
  fi
done <<< "${MAPPED_ROWS}"

if [[ -n "${RUN_URL}" ]]; then
  CANDIDATES+=("$(strip_trailing_slash "${RUN_URL}")")
fi

echo "Candidate origins for ${BACKEND_SERVICE}:"
if [[ "${#CANDIDATES[@]}" -gt 0 ]]; then
  printf '  - %s\n' "${CANDIDATES[@]}"
else
  echo "  (none)"
fi
echo ""

# ── Three explicit exits ─────────────────────────────────────────────────────
if [[ "${#CANDIDATES[@]}" -eq 0 ]]; then
  echo "No origin could be resolved for ${BACKEND_SERVICE} in ${REGION} — service is unresolvable, aborting."
  exit 1
fi

MATCHED=0
MATCHED_ORIGIN=""
for candidate in "${CANDIDATES[@]}"; do
  if [[ "${candidate}" == "${EXPECTED_ORIGIN}" ]]; then
    MATCHED=1
    MATCHED_ORIGIN="${candidate}"
    break
  fi
done

if [[ "${MATCHED}" -eq 1 ]]; then
  echo "VITE_API_URL (${EXPECTED_ORIGIN}) matches the resolved backend origin: ${MATCHED_ORIGIN}"
  exit 0
fi

echo "VITE_API_URL does not match any resolved backend origin."
echo "  Expected (VITE_API_URL): ${EXPECTED_ORIGIN}"
echo "  Resolved candidates for ${BACKEND_SERVICE}:"
printf '  - %s\n' "${CANDIDATES[@]}"
echo "Continuing would bake the wrong API origin into the frontend image."
exit 1
