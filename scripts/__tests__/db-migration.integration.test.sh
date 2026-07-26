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

print_results
if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
