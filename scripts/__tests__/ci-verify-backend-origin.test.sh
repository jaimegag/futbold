#!/usr/bin/env bash
set -euo pipefail

# ci-verify-backend-origin.test.sh — DB-free stubbed-gcloud suite proving
# scripts/ci-verify-backend-origin.sh (D-13) fails closed.
#
# Why this suite exists: D-13 closes a silent-success failure mode — a stale
# `secrets.VITE_API_URL` deploys green and only breaks in the browser, because the
# value is baked into the frontend image at build time and read as a
# module-level const for the life of that bundle (CLAUDE.md § "Team branding
# env vars"). Extracting the check into its own script is what makes "fails
# closed" a TESTED property instead of a claim — a gate whose red path has
# never been exercised is indistinguishable from a gate that cannot go red.
#
# This suite invokes the real, unmodified subject script (SUBJECT below) with
# only `gcloud` replaced on PATH by a capture-only, mode-driven stub — never a
# copy, a reimplementation, or an inlined duplicate of the subject's logic.
#
# What this suite deliberately does NOT verify: the real `gcloud` command
# forms or `--format` field names. The stub answers in whatever shape this
# suite tells it to, so a wrong `--format` expression here would pass locally
# while failing against real GCP. That is exactly what the 80-03 operator
# dispatch checkpoint proves — this suite proves the resolution/comparison
# LOGIC fails closed, not that the real gcloud surface matches its assumptions.
#
# Every identity value below is SYNTHETIC — a placeholder project id and
# example.com-family hostnames. No real project id, service account, or
# production hostname appears anywhere in this file.
#
# Wired into the test-scripts job of both .github/workflows/ci-cloudrun.yml and
# .github/workflows/ci-railway.yml (80-03 Task 3) — the suite is DB-free and
# runs in both, even though the gate it tests is Cloud-Run-only.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/ci-verify-backend-origin.sh"

source "${SCRIPT_DIR}/_helpers.sh"

# assert_not_contains label needle haystack — local by convention, exactly as in
# deploy-cloudrun-resolution.test.sh and confirm-target.test.sh. _helpers.sh
# deliberately carries no inverse of assert_contains; each suite needing one
# defines it, so the shared library does not grow a helper for a minority of callers.
assert_not_contains() {
  local label="$1" needle="$2" haystack="$3"
  if grep -qF -- "${needle}" <<< "${haystack}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly found: $(printf '%q' "${needle}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

# assert_nonzero_exit label rc — mirrors db-migration.integration.test.sh's local
# helper of the same name: the value under test is an already-captured exit
# code, not a command to invoke.
assert_nonzero_exit() {
  local label="$1" rc="$2"
  if [[ "${rc}" -ne 0 ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label} — expected non-zero exit, got 0"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

assert_file_exists "[D-13] scripts/ci-verify-backend-origin.sh exists" "${SUBJECT}"

# ── Env hygiene ────────────────────────────────────────────────────────────
# An operator's exported values must never leak into a case here — every case
# supplies its own inputs explicitly via `env`.
unset PROJECT_ID REGION BACKEND_SERVICE VITE_API_URL CLOUDSDK_CORE_PROJECT CLOUDSDK_RUN_REGION 2>/dev/null || true

# ── Synthetic identity constants ─────────────────────────────────────────────
SYN_PROJECT_ID="synth-project"
SYN_REGION="us-central1"
SYN_BACKEND_SERVICE="futbold-backend"
SYN_FRONTEND_SERVICE="futbold-frontend"
SYN_BACKEND_DOMAIN="api.example.com"
SYN_FRONTEND_DOMAIN="app.example.com"
SYN_RUN_URL="https://backend-abc123-uc.a.run.app"

# ── Stub harness ──────────────────────────────────────────────────────────────
# Replaces `gcloud` with a stub that branches on whether its arguments contain
# `domain-mappings` or `services describe`, and on a GCLOUD_STUB_MODE env var,
# to answer each of the nine behavioural cases below. Lives under a mktemp -d
# directory outside the repository tree, cleaned up by the EXIT trap.
make_gcloud_stub() {
  local dir="$1"
  mkdir -p "${dir}"
  cat > "${dir}/gcloud" <<STUB_SCRIPT
#!/usr/bin/env bash
set -euo pipefail
args="\$*"

case "\${GCLOUD_STUB_MODE:-}" in
  fail_domain_lookup)
    if [[ "\${args}" == *"domain-mappings"* ]]; then
      echo "stub: simulated domain-mappings lookup failure" >&2
      exit 1
    fi
    ;;
  fail_run_describe)
    if [[ "\${args}" == *"services"* && "\${args}" == *"describe"* ]]; then
      echo "stub: simulated services describe failure" >&2
      exit 1
    fi
    ;;
  deny_domain_lookup)
    # Reproduces the real PERMISSION_DENIED text observed on Cloud Run CI/CD run
    # 31648752519 (2026-08-12), where the deployer SA held roles/run.developer —
    # which does not carry run.domainmappings.list.
    if [[ "\${args}" == *"domain-mappings"* ]]; then
      echo "ERROR: (gcloud.beta.run.domain-mappings.list) [stub-sa] does not have permission to access namespaces instance [stub-project] (or it may not exist): Permission 'run.domainmappings.list' denied on resource 'namespaces/stub-project/domainmappings' (or resource may not exist)." >&2
      exit 1
    fi
    ;;
esac

if [[ "\${args}" == *"domain-mappings"* ]]; then
  case "\${GCLOUD_STUB_MODE:-}" in
    match_domain|trailing_slash)
      printf '%s\t%s\n' "${SYN_BACKEND_DOMAIN}" "${SYN_BACKEND_SERVICE}"
      ;;
    sibling_service)
      printf '%s\t%s\n' "${SYN_FRONTEND_DOMAIN}" "${SYN_FRONTEND_SERVICE}"
      ;;
    *)
      printf ''
      ;;
  esac
  exit 0
fi

if [[ "\${args}" == *"services"* && "\${args}" == *"describe"* ]]; then
  case "\${GCLOUD_STUB_MODE:-}" in
    empty)
      printf ''
      ;;
    *)
      printf '%s\n' "${SYN_RUN_URL}"
      ;;
  esac
  exit 0
fi

echo "stub: unrecognized gcloud invocation: \${args}" >&2
exit 1
STUB_SCRIPT
  chmod +x "${dir}/gcloud"
}

TMPDIR_ROOT="$(mktemp -d)"
trap 'rm -rf "${TMPDIR_ROOT}"' EXIT
STUB_DIR="${TMPDIR_ROOT}/stub"
make_gcloud_stub "${STUB_DIR}"

# run_gate project region backend_service vite_api_url stub_mode — invokes the
# real, unmodified SUBJECT with the given env and the stub prepended to PATH,
# capturing combined stdout+stderr into GATE_OUT and the exit code into
# GATE_CODE without aborting the suite under `set -e`.
run_gate() {
  GATE_OUT="$(env \
    PROJECT_ID="${1}" \
    REGION="${2}" \
    BACKEND_SERVICE="${3}" \
    VITE_API_URL="${4}" \
    GCLOUD_STUB_MODE="${5}" \
    PATH="${STUB_DIR}:${PATH}" \
    bash "${SUBJECT}" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}

# run_gate_missing missing_var_name — every required var set to its synthetic
# value except the one named, which is left unset entirely (never exported
# empty), mirroring deploy-cloudrun-resolution.test.sh's run_missing pattern.
run_gate_missing() {
  local missing="$1"
  local -a args=()
  [[ "${missing}" != "PROJECT_ID" ]] && args+=("PROJECT_ID=${SYN_PROJECT_ID}")
  [[ "${missing}" != "REGION" ]] && args+=("REGION=${SYN_REGION}")
  [[ "${missing}" != "BACKEND_SERVICE" ]] && args+=("BACKEND_SERVICE=${SYN_BACKEND_SERVICE}")
  [[ "${missing}" != "VITE_API_URL" ]] && args+=("VITE_API_URL=https://${SYN_BACKEND_DOMAIN}")

  GATE_OUT="$(env "${args[@]}" GCLOUD_STUB_MODE="match_domain" PATH="${STUB_DIR}:${PATH}" bash "${SUBJECT}" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}

echo ""
echo "=== [D-13] case 1: resolved custom domain equals VITE_API_URL ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_BACKEND_DOMAIN}" "match_domain"
assert_eq "[D-13] case 1: custom domain match -> exit 0" "0" "${GATE_CODE}"

echo ""
echo "=== [D-13] case 2: no domain mapping, run.app URL fallback matches ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "${SYN_RUN_URL}" "match_runurl"
assert_eq "[D-13] case 2: run.app fallback match -> exit 0" "0" "${GATE_CODE}"

echo ""
echo "=== [D-13] case 3: VITE_API_URL matches neither candidate ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://totally-wrong.example.com" "mismatch"
assert_nonzero_exit "[D-13] case 3: no candidate matches -> non-zero exit" "${GATE_CODE}"
assert_contains "[D-13] case 3: output names the expected VITE_API_URL value" \
  "https://totally-wrong.example.com" "${GATE_OUT}"
assert_contains "[D-13] case 3: output names a resolved candidate" \
  "${SYN_RUN_URL}" "${GATE_OUT}"

echo ""
echo "=== [D-13] case 4: domain-mappings lookup exits non-zero ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_BACKEND_DOMAIN}" "fail_domain_lookup"
assert_nonzero_exit "[D-13] case 4: domain-mappings lookup failure -> non-zero exit, never a pass-through" "${GATE_CODE}"
# Discrimination proof: a GENERIC lookup failure must not print the IAM remedy, or
# case 10's classification would be an always-on banner rather than a diagnosis.
assert_not_contains "[D-13] case 4: a generic lookup failure does NOT print the IAM remedy" \
  "roles/run.viewer" "${GATE_OUT}"

echo ""
echo "=== [D-13] case 5: services describe lookup exits non-zero ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_BACKEND_DOMAIN}" "fail_run_describe"
assert_nonzero_exit "[D-13] case 5: services describe failure -> non-zero exit" "${GATE_CODE}"

echo ""
echo "=== [D-13] case 10: domain-mappings lookup denied by IAM (run 31648752519) ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_BACKEND_DOMAIN}" "deny_domain_lookup"
assert_nonzero_exit "[D-13] case 10: permission denial -> non-zero exit (fail-closed, same as any other failure)" "${GATE_CODE}"
assert_contains "[D-13] case 10: output reproduces gcloud's raw permission error verbatim" \
  "run.domainmappings.list" "${GATE_OUT}"
assert_contains "[D-13] case 10: output classifies the failure as IAM, not an origin mismatch" \
  "IAM problem, not an origin mismatch" "${GATE_OUT}"
assert_contains "[D-13] case 10: output names the specific role that fixes it" \
  "roles/run.viewer" "${GATE_OUT}"

echo ""
echo "=== [D-13] case 6: both lookups succeed but return empty output ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_BACKEND_DOMAIN}" "empty"
assert_nonzero_exit "[D-13] case 6: empty candidate set -> non-zero exit (abort, not a silent skip)" "${GATE_CODE}"
assert_contains "[D-13] case 6: output names the service as unresolvable" \
  "unresolvable" "${GATE_OUT}"

echo ""
echo "=== [D-13] case 7: VITE_API_URL carries a trailing slash, resolved origin does not ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_BACKEND_DOMAIN}/" "trailing_slash"
assert_eq "[D-13] case 7: trailing-slash normalization -> exit 0 (not a spurious mismatch)" "0" "${GATE_CODE}"

echo ""
echo "=== [D-13] case 8: the only mapping present belongs to a different (frontend) service ==="
run_gate "${SYN_PROJECT_ID}" "${SYN_REGION}" "${SYN_BACKEND_SERVICE}" "https://${SYN_FRONTEND_DOMAIN}" "sibling_service"
assert_nonzero_exit "[D-13] case 8: sibling service's domain never satisfies the backend check -> non-zero exit" "${GATE_CODE}"

echo ""
echo "=== [D-13] case 9: each required input missing in turn ==="
for v in PROJECT_ID REGION BACKEND_SERVICE VITE_API_URL; do
  run_gate_missing "${v}"
  assert_nonzero_exit "[D-13] case 9: ${v} unset -> non-zero exit" "${GATE_CODE}"
  assert_contains "[D-13] case 9: ${v} unset -> output names the missing variable" \
    "must export ${v}" "${GATE_OUT}"
done

echo ""
echo "=== [D-13] static checks over the subject script itself ==="
assert_eq "[D-13] subject declares set -euo pipefail exactly once" "1" \
  "$(grep -c 'set -euo pipefail' "${SUBJECT}")"

NO_TRUE_FALLBACK="$(grep -v '^\s*#' "${SUBJECT}" | grep -c '|| true' || true)"
assert_eq "[D-13] subject's resolution path contains no || true fallback" "0" "${NO_TRUE_FALLBACK}"

NO_ECHO_FALLBACK="$(grep -v '^\s*#' "${SUBJECT}" | grep -c '|| echo' || true)"
assert_eq "[D-13] subject's resolution path contains no || echo fallback" "0" "${NO_ECHO_FALLBACK}"

NO_DEVNULL_SUPPRESSION="$(grep -v '^\s*#' "${SUBJECT}" | grep -c '2>/dev/null' || true)"
assert_eq "[D-13] subject's resolution path contains no 2>/dev/null suppression" "0" "${NO_DEVNULL_SUPPRESSION}"

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "ci-verify-backend-origin.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
