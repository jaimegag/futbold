#!/usr/bin/env bash
set -euo pipefail

# db-migration.integration.test.sh
#
# Drives the real, unmodified db-export-railway.sh, db-import-railway.sh, and
# db-import-local.sh (D-01) against a throwaway postgres:16 container on a
# fixed, non-default host port so the "can never touch a real dev/prod
# database" property of SC-1 is visible on inspection, not derived at runtime.
#
# The Cloud SQL export/import pair (db-export-cloudsql.sh / db-import-cloudsql.sh)
# is deliberately NOT exercised here: both shell out to `cloud-sql-proxy`, which
# cannot run in CI. Their TRUNCATE / type-to-confirm / psql -f import body is
# identical to the Railway pair, so it is covered indirectly; the cloud-sql-proxy
# invocation itself is verified manually only (D-02, mirrored in the
# "## Test Coverage" section of docs/DB-MIGRATION.md).
#
# This suite does NOT own CI-wiring assertions. The static [D-08]/GAP-1/GAP-2
# checks against the two workflow files moved to scripts/__tests__/ci-wiring.test.sh
# (D-05, Phase 80) — that suite is DB-free and runs its full assertion set on every
# local invocation, unlike this suite, which exits 0 without Docker before reaching
# anything below. This file keeps only the D-06 anti-circularity backstop: an
# assertion that ci-wiring.test.sh is itself invoked by both workflows.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"
# PG_EXPECTED_MAJOR (OPS-30): derives the too-new fixture version and the asserted message.
source "${REPO_ROOT}/scripts/lib/pg-major.sh"

# ── Constants — isolation properties legible on inspection ──────────────────────
readonly HOST_PORT=55432
readonly CONTAINER_NAME="futbold-dbmigr-test-pg"
readonly NETWORK_NAME="futbold-dbmigr-test-net"
readonly PG_IMAGE="postgres:16"
readonly FLYWAY_IMAGE="flyway/flyway"
readonly DB_USER="futbold"
readonly DB_PASS="futbold"
readonly SOURCE_DB="futbold_migr_source"
readonly TARGET_DB="futbold_migr_target"
readonly EPHEMERAL_MARKER="futbold-ephemeral-test-db"
readonly MIGRATIONS_DIR="${REPO_ROOT}/backend/src/main/resources/db/migration"

readonly SUBJECT_EXPORT="${REPO_ROOT}/scripts/db-export-railway.sh"
readonly SUBJECT_IMPORT_RAILWAY="${REPO_ROOT}/scripts/db-import-railway.sh"
readonly SUBJECT_IMPORT_LOCAL="${REPO_ROOT}/scripts/db-import-local.sh"

# ── Env hygiene (T-74-01 mitigation) ─────────────────────────────────────────────
# Never let an operator's real exported DB URLs redirect a destructive script under
# test at a real database. Every later invocation supplies its URL explicitly via
# `env VAR=... bash <script>`, so these ambient values — if any are exported in the
# calling shell — can never be picked up.
unset RAILWAY_DATABASE_URL LOCAL_DATABASE_URL DATABASE_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE 2>/dev/null || true

# ── Preflight 1 — client tools (D-10) ────────────────────────────────────────────
# The scripts under test invoke the HOST psql/pg_dump directly — running them via
# `docker exec` would not test the scripts as written.
# The client major must be PG_EXPECTED_MAJOR (scripts/lib/pg-major.sh), the same as the
# postgres:16 container: a newer pg_dump writes SQL a 16 server rejects. This preflight checks
# presence first, then the major (TEST-30), and runs before the Docker check so a wrong client
# fails without Docker and before any container starts.
if ! command -v psql >/dev/null 2>&1 || ! command -v pg_dump >/dev/null 2>&1; then
  echo "Error: psql and pg_dump must be installed and on PATH." >&2
  echo "The scripts under test call the host psql/pg_dump binaries directly." >&2
  echo "  brew install postgresql@16            # macOS" >&2
  echo "  apt-get install -y postgresql-client-16   # Debian/Ubuntu, from the PostgreSQL apt repository (major 16, like the server)" >&2
  exit 1
fi
if ! pg_require_client_majors; then
  echo "The scripts under test call the host psql and pg_dump directly, and a pg_dump newer than the postgres:16 container writes SQL that the server rejects." >&2
  echo "  brew install postgresql@16            # macOS" >&2
  echo "  apt-get install -y postgresql-client-16   # Debian/Ubuntu, from the PostgreSQL apt repository (major 16, like the server)" >&2
  exit 1
fi

# ── Preflight 2 — Docker (D-09) ──────────────────────────────────────────────────
# Skip locally without Docker; hard-fail in CI so the CI leg can never silently no-op.
if ! docker info >/dev/null 2>&1; then
  if [[ "${CI:-}" == "true" ]]; then
    echo "Error: Docker is required in CI but 'docker info' failed." >&2
    exit 1
  fi
  echo "SKIPPED: Docker is not available locally — db-migration integration test skipped." >&2
  exit 0
fi

# ── Preflight 3 — port 55432 must be free ────────────────────────────────────────
# Remove any stale container of our own name first (tolerating absence), then prove
# nothing else is listening on the port. This is a hard abort, not a counted FAIL —
# proceeding would risk pointing a later TRUNCATE at an unknown database.
docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true

if (exec 3<>"/dev/tcp/127.0.0.1/55432") 2>/dev/null; then
  exec 3>&- 3<&- 2>/dev/null || true
  echo "Error: port 55432 is already in use by something other than this test's own container." >&2
  echo "Refusing to proceed — this test cannot prove what is listening there, and a later" >&2
  echo "step will run a destructive TRUNCATE against 127.0.0.1:55432." >&2
  exit 1
fi

# ── CI wiring assertions (D-06) — anti-circularity backstop ──────────────────────
# ci-wiring.test.sh cannot assert its own CI presence — deleting its CI step would
# silence the self-assertion too. Asserting it from this sibling suite means deleting
# the ci-wiring CI step makes THIS suite fail loudly instead (mirrors Phase 77's
# GAP-1 reasoning verbatim).
#
# These two asserts land AFTER the Docker preflights above, which exit 0 locally
# without Docker — so this backstop is CI-effective but locally skippable. That is
# acceptable: it is the anti-circularity backstop, not the primary gate (the primary
# gate is ci-wiring.test.sh's own D-07(1) enumeration, which is DB-free and always
# runs). Moving these two asserts above the preflight would re-create the very
# structure D-05 dismantled — static wiring checks gated behind Docker.
assert_grep "[D-06] ci-railway.yml test-scripts job invokes the CI-wiring test" \
  "bash scripts/__tests__/ci-wiring.test.sh" "${REPO_ROOT}/.github/workflows/ci-railway.yml"
assert_grep "[D-06] ci-cloudrun.yml test-scripts job invokes the CI-wiring test" \
  "bash scripts/__tests__/ci-wiring.test.sh" "${REPO_ROOT}/.github/workflows/ci-cloudrun.yml"

# ── Workdir + cleanup trap (D-07) — installed BEFORE any container/network exists ──
WORKDIR="$(mktemp -d)"

cleanup() {
  docker rm -f "${CONTAINER_NAME}" >/dev/null 2>&1 || true
  docker network rm "${NETWORK_NAME}" >/dev/null 2>&1 || true
  rm -rf "${WORKDIR}" || true
}
trap cleanup EXIT INT TERM

# ── Container start (D-07) ───────────────────────────────────────────────────────
# A user-defined network is required, not incidental: the flyway/flyway container
# (Task 2) reaches Postgres by container-name DNS (${CONTAINER_NAME}:5432), which
# behaves identically on macOS Docker Desktop and Linux CI runners — localhost and
# host.docker.internal do not.
docker network create "${NETWORK_NAME}" >/dev/null
# Docker port-forwarding NATs the connection, so a Postgres server inside the
# container sees the connecting socket's local address on the container's own
# bridge-network subnet, not 127.0.0.1 — this subnet is randomly assigned by
# Docker per network at creation time, so it is itself a strong ephemeral-target
# signal (see assert_ephemeral_target below).
NETWORK_SUBNET="$(docker network inspect "${NETWORK_NAME}" --format '{{ (index .IPAM.Config 0).Subnet }}')"

docker run --rm -d \
  --name "${CONTAINER_NAME}" \
  --network "${NETWORK_NAME}" \
  -p 55432:5432 \
  -e POSTGRES_DB="${SOURCE_DB}" \
  -e POSTGRES_USER="${DB_USER}" \
  -e POSTGRES_PASSWORD="${DB_PASS}" \
  "${PG_IMAGE}" >/dev/null

# ── Readiness poll ────────────────────────────────────────────────────────────────
READY=0
for _ in $(seq 1 45); do
  if pg_isready -h 127.0.0.1 -p 55432 -U "${DB_USER}" -d "${SOURCE_DB}" >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 1
done

if [[ "${READY}" -ne 1 ]]; then
  echo "Error: ${PG_IMAGE} container did not become ready within 45s. Last container logs:" >&2
  docker logs "${CONTAINER_NAME}" 2>&1 | tail -n 40 >&2 || true
  exit 1
fi

echo "[SC-1] Container ${CONTAINER_NAME} ready on 127.0.0.1:${HOST_PORT} (network ${NETWORK_NAME})"

# ── Connection URLs ───────────────────────────────────────────────────────────────
# db-import-railway.sh derives the name an operator must type from the URL path
# segment, so TARGET_URL pointing at futbold_migr_target is what makes plan
# 74-04's type-to-confirm scenario work without hardcoding anything.
readonly SOURCE_URL="postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:55432/${SOURCE_DB}"
readonly TARGET_URL="postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:55432/${TARGET_DB}"

# mask_url <url> — password-safe display: strip userinfo the same way the prod
# importers do before ever echoing a connection target. SOURCE_URL/TARGET_URL are
# never echoed raw.
mask_url() {
  printf '%s' "$1" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#'
}

# ── Second database (D-06) ────────────────────────────────────────────────────────
# One container hosts two independently Flyway-migrated databases; the differing
# name is exactly what the type-to-confirm guard (plan 74-04) keys off.
psql "${SOURCE_URL}" -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${TARGET_DB} OWNER ${DB_USER};" >/dev/null

# ── Flyway migration of both databases (D-04) ─────────────────────────────────────
# The flyway/flyway image mounts the real migrations directory and runs `migrate`,
# giving genuine version ordering, checksums, and a real flyway_schema_history
# table — so the exporters' --exclude-table=flyway_schema_history flag is actually
# exercised later. backend/pom.xml is never touched. Reaches Postgres by
# container-name DNS on the private network — never localhost/host.docker.internal,
# which behave differently on macOS Docker Desktop vs Linux CI runners.
for db in "${SOURCE_DB}" "${TARGET_DB}"; do
  docker run --rm \
    --network "${NETWORK_NAME}" \
    -v "${MIGRATIONS_DIR}:/flyway/sql" \
    "${FLYWAY_IMAGE}" \
    "-url=jdbc:postgresql://futbold-dbmigr-test-pg:5432/${db}" \
    "-user=${DB_USER}" \
    "-password=${DB_PASS}" \
    "-locations=filesystem:/flyway/sql" \
    "-connectRetries=20" \
    migrate >/dev/null

  # Ephemeral marker — the authoritative proof of throwaway-ness. Set only by this
  # test; survives TRUNCATE (which removes rows, not comments); not carried by
  # `pg_dump --data-only`, so it cannot be forged by a dump file.
  psql "postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:55432/${db}" -v ON_ERROR_STOP=1 \
    -c "COMMENT ON DATABASE ${db} IS '${EPHEMERAL_MARKER}';" >/dev/null
done

# ── assert_ephemeral_target <url> — the single most important safety control ─────
# Queries the LIVE connection (never parses the URL string). Requires ALL of:
#  - the marker comment stamped above is present on current_database()
#  - current_database() is one of our two known databases
#  - inet_server_addr() is NULL (unix socket), within 127.0.0.0/8 or ::1, or within
#    ${NETWORK_SUBNET} — this run's OWN randomly-assigned private-network subnet.
#    The subnet clause is required, not a loosening: Docker NATs the forwarded port,
#    so the containerized server observes the connecting socket on its bridge subnet
#    and never on loopback. The marker is what makes forgery impossible — it is set
#    by this run and is NOT carried by `pg_dump --data-only`, so it cannot appear on
#    a real dev/prod database.
# On any failure: print what was actually reached (masked, never raw) and exit 1 —
# a hard abort of the whole test, not a counted FAIL.
assert_ephemeral_target() {
  local url="$1" ok
  ok=$(psql "${url}" -t -A -c \
    "SELECT shobj_description(oid, 'pg_database') = '${EPHEMERAL_MARKER}'
        AND current_database() IN ('${SOURCE_DB}', '${TARGET_DB}')
        AND (inet_server_addr() IS NULL
             OR inet_server_addr() <<= inet '127.0.0.0/8'
             OR inet_server_addr() = inet '::1'
             OR inet_server_addr() <<= inet '${NETWORK_SUBNET}')
     FROM pg_database WHERE datname = current_database();" 2>/dev/null || echo "")

  if [[ "${ok}" != "t" ]]; then
    local actual
    actual=$(psql "${url}" -t -A -c \
      "SELECT current_database() || ' @ ' || COALESCE(host(inet_server_addr()), 'unix-socket');" 2>/dev/null || echo "unknown")
    echo "Error: refusing to proceed — the live connection is not a marked ephemeral test database." >&2
    echo "Actually connected to: ${actual}" >&2
    echo "Target URL (masked): $(mask_url "${url}")" >&2
    exit 1
  fi
}

# ── Fixture load ───────────────────────────────────────────────────────────────────
psql "${SOURCE_URL}" -v ON_ERROR_STOP=1 -f "${SCRIPT_DIR}/db-migration-fixture.sql" >/dev/null

# ── Harness self-check assertions [SC-1] ──────────────────────────────────────────
assert_field_equals "[SC-1] source has 11 application tables" \
  "SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';" \
  "11" "${SOURCE_URL}"
assert_field_equals "[SC-1] target has 11 application tables" \
  "SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';" \
  "11" "${TARGET_URL}"
assert_field_equals "[SC-1] source has flyway_schema_history" \
  "SELECT (to_regclass('public.flyway_schema_history') IS NOT NULL);" "t" "${SOURCE_URL}"
assert_field_equals "[SC-1] target has flyway_schema_history" \
  "SELECT (to_regclass('public.flyway_schema_history') IS NOT NULL);" "t" "${TARGET_URL}"

assert_row_count "[SC-1] source players = 3" "players" "3" "${SOURCE_URL}"
assert_row_count "[SC-1] source matches = 2" "matches" "2" "${SOURCE_URL}"
assert_row_count "[SC-1] source player_match_stats = 3" "player_match_stats" "3" "${SOURCE_URL}"
assert_row_count "[SC-1] source tournaments = 1" "tournaments" "1" "${SOURCE_URL}"

assert_field_equals "[SC-1] players.name id=1 is Ada Fixture" \
  "SELECT name FROM players WHERE id = 1;" "Ada Fixture" "${SOURCE_URL}"
assert_field_equals "[SC-1] matches.goals_for id=1 is 3" \
  "SELECT goals_for FROM matches WHERE id = 1;" "3" "${SOURCE_URL}"

assert_row_count "[SC-1] target players = 0 (starts empty)" "players" "0" "${TARGET_URL}"

echo "[SC-1] Verifying assert_ephemeral_target reaches source and target without aborting..."
assert_ephemeral_target "${SOURCE_URL}"
echo "  PASS: assert_ephemeral_target reached source (masked: $(mask_url "${SOURCE_URL}"))"
PASS_COUNT=$((PASS_COUNT + 1))
assert_ephemeral_target "${TARGET_URL}"
echo "  PASS: assert_ephemeral_target reached target (masked: $(mask_url "${TARGET_URL}"))"
PASS_COUNT=$((PASS_COUNT + 1))

# ── Plan 74-04 local helpers ──────────────────────────────────────────────────────
# Not added to _helpers.sh — this plan's declared files_modified is limited to
# this integration test file (see 74-04-PLAN.md frontmatter).

# assert_not_grep label pattern file — the inverse of assert_grep, needed to prove
# the exporter's --exclude-table=flyway_schema_history flag actually did something.
assert_not_grep() {
  local label="$1" pattern="$2" file="$3"
  if grep -qF "${pattern}" "${file}"; then
    echo "  FAIL: ${label}"
    echo "        pattern unexpectedly found: ${pattern}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  else
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  fi
}

# assert_nonzero_exit label rc — for guard-abort cases where the value under test
# is an already-captured exit code, not a command to invoke (assert_exit_code from
# _helpers.sh runs the command itself, which would re-trigger a destructive op).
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

# derive_target_db url — mirrors db-import-railway.sh's own TARGET_DB derivation
# (path segment after the last '/', minus any '?query' suffix) exactly, so the
# test types whatever the importer itself would compute rather than a hardcoded
# literal — if the importer's derivation ever changes, this test breaks instead
# of silently diverging (74-04-PLAN.md Task 1 action).
derive_target_db() {
  printf '%s' "$1" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#'
}

# ══════════════════════════════════════════════════════════════════════════════
# GAP 1 (T-02.d) — assert_ephemeral_target's ABORT branch, permanently covered.
#
# All call sites above exercise only the PASS branch (legitimate SOURCE_URL /
# TARGET_URL). The guard's actual safety property — that it REJECTS a
# non-ephemeral target — has never been asserted in the committed suite. This
# proves it, safely: the negative target is the unmarked `postgres` maintenance
# database inside the SAME throwaway container (never a real/external/default-
# port database). It lacks the COMMENT ON DATABASE marker stamped only on
# SOURCE_DB/TARGET_DB and is not in the known-db-name list, so the guard must
# reject it — for that reason specifically, not because the connection failed.
#
# assert_ephemeral_target calls `exit 1` on failure, which would kill this
# whole suite if invoked directly. Run it in a subshell so only the subshell
# exits, and capture its exit code without terminating the parent script.
# ══════════════════════════════════════════════════════════════════════════════

echo ""
echo "[SC-1] Verifying assert_ephemeral_target REJECTS the unmarked 'postgres' maintenance database in the same throwaway container..."
readonly UNMARKED_MAINTENANCE_URL="postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:${HOST_PORT}/postgres"
GUARD_REJECT_LOG="${WORKDIR}/guard-reject.stderr"
GUARD_REJECT_RC=0
( assert_ephemeral_target "${UNMARKED_MAINTENANCE_URL}" ) >/dev/null 2>"${GUARD_REJECT_LOG}" || GUARD_REJECT_RC=$?
assert_nonzero_exit "[SC-1] assert_ephemeral_target hard-aborts against the unmarked 'postgres' db (guard genuinely rejects, not just permissive)" \
  "${GUARD_REJECT_RC}"
assert_grep "[SC-1] guard's abort message shows it actually reached 'postgres' (rejected for lack of marker/known-name, not a connection failure)" \
  "postgres @" "${GUARD_REJECT_LOG}"

# ══════════════════════════════════════════════════════════════════════════════
# Plan 74-04 Task 1 — export from source, import into the differently-named
# target, assert data fidelity (D-01, D-03.1, D-03.4)
# ══════════════════════════════════════════════════════════════════════════════

echo ""
echo "[SC-1] Exporting from source via the real, unmodified db-export-railway.sh..."
assert_ephemeral_target "${SOURCE_URL}"

EXPORT_RC=0
( cd "${WORKDIR}" && env RAILWAY_DATABASE_URL="${SOURCE_URL}" bash "${SUBJECT_EXPORT}" >/dev/null 2>&1 ) || EXPORT_RC=$?
assert_eq "[SC-1] db-export-railway.sh exits 0 from source" "0" "${EXPORT_RC}"

shopt -s nullglob
DUMP_MATCHES=("${WORKDIR}"/railway-export-*.sql)
shopt -u nullglob
assert_eq "[SC-1] exactly one railway-export-*.sql produced in workdir" "1" "${#DUMP_MATCHES[@]}"
DUMP_FILE="${DUMP_MATCHES[0]:-${WORKDIR}/railway-export-MISSING.sql}"

assert_file_exists "[SC-1] dump file exists" "${DUMP_FILE}"
if [[ -s "${DUMP_FILE}" ]]; then
  echo "  PASS: [SC-1] dump file is non-empty"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "  FAIL: [SC-1] dump file is empty: ${DUMP_FILE}"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi
assert_grep "[SC-1] dump contains a players data section" "Data for Name: players" "${DUMP_FILE}"
assert_not_grep "[SC-1] dump contains no flyway_schema_history data section (--exclude-table proved)" \
  "Data for Name: flyway_schema_history" "${DUMP_FILE}"

echo ""
echo "[SC-1] Overwrite guard: re-running db-export-railway.sh in the same workdir..."
EXPORT_RC2=0
( cd "${WORKDIR}" && env RAILWAY_DATABASE_URL="${SOURCE_URL}" bash "${SUBJECT_EXPORT}" >/dev/null 2>&1 ) || EXPORT_RC2=$?
assert_nonzero_exit "[SC-1] second export in same workdir exits non-zero (overwrite guard)" "${EXPORT_RC2}"

shopt -s nullglob
DUMP_MATCHES_AFTER=("${WORKDIR}"/railway-export-*.sql)
shopt -u nullglob
assert_eq "[SC-1] exactly one railway-export-*.sql remains after overwrite-guard run" "1" "${#DUMP_MATCHES_AFTER[@]}"

echo ""
echo "[D-03.4] Importing the source dump into the differently-named target via the real, unmodified db-import-railway.sh..."
assert_ephemeral_target "${TARGET_URL}"
TYPED_TARGET_DB="$(derive_target_db "${TARGET_URL}")"

IMPORT_RC=0
printf 'y\n%s\n' "${TYPED_TARGET_DB}" \
  | env RAILWAY_DATABASE_URL="${TARGET_URL}" bash "${SUBJECT_IMPORT_RAILWAY}" "${DUMP_FILE}" >/dev/null 2>&1 \
  || IMPORT_RC=$?
assert_eq "[D-03.4] db-import-railway.sh exits 0 importing dump into differently-named target" "0" "${IMPORT_RC}"

echo ""
echo "[D-03.1] Data-fidelity assertions on the target after import..."
assert_row_count "[D-03.1] target players = 3" "players" "3" "${TARGET_URL}"
assert_row_count "[D-03.1] target tournaments = 1" "tournaments" "1" "${TARGET_URL}"
assert_row_count "[D-03.1] target matches = 2" "matches" "2" "${TARGET_URL}"
assert_row_count "[D-03.1] target match_squads = 4" "match_squads" "4" "${TARGET_URL}"
assert_row_count "[D-03.1] target player_match_stats = 3" "player_match_stats" "3" "${TARGET_URL}"
assert_row_count "[D-03.1] target player_match_position_minutes = 3" "player_match_position_minutes" "3" "${TARGET_URL}"

assert_field_equals "[D-03.1] target players.name id=1 is Ada Fixture" \
  "SELECT name FROM players WHERE id = 1;" "Ada Fixture" "${TARGET_URL}"
assert_field_equals "[D-03.1] target players.jersey_number id=1 is 7" \
  "SELECT jersey_number FROM players WHERE id = 1;" "7" "${TARGET_URL}"
assert_field_equals "[D-03.1] target players.active id=3 is f" \
  "SELECT active FROM players WHERE id = 3;" "f" "${TARGET_URL}"
assert_field_equals "[D-03.1] target matches.goals_for id=1 is 3" \
  "SELECT goals_for FROM matches WHERE id = 1;" "3" "${TARGET_URL}"
assert_field_equals "[D-03.1] target matches.goals_against id=1 is 1" \
  "SELECT goals_against FROM matches WHERE id = 1;" "1" "${TARGET_URL}"
assert_field_equals "[D-03.1] target matches.opponent id=2 is Fixture United" \
  "SELECT opponent FROM matches WHERE id = 2;" "Fixture United" "${TARGET_URL}"
assert_field_equals "[D-03.1] target player_match_stats.goals id=1 is 2" \
  "SELECT goals FROM player_match_stats WHERE id = 1;" "2" "${TARGET_URL}"
assert_field_equals "[D-03.1] target player_match_stats.assists id=1 is 1" \
  "SELECT assists FROM player_match_stats WHERE id = 1;" "1" "${TARGET_URL}"
assert_field_equals "[D-03.1] target player_match_stats.source id=3 is CSV_IMPORT" \
  "SELECT source FROM player_match_stats WHERE id = 3;" "CSV_IMPORT" "${TARGET_URL}"
assert_field_equals "[D-03.1] target tournaments.squad_size id=1 is 9" \
  "SELECT squad_size FROM tournaments WHERE id = 1;" "9" "${TARGET_URL}"

SOURCE_PLAYERS_SEQ="$(psql "${SOURCE_URL}" -t -A -c "SELECT last_value FROM players_id_seq;" 2>/dev/null || echo "<psql-error>")"
assert_field_equals "[D-03.1] target players_id_seq.last_value equals source (${SOURCE_PLAYERS_SEQ})" \
  "SELECT last_value FROM players_id_seq;" "${SOURCE_PLAYERS_SEQ}" "${TARGET_URL}"

# ══════════════════════════════════════════════════════════════════════════════
# Plan 74-04 Task 2 — idempotency, guard-abort evidence, local importer round
# trip, and the non-interactive-stdin proof (D-03.2, D-03.3, D-01, SC-2)
# ══════════════════════════════════════════════════════════════════════════════

# state_signature url — single-line comparison unit for idempotency (D-03.2) and
# guard-abort survival evidence (D-03.3): row counts, max(id), sequence
# last_value, and a specific field, joined with '|'. A duplicate-append bug
# moves max(id)/last_value even when row counts coincidentally match; a partial
# truncate moves the row counts even when ids happen to line up.
state_signature() {
  local url="$1"
  psql "${url}" -t -A -c "
    SELECT
      (SELECT count(*) FROM players)::text || '|' ||
      (SELECT count(*) FROM matches)::text || '|' ||
      (SELECT count(*) FROM player_match_stats)::text || '|' ||
      (SELECT max(id) FROM players)::text || '|' ||
      (SELECT max(id) FROM matches)::text || '|' ||
      (SELECT last_value FROM players_id_seq)::text || '|' ||
      (SELECT last_value FROM matches_id_seq)::text || '|' ||
      (SELECT name FROM players WHERE id = 1);
  " 2>/dev/null || echo "<psql-error>"
}

echo ""
echo "[D-03.2] Idempotency: re-running db-import-railway.sh identically against the target..."
assert_ephemeral_target "${TARGET_URL}"
SIG_BEFORE_2ND_IMPORT="$(state_signature "${TARGET_URL}")"

IMPORT_RC2=0
printf 'y\n%s\n' "${TYPED_TARGET_DB}" \
  | env RAILWAY_DATABASE_URL="${TARGET_URL}" bash "${SUBJECT_IMPORT_RAILWAY}" "${DUMP_FILE}" >/dev/null 2>&1 \
  || IMPORT_RC2=$?
assert_eq "[D-03.2] second identical import exits 0" "0" "${IMPORT_RC2}"

SIG_AFTER_2ND_IMPORT="$(state_signature "${TARGET_URL}")"
assert_eq "[D-03.2] state signature identical after re-running the same import" \
  "${SIG_BEFORE_2ND_IMPORT}" "${SIG_AFTER_2ND_IMPORT}"

echo ""
echo "[D-03.3] Guard abort — wrong typed database name must abort BEFORE TRUNCATE..."
assert_ephemeral_target "${TARGET_URL}"
SIG_PRE_WRONG_NAME="$(state_signature "${TARGET_URL}")"

WRONG_NAME_RC=0
printf 'y\nDEFINITELY_WRONG_DB_NAME\n' \
  | env RAILWAY_DATABASE_URL="${TARGET_URL}" bash "${SUBJECT_IMPORT_RAILWAY}" "${DUMP_FILE}" >/dev/null 2>&1 \
  || WRONG_NAME_RC=$?
assert_nonzero_exit "[D-03.3] wrong typed database name exits non-zero" "${WRONG_NAME_RC}"

SIG_POST_WRONG_NAME="$(state_signature "${TARGET_URL}")"
assert_eq "[D-03.3] state signature unchanged after aborted wrong-name import (surviving-row evidence)" \
  "${SIG_PRE_WRONG_NAME}" "${SIG_POST_WRONG_NAME}"
assert_field_equals "[D-03.3] players.name id=1 still Ada Fixture after aborted import" \
  "SELECT name FROM players WHERE id = 1;" "Ada Fixture" "${TARGET_URL}"
assert_row_count "[D-03.3] players still has 3 rows after aborted import" "players" "3" "${TARGET_URL}"

echo ""
echo "[D-03.3] Guard abort — declined [y/N] prompt must also abort BEFORE TRUNCATE..."
assert_ephemeral_target "${TARGET_URL}"
SIG_PRE_DECLINE="$(state_signature "${TARGET_URL}")"

DECLINE_RC=0
printf 'n\n' \
  | env RAILWAY_DATABASE_URL="${TARGET_URL}" bash "${SUBJECT_IMPORT_RAILWAY}" "${DUMP_FILE}" >/dev/null 2>&1 \
  || DECLINE_RC=$?
assert_nonzero_exit "[D-03.3] declined [y/N] prompt exits non-zero" "${DECLINE_RC}"

SIG_POST_DECLINE="$(state_signature "${TARGET_URL}")"
assert_eq "[D-03.3] state signature unchanged after declined [y/N] prompt" \
  "${SIG_PRE_DECLINE}" "${SIG_POST_DECLINE}"

echo ""
echo "[D-01] Local importer round trip: db-import-local.sh against the source, reloading its own dump..."
assert_ephemeral_target "${SOURCE_URL}"
SIG_SOURCE_BEFORE="$(state_signature "${SOURCE_URL}")"

LOCAL_RC=0
printf 'y\n' \
  | env LOCAL_DATABASE_URL="${SOURCE_URL}" bash "${SUBJECT_IMPORT_LOCAL}" "${DUMP_FILE}" >/dev/null 2>&1 \
  || LOCAL_RC=$?
assert_eq "[D-01] db-import-local.sh exits 0 against source with explicit LOCAL_DATABASE_URL override" "0" "${LOCAL_RC}"

SIG_SOURCE_AFTER="$(state_signature "${SOURCE_URL}")"
assert_eq "[D-01] source state signature unchanged after reload from its own dump" \
  "${SIG_SOURCE_BEFORE}" "${SIG_SOURCE_AFTER}"

echo ""
echo "[D-01] Local importer declined round trip..."
assert_ephemeral_target "${SOURCE_URL}"
SIG_SOURCE_BEFORE_DECLINE="$(state_signature "${SOURCE_URL}")"

LOCAL_DECLINE_RC=0
printf 'n\n' \
  | env LOCAL_DATABASE_URL="${SOURCE_URL}" bash "${SUBJECT_IMPORT_LOCAL}" "${DUMP_FILE}" >/dev/null 2>&1 \
  || LOCAL_DECLINE_RC=$?
assert_nonzero_exit "[D-01] declined local import exits non-zero" "${LOCAL_DECLINE_RC}"

SIG_SOURCE_AFTER_DECLINE="$(state_signature "${SOURCE_URL}")"
assert_eq "[D-01] source state signature unchanged after declined local import" \
  "${SIG_SOURCE_BEFORE_DECLINE}" "${SIG_SOURCE_AFTER_DECLINE}"

echo ""
echo "[SC-2] Non-interactive proof: db-import-local.sh with stdin from /dev/null must exit, never block..."
DEVNULL_RC=0
env LOCAL_DATABASE_URL="${SOURCE_URL}" bash "${SUBJECT_IMPORT_LOCAL}" "${DUMP_FILE}" </dev/null >/dev/null 2>&1 \
  || DEVNULL_RC=$?
assert_nonzero_exit "[SC-2] db-import-local.sh with stdin from /dev/null exits non-zero (never hangs)" "${DEVNULL_RC}"

echo ""
echo "[OPS-30/OPS-31] Import refusals: a too-new dump and a pre-V18 dump must be refused before any listing or prompt..."

# Fixtures are derived from the real dump at test time and never committed (D-11); no pg_dump 18 is
# needed. Both are written with awk and plain redirection (BSD and GNU sed -i differ).
#  - TOO_NEW_DUMP: the header names a major two above the expected one, and a
#    `SET transaction_timeout = 0;` line (a pg_dump 17+ line a 16 server rejects) follows the
#    idle_in_transaction_session_timeout SET, as in a real newer dump.
#  - PRE_V18_DUMP: a player_positions COPY block with one row, inserted directly BEFORE the first
#    `COPY public.` line (D-11 says append; before the first COPY is deliberate). If an import is
#    NOT refused, the reload then fails right after the TRUNCATE and leaves the target empty, so the
#    unchanged-signature assertion can fail. A block at the end would fail only after every table and
#    sequence had reloaded identically, and the signature would still match.
TOO_NEW_VERSION="$((PG_EXPECTED_MAJOR + 2)).1"
TOO_NEW_DUMP="${WORKDIR}/too-new-dump.sql"
awk -v v="${TOO_NEW_VERSION}" '
  /^-- Dumped by pg_dump version / { print "-- Dumped by pg_dump version " v; next }
  { print }
  /^SET idle_in_transaction_session_timeout = 0;/ { print "SET transaction_timeout = 0;" }
' "${DUMP_FILE}" > "${TOO_NEW_DUMP}"

PRE_V18_DUMP="${WORKDIR}/pre-v18-dump.sql"
awk '
  /^COPY public\./ && !done {
    print "COPY public.player_positions (player_id, \"position\") FROM stdin;"
    printf "1\tST\n"
    print "\\."
    print ""
    done = 1
  }
  { print }
' "${DUMP_FILE}" > "${PRE_V18_DUMP}"

# assert_refused_import label target_url env_assignment stdin_text subject dump needle
# Runs the real importer against a throwaway database and asserts the refusal: non-zero exit, the
# needle in the output, no "Will TRUNCATE and reload" line (D-04: no table listing, no prompt), and
# an unchanged state signature. stdin carries a full yes answer on purpose, so an import that was
# NOT refused would really run.
assert_refused_import() {
  local label="$1" url="$2" env_assignment="$3" stdin_text="$4" subject="$5" dump="$6" needle="$7"
  local log="${WORKDIR}/refusal-$(basename "${subject}" .sh)-$(basename "${dump}" .sql).log"
  local sig_before sig_after rc=0
  assert_ephemeral_target "${url}"
  sig_before="$(state_signature "${url}")"
  printf '%b' "${stdin_text}" | env "${env_assignment}" bash "${subject}" "${dump}" >"${log}" 2>&1 || rc=$?
  sig_after="$(state_signature "${url}")"
  assert_nonzero_exit "${label}: exits non-zero" "${rc}"
  assert_grep "${label}: output carries the refusal" "${needle}" "${log}"
  assert_not_grep "${label}: no table listing or prompt was reached" "Will TRUNCATE and reload" "${log}"
  assert_eq "${label}: target state signature unchanged" "${sig_before}" "${sig_after}"
}

TOO_NEW_NEEDLE="written by pg_dump ${TOO_NEW_VERSION}, newer than the expected major ${PG_EXPECTED_MAJOR}"
PRE_V18_NEEDLE="Strip the block with the sed command in docs/DB-MIGRATION.md"

assert_refused_import "[OPS-30] db-import-local.sh refuses a too-new dump" \
  "${SOURCE_URL}" "LOCAL_DATABASE_URL=${SOURCE_URL}" 'y\n' \
  "${SUBJECT_IMPORT_LOCAL}" "${TOO_NEW_DUMP}" "${TOO_NEW_NEEDLE}"
assert_refused_import "[OPS-31] db-import-local.sh refuses a pre-V18 dump" \
  "${SOURCE_URL}" "LOCAL_DATABASE_URL=${SOURCE_URL}" 'y\n' \
  "${SUBJECT_IMPORT_LOCAL}" "${PRE_V18_DUMP}" "${PRE_V18_NEEDLE}"
# Railway: both prompts answered correctly, so an import that was not refused would really truncate.
assert_refused_import "[OPS-30] db-import-railway.sh refuses a too-new dump" \
  "${TARGET_URL}" "RAILWAY_DATABASE_URL=${TARGET_URL}" "y\\n${TYPED_TARGET_DB}\\n" \
  "${SUBJECT_IMPORT_RAILWAY}" "${TOO_NEW_DUMP}" "${TOO_NEW_NEEDLE}"
assert_refused_import "[OPS-31] db-import-railway.sh refuses a pre-V18 dump" \
  "${TARGET_URL}" "RAILWAY_DATABASE_URL=${TARGET_URL}" "y\\n${TYPED_TARGET_DB}\\n" \
  "${SUBJECT_IMPORT_RAILWAY}" "${PRE_V18_DUMP}" "${PRE_V18_NEEDLE}"

print_results
verify_own_assertion_count "db-migration.integration.test.sh"
if [[ "${FAIL_COUNT}" -gt 0 || "${SELF_CHECK_FAILED}" -ne 0 ]]; then
  exit 1
else
  exit 0
fi
