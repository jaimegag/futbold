#!/usr/bin/env bash
set -euo pipefail

# ── Variables ──────────────────────────────────────────────────────────────────
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
SQL_DATABASE="futbold"
# SQL_USER removed — user is encoded in CLOUDSQL_DATABASE_URL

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

# WR-03: verify proxy is still alive after startup delay
if ! kill -0 "${PROXY_PID}" 2>/dev/null; then
  echo "Error: cloud-sql-proxy failed to start. Check ADC credentials (gcloud auth login) and instance connection name."
  exit 1
fi

# ── 3. Confirmation ────────────────────────────────────────────────────────────
# CR-02: use quote_ident() so table names are safely quoted in the TRUNCATE statement
TABLES=$(psql "${CLOUDSQL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — has Flyway migration run?"
  exit 1
fi

echo "!!! DESTRUCTIVE WARNING !!!"
echo "This will TRUNCATE and reload a LIVE PROD Cloud SQL database. This cannot be undone."
echo ""
echo "Will TRUNCATE and reload:"
echo "  ${TABLES}"
echo "Target DB: ${SQL_DATABASE} @ 127.0.0.1"
read -r -p "Continue? [y/N]: " CONFIRM

if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi

# Type-to-confirm guard (D-03): derive the target DB name from the connection URL
# (path segment after the last '/', stripping any '?query' suffix) — never hardcode it,
# and never echo the raw URL with userinfo.
TARGET_DB=$(printf '%s' "${CLOUDSQL_DATABASE_URL}" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#')

echo ""
echo "To confirm, type the target database name (${TARGET_DB}) exactly:"
read -r -p "Database name: " TYPED_DB

if [[ "${TYPED_DB}" != "${TARGET_DB}" ]]; then
  echo "Aborted: typed database name did not match target (${TARGET_DB})."
  exit 1
fi

# ── 4. Truncate + Import ───────────────────────────────────────────────────────
psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"

echo ""
echo "Import complete: loaded ${SQL_FILE} into ${SQL_DATABASE}."
