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
# Per D-08 (the phase's wave-1/wave-2 boundary), this suite was originally written against local
# mirrors of the exact inline seds shipped in scripts/db-import-railway.sh and
# scripts/db-import-cloudsql.sh, before scripts/lib/confirm-target.sh existed. As of plan 77-03
# this suite sources scripts/lib/confirm-target.sh directly instead of mirroring it — every
# expected value below was written and passing against the importers' inline seds before the
# library existed, so their survival across this re-point IS the extraction's behavior-identity
# proof (D-08). If a value had to move to keep the suite green, that would be evidence the
# extraction changed behavior, not a passing refactor.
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

# ── Subject library ───────────────────────────────────────────────────────────────
# Source the real, shipped scripts/lib/confirm-target.sh directly — sanitize_db_url,
# derive_target_db and confirm_target_db below are the actual functions both importers call, not
# a local mirror. A missing library is reported as a named test failure rather than a bare bash
# sourcing error.
assert_file_exists "scripts/lib/confirm-target.sh exists (D-12: both importers source it)" "${SUBJECT_LIB}"
source "${SUBJECT_LIB}"
# PG_EXPECTED_MAJOR only (OPS-30): derives the too-new fixture version and the asserted messages.
# Under set -e a missing file aborts the suite loudly.
source "${REPO_ROOT}/scripts/lib/pg-major.sh"

# ── Synthetic constants ──────────────────────────────────────────────────────────
# No real credential or host may ever appear in this file. Hosts used throughout:
# db.example.com / h1.example.com / h2.example.com / 127.0.0.1 (D-13 throwaway-target shape).
SYN_USER="SYNTHETIC_USER"
SYN_PW="SYNTHETIC_PW"

# run_derivation captures a derivation function's combined stdout+stderr and exit code without
# letting a non-zero return abort this suite under `set -euo pipefail`. Unlike run_confirm below
# (which must wrap confirm_target_db in a subshell because it calls `exit` on mismatch),
# sanitize_db_url and derive_target_db only ever `return` -- a bare, unchained command
# substitution is sufficient and safe here.
run_derivation() {
  local fn="$1" url="$2"
  RUN_OUT="$("${fn}" "${url}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
}

# assert_not_contains is a helper local to this file (not a redefinition of anything in
# _helpers.sh, which has no inverse of assert_contains). Defined here, ahead of its first use in
# the golden matrices below, because Task 1's credential-non-leak and abort-message assertions
# need it before its other use further down in the [D-09] structural block.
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

# ── [D-12] Sanctioned expected-value changes ────────────────────────────────────────────────
# Phase 77's D-08 rule still holds: a moved expected value is evidence of a behavior change, and
# an unannounced move is exactly the drift class that rule exists to catch. The four cases below
# moved ON PURPOSE, per OPS-13 and the cited decision ids in CONTEXT.md -- recorded here, in one
# place, before the flips themselves, so a reviewer sees the sanction before the diff:
#
#   - sanitize_db_url case 9   (OPS-13/D-04) — raw slash in password: pass-through → fails closed
#   - derive_target_db case 8  (OPS-13/D-03) — trailing slash: whole URL incl. userinfo → 'futbold'
#   - derive_target_db case 9  (OPS-13/D-02) — no path segment: authority incl. userinfo → fails closed
#   - derive_target_db case 10 (OPS-13/D-03) — ?query-slash hijack: 'x' → 'futbold'
#   - derive_target_db case 10 (OPS-18/D-01/D-04) — connect-time gap closed: 'futbold' → fails
#     closed (supersedes the OPS-13/D-03 entry above for case 10; both flips are real history)
#
# Same case numbers, same input variables (RAW_SLASH_PW_URL, TRAILING_SLASH_URL, NO_PATH_URL,
# QUERY_SLASH_URL) as the pre-hardening version of this file — only the expected values and the
# limitation-framed labels moved to the HARDENED framing. This commit lands with the suite RED at exactly
# these four assertions plus the new coverage below (Task 1); scripts/lib/confirm-target.sh's
# _parse_db_url (D-10, Task 2) is what turns them green.

echo ""
echo "=== sanitize_db_url golden matrix (Task 1) ==="

assert_eq "1: userinfo present, explicit port" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold")"

assert_eq "2: no userinfo (idempotent)" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "postgresql://db.example.com:5432/futbold")"

assert_eq "3: ?query suffix preserved" \
  "postgresql://db.example.com:5432/futbold?sslmode=require" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?sslmode=require")"

assert_eq "4: user without password" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "postgresql://${SYN_USER}@db.example.com:5432/futbold")"

assert_eq "5: no explicit port" \
  "postgresql://db.example.com/futbold" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com/futbold")"

assert_eq "6: multi-host list" \
  "postgresql://h1.example.com:5432,h2.example.com:5432/futbold" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@h1.example.com:5432,h2.example.com:5432/futbold")"

assert_eq "7: percent-encoded slash in password" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:SYN%2FTHETIC_PW@db.example.com:5432/futbold")"

assert_eq "8: D-13 throwaway-target shape" \
  "postgresql://127.0.0.1:5432/futbold_import_test" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@127.0.0.1:5432/futbold_import_test")"

# 9: HARDENED (OPS-13/D-04) - was: a raw (unencoded) slash in the password defeated the
# [^@/]*@ character class, so the userinfo was NOT stripped and the output was identical to the
# input -- a real credential would have printed straight to the terminal. Now: the userinfo
# boundary cannot be trusted once a raw '/' appears where the password is expected, so the
# shared decomposition (_parse_db_url, D-10) refuses to guess and fails closed instead --
# sanitize_db_url inherits this refusal from the same parser derive_target_db uses, rather than
# needing its own fix. See the D-12 sanction block above.
RAW_SLASH_PW="SYN/THETIC_PW"
RAW_SLASH_PW_URL="postgresql://${SYN_USER}:${RAW_SLASH_PW}@db.example.com:5432/futbold"
run_derivation sanitize_db_url "${RAW_SLASH_PW_URL}"
assert_eq "9: HARDENED (OPS-13/D-04) - raw slash in password now fails closed" \
  "1" "${RUN_RC}"
assert_contains "9: HARDENED (OPS-13/D-04) - abort message names the percent-encoding fix" \
  "percent-encode it (%2F)" "${RUN_OUT}"
assert_not_contains "9: HARDENED (OPS-13/D-04) - abort message does not echo the input URL" \
  "${RAW_SLASH_PW_URL}" "${RUN_OUT}"
assert_not_contains "9: HARDENED (OPS-13/D-04) - the synthetic password never leaks into the combined output" \
  "${RAW_SLASH_PW}" "${RUN_OUT}"

echo ""
echo "=== derive_target_db golden matrix (Task 2 Part A) ==="

assert_eq "1: standard shape" \
  "futbold" \
  "$(derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold")"

assert_eq "2: ?query suffix stripped" \
  "futbold" \
  "$(derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?sslmode=require")"

assert_eq "3: multi-param query" \
  "futbold" \
  "$(derive_target_db "postgres://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?a=1&b=2")"

assert_eq "4: D-13 throwaway target" \
  "futbold_import_test" \
  "$(derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@127.0.0.1:5432/futbold_import_test")"

assert_eq "5: no userinfo" \
  "futbold" \
  "$(derive_target_db "postgresql://db.example.com:5432/futbold")"

assert_eq "6: no explicit port" \
  "futbold" \
  "$(derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@db.example.com/futbold")"

assert_eq "7: multi-host" \
  "futbold" \
  "$(derive_target_db "postgresql://${SYN_USER}:${SYN_PW}@h1.example.com:5432,h2.example.com:5432/futbold")"

# 8: HARDENED (OPS-13/D-03) - was: the sed's greedy .*/ found nothing after the final '/', so
# the whole URL including the userinfo was returned unchanged -- an operator would have seen the
# connection userinfo printed straight into the type-to-confirm prompt. Now: a single trailing
# slash is tolerated by the shared decomposition (_parse_db_url, D-10) before the path is read,
# so this derives the correct target 'futbold' like any other well-formed URL. See the D-12
# sanction block above.
TRAILING_SLASH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold/"
assert_eq "8: HARDENED (OPS-13/D-03) - trailing slash derives 'futbold'" \
  "futbold" \
  "$(derive_target_db "${TRAILING_SLASH_URL}")"

# 9: HARDENED (OPS-13/D-02) - was: no path segment at all returned the bare authority,
# including the userinfo -- same operator-facing leak as case 8. Now: D-02 requires an explicit
# database name; a URL with no path segment (and nothing left after stripping one trailing
# slash) fails closed rather than falling back to libpq's own dbname-equals-username default.
NO_PATH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432"
run_derivation derive_target_db "${NO_PATH_URL}"
assert_eq "9: HARDENED (OPS-13/D-02) - no path segment now fails closed" \
  "1" "${RUN_RC}"
assert_contains "9: HARDENED (OPS-13/D-02) - abort message names the missing database name and the fix" \
  "connection URL has no database name; add /<dbname>" "${RUN_OUT}"
assert_not_contains "9: HARDENED (OPS-13/D-02) - abort message does not echo the input URL" \
  "${NO_PATH_URL}" "${RUN_OUT}"

# 10: OPS-18 (D-01/D-03/D-04) - was: after OPS-13/D-03, the query string is stripped before the
# path is read, so derive_target_db correctly returns 'futbold' for this URL even though it
# carries '?host=evil.example.com/x' -- derivation was fixed. But libpq itself HONOURS a
# '?host=' parameter when psql actually connects, so the guard could display 'futbold', take a
# confirmed "yes", and TRUNCATE evil.example.com instead (D-04). Now: any of five libpq
# connection-overriding parameters (host, hostaddr, port, dbname, service) is refused outright
# rather than derived from, closing the connect-time gap OPS-13 left open.
QUERY_SLASH_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?host=evil.example.com/x"
run_derivation derive_target_db "${QUERY_SLASH_URL}"
assert_eq "10: OPS-18 (D-01/D-03) — '?host=' now rejected, no longer derives 'futbold'" "1" "${RUN_RC}"
assert_contains "10: OPS-18 (D-01) — abort names the canonical parameter 'host'" "host" "${RUN_OUT}"
echo "=== OPS-18 (D-01): libpq connection-overriding parameters are rejected ==="
# D-01/D-02: the five libpq connection-overriding keys (any case) plus any percent-encoded key are refused; sslmode et al. still pass through -- production needs them, unlike seed-demo.sh's blanket rejection.
OPS18_BASE="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold"
for q in "host=evil.example.com" "hostaddr=203.0.113.9" "port=6432" "dbname=other" "service=prod" "HoSt=evil.example.com" "SERVICE=prod" "DbName=other" "%68ost=evil.example.com" "host=a&host=b" "sslmode=require&host=evil.example.com"; do
  run_derivation derive_target_db "${OPS18_BASE}?${q}"; assert_eq "OPS-18: '?${q}' rejected (fails closed)" "1" "${RUN_RC}"
done
for q in "sslmode=require" "application_name=futbold" "connect_timeout=10" "a=1&b=2" ""; do
  assert_eq "OPS-18: '?${q}' is not a connection override — derives 'futbold'" "futbold" "$(derive_target_db "${OPS18_BASE}?${q}")"
done

echo ""
echo "=== additional boundary coverage (Task 1: new OPS-13 edge cases) ==="

# The synthetic password never leaks into either derivation's combined output for the raw-slash
# input (case 9 above proves this for sanitize_db_url; this proves the same for
# derive_target_db, since both wrappers delegate to the same shared decomposition and must fail
# identically on the same malformed input).
run_derivation derive_target_db "${RAW_SLASH_PW_URL}"
assert_eq "raw slash in password: derive_target_db also fails closed" "1" "${RUN_RC}"
assert_not_contains "raw slash in password: synthetic password never leaks via derive_target_db either" \
  "${RAW_SLASH_PW}" "${RUN_OUT}"

# Empty-string URL: no scheme at all -- fails closed rather than returning a guessed name.
EMPTY_URL=""
run_derivation derive_target_db "${EMPTY_URL}"
assert_eq "empty-string URL: fails closed" "1" "${RUN_RC}"
assert_contains "empty-string URL: abort message names the missing scheme" \
  "connection URL is missing a scheme" "${RUN_OUT}"

# Scheme-only URL, no authority at all -- fails closed (no path segment can exist).
SCHEME_ONLY_URL="postgresql://"
run_derivation derive_target_db "${SCHEME_ONLY_URL}"
assert_eq "scheme-only URL (no authority): fails closed" "1" "${RUN_RC}"
assert_contains "scheme-only URL (no authority): abort message names the missing database name" \
  "connection URL has no database name" "${RUN_OUT}"

# Path is a lone slash: authority + '/' and nothing after it -- the same D-02 condition as
# NO_PATH_URL above, reached via a different shape (trailing-slash stripping leaves nothing).
EMPTY_PATH_URL="postgresql://db.example.com:5432/"
run_derivation derive_target_db "${EMPTY_PATH_URL}"
assert_eq "path is a lone slash: fails closed" "1" "${RUN_RC}"
assert_contains "path is a lone slash: abort message names the missing database name" \
  "connection URL has no database name" "${RUN_OUT}"

# An unencoded '@' inside the password -- the last-'@'-before-?/# rule (Pattern 1 point 1) still
# finds the correct userinfo/host boundary, so both derivations behave exactly as they would on
# a password with no embedded '@'.
AT_IN_PW_URL="postgresql://${SYN_USER}:SYN@THETIC_PW@db.example.com:5432/futbold"
assert_eq "unencoded '@' in password: derive_target_db still finds 'futbold' (last-@ rule)" \
  "futbold" \
  "$(derive_target_db "${AT_IN_PW_URL}")"
assert_eq "unencoded '@' in password: sanitize_db_url still strips the userinfo" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "${AT_IN_PW_URL}")"

# WR-01/IN-03: an unencoded '@' occurring in the query string -- AFTER the true userinfo/host
# boundary -- must NOT be mistaken for that boundary. The rule (78-02-PLAN.md line 30) is "the
# userinfo/host split takes the last '@' before the first '?' or '#'"; this case puts an '@'
# after the '?', proving the split is bounded to before_query (which strips the query too) and
# not merely before_frag (which only strips the fragment) -- WR-01's regression.
QUERY_AT_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold?application_name=foo@bar"
assert_eq "'@' in query string: derive_target_db does not hijack the userinfo/host split" \
  "futbold" \
  "$(derive_target_db "${QUERY_AT_URL}")"
assert_eq "'@' in query string: sanitize_db_url still strips just the real userinfo" \
  "postgresql://db.example.com:5432/futbold?application_name=foo@bar" \
  "$(sanitize_db_url "${QUERY_AT_URL}")"

# A path segment that is byte-equal to the username -- proves the two are never merged or
# confused; the derived name is the path segment, which happens to equal the username here.
USER_EQ_DB_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/${SYN_USER}"
assert_eq "path segment equals username: derives the path segment, not a fallback to the username" \
  "${SYN_USER}" \
  "$(derive_target_db "${USER_EQ_DB_URL}")"

# %2F (percent-encoded slash) inside the password is an opaque byte sequence, never a path
# separator -- derivation is unaffected and sanitize still strips the userinfo (mirrors the
# existing sanitize case 7, exercised here against derive_target_db too).
PCT_SLASH_DERIVE_URL="postgresql://${SYN_USER}:SYN%2FTHETIC_PW@db.example.com:5432/futbold"
assert_eq "%2F in password: derive_target_db is unaffected, still derives 'futbold'" \
  "futbold" \
  "$(derive_target_db "${PCT_SLASH_DERIVE_URL}")"
assert_eq "%2F in password: sanitize_db_url still strips the userinfo" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "${PCT_SLASH_DERIVE_URL}")"

# ── AR-78-05 / D-09: unencoded '@' in the database-name path segment ────────────
# Previously, a URL whose database-name path segment contained an unencoded '@' (with no query
# string after it) fell through the D-04 raw-slash-in-password branch above and produced a
# misleading message describing a password problem that did not exist -- there was no password at
# all in the bare-shape case. These are ADDED cases (not moved expected values): the [D-12]
# sanction-block convention above does not apply to them. This commit lands with the suite RED at
# exactly these assertions plus the discriminator pin below; scripts/lib/confirm-target.sh's
# _parse_db_url (Task 1's edit) is what turns them green. The documented userinfo/host boundary
# rule ("last '@' before the first '?' or '#'") is untouched -- this only changes which message an
# already-aborting branch emits.

# Bare shape from D-09: no userinfo, unencoded '@' in the database name, no query string.
AT_IN_DBNAME_URL="postgresql://db.example.com:5432/db@name"
run_derivation derive_target_db "${AT_IN_DBNAME_URL}"
assert_eq "D-09: unencoded '@' in database name (bare shape) fails closed" "1" "${RUN_RC}"
assert_contains "D-09: unencoded '@' in database name (bare shape) - abort message names the %40 fix" \
  "percent-encode it (%40)" "${RUN_OUT}"
assert_not_contains "D-09: unencoded '@' in database name (bare shape) - abort message does not echo the input URL" \
  "${AT_IN_DBNAME_URL}" "${RUN_OUT}"

# Same shape with a query string appended -- the boundary rule still lands on the same '@',
# because before_query already strips the query before the userinfo split runs.
AT_IN_DBNAME_QUERY_URL="postgresql://db.example.com:5432/db@name?sslmode=require"
run_derivation derive_target_db "${AT_IN_DBNAME_QUERY_URL}"
assert_eq "D-09: unencoded '@' in database name (with query string) fails closed" "1" "${RUN_RC}"
assert_contains "D-09: unencoded '@' in database name (with query string) - abort message names the %40 fix" \
  "percent-encode it (%40)" "${RUN_OUT}"
assert_not_contains "D-09: unencoded '@' in database name (with query string) - abort message does not echo the input URL" \
  "${AT_IN_DBNAME_QUERY_URL}" "${RUN_OUT}"

# A real userinfo present, plus an unencoded '@' in the database name -- name derivation
# (derive_target_db).
AT_IN_DBNAME_WITH_USERINFO_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/db@name"
run_derivation derive_target_db "${AT_IN_DBNAME_WITH_USERINFO_URL}"
assert_eq "D-09: unencoded '@' in database name (with real userinfo) fails closed via derive_target_db" \
  "1" "${RUN_RC}"
assert_contains "D-09: unencoded '@' in database name (with real userinfo) - abort message names the %40 fix (derive_target_db)" \
  "percent-encode it (%40)" "${RUN_OUT}"
assert_not_contains "D-09: unencoded '@' in database name (with real userinfo) - abort message does not echo the input URL (derive_target_db)" \
  "${AT_IN_DBNAME_WITH_USERINFO_URL}" "${RUN_OUT}"
assert_not_contains "D-09: unencoded '@' in database name (with real userinfo) - synthetic password never leaks (derive_target_db)" \
  "${SYN_PW}" "${RUN_OUT}"

# Same input, through the display derivation (sanitize_db_url) as well as the name derivation
# above -- both wrappers delegate to the same shared decomposition and must fail identically.
run_derivation sanitize_db_url "${AT_IN_DBNAME_WITH_USERINFO_URL}"
assert_eq "D-09: unencoded '@' in database name (with real userinfo) fails closed via sanitize_db_url" \
  "1" "${RUN_RC}"
assert_contains "D-09: unencoded '@' in database name (with real userinfo) - abort message names the %40 fix (sanitize_db_url)" \
  "percent-encode it (%40)" "${RUN_OUT}"
assert_not_contains "D-09: unencoded '@' in database name (with real userinfo) - abort message does not echo the input URL (sanitize_db_url)" \
  "${AT_IN_DBNAME_WITH_USERINFO_URL}" "${RUN_OUT}"
assert_not_contains "D-09: unencoded '@' in database name (with real userinfo) - synthetic password never leaks (sanitize_db_url)" \
  "${SYN_PW}" "${RUN_OUT}"

# Discriminator pin, from the other side: RAW_SLASH_PW_URL (defined above, sanitize_db_url case 9)
# has a genuine raw unencoded '/' in the password, and a real path segment ('futbold') still
# follows the last '@'. This must keep emitting the ORIGINAL raw-slash (%2F) message, never the
# new D-09 (%40) message -- without this pin, a future refactor could collapse both branches into
# the new message and every other assertion in this file would still pass.
run_derivation derive_target_db "${RAW_SLASH_PW_URL}"
assert_eq "D-09 discriminator: raw slash in password (path still follows '@') still fails closed" \
  "1" "${RUN_RC}"
assert_contains "D-09 discriminator: raw slash in password (path still follows '@') still emits the %2F message, not %40" \
  "percent-encode it (%2F)" "${RUN_OUT}"
assert_not_contains "D-09 discriminator: raw slash in password does NOT emit the %40 message" \
  "percent-encode it (%40)" "${RUN_OUT}"

# ── Typed-name comparison (Task 2 Part B) ────────────────────────────────────────
# Exercises the real, sourced confirm_target_db from scripts/lib/confirm-target.sh directly —
# prompt, read, compare, abort. Assertions and expected values below are unchanged from the
# pre-extraction mirror-based version (D-08).
CONFIRM_URL="postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold"

# run_confirm types the given input at the guard's prompt and captures combined output + exit
# code. A subshell is required because confirm_target_db calls `exit 1` on mismatch per D-11 —
# the identical hazard documented beside assert_ephemeral_target's subshell call in
# db-migration.integration.test.sh; without the
# subshell that would kill this whole suite. This is also the CALLER CONTRACT documented at the
# top of scripts/lib/confirm-target.sh: confirm_target_db must be invoked as a bare statement
# inside the subshell, never as the operand of a command substitution — see the [D-09] structural
# block below for the assertions that guard against a caller violating that contract.
run_confirm() {
  local typed="$1"
  RUN_OUT="$(printf '%s\n' "${typed}" | ( confirm_target_db "${CONFIRM_URL}" ) 2>&1)" && RUN_RC=0 || RUN_RC=$?
}

echo ""
echo "=== typed-name comparison, mirroring db-import-railway.sh's [y/N] prompt and confirm_target_db call (Task 2 Part B) ==="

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
  RUN_OUT="$(( confirm_target_db "${CONFIRM_URL}" ) </dev/null 2>&1)" && RUN_RC=0 || RUN_RC=$?
}
run_confirm_eof
assert_eq "stdin EOF: non-zero exit" "1" "${RUN_RC}"
assert_contains "stdin EOF: prompt line still shown before the failed read" \
  "To confirm, type the target database name (futbold) exactly:" "${RUN_OUT}"
assert_contains "stdin EOF: falls through to the ordinary abort message (read failure absorbed by the &&/|| context, not aborted by errexit)" \
  "Aborted: typed database name did not match target (futbold)." "${RUN_OUT}"

# ── AR-01/D-06: end-to-end sentinel propagation proof (Task 1) ──────────────────
# run_confirm_bare invokes confirm_target_db as a BARE STATEMENT in the suite's own shell --
# never wrapped in $(), backticks, or an explicit ( ) subshell -- with stdin fed via input
# redirection from a process substitution, never a pipeline: on this box's bash 3.2 every
# pipeline segment runs in its own subshell, which would defeat the very propagation this proof
# exists to demonstrate. This deliberately runs the guard in the suite's own shell, and it is
# only safe here because the typed name below matches the target: a mismatch would `exit 1` and
# take the whole suite down with it (see confirm_target_db's CALLER CONTRACT at the top of
# scripts/lib/confirm-target.sh).
run_confirm_bare() {
  local typed="$1"
  confirm_target_db "${CONFIRM_URL}" < <(printf '%s\n' "${typed}") >/dev/null 2>&1
}

echo ""
echo "=== AR-01/D-06: sentinel propagation end-to-end (Task 1) ==="

# (a) Bare-statement call with a matching typed name: the sentinel propagates into this shell,
# proving the mechanism doesn't break the success path (RESEARCH Pitfall 1's converse).
CONFIRM_TARGET_DB_OK=""
run_confirm_bare "futbold"
assert_eq "sentinel set after bare-statement call with matching typed name" \
  "1" "${CONFIRM_TARGET_DB_OK}"

# (b) The load-bearing test of this phase: the exact subshell-wrapped form from RESEARCH § Code
# Examples, with a MATCHING typed name -- proves the runtime property the importers'
# danger-site check depends on, which no static text match can establish.
CONFIRM_TARGET_DB_OK=""
( : ; confirm_target_db "${CONFIRM_URL}" ) >/dev/null 2>&1 < <(printf '%s\n' "futbold") || true
assert_eq "sentinel unset after subshell-wrapped call, even on a MATCHING typed name" \
  "" "${CONFIRM_TARGET_DB_OK}"

# ── db-import-cloudsql.sh pre-proxy validation (Task 3 / D-07 part 2) ───────────
# D-06: this block places no fake cloud-sql-proxy and no fake psql on PATH. Every case below
# rejects in db-import-cloudsql.sh's input validation — strictly before the proxy start — so
# the script never reaches a network call. D-05: the guard is deliberately NOT reordered ahead
# of the proxy to widen this coverage; the typed-name comparison is proven at library level (the
# matrix above), not through this script end-to-end.

# assert_not_contains is defined near the top of this file (ahead of its first use in the
# golden matrices) — not redefined here. It is not a redefinition of anything in _helpers.sh
# either, which has no inverse of assert_contains, and
# db-migration.integration.test.sh's file-based assert_not_grep must not be imported from there.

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
# them ever reach the proxy start or the DESTRUCTIVE WARNING banner, which would mean a live
# network call or a truncation prompt was one step away.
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

# ── db-import-cloudsql.sh dump refusals (OPS-30, OPS-31, Phase 145 D-10), DB-free, no stubs ──
# SQL_INSTANCE_CONN is set so the script passes its last input check; the dump refusal must then
# fire BEFORE the proxy start. The value is deliberately not in project:region:instance form, so a
# regression that reached the proxy start could still reach no instance: the installed
# cloud-sql-proxy rejects the name at once, and on a CI runner the binary is absent.
SYN_INSTANCE_CONN="SYNTHETIC_INSTANCE_CONN"

CT_TOO_NEW_VERSION="$((PG_EXPECTED_MAJOR + 2)).1"
CT_TOO_NEW_SQL="${CT_TMPDIR}/too-new.sql"
printf '%s\n' '--' '-- PostgreSQL database dump' '--' '' \
  "-- Dumped from database version ${CT_TOO_NEW_VERSION}" \
  "-- Dumped by pg_dump version ${CT_TOO_NEW_VERSION}" '' \
  'SET transaction_timeout = 0;' > "${CT_TOO_NEW_SQL}"

# A pre-V18 dump whose player_positions block holds zero rows: only the COPY line and the
# terminator. The marker is the COPY line, not its rows.
CT_PRE_V18_SQL="${CT_TMPDIR}/pre-v18-zero-rows.sql"
printf '%s\n' '--' '-- PostgreSQL database dump' '--' '' \
  "-- Dumped from database version ${PG_EXPECTED_MAJOR}.13" \
  "-- Dumped by pg_dump version ${PG_EXPECTED_MAJOR}.13" '' \
  'COPY public.player_positions (player_id, "position") FROM stdin;' '\.' > "${CT_PRE_V18_SQL}"

# run_cloudsql_refusal <sql-file> — the real script, with the instance connection name set.
run_cloudsql_refusal() {
  RUN_OUT="$(env CLOUDSQL_DATABASE_URL="${SYN_CLOUDSQL_URL}" SQL_INSTANCE_CONN="${SYN_INSTANCE_CONN}" \
    bash "${SUBJECT_CLOUDSQL}" "$1" 2>&1)" && RUN_RC=0 || RUN_RC=$?
}

echo ""
echo "=== db-import-cloudsql.sh dump refusals, DB-free, no stubs (OPS-30, OPS-31) ==="

run_cloudsql_refusal "${CT_TOO_NEW_SQL}"
assert_eq "too-new dump: exits 1" "1" "${RUN_RC}"
assert_contains "too-new dump: names the dump version and the expected major" \
  "written by pg_dump ${CT_TOO_NEW_VERSION}, newer than the expected major ${PG_EXPECTED_MAJOR}" "${RUN_OUT}"
assert_not_contains "too-new dump: never reaches proxy start" "cloud-sql-proxy failed to start" "${RUN_OUT}"

run_cloudsql_refusal "${CT_PRE_V18_SQL}"
assert_eq "zero-row pre-V18 dump: exits 1" "1" "${RUN_RC}"
assert_contains "zero-row pre-V18 dump: names the player_positions block" \
  "holds a COPY public.player_positions block" "${RUN_OUT}"
assert_contains "zero-row pre-V18 dump: points to the sed strip in the docs" \
  "Strip the block with the sed command in docs/DB-MIGRATION.md" "${RUN_OUT}"
assert_not_contains "zero-row pre-V18 dump: never reaches proxy start" "cloud-sql-proxy failed to start" "${RUN_OUT}"

# Review IN-01 regression: a dump path starting with '-' must reach grep as a file, not as
# options, so it is refused for the player_positions block, not as "could not search it".
cp "${CT_PRE_V18_SQL}" "${CT_TMPDIR}/-pre-v18.sql"
RUN_OUT="$(cd "${CT_TMPDIR}" && pg_refuse_unloadable_dump "-pre-v18.sql" 2>&1)" && RUN_RC=0 || RUN_RC=$?
assert_contains "dash-leading dump path: refused for the player_positions block" \
  "holds a COPY public.player_positions block" "${RUN_OUT}"

# Zero-byte dump (VALID_SQL_FILE is the empty file touched above): no header to check (D-07).
run_cloudsql_refusal "${VALID_SQL_FILE}"
assert_eq "zero-byte dump: exits 1" "1" "${RUN_RC}"
assert_contains "zero-byte dump: names the missing header and the expected major" \
  "header in its first 20 lines, so it cannot be checked against the expected major ${PG_EXPECTED_MAJOR}" "${RUN_OUT}"
assert_not_contains "zero-byte dump: never reaches proxy start" "cloud-sql-proxy failed to start" "${RUN_OUT}"

# ── [D-09] structural: anti-re-inlining assertions ───────────────────────────────
# Replaces the wave-1 [PROV] provenance block (which only checked that the sed literals
# appeared SOMEWHERE across the importers + lib, tolerant of either pre- or post-extraction
# state). This block is the phase's actual closing proof for OPS-10 ("no copy left in either
# importer"): each importer must source the library and call confirm_target_db as a bare
# statement, and must NOT carry an inline copy of either sed, the prompt, or the abort message.

# assert_not_grep is a NEW helper local to this file (not a redefinition of anything in
# _helpers.sh) — fails when the fixed pattern IS found in the file.
assert_not_grep() {
  local label="$1" pattern="$2" file="$3"
  if grep -qF "${pattern}" "${file}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly found: $(printf '%q' "${pattern}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

# assert_not_grep_re_flat — same contract as assert_not_grep, but the pattern is an extended
# regex AND the file is flattened to a single line (newlines → spaces) before matching, so a
# pattern can span line boundaries.
#
# Both properties are load-bearing, and each was learned the hard way:
#   - regex, not fixed string: `$( confirm_target_db` (space after the paren) and the backtick
#     form are the same bug to bash but contain no literal `$(confirm_target_db` (CR-01,
#     77-REVIEW.md).
#   - flattened, not line-based: grep matches within a line, so `$(` followed by a newline and
#     the call on the next line — an ordinary shape that shfmt and hand-wrapping both produce —
#     slipped through the regex-only fix (T-77-04, 77-SECURITY.md).
# Flattening cannot mask a hit: a single-line occurrence is still a substring after the join.
assert_not_grep_re_flat() {
  local label="$1" pattern="$2" file="$3"
  if tr '\n' ' ' < "${file}" | grep -qE "${pattern}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly matched: $(printf '%q' "${pattern}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

# assert_not_grep_re_code — the code-level counterpart to assert_not_grep_re_flat above: the
# pattern is an extended regex, matched LINE-by-line (not flattened) against the file with every
# full-line comment (`^[[:space:]]*#...`) stripped first. Comment-stripping is load-bearing here:
# this suite's own explanatory comments, and the library's, name the exact tokens these
# assertions match (CONFIRM_TARGET_DB_OK, `local`) by design, so an unfiltered grep could be
# satisfied by prose describing the property instead of code enforcing it.
assert_not_grep_re_code() {
  local label="$1" pattern="$2" file="$3"
  if grep -v '^[[:space:]]*#' "${file}" | grep -qE "${pattern}"; then
    echo "  FAIL: ${label}"
    echo "        unexpectedly matched: $(printf '%q' "${pattern}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

# assert_grep_flat (D-07, Task 3) — the positive counterpart to the negative flattened-file
# helper above: full-line comments are stripped, the remainder is flattened (newlines -> spaces),
# then matched against an extended regex, and the assertion PASSes only when the pattern IS
# found. Comment-stripping is what gives this assertion meaning: both importers explain the
# sentinel in a comment directly above the danger-site check, so an unfiltered match would still
# succeed even after the check itself had been deleted — the prose describing the control would
# satisfy a check meant to prove the control still exists.
assert_grep_flat() {
  local label="$1" pattern="$2" file="$3"
  if grep -v '^[[:space:]]*#' "${file}" | tr '\n' ' ' | grep -qE "${pattern}"; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        expected to match: $(printf '%q' "${pattern}")"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# PARSE_FN_LITERAL (RESEARCH Pitfall 3) — replaces the two wave-1 sed-literal marker variables,
# naming the two sed expressions D-10's shared decomposition removes entirely. The canonical
# implementation artifact both derivations must delegate to, and neither importer may inline, is
# now the _parse_db_url function name rather than either sed pattern.
PARSE_FN_LITERAL="_parse_db_url"

echo ""
echo "=== [D-09] structural: neither importer re-inlines the guard or bypasses its call shape ==="

for SUBJECT_IMPORTER in "${SUBJECT_RAILWAY}" "${SUBJECT_CLOUDSQL}"; do
  IMPORTER_NAME="$(basename "${SUBJECT_IMPORTER}")"

  # Positive: sources the library and calls confirm_target_db as a bare statement.
  assert_grep "${IMPORTER_NAME}: sources scripts/lib/confirm-target.sh" \
    'source "${SCRIPT_DIR}/lib/confirm-target.sh"' "${SUBJECT_IMPORTER}"
  assert_grep "${IMPORTER_NAME}: calls confirm_target_db as a bare statement" \
    'confirm_target_db "' "${SUBJECT_IMPORTER}"

  # Negative: no inline copy of the shared decomposition, the read prompt, or the abort message —
  # the anti-re-inlining teeth (T-77-10). Comment-stripped and compared against 0 exactly (not a
  # lower bound) so this suite's own prose naming the function elsewhere cannot mask a real copy.
  assert_eq "${IMPORTER_NAME}: no inline copy of ${PARSE_FN_LITERAL} (comment-stripped)" "0" \
    "$(grep -v '^[[:space:]]*#' "${SUBJECT_IMPORTER}" | grep -cF "${PARSE_FN_LITERAL}")"
  assert_not_grep "${IMPORTER_NAME}: no inline copy of the typed-name read prompt" \
    'read -r -p "Database name: "' "${SUBJECT_IMPORTER}"
  assert_not_grep "${IMPORTER_NAME}: no inline copy of the abort message" \
    'Aborted: typed database name did not match target' "${SUBJECT_IMPORTER}"

  # Negative: the fail-open call shape (T-77-04). Inside a command substitution nested in
  # another command, confirm_target_db's `exit 1` on mismatch is confined to the subshell and
  # masked by the outer command's own exit 0 — so a destructive
  # `TRUNCATE ... RESTART IDENTITY CASCADE` proceeds even though the operator typed the wrong
  # name. Even in a plain assignment, the substitution swallows the prompt line, so the operator
  # is never told which name to type. This is the single most consequential regression this
  # suite guards against — see scripts/lib/confirm-target.sh's CALLER CONTRACT block.
  # Regex + flattened file: `$( confirm_target_db`, the backtick form, and a newline between the
  # paren and the call are all the same fail-open bug written differently. A grep -qF for
  # '$(confirm_target_db' catches none of them (CR-01); a line-based regex catches the first two
  # but not the third (T-77-04). Matches $( or ` followed by any whitespace, then the call.
  assert_not_grep_re_flat "${IMPORTER_NAME}: does not invoke confirm_target_db inside a command substitution" \
    '(\$\(|`)[[:space:]]*confirm_target_db' "${SUBJECT_IMPORTER}"

  # T-78-06 residual (narrowest reachable form): neither importer may itself assign the AR-01
  # sentinel -- an editor pre-setting CONFIRM_TARGET_DB_OK in the importer would satisfy the
  # danger-site check they are bypassing. This closes only that reachable form; it does not close
  # an edit to the library itself (recorded honestly in 78-01-PLAN.md's threat model, not claimed
  # as total).
  assert_not_grep_re_code "${IMPORTER_NAME}: never assigns the sentinel itself" \
    '^[[:space:]]*(export[[:space:]]+)?CONFIRM_TARGET_DB_OK=' "${SUBJECT_IMPORTER}"

  # D-07 positive half (Task 3): layered ALONGSIDE the existing negative assertions above, which
  # stay exactly as they are (D-08) — not trading one single point of failure for another. These
  # catch the two regression classes a presence-only check misses: the check was deleted, and
  # the check was moved after the danger.
  assert_grep_flat "${IMPORTER_NAME}: sentinel token present on a non-comment line" \
    'CONFIRM_TARGET_DB_OK' "${SUBJECT_IMPORTER}"
  assert_grep_flat "${IMPORTER_NAME}: sentinel check precedes the destructive TRUNCATE" \
    'CONFIRM_TARGET_DB_OK.*TRUNCATE' "${SUBJECT_IMPORTER}"
done

echo ""
echo "=== [D-09] structural: the library owns the parser/messages once each, with no bypass lever ==="

# lib: _parse_db_url is defined exactly once (RESEARCH Pitfall 3) — replaces the two wave-1
# sed-literal-appears-once counts, which stop being meaningful once D-10's shared decomposition
# removes both sed expressions from the library entirely. Matched against the function
# definition's own signature shape (name immediately followed by '() {'), not just any occurrence
# of the bare name, and comment-stripped so explanatory prose naming the function cannot inflate
# the count — compared against 1 exactly, never a lower bound.
assert_eq "lib: ${PARSE_FN_LITERAL} defined exactly once" "1" \
  "$(grep -v '^[[:space:]]*#' "${SUBJECT_LIB}" | grep -cF "${PARSE_FN_LITERAL}() {")"
assert_grep "lib: contains the type-to-confirm prompt text" \
  "To confirm, type the target database name" "${SUBJECT_LIB}"
assert_grep "lib: contains the abort message" \
  "Aborted: typed database name did not match target" "${SUBJECT_LIB}"

# RESEARCH Pitfall 1 (AR-01/D-06, Task 2): `local`-scoping the sentinel silently breaks the
# *success* path -- every legitimate confirmed import would then abort at the new danger-site
# check even though the guard was called correctly, while every existing security assertion
# still passes. Invisible to a reviewer checking only for the F-2 subshell-wrap threat; this
# assertion is the permanent, static half (Task 1's dynamic bare-statement case is the other).
#
# IN-04: anchored to the START of the line (after only leading whitespace) so this can only match
# a genuine `local ... CONFIRM_TARGET_DB_OK` declaration statement, never inline comment prose
# that happens to mention both words -- this file's own annotations on the two real assignments
# below (`CONFIRM_TARGET_DB_OK="" # defensive reset -- not \`local\`, ...` and
# `CONFIRM_TARGET_DB_OK=1 # NOT \`local\` -- ...`) currently pass only because "local" happens to
# follow CONFIRM_TARGET_DB_OK in each trailing comment; an unanchored regex would flip to a false
# FAIL the moment either comment were harmlessly reworded to put "local" first, since a trailing
# (non-full-line) comment isn't stripped by the `grep -v '^[[:space:]]*#'` pass above. Anchoring to
# `^[[:space:]]*local\b` means neither line matches regardless of comment wording, because both
# start with `CONFIRM_TARGET_DB_OK=`, not `local`.
assert_not_grep_re_code "lib: sentinel assignment is never local-scoped (RESEARCH Pitfall 1 / not scoped)" \
  '^[[:space:]]*local\b[^=]*\bCONFIRM_TARGET_DB_OK\b' "${SUBJECT_LIB}"

# D-11: a destructive-action guard ships with no bypass lever — none of these tokens may appear
# anywhere in the library.
assert_not_grep "lib: carries no NO_EXIT bypass" "NO_EXIT" "${SUBJECT_LIB}"
assert_not_grep "lib: carries no SKIP_CONFIRM bypass" "SKIP_CONFIRM" "${SUBJECT_LIB}"
assert_not_grep "lib: carries no _BYPASS lever" "_BYPASS" "${SUBJECT_LIB}"

# ── D-07 teeth proof (Task 3): the ordering assertion above must actually distinguish a correct
# body from a dropped or reordered one — RESEARCH Pattern 3's four synthetic-body outcomes,
# reproduced here as permanent CI assertions rather than trusted by inspection.

# assert_sentinel_precedes_truncate label file expect(pass|fail)
# Applies the identical comment-strip + flatten + match logic used by the ordering assertion
# above to an arbitrary file, then reports a suite-level PASS/FAIL based on whether that outcome
# matches the given expectation. This is the permanent, in-CI teeth proof: three previous
# anti-re-inlining checks in this phase's history each shipped believing they were complete
# because nobody made them demonstrate a failure (CR-01 -> F-1 -> F-2) — this one does.
assert_sentinel_precedes_truncate() {
  local label="$1" file="$2" expect="$3"
  local outcome="fail"
  if grep -v '^[[:space:]]*#' "${file}" | tr '\n' ' ' | grep -qE 'CONFIRM_TARGET_DB_OK.*TRUNCATE'; then
    outcome="pass"
  fi
  if [[ "${outcome}" == "${expect}" ]]; then
    echo "  PASS: ${label} (correctly ${outcome})"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label} (expected ${expect}, got ${outcome})"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}

# Four synthetic importer bodies, using only synthetic placeholders (SYN_USER/SYN_PW,
# db.example.com) in any URL-shaped text — none of these are ever executed, only grepped.
SYNTH_GOOD_BODY='TARGET_DB="$(derive_target_db "${URL}")"
confirm_target_db "${URL}"

# [D-06/D-09] AR-01: fail closed here, at the danger site.
if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then
  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1
fi

psql "${URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
'

SYNTH_DROPPED_BODY='TARGET_DB="$(derive_target_db "${URL}")"
confirm_target_db "${URL}"

psql "${URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
'

SYNTH_REORDERED_BODY='TARGET_DB="$(derive_target_db "${URL}")"
confirm_target_db "${URL}"

psql "${URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

# Regression: sentinel check moved AFTER the destructive step -- too late to help.
if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then
  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1
fi
'

SYNTH_REFORMATTED_BODY='TARGET_DB="$(derive_target_db "${URL}")"
confirm_target_db "${URL}"


if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]
then

  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1

fi

psql "${URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
'

SYNTH_GOOD_FILE="${CT_TMPDIR}/synth-good.sh"
SYNTH_DROPPED_FILE="${CT_TMPDIR}/synth-dropped.sh"
SYNTH_REORDERED_FILE="${CT_TMPDIR}/synth-reordered.sh"
SYNTH_REFORMATTED_FILE="${CT_TMPDIR}/synth-reformatted.sh"

printf '%s' "${SYNTH_GOOD_BODY}" > "${SYNTH_GOOD_FILE}"
printf '%s' "${SYNTH_DROPPED_BODY}" > "${SYNTH_DROPPED_FILE}"
printf '%s' "${SYNTH_REORDERED_BODY}" > "${SYNTH_REORDERED_FILE}"
printf '%s' "${SYNTH_REFORMATTED_BODY}" > "${SYNTH_REFORMATTED_FILE}"

echo ""
echo "=== D-07 teeth proof: assert_sentinel_precedes_truncate against four synthetic bodies (Task 3) ==="

assert_sentinel_precedes_truncate \
  "synthetic GOOD body: ordering check passes" "${SYNTH_GOOD_FILE}" "pass"
assert_sentinel_precedes_truncate \
  "synthetic DROPPED body: ordering check fails (sentinel check missing entirely)" "${SYNTH_DROPPED_FILE}" "fail"
assert_sentinel_precedes_truncate \
  "synthetic REORDERED body: ordering check fails (sentinel check present but after TRUNCATE)" "${SYNTH_REORDERED_FILE}" "fail"
assert_sentinel_precedes_truncate \
  "synthetic REFORMATTED body: ordering check still passes (extra whitespace, different if/then layout)" "${SYNTH_REFORMATTED_FILE}" "pass"

echo ""
echo "=== [D-12] fail-loudly: a lone importer (no lib/ sibling) aborts before any psql or proxy-start call ==="

# Real temporary directories, outside the repository working tree (CLAUDE.md scratch-file
# rule). Cleaned up together with CT_TMPDIR above by a single, updated EXIT trap.
D12_TMPDIR_RAILWAY="$(mktemp -d)"
D12_TMPDIR_CLOUDSQL="$(mktemp -d)"
trap 'rm -rf "${CT_TMPDIR}" "${D12_TMPDIR_RAILWAY}" "${D12_TMPDIR_CLOUDSQL}"' EXIT

cp "${SUBJECT_RAILWAY}" "${D12_TMPDIR_RAILWAY}/db-import-railway.sh"
cp "${SUBJECT_CLOUDSQL}" "${D12_TMPDIR_CLOUDSQL}/db-import-cloudsql.sh"

D12_RAILWAY_SQL="$(mktemp)"
D12_CLOUDSQL_SQL="$(mktemp)"

D12_OUT_RAILWAY="$(env RAILWAY_DATABASE_URL="${SYN_CLOUDSQL_URL}" bash "${D12_TMPDIR_RAILWAY}/db-import-railway.sh" "${D12_RAILWAY_SQL}" 2>&1)" && D12_RC_RAILWAY=0 || D12_RC_RAILWAY=$?
D12_OUT_CLOUDSQL="$(env CLOUDSQL_DATABASE_URL="${SYN_CLOUDSQL_URL}" bash "${D12_TMPDIR_CLOUDSQL}/db-import-cloudsql.sh" "${D12_CLOUDSQL_SQL}" 2>&1)" && D12_RC_CLOUDSQL=0 || D12_RC_CLOUDSQL=$?

rm -f "${D12_RAILWAY_SQL}" "${D12_CLOUDSQL_SQL}"

assert_eq "railway: lone copy (no lib/ sibling) exits non-zero" "1" "${D12_RC_RAILWAY}"
assert_contains "railway: abort output cites confirm-target.sh" "confirm-target.sh" "${D12_OUT_RAILWAY}"
assert_not_contains "railway: aborts before reaching the DESTRUCTIVE WARNING banner" \
  "DESTRUCTIVE WARNING" "${D12_OUT_RAILWAY}"

assert_eq "cloudsql: lone copy (no lib/ sibling) exits non-zero" "1" "${D12_RC_CLOUDSQL}"
assert_contains "cloudsql: abort output cites confirm-target.sh" "confirm-target.sh" "${D12_OUT_CLOUDSQL}"
assert_not_contains "cloudsql: aborts before reaching the DESTRUCTIVE WARNING banner" \
  "DESTRUCTIVE WARNING" "${D12_OUT_CLOUDSQL}"

# OPS-18 / R-86-01-a: derive_target_db must precede the first real psql call (comment-excluded),
# in both importers -- validation before any connection opens.
first_line() { grep -vn '^[[:space:]]*#' "$1" | grep -m1 "$2" | cut -d: -f1; }
for f in "${SUBJECT_RAILWAY}" "${SUBJECT_CLOUDSQL}"; do
  d="$(first_line "$f" 'derive_target_db')"; p="$(first_line "$f" 'psql ')"
  assert_eq "$(basename "$f"): derive_target_db precedes first psql call" "1" "$([[ "$d" -lt "$p" ]] && echo 1 || echo 0)"
done

# OPS-30, OPS-31, D-04: in db-import-cloudsql.sh the dump refusal call precedes the proxy start
# (comment-excluded). A missing call must read as a counted FAIL, not abort the suite under
# set -e (hence `|| true`), and the first value is guarded non-empty so it cannot pass as line 0.
r="$(first_line "${SUBJECT_CLOUDSQL}" 'pg_refuse_unloadable_dump' || true)"; p="$(first_line "${SUBJECT_CLOUDSQL}" 'cloud-sql-proxy "' || true)"
assert_eq "db-import-cloudsql.sh: dump refusal call precedes the cloud-sql-proxy start" "1" \
  "$([[ -n "$r" && -n "$p" && "$r" -lt "$p" ]] && echo 1 || echo 0)"

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "confirm-target.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
