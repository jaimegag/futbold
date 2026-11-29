#!/usr/bin/env bash
set -euo pipefail

# D-12: resolve the shared libraries relative to this script's own location, and fail
# loudly — under set -euo pipefail a missing library aborts here, before cloud-sql-proxy starts.
# pg-major.sh comes after confirm-target.sh: a lone copy of this script without lib/ must still
# abort naming confirm-target.sh.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${SCRIPT_DIR}/lib/confirm-target.sh"
source "${SCRIPT_DIR}/lib/pg-major.sh"

# ── Variables ──────────────────────────────────────────────────────────────────
# SQL_INSTANCE_CONN resolved from required configuration below (OPS-15/D-02) — an
# instance connection name identifies a live GCP account and must hard-fail, never default.
# SQL_USER removed — user is encoded in CLOUDSQL_DATABASE_URL
# SQL_DATABASE removed — the target database name is derived from CLOUDSQL_DATABASE_URL
# (D-02). A hardcoded copy printed "futbold" during the OPS-12 manual run while the real
# target was futbold_import_test; mirrors db-import-railway.sh's derived TARGET_DB (set from derive_target_db).

# ── 1. Validate Inputs ─────────────────────────────────────────────────────────
: "${CLOUDSQL_DATABASE_URL:?Error: CLOUDSQL_DATABASE_URL is not set. Export it before running.}"
SQL_FILE="${1:?Error: pass the path to the exported .sql file as the first argument.}"

[[ -f "${SQL_FILE}" ]] || { echo "Error: file not found: ${SQL_FILE}"; exit 1; }

# D-10/T-79-14: this preflight must stay LAST in the input-validation section, after the
# CLOUDSQL_DATABASE_URL and SQL_FILE checks above. scripts/__tests__/confirm-target.test.sh
# pins the exact abort messages of those two checks by invoking this script without
# SQL_INSTANCE_CONN set — moving this preflight earlier would make it fire first and
# repoint those pinned assertions. Keep this the last input check: the file-only dump checks
# below it run before the proxy starts.
: "${SQL_INSTANCE_CONN:?Error: SQL_INSTANCE_CONN is not set. Export it before running.}"

# OPS-30, OPS-31, D-04: refuse a dump this server cannot load (written by a pg_dump newer than the
# expected major, or a pre-V18 export that still holds a player_positions block). A file-only check:
# it runs before the proxy start, the table listing and both prompts, so a refused import never
# opens a connection or asks the operator to type a database name.
pg_refuse_unloadable_dump "${SQL_FILE}" || exit 1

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

# OPS-18: validate the connection URL BEFORE any connection is opened. Under set -euo
# pipefail, a bare VAR="$(derive_target_db ...)" aborts here on a rejected URL, so no psql
# connection and no DESTRUCTIVE WARNING banner is ever reached with an unvalidated URL.
TARGET_DB="$(derive_target_db "${CLOUDSQL_DATABASE_URL}")"

# ── 3. Confirmation ────────────────────────────────────────────────────────────
# CR-02: use quote_ident() so table names are safely quoted in the TRUNCATE statement
TABLES=$(psql "${CLOUDSQL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — has Flyway migration run?"
  exit 1
fi

# CR-01, D-02: derived, userinfo-stripped display value — replaces the previous hardcoded
# display line, which could disagree with the database actually being truncated.
DISPLAY_TARGET="$(sanitize_db_url "${CLOUDSQL_DATABASE_URL}")"

echo "!!! DESTRUCTIVE WARNING !!!"
echo "This will TRUNCATE and reload a LIVE PROD Cloud SQL database. This cannot be undone."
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
confirm_target_db "${CLOUDSQL_DATABASE_URL}"

# [D-06/D-09] AR-01: confirm_target_db sets CONFIRM_TARGET_DB_OK in THIS shell on success.
# A subshell-wrapped or re-inlined call leaves it unset -- fail closed here, at the danger
# site, regardless of how the call above was made.
if [[ "${CONFIRM_TARGET_DB_OK:-}" != "1" ]]; then
  echo "Aborted: the confirmation guard did not complete successfully in this shell." >&2
  exit 1
fi

# ── 4. Truncate + Import ───────────────────────────────────────────────────────
psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"

psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -f "${SQL_FILE}"

echo ""
echo "Import complete: loaded ${SQL_FILE} into ${TARGET_DB}."
