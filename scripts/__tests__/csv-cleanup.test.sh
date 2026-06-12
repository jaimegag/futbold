#!/usr/bin/env bash
set -euo pipefail

# Derive the repo root from this script's location (scripts/__tests__/ → ../../)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/csv-cleanup.sh"
DIRTY_FIXTURE="${SCRIPT_DIR}/csv-cleanup-dirty.csv"

# ── Assertion helpers ──────────────────────────────────────────────────────────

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

# ── Tests ──────────────────────────────────────────────────────────────────────

# OPS-03 / OPS-04: parser bug fixes — header last field, all-comma row, sub line
test_parser_bug_fixes_header_last_field_trims_to_bench() {
  local tmpdir
  tmpdir="$(mktemp -d)"
  local copy="${tmpdir}/dirty.csv"
  cp "${DIRTY_FIXTURE}" "${copy}"

  bash "${SUBJECT}" "${copy}"

  local clean="${tmpdir}/dirty_clean.csv"
  assert_file_exists "cleaned output file created" "${clean}"

  # Header row: last comma-split field should trim to exactly "Bench"
  local last_field
  last_field="$(awk -F',' 'NR==3{ f=$NF; gsub(/^[ \t]+|[ \t]+$/, "", f); print f }' "${clean}")"
  assert_eq "header last field trims to Bench" "Bench" "${last_field}"

  rm -rf "${tmpdir}"
}

test_parser_bug_fixes_all_comma_row_becomes_blank_line() {
  local tmpdir
  tmpdir="$(mktemp -d)"
  local copy="${tmpdir}/dirty.csv"
  cp "${DIRTY_FIXTURE}" "${copy}"

  bash "${SUBJECT}" "${copy}"

  local clean="${tmpdir}/dirty_clean.csv"

  # At least one blank line must exist in output (the all-comma row became blank)
  local blank_count
  blank_count="$(grep -c '^$' "${clean}" || true)"
  if [[ "${blank_count}" -ge 1 ]]; then
    echo "  PASS: at least one all-comma row becomes a blank line (found ${blank_count})"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: no blank lines found in output — all-comma row was not converted to blank"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  rm -rf "${tmpdir}"
}

test_parser_bug_fixes_sub_line_ends_with_OUT_no_trailing_commas() {
  local tmpdir
  tmpdir="$(mktemp -d)"
  local copy="${tmpdir}/dirty.csv"
  cp "${DIRTY_FIXTURE}" "${copy}"

  bash "${SUBJECT}" "${copy}"

  local clean="${tmpdir}/dirty_clean.csv"

  # Sub line with Otto OUT must end exactly with "OUT" — no trailing commas
  if grep -q 'Otto OUT$' "${clean}"; then
    echo "  PASS: sub line ends with OUT and no trailing commas"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: sub line does not end with 'OUT' — trailing commas may remain"
    local actual_sub
    actual_sub="$(grep 'Otto' "${clean}" || echo '(no match)')"
    echo "        actual sub line: $(printf '%q' "${actual_sub}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  rm -rf "${tmpdir}"
}

# OPS-03: output has no leading UTF-8 BOM (EF BB BF)
test_output_has_no_leading_bom() {
  local tmpdir
  tmpdir="$(mktemp -d)"
  local copy="${tmpdir}/dirty.csv"
  cp "${DIRTY_FIXTURE}" "${copy}"

  bash "${SUBJECT}" "${copy}"

  local clean="${tmpdir}/dirty_clean.csv"
  assert_file_exists "cleaned output exists for BOM check" "${clean}"

  # Check first 3 bytes are NOT EF BB BF
  local first_bytes
  first_bytes="$(xxd -p -l 3 "${clean}")"
  if [[ "${first_bytes}" == "efbbbf" ]]; then
    echo "  FAIL: output still has leading UTF-8 BOM (EF BB BF)"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: output has no leading UTF-8 BOM (first bytes: ${first_bytes})"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi

  rm -rf "${tmpdir}"
}

# OPS-05 (default mode): source file is byte-identical to before the run
test_default_mode_source_file_unchanged() {
  local tmpdir
  tmpdir="$(mktemp -d)"
  local copy="${tmpdir}/dirty.csv"
  cp "${DIRTY_FIXTURE}" "${copy}"

  # Take a checksum of the source before running
  local before_md5
  before_md5="$(md5 -q "${copy}" 2>/dev/null || md5sum "${copy}" | awk '{print $1}')"

  bash "${SUBJECT}" "${copy}"

  local after_md5
  after_md5="$(md5 -q "${copy}" 2>/dev/null || md5sum "${copy}" | awk '{print $1}')"

  assert_eq "source file is byte-identical after default mode run" "${before_md5}" "${after_md5}"

  # Also verify _clean.csv was created alongside the source
  local clean="${tmpdir}/dirty_clean.csv"
  assert_file_exists "_clean.csv created alongside source in default mode" "${clean}"

  rm -rf "${tmpdir}"
}

# OPS-05 (in-place mode): --in-place rewrites source; no _clean.csv sibling created
test_inplace_mode_rewrites_source_and_creates_no_clean_sibling() {
  local tmpdir
  tmpdir="$(mktemp -d)"
  local copy="${tmpdir}/dirty.csv"
  cp "${DIRTY_FIXTURE}" "${copy}"

  # Get the expected clean content by running default mode on a separate copy
  local ref_copy="${tmpdir}/dirty_ref.csv"
  cp "${DIRTY_FIXTURE}" "${ref_copy}"
  bash "${SUBJECT}" "${ref_copy}"
  local ref_clean="${tmpdir}/dirty_ref_clean.csv"

  # Now run in-place on the actual copy
  bash "${SUBJECT}" --in-place "${copy}"

  # Source should now match the cleaned reference
  if cmp -s "${copy}" "${ref_clean}"; then
    echo "  PASS: --in-place rewrites source to match cleaned content"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: --in-place source content does not match expected clean output"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi

  # No _clean.csv sibling should have been created
  assert_file_absent "no _clean.csv sibling after --in-place" "${tmpdir}/dirty_clean.csv"

  rm -rf "${tmpdir}"
}

# Error paths: missing arg exits non-zero
test_missing_arg_exits_nonzero() {
  local exit_code=0
  bash "${SUBJECT}" >/dev/null 2>&1 || exit_code=$?
  if [[ "${exit_code}" -ne 0 ]]; then
    echo "  PASS: missing arg exits non-zero (exit code: ${exit_code})"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: missing arg should exit non-zero but exited 0"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# Error paths: nonexistent file exits 1
test_nonexistent_file_exits_1() {
  assert_exit_code "nonexistent file exits 1" 1 bash "${SUBJECT}" "/tmp/does-not-exist-futbold-test.csv"
}

# Error paths: unknown flag exits 1
test_unknown_flag_exits_1() {
  assert_exit_code "unknown flag exits 1" 1 bash "${SUBJECT}" "--bogus"
}

# ── Run all tests ──────────────────────────────────────────────────────────────

echo ""
echo "=== csv-cleanup.sh Nyquist validation tests ==="
echo ""

echo "[OPS-03/OPS-04] Parser bug fix: header last field trims to Bench"
test_parser_bug_fixes_header_last_field_trims_to_bench

echo ""
echo "[OPS-03/OPS-04] Parser bug fix: all-comma row becomes blank line"
test_parser_bug_fixes_all_comma_row_becomes_blank_line

echo ""
echo "[OPS-03/OPS-04] Parser bug fix: sub line ends with OUT (no trailing commas)"
test_parser_bug_fixes_sub_line_ends_with_OUT_no_trailing_commas

echo ""
echo "[OPS-03] BOM removal: output has no leading UTF-8 BOM"
test_output_has_no_leading_bom

echo ""
echo "[OPS-05] Default mode: source unchanged, _clean.csv created alongside"
test_default_mode_source_file_unchanged

echo ""
echo "[OPS-05] In-place mode: source rewritten, no _clean.csv sibling"
test_inplace_mode_rewrites_source_and_creates_no_clean_sibling

echo ""
echo "[Error paths] Missing argument"
test_missing_arg_exits_nonzero

echo ""
echo "[Error paths] Nonexistent file"
test_nonexistent_file_exits_1

echo ""
echo "[Error paths] Unknown flag"
test_unknown_flag_exits_1

echo ""
echo "================================================"
echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
