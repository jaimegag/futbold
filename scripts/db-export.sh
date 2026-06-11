#!/usr/bin/env bash
set -euo pipefail

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"

# ── 2. Compute Output Filename ─────────────────────────────────────────────────
OUTPUT_FILE="railway-export-$(date +%Y%m%d).sql"

# ── 3. Run Export ──────────────────────────────────────────────────────────────
pg_dump "${RAILWAY_DATABASE_URL}" --data-only \
  --no-owner \
  --no-privileges \
  > "${OUTPUT_FILE}"

echo ""
echo "Export complete: ${OUTPUT_FILE}"
