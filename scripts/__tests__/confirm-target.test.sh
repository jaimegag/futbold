#!/usr/bin/env bash
set -euo pipefail

# confirm-target.test.sh — DB-free golden matrix for the type-to-confirm import guard.
#
# TEST-04: closes the db-import-cloudsql.sh coverage asymmetry left by Phase 74 — that suite
# drives db-export-railway.sh / db-import-railway.sh / db-import-local.sh end-to-end against a
# throwaway Postgres container but has no coverage at all for db-import-cloudsql.sh, whose
# destructive TRUNCATE targets a live Cloud SQL instance behind a cloud-sql-proxy that cannot
# run in CI, so its guard can only ever be exercised DB-free and proxy-free.
#
# Per D-08 (the phase's wave-1/wave-2 boundary), this suite is written FIRST against local
# mirrors of the exact inline seds shipped in scripts/db-import-railway.sh and
# scripts/db-import-cloudsql.sh TODAY — scripts/lib/confirm-target.sh does not exist yet and
# must not exist when this plan finishes. Plan 77-03 re-points these same assertions at the
# extracted library with every expected value UNCHANGED; if a value has to move, that is
# evidence the extraction changed behavior, not a passing refactor.
#
# Every subject file below (both importers, and later the lib) is read-only from this suite —
# it invokes them, it never edits them.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT_LIB="${REPO_ROOT}/scripts/lib/confirm-target.sh"
SUBJECT_RAILWAY="${REPO_ROOT}/scripts/db-import-railway.sh"
SUBJECT_CLOUDSQL="${REPO_ROOT}/scripts/db-import-cloudsql.sh"

source "${SCRIPT_DIR}/_helpers.sh"

# ── Env hygiene ──────────────────────────────────────────────────────────────────
# Never let an operator's ambient RAILWAY_*/CLOUDSQL_*/PG* env vars leak into a test
# invocation — every case below sets its own env explicitly.
unset RAILWAY_DATABASE_URL CLOUDSQL_DATABASE_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE 2>/dev/null || true

# ── Mirror functions ─────────────────────────────────────────────────────────────
# Byte-for-byte copies of the two seds shipped in both importers today. Plan 77-03 deletes
# these in favour of sourcing the extracted scripts/lib/confirm-target.sh.

# Mirrors db-import-railway.sh:23 (CR-01 display-target sanitize).
mirror_sanitize_db_url() {
  printf '%s' "$1" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#'
}

# Mirrors db-import-railway.sh:41 ≡ db-import-cloudsql.sh:57 (target-db-name derivation).
mirror_derive_target_db() {
  printf '%s' "$1" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#'
}

# ── [PROV] Provenance: mirrors reflect shipped code, not a drifted copy ─────────
# Before or after the extraction, both sed literals must appear verbatim somewhere in the
# concatenated guard sources — the importers pre-extraction, the lib post-extraction — so this
# block never leaves the suite red across the wave-1/wave-2 boundary. Plan 77-03 tightens this
# to D-09's precise structural pair (source the lib, contain no inline copy).
GUARD_SOURCES="$(cat "${SUBJECT_RAILWAY}" "${SUBJECT_CLOUDSQL}")"
if [[ -f "${SUBJECT_LIB}" ]]; then
  GUARD_SOURCES="${GUARD_SOURCES}$(cat "${SUBJECT_LIB}")"
fi

echo ""
echo "=== [PROV] mirror sed literals are present in the shipped guard sources ==="
assert_contains "sanitize sed literal appears verbatim in the shipped guard sources" \
  's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#' "${GUARD_SOURCES}"
assert_contains "derive sed literal appears verbatim in the shipped guard sources" \
  's#.*/([^/?]+)(\?.*)?$#\1#' "${GUARD_SOURCES}"

# ── Synthetic constants ──────────────────────────────────────────────────────────
# No real credential or host may ever appear in this file. Hosts used throughout:
# db.example.com / h1.example.com / h2.example.com / 127.0.0.1 (D-13 throwaway-target shape).
SYN_USER="SYNTHETIC_USER"
SYN_PW="SYNTHETIC_PW"

echo ""
echo "=== sanitize_db_url golden matrix (Task 1) ==="

assert_eq "1: userinfo present, explicit port" \
  "postgresql://db.example.com:5432/futbold" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold")"

assert_eq "2: no userinfo (idempotent)" \
  "postgresql://db.example.com:5432/futbold" \
  "$(mirror_sanitize_db_url "postgresql://db.example.com:5432/futbold")"

assert_eq "3: ?query suffix preserved" \
  "postgresql://db.example.com:5432/futbold?sslmode=require" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?sslmode=require")"

assert_eq "4: user without password" \
  "postgresql://db.example.com:5432/futbold" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}@db.example.com:5432/futbold")"

assert_eq "5: no explicit port" \
  "postgresql://db.example.com/futbold" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com/futbold")"

assert_eq "6: multi-host list" \
  "postgresql://h1.example.com:5432,h2.example.com:5432/futbold" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@h1.example.com:5432,h2.example.com:5432/futbold")"

assert_eq "7: percent-encoded slash in password" \
  "postgresql://db.example.com:5432/futbold" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}:SYN%2FTHETIC_PW@db.example.com:5432/futbold")"

assert_eq "8: D-13 throwaway-target shape" \
  "postgresql://127.0.0.1:5432/futbold_import_test" \
  "$(mirror_sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@127.0.0.1:5432/futbold_import_test")"

# 9: KNOWN LIMITATION — a raw (unencoded) slash in the password defeats the [^@/]*@ character
# class, so the userinfo is NOT stripped and the output is identical to the input. This
# documents today's behavior; it is not an endorsement. Hardening it (e.g. requiring percent-
# encoding, or a greedier match) is a behavior change deliberately out of scope for this
# refactor (the same reasoning that defers OPS-F1) — a follow-up todo is filed in plan 77-04.
RAW_SLASH_PW_URL="postgresql://${SYN_USER}:SYN/THETIC_PW@db.example.com:5432/futbold"
assert_eq "9: KNOWN LIMITATION - raw slash in password defeats userinfo stripping (unchanged)" \
  "${RAW_SLASH_PW_URL}" \
  "$(mirror_sanitize_db_url "${RAW_SLASH_PW_URL}")"

echo ""
echo "=== derive_target_db golden matrix (Task 2 Part A) ==="

assert_eq "1: standard shape" \
  "futbold" \
  "$(mirror_derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold")"

assert_eq "2: ?query suffix stripped" \
  "futbold" \
  "$(mirror_derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?sslmode=require")"

assert_eq "3: multi-param query" \
  "futbold" \
  "$(mirror_derive_target_db "postgres://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?a=1&b=2")"

assert_eq "4: D-13 throwaway target" \
  "futbold_import_test" \
  "$(mirror_derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@127.0.0.1:5432/futbold_import_test")"

assert_eq "5: no userinfo" \
  "futbold" \
  "$(mirror_derive_target_db "postgresql://db.example.com:5432/futbold")"

assert_eq "6: no explicit port" \
  "futbold" \
  "$(mirror_derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@db.example.com/futbold")"

assert_eq "7: multi-host" \
  "futbold" \
  "$(mirror_derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@h1.example.com:5432,h2.example.com:5432/futbold")"

# 8: KNOWN LIMITATION, trailing slash — the sed's greedy .*/ finds nothing after the final '/',
# so the whole URL including the userinfo is returned unchanged. What an operator would
# actually see: the type-to-confirm prompt would print the connection userinfo (here synthetic,
# so safe) to the terminal. Today's unmodified behavior, frozen not fixed; plan 77-04 files a
# follow-up todo.
TRAILING_SLASH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold/"
assert_eq "8: KNOWN LIMITATION - trailing slash returns the whole URL incl. userinfo" \
  "${TRAILING_SLASH_URL}" \
  "$(mirror_derive_target_db "${TRAILING_SLASH_URL}")"

# 9: KNOWN LIMITATION, no path segment — returns the authority including the userinfo. Same
# operator-facing consequence as case 8: the prompt would print the userinfo. Frozen, not fixed.
NO_PATH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432"
assert_eq "9: KNOWN LIMITATION - no path segment returns authority incl. userinfo" \
  "${SYN_USER}:${SYN_PW}@db.example.com:5432" \
  "$(mirror_derive_target_db "${NO_PATH_URL}")"

# 10: KNOWN LIMITATION, a slash inside a ?query value hijacks the derivation. What an operator
# would actually see: the name they are asked to type ("x") diverges from the database libpq
# will really connect to ("futbold") — the query string is never sent to the server as a path
# component. Frozen, not fixed; this is the sharpest of the three limitations recorded here.
QUERY_SLASH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?host=evil.example.com/x"
assert_eq "10: KNOWN LIMITATION - slash inside ?query value hijacks the derived name" \
  "x" \
  "$(mirror_derive_target_db "${QUERY_SLASH_URL}")"

# ── Typed-name comparison (Task 2 Part B) ────────────────────────────────────────
# Mirrors db-import-railway.sh:38-50 exactly (prompt, read, compare, abort). Plan 77-03 deletes
# this mirror and re-points these same assertions at the lib's real confirm_target_db with
# expected values unchanged.
mirror_confirm_target_db() {
  local url="$1"
  local target_db
  target_db="$(mirror_derive_target_db "${url}")"
  echo ""
  echo "To confirm, type the target database name (${target_db}) exactly:"
  read -r -p "Database name: " typed_db
  if [[ "${typed_db}" != "${target_db}" ]]; then
    echo "Aborted: typed database name did not match target (${target_db})."
    exit 1
  fi
}

CONFIRM_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold"

# run_confirm types the given input at the mirror's prompt and captures combined output + exit
# code. A subshell is required because the mirror (and later the real lib function) calls
# `exit 1` on mismatch — the identical hazard documented at
# db-migration.integration.test.sh:347-350; without the subshell that would kill this whole
# suite.
run_confirm() {
  local typed="$1"
  RUN_OUT="$(printf '%s\n' "${typed}" | ( mirror_confirm_target_db "${CONFIRM_URL}" ) 2>&1)" && RUN_RC=0 || RUN_RC=$?
}

echo ""
echo "=== typed-name comparison, mirroring db-import-railway.sh:38-50 (Task 2 Part B) ==="

run_confirm "futbold"
assert_eq "exact match: exit 0" "0" "${RUN_RC}"
assert_contains "exact match: prompt line shown (prompt-visibility contract — a future caller in a command substitution must not swallow this, see T-77-04)" \
  "To confirm, type the target database name (futbold) exactly:" "${RUN_OUT}"

run_confirm "DEFINITELY_WRONG_DB_NAME"
assert_eq "wrong name: exit 1" "1" "${RUN_RC}"
assert_contains "wrong name: abort message" \
  "Aborted: typed database name did not match target (futbold)." "${RUN_OUT}"

run_confirm ""
assert_eq "empty line: exit 1" "1" "${RUN_RC}"
assert_contains "empty line: abort message" \
  "Aborted: typed database name did not match target (futbold)." "${RUN_OUT}"

run_confirm "FUTBOLD"
assert_eq "wrong case (comparison is case-sensitive): exit 1" "1" "${RUN_RC}"
assert_contains "wrong case: abort message" \
  "Aborted: typed database name did not match target (futbold)." "${RUN_OUT}"

run_confirm "fut bold"
assert_eq "embedded space: exit 1" "1" "${RUN_RC}"
assert_contains "embedded space: abort message" \
  "Aborted: typed database name did not match target (futbold)." "${RUN_OUT}"

# KNOWN BEHAVIOR — bash `read` strips leading/trailing IFS whitespace before assignment, so
# "  futbold  " compares equal to "futbold" and the guard passes. Documented behavior, not a
# bug: a future lib rewrite adding explicit trimming or `IFS= read -r` would change this.
run_confirm "  futbold  "
assert_eq "surrounding whitespace: exit 0 (read strips IFS whitespace)" "0" "${RUN_RC}"

# stdin at EOF (</dev/null instead of a piped line). KNOWN BEHAVIOR, and a genuine deviation
# from a naive expectation that the failing `read` aborts the mirror early under
# `set -euo pipefail`: it does NOT. When a command substitution's result is itself the operand
# of a following && / || — exactly the shape of run_confirm's own
# `RUN_OUT=$(...) && RUN_RC=0 || RUN_RC=$?` — bash does not honor errexit for commands executed
# inside that substitution (this is documented POSIX/bash behavior: "the -e setting is ignored
# ... for any command that is part of a command list immediately followed by && or ||", and it
# applies to the nested subshell too, not just the top-level assignment). So the failing `read`
# leaves typed_db empty instead of aborting, the ordinary comparison runs, and the ordinary
# abort message prints — identical output to the empty-line case above. Verified empirically
# against this exact harness shape before writing this assertion.
run_confirm_eof() {
  RUN_OUT="$(( mirror_confirm_target_db "${CONFIRM_URL}" ) </dev/null 2>&1)" && RUN_RC=0 || RUN_RC=$?
}
run_confirm_eof
assert_eq "stdin EOF: non-zero exit" "1" "${RUN_RC}"
assert_contains "stdin EOF: prompt line still shown before the failed read" \
  "To confirm, type the target database name (futbold) exactly:" "${RUN_OUT}"
assert_contains "stdin EOF: falls through to the ordinary abort message (read failure absorbed by the &&/|| context, not aborted by errexit)" \
  "Aborted: typed database name did not match target (futbold)." "${RUN_OUT}"

# ── db-import-cloudsql.sh pre-proxy validation (Task 3 / D-07 part 2) ───────────
# D-06: this block places no fake cloud-sql-proxy and no fake psql on PATH. Every case below
# rejects at db-import-cloudsql.sh lines 10-13 — strictly before the proxy start at line 17 — so
# the script never reaches a network call. D-05: the guard is deliberately NOT reordered ahead
# of the proxy to widen this coverage; the typed-name comparison is proven at library level (the
# matrix above), not through this script end-to-end.

# assert_not_contains is a NEW helper local to this file, not a redefinition of an existing
# _helpers.sh one — _helpers.sh has no inverse of assert_contains, and
# db-migration.integration.test.sh's file-based assert_not_grep must not be imported from there.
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

# run_cloudsql invokes the real, unmodified db-import-cloudsql.sh with an explicitly controlled
# environment and captures combined output + exit code.
#   url_arg — the CLOUDSQL_DATABASE_URL value to export, or the sentinel "__UNSET__" to omit the
#             var entirely (proves the ${VAR:?} guard fires on a genuinely unset var, not just a
#             passed-through empty string).
#   sql_arg — the positional .sql file path, or the sentinel "__OMIT__" to omit it.
run_cloudsql() {
  local url_arg="$1" sql_arg="$2"
  if [[ "${url_arg}" == "__UNSET__" ]]; then
    if [[ "${sql_arg}" == "__OMIT__" ]]; then
      RUN_OUT="$(bash "${SUBJECT_CLOUDSQL}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
    else
      RUN_OUT="$(bash "${SUBJECT_CLOUDSQL}" "${sql_arg}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
    fi
  else
    if [[ "${sql_arg}" == "__OMIT__" ]]; then
      RUN_OUT="$(env CLOUDSQL_DATABASE_URL="${url_arg}" bash "${SUBJECT_CLOUDSQL}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
    else
      RUN_OUT="$(env CLOUDSQL_DATABASE_URL="${url_arg}" bash "${SUBJECT_CLOUDSQL}" "${sql_arg}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
    fi
  fi
}

# Real temporary files, outside the repository working tree (CLAUDE.md scratch-file rule),
# cleaned up on exit.
CT_TMPDIR="$(mktemp -d)"
trap 'rm -rf "${CT_TMPDIR}"' EXIT
VALID_SQL_FILE="${CT_TMPDIR}/valid.sql"
touch "${VALID_SQL_FILE}"
NONEXISTENT_SQL_FILE="${CT_TMPDIR}/does-not-exist.sql"

SYN_CLOUDSQL_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold"

echo ""
echo "=== db-import-cloudsql.sh pre-proxy validation, DB-free, no stubs (Task 3) ==="

# 1. CLOUDSQL_DATABASE_URL unset entirely (not empty-string), valid SQL file passed.
run_cloudsql "__UNSET__" "${VALID_SQL_FILE}"
assert_eq "1: unset CLOUDSQL_DATABASE_URL: non-zero exit" "1" "${RUN_RC}"
assert_contains "1: unset CLOUDSQL_DATABASE_URL: error message" \
  "CLOUDSQL_DATABASE_URL is not set" "${RUN_OUT}"
CASE1_OUT="${RUN_OUT}"

# 2. CLOUDSQL_DATABASE_URL set to the empty string — proves the guard uses ${VAR:?} (fires on
# empty too), not the more permissive ${VAR?} (fires only when unset).
run_cloudsql "" "${VALID_SQL_FILE}"
assert_eq "2: empty-string CLOUDSQL_DATABASE_URL: non-zero exit" "1" "${RUN_RC}"
assert_contains "2: empty-string CLOUDSQL_DATABASE_URL: same error message (proves :? not ?)" \
  "CLOUDSQL_DATABASE_URL is not set" "${RUN_OUT}"
CASE2_OUT="${RUN_OUT}"

# 3. CLOUDSQL_DATABASE_URL set, no positional argument.
run_cloudsql "${SYN_CLOUDSQL_URL}" "__OMIT__"
assert_eq "3: missing positional SQL file argument: non-zero exit" "1" "${RUN_RC}"
assert_contains "3: missing positional SQL file argument: error message" \
  "pass the path to the exported .sql file as the first argument" "${RUN_OUT}"
CASE3_OUT="${RUN_OUT}"

# 4. CLOUDSQL_DATABASE_URL set, positional argument naming a file that does not exist.
run_cloudsql "${SYN_CLOUDSQL_URL}" "${NONEXISTENT_SQL_FILE}"
assert_eq "4: nonexistent SQL file: non-zero exit" "1" "${RUN_RC}"
assert_contains "4: nonexistent SQL file: error message" \
  "Error: file not found:" "${RUN_OUT}"
CASE4_OUT="${RUN_OUT}"

# 5. Negative control: prove all four cases above genuinely stopped before the proxy — none of
# them ever reach the cloud-sql-proxy start (line 17) or the DESTRUCTIVE WARNING banner
# (line 41), which would mean a live network call or a truncation prompt was one step away.
assert_not_contains "1: unset CLOUDSQL_DATABASE_URL: never reaches proxy start" \
  "cloud-sql-proxy failed to start" "${CASE1_OUT}"
assert_not_contains "1: unset CLOUDSQL_DATABASE_URL: never reaches DESTRUCTIVE WARNING" \
  "DESTRUCTIVE WARNING" "${CASE1_OUT}"
assert_not_contains "2: empty-string CLOUDSQL_DATABASE_URL: never reaches proxy start" \
  "cloud-sql-proxy failed to start" "${CASE2_OUT}"
assert_not_contains "2: empty-string CLOUDSQL_DATABASE_URL: never reaches DESTRUCTIVE WARNING" \
  "DESTRUCTIVE WARNING" "${CASE2_OUT}"
assert_not_contains "3: missing positional argument: never reaches proxy start" \
  "cloud-sql-proxy failed to start" "${CASE3_OUT}"
assert_not_contains "3: missing positional argument: never reaches DESTRUCTIVE WARNING" \
  "DESTRUCTIVE WARNING" "${CASE3_OUT}"
assert_not_contains "4: nonexistent SQL file: never reaches proxy start" \
  "cloud-sql-proxy failed to start" "${CASE4_OUT}"
assert_not_contains "4: nonexistent SQL file: never reaches DESTRUCTIVE WARNING" \
  "DESTRUCTIVE WARNING" "${CASE4_OUT}"

echo ""
echo "==================================================="
print_results
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
