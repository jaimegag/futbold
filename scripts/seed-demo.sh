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
# Parse host and database name out of DEMO_DATABASE_URL. This script performs a
# destructive TRUNCATE (via seed-demo.sql) and must only ever be allowed to run
# against a local, throwaway `futbold_demo` database — never a real dev or prod DB.
URL_NO_SCHEME="${DEMO_DATABASE_URL#*://}"
URL_HOSTPART="${URL_NO_SCHEME#*@}"
DB_HOST="${URL_HOSTPART%%[:/]*}"
DB_NAME="${URL_HOSTPART##*/}"
DB_NAME="${DB_NAME%%\?*}"

if [[ "${DB_HOST}" != "localhost" && "${DB_HOST}" != "127.0.0.1" ]]; then
  echo "Error: refusing to run — DEMO_DATABASE_URL host is '${DB_HOST}', not localhost/127.0.0.1."
  echo "This script performs a destructive TRUNCATE and is only ever allowed to target the local throwaway futbold_demo database."
  exit 1
fi

if [[ "${DB_NAME}" != "futbold_demo" ]]; then
  echo "Error: refusing to run — DEMO_DATABASE_URL database name is '${DB_NAME}', not 'futbold_demo'."
  echo "This script performs a destructive TRUNCATE and is only ever allowed to target the local throwaway futbold_demo database."
  exit 1
fi

[[ -f "${SEED_FILE}" ]] || { echo "Error: seed file not found: ${SEED_FILE}"; exit 1; }

# ── 3. Create the database if it does not exist ────────────────────────────────
DB_EXISTS=$(psql "${DEMO_ADMIN_URL}" -t -A -c "SELECT 1 FROM pg_database WHERE datname='futbold_demo';" 2>/dev/null || echo "")

if [[ -z "${DB_EXISTS}" ]]; then
  echo "Database futbold_demo does not exist — creating it..."
  if ! psql "${DEMO_ADMIN_URL}" -v ON_ERROR_STOP=1 -c "CREATE DATABASE futbold_demo;" 2>/dev/null; then
    echo "Error: could not create futbold_demo automatically. Create it manually with:"
    echo "  createdb futbold_demo"
    exit 1
  fi
fi

# ── 4. Schema precondition ──────────────────────────────────────────────────────
# This script never creates schema itself and must never become a migration — Flyway owns the schema.
SCHEMA_READY=$(psql "${DEMO_DATABASE_URL}" -t -A -c "SELECT to_regclass('public.players');" 2>/dev/null || echo "")

if [[ -z "${SCHEMA_READY}" || "${SCHEMA_READY}" == "NULL" ]]; then
  echo "Error: futbold_demo has no schema yet. Start the backend against it first so Flyway migrates it:"
  echo "  SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo mvn -f backend/pom.xml spring-boot:run"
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
