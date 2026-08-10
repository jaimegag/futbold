#!/usr/bin/env bash
# _helpers.sh — shared assert-helper library for scripts/__tests__/*.test.sh
#
# This file is meant to be `source`d, never executed directly. It owns the
# PASS_COUNT/FAIL_COUNT counters and every assert_* helper used across the
# bash test suite (D-11). The sourcing test owns its own `set -euo pipefail`
# strict-mode declaration — this file does not set it.
#
# Every suite in scripts/__tests__/ now sources this library — the last two
# holdouts, db-import-local.test.sh and csv-cleanup.test.sh, were retrofitted
# onto it in Phase 80 (TEST-06, D-09) as a pure deletion: their seven local
# assert_* bodies were verified character-for-character identical to the
# copies here before being deleted, and each suite's full stdout+stderr was
# proven byte-identical to a pre-change capture.
#
# This file is mode 644 BY DESIGN — it is sourced, never run, and must never
# be swept up by a bulk `chmod +x scripts/__tests__/*` or invoked as its own
# CI step. scripts/__tests__/ci-wiring.test.sh's [D-07] block asserts both:
# this file stays non-executable and is never invoked as a `bash .../_helpers.sh`
# CI step.

PASS_COUNT=0
FAIL_COUNT=0

assert_eq() {
  local label="$1" expected="$2" actual="$3"
  if [[ "${expected}" == "${actual}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected: $(printf '%q' "${expected}")"
    echo "        actual:   $(printf '%q' "${actual}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

assert_contains() {
  local label="$1" needle="$2" haystack="$3"
  if echo "${haystack}" | grep -qF "${needle}"; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected to contain: $(printf '%q' "${needle}")"
    echo "        actual output:       $(printf '%q' "${haystack}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

assert_file_exists() {
  local label="$1" path="$2"
  if [[ -f "${path}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label} — file not found: ${path}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

assert_file_absent() {
  local label="$1" path="$2"
  if [[ ! -e "${path}" ]]; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label} — file unexpectedly exists: ${path}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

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

# assert_row_count label table expected db_url
# Runs `SELECT count(*) FROM <table>;` against db_url and delegates PASS/FAIL
# bookkeeping to assert_eq. Tolerates a failing psql invocation (e.g. a
# connection error) without aborting the sourcing script under `set -e` —
# the failure surfaces as a FAIL with visible detail instead.
assert_row_count() {
  local label="$1" table="$2" expected="$3" db_url="$4"
  local actual
  actual="$(psql "${db_url}" -t -A -c "SELECT count(*) FROM ${table};" 2>/dev/null || echo "<psql-error>")"
  assert_eq "${label}" "${expected}" "${actual}"
}

# assert_field_equals label query expected db_url
# Runs an arbitrary single-value SQL query against db_url and delegates
# PASS/FAIL bookkeeping to assert_eq. This is what exact-field assertions
# (a player's name, a match's goals_for, a sequence last_value) are built on.
assert_field_equals() {
  local label="$1" query="$2" expected="$3" db_url="$4"
  local actual
  actual="$(psql "${db_url}" -t -A -c "${query}" 2>/dev/null || echo "<psql-error>")"
  assert_eq "${label}" "${expected}" "${actual}"
}

# print_results echoes the standard "Results: N passed, M failed" footer
# shared by every test in this suite.
print_results() {
  echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"
}
