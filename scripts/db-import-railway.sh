#!/usr/bin/env bash
set -euo pipefail

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"

SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# ── 2. Confirmation ────────────────────────────────────────────────────────────
# CR-02: use quote_ident() so table names are safely quoted in the TRUNCATE statement
TABLES=$(psql "${RAILWAY_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — is RAILWAY_DATABASE_URL correct, and has Flyway migration run?"
  exit 1
fi

# CR-01: show the ACTUAL target derived from RAILWAY_DATABASE_URL.
# Strip the user:pass@ userinfo so the password never hits the terminal.
DISPLAY_TARGET=$(printf '%s' "${RAILWAY_DATABASE_URL}" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#')

echo "!!! DESTRUCTIVE WARNING !!!"
echo "This will TRUNCATE and reload a LIVE PROD Railway database. This cannot be undone."
echo ""
echo "Will TRUNCATE and reload:"
echo "  ${TABLES}"
echo "Target DB: ${DISPLAY_TARGET}"
read -r -p "Continue? [y/N]: " CONFIRM

if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi

# Type-to-confirm guard (D-03): derive the target DB name from the connection URL
# (path segment after the last '/', stripping any '?query' suffix) — never hardcode it,
# and never echo the raw URL with userinfo.
TARGET_DB=$(printf '%s' "${RAILWAY_DATABASE_URL}" | sed -E 's#.*/([^/?]+)(\?.*)?$#\1#')

echo ""
echo "To confirm, type the target database name (${TARGET_DB}) exactly:"
read -r -p "Database name: " TYPED_DB

if [[ "${TYPED_DB}" != "${TARGET_DB}" ]]; then
  echo "Aborted: typed database name did not match target (${TARGET_DB})."
  exit 1
fi

# ── 3. Truncate + Import ───────────────────────────────────────────────────────
psql "${RAILWAY_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

psql "${RAILWAY_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"

echo ""
echo "Import complete: loaded ${SQL_FILE} into ${TARGET_DB}."
