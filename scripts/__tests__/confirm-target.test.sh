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
echo "==================================================="
print_results
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
