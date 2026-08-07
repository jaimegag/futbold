#!/usr/bin/env bash
set -euo pipefail

# Cloud SQL Proxy binds to 127.0.0.1:5432 — the same port as local Homebrew Postgres.
# Stop your local Postgres instance before running this script:
#   brew services stop postgresql@16

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
# SQL_INSTANCE_CONN resolved from required configuration (OPS-15/D-02) — an instance
# connection name identifies a live GCP account and must hard-fail, never default. No
# ordering constraint here (unlike the importer): this file has no other pinned assertions.
: "${CLOUDSQL_DATABASE_URL:?Error: CLOUDSQL_DATABASE_URL is not set. Export it before running.}"
: "${SQL_INSTANCE_CONN:?Error: SQL_INSTANCE_CONN is not set. Export it before running.}"

# ── 2. Compute Output Filename ─────────────────────────────────────────────────
OUTPUT_FILE="cloudsql-export-$(date +%Y%m%d).sql"

# ── 3. Guard Against Overwrite (CR-01) ────────────────────────────────────────
if [[ -f "${OUTPUT_FILE}" ]]; then
  echo "Error: output file already exists: ${OUTPUT_FILE}"
  echo "Remove it or use a different date suffix before re-running."
  exit 1
fi

# ── 4. Start Cloud SQL Proxy ───────────────────────────────────────────────────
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

# ── 5. Run Export (WR-01: write to temp file, rename atomically on success) ────
TEMP_FILE="${OUTPUT_FILE}.tmp"
pg_dump "${CLOUDSQL_DATABASE_URL}" --data-only \
  --no-owner \
  --no-privileges \
  --exclude-table=flyway_schema_history \
  > "${TEMP_FILE}"
mv "${TEMP_FILE}" "${OUTPUT_FILE}"

echo ""
echo "Export complete: ${OUTPUT_FILE}"
