#!/usr/bin/env bash
set -euo pipefail

# ── Variables ──────────────────────────────────────────────────────────────────
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
SQL_DATABASE="futbold"
SQL_USER="futbold"

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
: "${CLOUDSQL_DATABASE_URL:?Error: CLOUDSQL_DATABASE_URL is not set. Export it before running.}"
SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# ── 2. Start Cloud SQL Proxy ───────────────────────────────────────────────────
# Authenticates via Application Default Credentials (gcloud auth login) — no key file needed.
cloud-sql-proxy "${SQL_INSTANCE_CONN}" &
PROXY_PID=$!

# Guarantee the proxy is always reaped, even on failure.
trap 'kill "${PROXY_PID}" 2>/dev/null || true' EXIT

sleep 3

# ── 3. Confirmation ────────────────────────────────────────────────────────────
TABLES=$(psql "${CLOUDSQL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(tablename, ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

echo "Will TRUNCATE and reload:"
echo "  ${TABLES}"
echo "Target DB: ${SQL_DATABASE} @ 127.0.0.1"
read -r -p "Continue? [y/N]: " CONFIRM

if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi

# ── 4. Truncate + Import ───────────────────────────────────────────────────────
psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"

echo ""
echo "Import complete: loaded ${SQL_FILE} into ${SQL_DATABASE}."
