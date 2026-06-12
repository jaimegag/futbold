---
phase: 42-db-data-migration
reviewed: 2026-06-12T01:50:39Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - scripts/db-export.sh
  - scripts/db-import.sh
findings:
  critical: 2
  warning: 3
  info: 0
  total: 5
status: issues_found
---

# Phase 42: Code Review Report

**Reviewed:** 2026-06-12T01:50:39Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Two standalone shell scripts implementing a Railway-to-Cloud SQL data migration workflow. Both scripts use `set -euo pipefail` and follow project shell conventions. One script (`db-export.sh`) has a data-loss risk from silent file overwrite and a missing cleanup on failure. The other (`db-import.sh`) has an SQL injection vulnerability via unquoted catalog-sourced table names interpolated directly into a `psql -c` command. Three additional warning-level issues: a dead variable, no proxy health check, and a partial-file risk on export failure.

## Critical Issues

### CR-01: Silent Overwrite of Same-Day Export Violates D-04 (Data Loss Risk)

**File:** `scripts/db-export.sh:8`
**Issue:** `OUTPUT_FILE="railway-export-$(date +%Y%m%d).sql"` generates an identical filename for any two runs on the same calendar day. The `pg_dump ... > "${OUTPUT_FILE}"` redirection on line 14 silently truncates and overwrites any pre-existing file. Decision D-04 explicitly states "Previous exports are not overwritten." If a developer exports twice in a day (e.g. morning and evening), the morning export is silently destroyed. The developer may then import the evening file believing they have the earlier snapshot.
**Fix:**
```bash
# Guard before running pg_dump
if [[ -f "${OUTPUT_FILE}" ]]; then
  echo "Error: output file already exists: ${OUTPUT_FILE}"
  echo "Remove it or use a different date suffix before re-running."
  exit 1
fi
```

---

### CR-02: SQL Injection via Unquoted Table Names in TRUNCATE Statement

**File:** `scripts/db-import.sh:40`
**Issue:** `TABLES` is populated by querying `pg_tables` via `string_agg(tablename, ', ')` and then interpolated directly into a `psql -c` string:
```bash
psql "${CLOUDSQL_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
```
If any table name in the catalog contains special characters (semicolons, SQL keywords, whitespace, or is otherwise unexpected), the generated SQL statement is malformed or executable as injection. While the Cloud SQL database is developer-controlled, the correct practice for any script that is meant to run repeatedly in production operations is to either quote each identifier or use `quote_ident` in the catalog query. A catalog-sourced string fed directly into `psql -c` without identifier quoting is an injection-class defect — the correct fix is cheap and should be applied.

Additionally, if `pg_tables` returns no rows (e.g., a newly provisioned DB not yet migrated), `string_agg` returns NULL, bash command substitution strips the newline, `TABLES` becomes an empty string, and the psql call becomes:
```sql
TRUNCATE  RESTART IDENTITY CASCADE;
```
which is a syntax error. With `ON_ERROR_STOP=1` this aborts safely rather than silently corrupting data, but the error message will be confusing.

**Fix:** Use `quote_ident` in the catalog query to properly quote each identifier:
```bash
TABLES=$(psql "${CLOUDSQL_DATABASE_URL}" -t -A -c \
  "SELECT string_agg(quote_ident(tablename), ', ') FROM pg_tables \
   WHERE schemaname='public' AND tablename != 'flyway_schema_history';")

if [[ -z "${TABLES}" ]]; then
  echo "Error: no tables found in target database — has Flyway migration run?"
  exit 1
fi
```

---

## Warnings

### WR-01: Partial/Empty Export File Left on Disk After pg_dump Failure

**File:** `scripts/db-export.sh:11-14`
**Issue:** The shell redirect `> "${OUTPUT_FILE}"` creates (truncates) the output file before `pg_dump` runs a single byte of output. If `pg_dump` fails after the file is created (e.g., connection drops mid-export), `set -e` aborts the script but leaves a partial or zero-byte `railway-export-YYYYMMDD.sql` on disk. A developer might not notice the file is corrupt and later pass it to `db-import.sh`, which will successfully TRUNCATE the Cloud SQL tables and then replay corrupted or empty data.
**Fix:** Write to a temp file and atomically rename on success:
```bash
TEMP_FILE="${OUTPUT_FILE}.tmp"
pg_dump "${RAILWAY_DATABASE_URL}" --data-only \
  --no-owner \
  --no-privileges \
  > "${TEMP_FILE}"
mv "${TEMP_FILE}" "${OUTPUT_FILE}"
```
Combine with the existence check from CR-01 fix (check `OUTPUT_FILE` before writing, not `TEMP_FILE`).

---

### WR-02: `SQL_USER` Variable Declared But Never Used

**File:** `scripts/db-import.sh:7`
**Issue:** `SQL_USER="futbold"` is declared in the Variables block but is not referenced anywhere in the script. With `set -u` active, referencing an unset variable would cause an error — but declaring an unused variable is dead code that adds confusion. A reader may assume `SQL_USER` is passed to `psql` as the connect user (it is not — the user is embedded in `CLOUDSQL_DATABASE_URL`).
**Fix:** Remove the unused variable:
```bash
# ── Variables ──────────────────────────────────────────────────────────────────
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
SQL_DATABASE="futbold"
# SQL_USER removed — user is encoded in CLOUDSQL_DATABASE_URL
```

---

### WR-03: No Proxy Health Check After `sleep 3` — Cryptic Failure Mode

**File:** `scripts/db-import.sh:17-23`
**Issue:** `cloud-sql-proxy "${SQL_INSTANCE_CONN}" &` is launched and then `sleep 3` is used as a fixed startup delay. If the proxy fails to start (binary not in PATH, ADC not configured, wrong instance connection name, port already in use), the process exits immediately. The subsequent `psql` call then fails with a generic "connection refused" error that makes no mention of the proxy. The developer must diagnose this themselves. Because `PROXY_PID` is captured correctly and the trap handles a dead PID gracefully (`|| true`), there is no crash — just a confusing failure message.
**Fix:** Verify the proxy process is still alive after the sleep:
```bash
sleep 3
if ! kill -0 "${PROXY_PID}" 2>/dev/null; then
  echo "Error: cloud-sql-proxy failed to start. Check ADC credentials (gcloud auth login) and instance connection name."
  exit 1
fi
```

---

_Reviewed: 2026-06-12T01:50:39Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
