#!/usr/bin/env bash
set -euo pipefail

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
# Default to the standard local futbold DB — override LOCAL_DATABASE_URL if yours differs.
LOCAL_DATABASE_URL="${LOCAL_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold}"

SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# ── 2. Confirmation ────────────────────────────────────────────────────────────
# CR-02: use quote_ident() so table names are safely quoted in the TRUNCATE statement
TABLES=$(psql "${LOCAL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — has Flyway migration run?"
  exit 1
fi

echo "Will TRUNCATE and reload:"
echo "  ${TABLES}"
echo "Target DB: futbold @ localhost:5432"
read -r -p "Continue? [y/N]: " CONFIRM

if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi

# ── 3. Truncate + Import ───────────────────────────────────────────────────────
psql "${LOCAL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

psql "${LOCAL_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"

echo ""
echo "Import complete: loaded ${SQL_FILE} into the local futbold DB."
