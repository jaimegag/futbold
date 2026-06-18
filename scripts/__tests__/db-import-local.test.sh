#!/usr/bin/env bash
set -euo pipefail

# Derive the repo root from this script's location (scripts/__tests__/ → ../../)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/db-import-local.sh"

# ── Assertion helpers ──────────────────────────────────────────────────────────

PASS_COUNT=0
FAIL_COUNT=0

assert_exit_code() {
  local label="$1" expected="$2"
  shift 2
  local actual
  actual=0
  "$@" >/dev/null 2>&1 || actual=$?
  if [[ "${actual}" -eq "${expected}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected exit code: ${expected}"
    echo "        actual exit code:   ${actual}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

assert_grep() {
  local label="$1" pattern="$2" file="$3"
  if grep -qF "${pattern}" "${file}"; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        pattern not found: ${pattern}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# ── Tests ──────────────────────────────────────────────────────────────────────

# Test 1: script syntax is valid
test_syntax_valid() {
  assert_exit_code "bash -n exits 0 (syntax valid)" 0 bash -n "${SUBJECT}"
}

# Test 2: missing .sql argument exits non-zero (${1:?} guard fires before any DB call)
test_missing_arg_exits_nonzero() {
  local exit_code=0
  bash "${SUBJECT}" >/dev/null 2>&1 || exit_code=$?
  if [[ "${exit_code}" -ne 0 ]]; then
    echo "  PASS: missing .sql argument exits non-zero (exit code: ${exit_code})"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: missing .sql argument should exit non-zero but exited 0"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# Test 3: nonexistent .sql file exits 1 (file-not-found guard fires before any DB call)
# Set LOCAL_DATABASE_URL to a dummy value so the default does not matter and
# the file guard is what trips, not a connection error.
test_nonexistent_file_exits_1() {
  assert_exit_code "nonexistent .sql file exits 1" 1 \
    env LOCAL_DATABASE_URL="postgresql://dummy:dummy@127.0.0.1:15432/dummy" \
    bash "${SUBJECT}" "/tmp/does-not-exist-futbold-test-$(date +%s).sql"
}

# Test 4: default URL is present statically in the script (asserted via grep — no DB connection)
test_default_url_present_in_script() {
  assert_grep \
    "default LOCAL_DATABASE_URL literal is present in script" \
    "postgresql://futbold:futbold@localhost:5432/futbold" \
    "${SUBJECT}"
}

# ── Run all tests ──────────────────────────────────────────────────────────────

echo ""
echo "=== db-import-local.sh DB-free validation tests ==="
echo ""

echo "[OPS-07] Syntax: bash -n exits 0"
test_syntax_valid

echo ""
echo "[OPS-07] Error path: missing .sql argument exits non-zero"
test_missing_arg_exits_nonzero

echo ""
echo "[OPS-07] Error path: nonexistent .sql file exits 1"
test_nonexistent_file_exits_1

echo ""
echo "[OPS-07] Static: default LOCAL_DATABASE_URL literal present in script"
test_default_url_present_in_script

echo ""
echo "==================================================="
echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
