#!/usr/bin/env bash
set -euo pipefail

# seed-demo.test.sh — DB-free validation for scripts/seed-demo.sh and scripts/seed-demo.sql.
#
# Every case in this file rejects (or asserts static content) BEFORE any database connection
# is attempted, so no Postgres/Docker is required. This mirrors the guard-testing shape of
# Phase 74's db-migration.integration.test.sh (assert_ephemeral_target pattern), scaled down to
# a DB-free suite because scripts/seed-demo.sh's guard_url() rejects wrong targets purely by
# string inspection, ahead of any psql invocation.
#
# GAP 1 — guard_url() rejection matrix (query-string override, multi-host, wrong dbname,
#         non-localhost host; applied to both DEMO_DATABASE_URL and DEMO_ADMIN_URL).
# GAP 2 — DOC-11 positive assertion: the seed's synthetic roster + opponents, without ever
#         naming a real person (no denylist).
# GAP 3 — DOC-10/DOC-12 asset existence + README wiring, including a broken-image-link guard.
#
# Never modifies scripts/seed-demo.sh, scripts/seed-demo.sql, README.md or docs/images/ — all
# are read-only subjects.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/seed-demo.sh"
SEED_SQL="${REPO_ROOT}/scripts/seed-demo.sql"
README="${REPO_ROOT}/README.md"

source "${SCRIPT_DIR}/_helpers.sh"

# ── Env hygiene ──────────────────────────────────────────────────────────────────
# Never let an operator's ambient DEMO_* / PG* env vars leak into a test invocation —
# every case below sets its own env explicitly via `env VAR=... bash "${SUBJECT}"`.
unset DEMO_DATABASE_URL DEMO_ADMIN_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE 2>/dev/null || true

# run_guard DEMO_DATABASE_URL_value DEMO_ADMIN_URL_value
# Invokes seed-demo.sh with exactly the two DEMO_* vars given (both required — the script
# reads both before any guard check completes) and captures combined stdout+stderr and the
# exit code into RUN_OUT / RUN_RC. Never touches a real database: every value used below is
# constructed so the guard rejects before section 3 ("create database") ever runs psql.
run_guard() {
  local db_url="$1" admin_url="$2"
  RUN_OUT="$(env DEMO_DATABASE_URL="${db_url}" DEMO_ADMIN_URL="${admin_url}" bash "${SUBJECT}" 2>&1)" && RUN_RC=0 || RUN_RC=$?
}

DEFAULT_ADMIN_URL="postgresql://futbold:futbold@localhost:5432/postgres"
DEFAULT_DB_URL="postgresql://futbold:futbold@localhost:5432/futbold_demo"

echo ""
echo "=== seed-demo.sh guard_url() DB-free rejection matrix (GAP 1) ==="

# --- a. Query-string override on DEMO_DATABASE_URL ------------------------------
echo ""
echo "[GAP1a] Query-string override (?host=) is rejected"
run_guard "postgresql://futbold:futbold@localhost:5432/futbold_demo?host=evil.example.com" "${DEFAULT_ADMIN_URL}"
assert_eq "DEMO_DATABASE_URL with ?host= exits 1" "1" "${RUN_RC}"
assert_contains "rejection message cites the query-string reason (not an incidental failure)" \
  "contains a query string" "${RUN_OUT}"

echo ""
echo "[GAP1a] Query-string override (?dbname=) is rejected"
run_guard "postgresql://futbold:futbold@localhost:5432/futbold_demo?dbname=futbold" "${DEFAULT_ADMIN_URL}"
assert_eq "DEMO_DATABASE_URL with ?dbname= exits 1" "1" "${RUN_RC}"
assert_contains "rejection message cites the query-string reason (not an incidental failure)" \
  "contains a query string" "${RUN_OUT}"

# --- b. Multi-host (comma-separated) URL ----------------------------------------
echo ""
echo "[GAP1b] Multi-host failover list is rejected"
run_guard "postgresql://futbold:futbold@localhost:5432,evil.example.com:5432/futbold_demo" "${DEFAULT_ADMIN_URL}"
assert_eq "DEMO_DATABASE_URL with comma-separated hosts exits 1" "1" "${RUN_RC}"
assert_contains "rejection message cites the multi-host reason (not an incidental failure)" \
  "multi-host failover list" "${RUN_OUT}"

# --- c. Database-name allowlist on DEMO_DATABASE_URL ----------------------------
# The real local dev database name — proves the guard aborts BEFORE reaching it.
echo ""
echo "[GAP1c] Wrong database name (the real local dev DB, futbold) is rejected"
run_guard "postgresql://futbold:futbold@localhost:5432/futbold" "${DEFAULT_ADMIN_URL}"
assert_eq "DEMO_DATABASE_URL naming 'futbold' (not futbold_demo) exits 1" "1" "${RUN_RC}"
assert_contains "rejection message cites the dbname reason (not an incidental failure)" \
  "database name is 'futbold', not 'futbold_demo'" "${RUN_OUT}"

echo ""
echo "[GAP1c] A differently-named non-demo database is rejected"
run_guard "postgresql://futbold:futbold@localhost:5432/some_other_db" "${DEFAULT_ADMIN_URL}"
assert_eq "DEMO_DATABASE_URL naming 'some_other_db' exits 1" "1" "${RUN_RC}"
assert_contains "rejection message cites the dbname reason (not an incidental failure)" \
  "database name is 'some_other_db', not 'futbold_demo'" "${RUN_OUT}"

# --- Non-localhost host on DEMO_DATABASE_URL ------------------------------------
echo ""
echo "[GAP1] Non-localhost host is rejected"
run_guard "postgresql://futbold:futbold@db.example.com:5432/futbold_demo" "${DEFAULT_ADMIN_URL}"
assert_eq "DEMO_DATABASE_URL with a remote host exits 1" "1" "${RUN_RC}"
assert_contains "rejection message cites the host reason (not an incidental failure)" \
  "not localhost/127.0.0.1/::1" "${RUN_OUT}"

# --- Same guard_url() applied to DEMO_ADMIN_URL, not just DEMO_DATABASE_URL -----
# DEMO_DATABASE_URL is set to a value that passes ITS OWN guard (localhost + futbold_demo) so
# that whatever rejects here can only be the DEMO_ADMIN_URL check — proving the admin URL is
# independently guarded rather than the database-url check merely re-firing. Since guard_url()
# aborts (via `set -e` on the failing command substitution) before section 3 ever runs a
# psql call, this never risks a live connection either.
echo ""
echo "[GAP1] DEMO_ADMIN_URL with a remote host is rejected (same guard, not just DEMO_DATABASE_URL)"
run_guard "${DEFAULT_DB_URL}" "postgresql://futbold:futbold@evil.example.com:5432/postgres"
assert_eq "DEMO_ADMIN_URL with a remote host exits 1" "1" "${RUN_RC}"
assert_contains "rejection message names DEMO_ADMIN_URL specifically" \
  "DEMO_ADMIN_URL host is 'evil.example.com'" "${RUN_OUT}"

echo ""
echo "[GAP1] DEMO_ADMIN_URL with a multi-host failover list is rejected"
run_guard "${DEFAULT_DB_URL}" "postgresql://futbold:futbold@localhost:5432,evil.example.com:5432/postgres"
assert_eq "DEMO_ADMIN_URL with comma-separated hosts exits 1" "1" "${RUN_RC}"
assert_contains "rejection message names DEMO_ADMIN_URL specifically" \
  "DEMO_ADMIN_URL specifies a multi-host failover list" "${RUN_OUT}"

echo ""
echo "[GAP1] DEMO_ADMIN_URL with a query-string override is rejected"
run_guard "${DEFAULT_DB_URL}" "postgresql://futbold:futbold@localhost:5432/postgres?host=evil.example.com"
assert_eq "DEMO_ADMIN_URL with ?host= exits 1" "1" "${RUN_RC}"
assert_contains "rejection message names DEMO_ADMIN_URL specifically" \
  "DEMO_ADMIN_URL contains a query string" "${RUN_OUT}"

# ── GAP 2 — DOC-11 synthetic-roster positive assertion (no denylist) ────────────
# A denylist grepping for the real players' names would require committing those names (a
# minor's real name) into the repo and into git history — the exact leak DOC-11 exists to
# prevent. Instead: assert the seed contains EXACTLY the known synthetic roster/opponents and
# assert the roster size, so a real-data swap-back (silent name change, or an addition) trips
# either a missing expected name or a changed total count.
echo ""
echo "=== scripts/seed-demo.sql synthetic-data regression guard (GAP 2 / DOC-11) ==="

assert_file_exists "seed-demo.sql exists" "${SEED_SQL}"

# 19 synthetic players: the 13 from the Plan 73-01 roster table plus 6 inactive added in Phase 134.
declare -a EXPECTED_PLAYERS=(
  "Owen Marsh" "Theo Blackwood" "Adrian Vale" "Milo Hartley" "Caspian Reeve"
  "Silas Orwin" "Rowan Pike" "Elias Thorn" "Nico Brandt" "Jasper Quinn"
  "Felix Amory" "Otto Lindqvist" "Dorian Wells"
  "Leander Calloway" "Quentin Sterling" "Ambrose Fairley" "Lorcan Kettle" "Evander Wren"
  "Thaddeus Merrow"
)
for name in "${EXPECTED_PLAYERS[@]}"; do
  assert_contains "seed-demo.sql contains synthetic player '${name}'" "'${name}'" "$(cat "${SEED_SQL}")"
done

# Roster size: exactly 19 single-quoted player names in the INSERT INTO players values list.
# Guards against a silent addition/removal of a seeded player going unnoticed.
ACTUAL_PLAYER_ROW_COUNT="$(awk '/INSERT INTO players/,/;/' "${SEED_SQL}" | grep -cE "^\([0-9]+,")"
assert_eq "exactly 19 seeded players (roster-size regression guard)" "19" "${ACTUAL_PLAYER_ROW_COUNT}"

# 5 synthetic opponents named in the Plan 73-01 match table.
declare -a EXPECTED_OPPONENTS=(
  "Ashcombe Athletic" "Northgate Rovers" "Kestrel Park United" "Milbrook Wanderers" "Harborview SC"
)
for name in "${EXPECTED_OPPONENTS[@]}"; do
  assert_contains "seed-demo.sql contains synthetic opponent '${name}'" "'${name}'" "$(cat "${SEED_SQL}")"
done

ACTUAL_MATCH_ROW_COUNT="$(awk '/INSERT INTO matches/,/;/' "${SEED_SQL}" | grep -cE "^\([0-9]+,")"
assert_eq "exactly 5 seeded matches (opponent-count regression guard)" "5" "${ACTUAL_MATCH_ROW_COUNT}"

# ── GAP 3 — DOC-10/DOC-12 asset existence + README wiring (automatable portion only) ──
echo ""
echo "=== README screenshot asset existence + wiring (GAP 3 / DOC-10, DOC-12) ==="

declare -a EXPECTED_IMAGES=(
  "docs/images/roster.png"
  "docs/images/global-stats.png"
  "docs/images/player-card.png"
  "docs/images/match-view.png"
)

for img in "${EXPECTED_IMAGES[@]}"; do
  assert_file_exists "${img} exists on disk" "${REPO_ROOT}/${img}"
  assert_grep "README.md references ${img}" "${img}" "${README}"
done

# Broken-image-link guard: every docs/images/*.png path referenced from README.md must exist
# on disk. This is deliberately the inverse direction of the loop above (README -> disk) so it
# also catches a reference to an image that was never captured, not just a captured image that
# was never wired in.
README_IMAGE_REFS="$(grep -oE 'docs/images/[A-Za-z0-9_-]+\.png' "${README}" | sort -u)"
BROKEN_REFS=0
while IFS= read -r ref; do
  [[ -z "${ref}" ]] && continue
  if [[ ! -f "${REPO_ROOT}/${ref}" ]]; then
    echo "  Broken reference found: ${ref}"
    BROKEN_REFS=$((BROKEN_REFS + 1))
  fi
done <<< "${README_IMAGE_REFS}"
assert_eq "no README docs/images/*.png reference is broken (file missing on disk)" "0" "${BROKEN_REFS}"

echo ""
echo "=== every id-seeded table has its sequence reset (GAP 4 / CR-01) ==="

# CR-01 (90-07-SUMMARY): team_standings was missed when the other five setval() lines were
# written — an accident-class regression, not a spelling. The table list below is DERIVED from
# the seed SQL itself (every `INSERT INTO <table> (id, ...` with id as the first column), never
# hardcoded, so a seventh id-seeded table added later is caught here too, not just the six known
# today.
ID_SEEDED_TABLES=()
while IFS= read -r table; do
  [[ -z "${table}" ]] && continue
  ID_SEEDED_TABLES+=("${table}")
done < <(grep -oE "INSERT INTO [a-z_]+ \(id," "${SEED_SQL}" | awk '{print $3}' | sort -u)

assert_eq "at least one id-seeded INSERT INTO statement found (derivation sanity check)" \
  "1" "$(( ${#ID_SEEDED_TABLES[@]} > 0 ? 1 : 0 ))"

for table in "${ID_SEEDED_TABLES[@]}"; do
  assert_grep "setval(pg_get_serial_sequence('${table}', 'id')) resets ${table}'s sequence" \
    "setval(pg_get_serial_sequence('${table}', 'id')" "${SEED_SQL}"
done

echo ""
echo "==================================================="
print_results
verify_own_assertion_count "seed-demo.test.sh"
echo ""

if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
