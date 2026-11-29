#!/usr/bin/env bash
set -euo pipefail

# D-12: resolve the shared libraries relative to this script's own location, and fail
# loudly — under set -euo pipefail a missing library aborts here, before any psql runs.
# pg-major.sh comes after confirm-target.sh: a lone copy of this script without lib/ must still
# abort naming confirm-target.sh.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/lib/confirm-target.sh"
source "${SCRIPT_DIR}/lib/pg-major.sh"

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
: "${RAILWAY_DATABASE_URL:?Error: RAILWAY_DATABASE_URL is not set. Export it before running.}"

SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# OPS-30, OPS-31, D-04: refuse a dump this server cannot load (written by a pg_dump newer than the
# expected major, or a pre-V18 export that still holds a player_positions block). A file-only check
# that runs before the URL derivation, the table listing, the DESTRUCTIVE WARNING and both prompts.
pg_refuse_unloadable_dump "${SQL_FILE}" || exit 1

# OPS-18: validate the connection URL BEFORE any connection is opened. Under set -euo
# pipefail, a bare VAR="$(derive_target_db ...)" aborts here on a rejected URL, so no psql
# connection and no DESTRUCTIVE WARNING banner is ever reached with an unvalidated URL.
TARGET_DB="$(derive_target_db "${RAILWAY_DATABASE_URL}")"

# ── 2. Confirmation ────────────────────────────────────────────────────────────
# CR-02: use quote_ident() so table names are safely quoted in the TRUNCATE statement
TABLES=$(psql "${RAILWAY_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — is RAILWAY_DATABASE_URL correct, and has Flyway migration run?"
  exit 1
fi

# CR-01: sourced from lib/confirm-target.sh.
DISPLAY_TARGET="$(sanitize_db_url "${RAILWAY_DATABASE_URL}")"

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

# Type-to-confirm guard (D-03): sourced from lib/confirm-target.sh.
confirm_target_db "${RAILWAY_DATABASE_URL}"

# [D-06/D-09] AR-01: confirm_target_db sets CONFIRM_TARGET_DB_OK in THIS shell on success.
# A subshell-wrapped or re-inlined call leaves it unset -- fail closed here, at the danger
# site, regardless of how the call above was made.
if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then
  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1
fi

# ── 3. Truncate + Import ───────────────────────────────────────────────────────
psql "${RAILWAY_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

psql "${RAILWAY_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"

echo ""
echo "Import complete: loaded ${SQL_FILE} into ${TARGET_DB}."
