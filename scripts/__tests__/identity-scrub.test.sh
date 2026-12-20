#!/usr/bin/env bash
set -euo pipefail

# identity-scrub.test.sh — committed regression gate against re-hardcoding GCP identity (OPS-16).
#
# This is NOT a literal grep for the retired real project id, project number, hostnames, or
# service-account addresses this phase removed. A gate whose needles were those literals would
# itself be a committed hit of exactly what it forbids the moment someone had to update it with a
# real value to test it. Instead every pattern below matches a structural SHAPE — a service-account address,
# a Cloud SQL instance connection name, an Artifact Registry path, or a numeric project id inside a
# `projects/` path — whose identity-bearing component is a bare literal rather than a shell
# variable reference (`${...}`), a GitHub Actions expression (`${{ ... }}`), or an angle-bracket
# placeholder (`<...>`). Each pattern is proven, below, to fire on a synthetic offending string
# built entirely from placeholder values and to stay silent on every real scrub-target file.
#
# Scrub-target files (the deployment-facing artifacts this phase parameterized — the four scripts,
# the shared confirm-target library, the CI workflow, and the three docs):
#
#   scripts/deploy-cloudrun.sh
#   scripts/bootstrap-gcp.sh
#   scripts/db-import-cloudsql.sh
#   scripts/db-export-cloudsql.sh
#   scripts/lib/confirm-target.sh
#   .github/workflows/ci-cloudrun.yml
#   docs/CLOUD-RUN-SETUP.md
#   docs/DB-MIGRATION.md
#   backend/README.md
#
# Deliberately NOT scrub targets: scripts/__tests__/deploy-cloudrun-resolution.test.sh (plan
# 79-01) and scripts/__tests__/confirm-target.test.sh (plan 77/78/79-02). Both are this phase's
# own regression suites and both legitimately embed literal-shaped SYNTHETIC fixtures — e.g.
# deploy-cloudrun-resolution.test.sh's D-03 precedence test writes a literal
# "config-file-project:us-central1:futbold-db" into a throwaway config file specifically to prove
# the shell-wins-over-file precedence contract. That string has the exact SHAPE these patterns
# match, but it is test data built from a synthetic project id, not a committed hardcode of this
# deployment's real identity. Scrubbing test fixtures that intentionally exercise literal input
# would make the gate fail on the thing proving the resolution logic works, not on a defect —
# scoping the gate to the deployment-facing files it can actually regress-test keeps the two
# concerns separate.
#
# What this gate does NOT cover: production hostnames (this deployment's custom domains). A
# hostname's team-specific subdomain label is an arbitrary string with no structural signature —
# it cannot be pattern-matched without either an allowlist of every legal host (which defeats the
# point — this repo is meant to be forkable under a different domain) or a copy of the real value
# (which would make this file itself a committed hit). Hostname coverage is the one-time repo-wide
# search recorded in 79-05-SUMMARY.md, plus the fact that both hostnames now resolve from
# `secrets.VITE_API_URL` / operator-supplied `BACKEND_URL`/`FRONTEND_URL` rather than being
# hardcoded anywhere. This gap is deliberate and is not a weaker guarantee slipped in quietly —
# see the SUMMARY for the same statement made operator-facing.
#
# Not wired into either CI workflow — Phase 80 (TEST-05) owns orphaned-bash-suite CI wiring, same
# as scripts/__tests__/deploy-cloudrun-resolution.test.sh from plan 79-01.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

# ── The four shape patterns ──────────────────────────────────────────────────────
# Each requires the identity-bearing component to start with a bare alphanumeric —
# `${...}`, `${{ ... }}`, and `<...>` all start with a character outside that class,
# so every parameterized/placeholder form this phase produced passes cleanly.

# 1. Service-account address: <name>@<bare-literal-project>.iam.gserviceaccount.com
SA_PATTERN='@[A-Za-z0-9][A-Za-z0-9.-]*\.iam\.gserviceaccount\.com'

# 2. Cloud SQL instance connection name: <bare-literal-project>:<region-shaped>:<instance>
SQL_PATTERN='[A-Za-z0-9][A-Za-z0-9_-]*:[a-z]+-[a-z]+[0-9]+:[A-Za-z0-9][A-Za-z0-9_-]*'

# 3. Artifact Registry path: <region>-docker.pkg.dev/<bare-literal-project>/
AR_PATTERN='[a-z0-9-]+-docker\.pkg\.dev/[A-Za-z0-9][A-Za-z0-9_-]*/'

# 4. Numeric project number embedded in a projects/ path (e.g. the WIF provider path)
PN_PATTERN='projects/[0-9]{5,}/'

# ── Scrub-target files ───────────────────────────────────────────────────────────
SCRUB_TARGETS=(
  "scripts/deploy-cloudrun.sh"
  "scripts/bootstrap-gcp.sh"
  "scripts/db-import-cloudsql.sh"
  "scripts/db-export-cloudsql.sh"
  "scripts/lib/confirm-target.sh"
  ".github/workflows/ci-cloudrun.yml"
  "docs/CLOUD-RUN-SETUP.md"
  "docs/DB-MIGRATION.md"
  "backend/README.md"
)

# assert_pattern_absent label pattern file
# Asserts a file does NOT contain a line matching an extended regex pattern.
assert_pattern_absent() {
  local label="$1" pattern="$2" file="$3"
  local count
  count="$(grep -cE "${pattern}" "${file}" 2>/dev/null || true)"
  assert_eq "${label}" "0" "${count}"
}

# assert_pattern_fires label pattern synthetic_string
# Asserts a synthetic (placeholder-built, non-real) string DOES match the pattern —
# the teeth proof that the pattern is not silently inert.
assert_pattern_fires() {
  local label="$1" pattern="$2" synthetic="$3"
  local matched="no"
  echo "${synthetic}" | grep -qE "${pattern}" && matched="yes"
  assert_eq "${label}" "yes" "${matched}"
}

echo ""
echo "=== [1/5] Real scrub-target files contain no bare-literal service-account address ==="
for f in "${SCRUB_TARGETS[@]}"; do
  assert_pattern_absent "no literal-project service-account address in ${f}" "${SA_PATTERN}" "${REPO_ROOT}/${f}"
done

echo ""
echo "=== [2/5] Real scrub-target files contain no bare-literal Cloud SQL instance connection name ==="
for f in "${SCRUB_TARGETS[@]}"; do
  assert_pattern_absent "no literal-project SQL instance connection name in ${f}" "${SQL_PATTERN}" "${REPO_ROOT}/${f}"
done

echo ""
echo "=== [3/5] Real scrub-target files contain no bare-literal Artifact Registry path ==="
for f in "${SCRUB_TARGETS[@]}"; do
  assert_pattern_absent "no literal-project Artifact Registry path in ${f}" "${AR_PATTERN}" "${REPO_ROOT}/${f}"
done

echo ""
echo "=== [4/5] Real scrub-target files contain no numeric project number in a projects/ path ==="
for f in "${SCRUB_TARGETS[@]}"; do
  assert_pattern_absent "no numeric project number in ${f}" "${PN_PATTERN}" "${REPO_ROOT}/${f}"
done

echo ""
echo "=== [5/5] Teeth proof — every pattern fires on a synthetic offending string ==="
assert_pattern_fires "SA_PATTERN fires on a synthetic literal-project service account" \
  "${SA_PATTERN}" "example-runtime@synth-project.iam.gserviceaccount.com"
assert_pattern_fires "SQL_PATTERN fires on a synthetic literal-project instance connection name" \
  "${SQL_PATTERN}" "synth-project:us-central1:synth-db"
assert_pattern_fires "AR_PATTERN fires on a synthetic literal-project Artifact Registry path" \
  "${AR_PATTERN}" "us-central1-docker.pkg.dev/synth-project/futbold"
assert_pattern_fires "PN_PATTERN fires on a synthetic numeric project number in a projects/ path" \
  "${PN_PATTERN}" "projects/123456789012/locations/global/workloadIdentityPools"

echo ""
echo "=== Negative control — each pattern stays silent on the parameterized/placeholder forms this phase produced ==="
NEG_SA="no"
echo 'futbold-runtime@${PROJECT_ID}.iam.gserviceaccount.com' | grep -qE "${SA_PATTERN}" && NEG_SA="yes"
assert_eq "control: SA_PATTERN does not fire on \${PROJECT_ID} form" "no" "${NEG_SA}"

NEG_SQL="no"
echo '${PROJECT_ID}:${REGION}:futbold-db' | grep -qE "${SQL_PATTERN}" && NEG_SQL="yes"
assert_eq "control: SQL_PATTERN does not fire on \${PROJECT_ID}:\${REGION} form" "no" "${NEG_SQL}"

NEG_AR="no"
echo '${{ vars.GCP_REGION }}-docker.pkg.dev/${{ secrets.GCP_PROJECT_ID }}/${{ vars.GCP_AR_REPO_NAME }}' | grep -qE "${AR_PATTERN}" && NEG_AR="yes"
assert_eq "control: AR_PATTERN does not fire on \${{ }} expression form" "no" "${NEG_AR}"

NEG_PN="no"
echo "projects/\${{ secrets.GCP_PROJECT_NUMBER }}/locations/global" | grep -qE "${PN_PATTERN}" && NEG_PN="yes"
assert_eq "control: PN_PATTERN does not fire on \${{ }} expression form" "no" "${NEG_PN}"

NEG_PLACEHOLDER="no"
echo '<your-gcp-project-id>:us-central1:futbold-db' | grep -qE "${SQL_PATTERN}" && NEG_PLACEHOLDER="yes"
assert_eq "control: SQL_PATTERN does not fire on <angle-bracket> placeholder form" "no" "${NEG_PLACEHOLDER}"

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "identity-scrub.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
