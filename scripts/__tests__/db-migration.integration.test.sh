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

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"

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
if ! command -v psql >/dev/null 2>&1 || ! command -v pg_dump >/dev/null 2>&1; then
  echo "Error: psql and pg_dump must be installed and on PATH." >&2
  echo "The scripts under test call the host psql/pg_dump binaries directly." >&2
  echo "  brew install postgresql@16            # macOS" >&2
  echo "  apt-get install -y postgresql-client   # Debian/Ubuntu (preinstalled on ubuntu-latest)" >&2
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
assert_field_equals "[SC-1] source has 12 application tables" \
  "SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';" \
  "12" "${SOURCE_URL}"
assert_field_equals "[SC-1] target has 12 application tables" \
  "SELECT count(*) FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';" \
  "12" "${TARGET_URL}"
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

print_results
if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
