#!/usr/bin/env bash
set -euo pipefail

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
# Dev-only demo seed runner. Defaults to a local `futbold_demo` database — same
# credentials as docker-compose.yml/application-local.yml, different database name.
# NEVER point this at anything else: the guard below refuses every other target.
DEMO_DATABASE_URL="${DEMO_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold_demo}"
DEMO_ADMIN_URL="${DEMO_ADMIN_URL:-postgresql://futbold:futbold@localhost:5432/postgres}"

SEED_FILE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/seed-demo.sql"

# ── 2. Safety guard (T-73-01-02 mitigation) ────────────────────────────────────
# This script performs a destructive TRUNCATE (via seed-demo.sql) and must only ever
# run against a local, throwaway `futbold_demo` database — never a real dev or prod DB.
#
# The guard has two layers, because string-parsing a libpq URI is NOT sufficient on its own:
#   a) a static pre-check on the URL (fails fast with a clear message), and
#   b) an authoritative post-connection check (§4b) that asks the server which database
#      and which address it actually is. Layer (b) is what actually protects the data —
#      it cannot be fooled by any URL trickery, because it inspects the live connection.
DEMO_DB_NAME="futbold_demo"
# App role that must own the demo DB (matches docker-compose.yml / application-local.yml).
DEMO_DB_OWNER="futbold"

guard_url() {
  # $1 = label, $2 = url
  local label="$1" url="$2" no_scheme hostpart host name
  # Reject a query string outright: libpq honours `?host=`/`?dbname=` parameters, which
  # would silently override whatever the rest of the URL appears to say.
  if [[ "${url}" == *"?"* ]]; then
    echo "Error: refusing to run — ${label} contains a query string." >&2
    echo "libpq treats '?host=' / '?dbname=' as real connection parameters, which can override the host and database this guard checks." >&2
    exit 1
  fi
  no_scheme="${url#*://}"
  hostpart="${no_scheme#*@}"
  host="${hostpart%%[:/]*}"
  name="${hostpart##*/}"
  # Reject libpq multi-host failover lists ("host1:5432,host2:5432/db"): the guard would
  # only ever see the first host, while psql may connect to any of them.
  if [[ "${hostpart}" == *","* ]]; then
    echo "Error: refusing to run — ${label} specifies a multi-host failover list." >&2
    echo "Only a single localhost target is allowed; psql could otherwise fail over to a remote host." >&2
    exit 1
  fi
  host="$(printf '%s' "${host}" | tr '[:upper:]' '[:lower:]')"
  host="${host#[}"; host="${host%]}"   # tolerate IPv6 bracket literals
  if [[ "${host}" != "localhost" && "${host}" != "127.0.0.1" && "${host}" != "::1" ]]; then
    echo "Error: refusing to run — ${label} host is '${host}', not localhost/127.0.0.1/::1." >&2
    echo "This script performs a destructive TRUNCATE and is only ever allowed to target the local throwaway ${DEMO_DB_NAME} database." >&2
    exit 1
  fi
  printf '%s' "${name}"
}

DB_NAME="$(guard_url "DEMO_DATABASE_URL" "${DEMO_DATABASE_URL}")"
# The admin URL runs CREATE DATABASE, so it is host-guarded too (its database is `postgres`).
guard_url "DEMO_ADMIN_URL" "${DEMO_ADMIN_URL}" >/dev/null

if [[ "${DB_NAME}" != "${DEMO_DB_NAME}" ]]; then
  echo "Error: refusing to run — DEMO_DATABASE_URL database name is '${DB_NAME}', not '${DEMO_DB_NAME}'." >&2
  echo "This script performs a destructive TRUNCATE and is only ever allowed to target the local throwaway ${DEMO_DB_NAME} database." >&2
  exit 1
fi

[[ -f "${SEED_FILE}" ]] || { echo "Error: seed file not found: ${SEED_FILE}" >&2; exit 1; }

# ── 3. Create the database if it does not exist ────────────────────────────────
# Keep stderr: a connectivity/auth failure must not be silently reported as "missing database".
ADMIN_ERR="$(mktemp)"; trap 'rm -f "${ADMIN_ERR}"' EXIT
if ! DB_EXISTS=$(psql "${DEMO_ADMIN_URL}" -t -A -c "SELECT 1 FROM pg_database WHERE datname='${DEMO_DB_NAME}';" 2>"${ADMIN_ERR}"); then
  echo "Error: could not query the Postgres server via DEMO_ADMIN_URL. psql said:"
  sed 's/^/  /' "${ADMIN_ERR}"
  exit 1
fi

if [[ -z "${DB_EXISTS}" ]]; then
  echo "Database ${DEMO_DB_NAME} does not exist — creating it..."
  if ! psql "${DEMO_ADMIN_URL}" -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${DEMO_DB_NAME};" 2>"${ADMIN_ERR}"; then
    echo "Error: could not create ${DEMO_DB_NAME} automatically. psql said:"
    sed 's/^/  /' "${ADMIN_ERR}"
    echo "Create it manually with (the -O matters — see below):"
    echo "  createdb -O ${DEMO_DB_OWNER} ${DEMO_DB_NAME}"
    exit 1
  fi
fi

# ── 3b. Ownership / schema-writability precondition ─────────────────────────────
# A bare `createdb futbold_demo` makes the *shell* user the owner. Postgres 15+ revokes
# CREATE on schema public from PUBLIC, so the app role then cannot create tables and Flyway
# fails later with a bare "permission denied for schema public". Catch it here with a fix.
CAN_CREATE=$(psql "${DEMO_DATABASE_URL}" -t -A -c "SELECT has_schema_privilege('${DEMO_DB_OWNER}','public','CREATE');" 2>/dev/null || echo "")
if [[ "${CAN_CREATE}" == "f" ]]; then
  DB_OWNER=$(psql "${DEMO_DATABASE_URL}" -t -A -c "SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname='${DEMO_DB_NAME}';" 2>/dev/null || echo "unknown")
  echo "Error: role '${DEMO_DB_OWNER}' cannot create objects in ${DEMO_DB_NAME}'s public schema (database owner is '${DB_OWNER}')." >&2
  echo "Flyway would fail with 'permission denied for schema public'. Fix with either:" >&2
  echo "  dropdb ${DEMO_DB_NAME} && createdb -O ${DEMO_DB_OWNER} ${DEMO_DB_NAME}" >&2
  echo "  psql -c 'ALTER DATABASE ${DEMO_DB_NAME} OWNER TO ${DEMO_DB_OWNER}; GRANT ALL ON SCHEMA public TO ${DEMO_DB_OWNER};'" >&2
  exit 1
fi

# ── 4. Schema precondition ──────────────────────────────────────────────────────
# This script never creates schema itself and must never become a migration — Flyway owns the schema.
if ! SCHEMA_READY=$(psql "${DEMO_DATABASE_URL}" -t -A -c "SELECT to_regclass('public.players');" 2>"${ADMIN_ERR}"); then
  echo "Error: could not connect to ${DEMO_DB_NAME}. psql said:"
  sed 's/^/  /' "${ADMIN_ERR}"
  exit 1
fi

if [[ -z "${SCHEMA_READY}" || "${SCHEMA_READY}" == "NULL" ]]; then
  echo "Error: ${DEMO_DB_NAME} has no schema yet. Start the backend against it first so Flyway migrates it:"
  echo "  SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/${DEMO_DB_NAME} mvn -f backend/pom.xml spring-boot:run"
  exit 1
fi

# ── 4b. Authoritative pre-TRUNCATE check (the guard that actually protects data) ─
# Ask the server itself what we are connected to. This is immune to URL parsing tricks
# (multi-host failover lists, ?host= overrides, userinfo containing '@' or '/', …):
# whatever the URL claimed, these are the database and server address we actually reached.
#   inet_server_addr() IS NULL  => Unix-domain socket, i.e. same machine.
TARGET_OK=$(psql "${DEMO_DATABASE_URL}" -t -A -c \
  "SELECT current_database() = '${DEMO_DB_NAME}'
      AND (inet_server_addr() IS NULL
           OR inet_server_addr() <<= inet '127.0.0.0/8'
           OR inet_server_addr() = inet '::1');" 2>"${ADMIN_ERR}") || {
  echo "Error: could not verify the live connection target. psql said:"; sed 's/^/  /' "${ADMIN_ERR}"; exit 1; }

if [[ "${TARGET_OK}" != "t" ]]; then
  ACTUAL=$(psql "${DEMO_DATABASE_URL}" -t -A -c \
    "SELECT current_database() || ' @ ' || COALESCE(host(inet_server_addr()), 'unix-socket');" 2>/dev/null || echo "unknown")
  echo "Error: refusing to run — the live connection is not a local ${DEMO_DB_NAME}."
  echo "Actually connected to: ${ACTUAL}"
  echo "This script performs a destructive TRUNCATE and is only ever allowed to target the local throwaway ${DEMO_DB_NAME} database."
  exit 1
fi

# ── 5. Apply the fixture ────────────────────────────────────────────────────────
psql "${DEMO_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SEED_FILE}"

# ── 6. Summary of seeded row counts ─────────────────────────────────────────────
echo ""
echo "Seed applied to futbold_demo. Row counts:"
psql "${DEMO_DATABASE_URL}" -t -A -c "
SELECT 'players: ' || count(*) FROM players
UNION ALL SELECT 'tournaments: ' || count(*) FROM tournaments
UNION ALL SELECT 'matches: ' || count(*) FROM matches
UNION ALL SELECT 'player_match_stats: ' || count(*) FROM player_match_stats
UNION ALL SELECT 'match_events: ' || count(*) FROM match_events;
"
