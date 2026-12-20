#!/usr/bin/env bash
set -euo pipefail

# ci-verify-backend-origin.sh — fail-closed gate: aborts the Cloud Run deploy when
# secrets.VITE_API_URL does not match any origin gcloud resolves for the backend service.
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
# (.planning/todos/completed/2026-08-07-backend-origin-named-twice-across-deploy-paths.md)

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
# Every lookup below is EXPLICITLY checked and every failure branch exits non-zero.
# There is no `|| true`, no `|| echo` fallback and no `2>/dev/null` anywhere in the
# resolution path — a suppressed failure would become an empty result, and an empty
# result compared against anything is a gate that certifies while measuring nothing.
#
# stderr is captured to a file rather than discarded so a failure can be both
# reported verbatim AND classified. Classification changes only the message the
# operator reads; it never changes whether we abort.
LOOKUP_ERR="$(mktemp "${TMPDIR:-/tmp}/ci-verify-backend-origin-XXXXXX")"
trap 'rm -f "${LOOKUP_ERR}"' EXIT

# abort_lookup <human-label>
# Prints the captured gcloud error, adds an IAM-specific remedy when the failure is
# a permission denial rather than a genuine absence, and exits non-zero. Called only
# from a failed-lookup branch — there is no path through this function that returns.
abort_lookup() {
  local label="$1"
  echo "${label} failed — aborting before any image is built (fail-closed)."
  echo "gcloud reported:"
  sed 's/^/  /' "${LOOKUP_ERR}"
  if grep -qE "PERMISSION_DENIED|does not have permission|Permission '[a-z.]+' denied" "${LOOKUP_ERR}"; then
    echo ""
    echo "This is an IAM problem, not an origin mismatch: the deploying service account"
    echo "cannot perform this lookup, so the gate cannot tell a correct VITE_API_URL from"
    echo "a wrong one and refuses to guess."
    echo ""
    echo "Grant a read-only role carrying run.domainmappings.list — roles/run.developer"
    echo "does NOT include it, roles/run.viewer does:"
    echo ""
    echo "  gcloud projects add-iam-policy-binding <PROJECT_ID> \\"
    echo "    --member=serviceAccount:<DEPLOYER_SA> \\"
    echo "    --role=roles/run.viewer"
    echo ""
    echo "scripts/bootstrap-gcp.sh grants this when provisioning a new environment."
  fi
  exit 1
}

if ! MAPPED_ROWS="$(gcloud beta run domain-mappings list --region="${REGION}" --project="${PROJECT_ID}" --format='value(metadata.name,spec.routeName)' 2>"${LOOKUP_ERR}")"; then
  abort_lookup "Domain-mappings lookup"
fi

if ! RUN_URL="$(gcloud run services describe "${BACKEND_SERVICE}" --region="${REGION}" --project="${PROJECT_ID}" --platform=managed --format='value(status.url)' 2>"${LOOKUP_ERR}")"; then
  abort_lookup "Backend service describe"
fi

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
