#!/usr/bin/env bash
set -euo pipefail

# Resolve the shared libraries relative to this script's own location; under set -euo pipefail a
# missing library aborts here, before any psql runs.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/lib/pg-major.sh"

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
# Default to the standard local futbold DB — override LOCAL_DATABASE_URL if yours differs.
LOCAL_DATABASE_URL="${LOCAL_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold}"

SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# OPS-30, OPS-31, D-04: refuse a dump this server cannot load (written by a pg_dump newer than the
# expected major, or a pre-V18 export that still holds a player_positions block). A file-only check
# that runs before any database contact or prompt; D-05: the operator's own psql major is not checked.
pg_refuse_unloadable_dump "${SQL_FILE}" || exit 1

# ── 2. Confirmation ────────────────────────────────────────────────────────────
# CR-02: use quote_ident() so table names are safely quoted in the TRUNCATE statement
TABLES=$(psql "${LOCAL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — is LOCAL_DATABASE_URL pointing at the right DB, and has Flyway migration run?"
  exit 1
fi

# CR-01: show the ACTUAL target derived from LOCAL_DATABASE_URL (which is overridable),
# not a hardcoded host. Strip the user:pass@ userinfo so the password never hits the terminal.
DISPLAY_TARGET=$(printf '%s' "${LOCAL_DATABASE_URL}" | sed -E 's#^([a-zA-Z][a-zA-Z0-9+.-]*://)[^@/]*@#\1#')

echo "Will TRUNCATE and reload:"
echo "  ${TABLES}"
echo "Target DB: ${DISPLAY_TARGET}"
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
