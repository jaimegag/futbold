#!/usr/bin/env bash
set -euo pipefail

# ci-check-maven-config.test.sh — DB-free fixture suite proving
# scripts/ci-check-maven-config.sh (D-01, D-04, D-05, D-06) fails closed.
#
# Why this suite exists: IN-03 / TEST-31. Maven 3.9 reads `.mvn/maven.config` as extra
# CLI arguments and `.mvn/jvm.config` as JVM options for every build, so a skip flag
# in either file rides along on CI's pinned `./mvnw --batch-mode verify` without
# touching its `run:` text. A check whose red path has never been exercised is
# indistinguishable from a check that cannot go red, so this suite runs the real,
# unmodified subject (SUBJECT below) against fixture directories built in a
# `mktemp -d` and removed on exit. Nothing here is a committed fixture.
#
# What this suite deliberately does NOT verify: the workflow wiring (there is no
# static pin by D-03; the Cloud Run dispatch proves Cloud Run, and a one-off `yq`
# read at verification time proves the Railway copy), and any spelling outside the
# D-04 shape (CLAUDE.md calibration rule 2(a): a new spelling is recorded, not built).
#
# Wired into the test-scripts job of both .github/workflows/ci-cloudrun.yml and
# .github/workflows/ci-railway.yml.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/ci-check-maven-config.sh"

source "${SCRIPT_DIR}/_helpers.sh"

# assert_not_contains label needle haystack — local by convention, exactly as in
# ci-verify-backend-origin.test.sh. _helpers.sh deliberately carries no inverse of
# assert_contains; each suite needing one defines it.
assert_not_contains() {
  local label="$1" needle="$2" haystack="$3"
  if echo "${haystack}" | grep -qF "${needle}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly found: $(printf '%q' "${needle}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

TMPDIR_ROOT="$(mktemp -d)"
trap 'rm -rf "${TMPDIR_ROOT}"' EXIT

# run_gate [args...] — runs the real SUBJECT with the given arguments, capturing
# combined output into GATE_OUT and the exit code into GATE_CODE without aborting
# the suite under `set -e`.
run_gate() {
  GATE_OUT="$(bash "${SUBJECT}" "$@" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}

# run_gate_default — no argument, run from cwd `/`, which proves the default
# directory is resolved from the script's own location and not from cwd.
run_gate_default() {
  GATE_OUT="$(cd / && bash "${SUBJECT}" 2>&1)" && GATE_CODE=0 || GATE_CODE=$?
}

# ── Case 0: subject exists ───────────────────────────────────────────────────
assert_file_exists "[D-07] scripts/ci-check-maven-config.sh exists" "${SUBJECT}"

# ── Case 1: -DskipTests in maven.config is red and names file and flag ───────
FX1="${TMPDIR_ROOT}/case1"
mkdir -p "${FX1}"
printf '%s\n' '-DskipTests' > "${FX1}/maven.config"
run_gate "${FX1}"
assert_eq "[D-07] case 1: maven.config with -DskipTests exits 1 (not 2)" "1" "${GATE_CODE}"
assert_contains "[D-07] case 1: output names the file and the flag" "${FX1}/maven.config: -DskipTests" "${GATE_OUT}"

# ── Case 2: the committed tree passes, from any cwd, with a visible line ─────
run_gate_default
assert_eq "[D-07] case 2: committed backend/.mvn passes (exit 0)" "0" "${GATE_CODE}"
assert_contains "[D-07] case 2: output is a PASSED line" "MAVEN CONFIG CHECK: PASSED" "${GATE_OUT}"
assert_contains "[D-07] case 2: output names backend/.mvn/maven.config" "backend/.mvn/maven.config" "${GATE_OUT}"

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "ci-check-maven-config.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
