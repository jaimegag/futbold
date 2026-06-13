#!/usr/bin/env bash
set -euo pipefail

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"

# ── 2. Compute Output Filename ─────────────────────────────────────────────────
OUTPUT_FILE="railway-export-$(date +%Y%m%d).sql"

# ── 3. Guard Against Overwrite (CR-01) ────────────────────────────────────────
if [[ -f "${OUTPUT_FILE}" ]]; then
  echo "Error: output file already exists: ${OUTPUT_FILE}"
  echo "Remove it or use a different date suffix before re-running."
  exit 1
fi

# ── 4. Run Export (WR-01: write to temp file, rename atomically on success) ────
TEMP_FILE="${OUTPUT_FILE}.tmp"
pg_dump "${RAILWAY_DATABASE_URL}" --data-only \
  --no-owner \
  --no-privileges \
  --exclude-table=flyway_schema_history \
  > "${TEMP_FILE}"
mv "${TEMP_FILE}" "${OUTPUT_FILE}"

echo ""
echo "Export complete: ${OUTPUT_FILE}"
