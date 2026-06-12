---
status: partial
phase: 42-db-data-migration
source: [42-VERIFICATION.md]
started: 2026-06-11T23:00:00Z
updated: 2026-06-12T00:00:00Z
---

## Current Test

Test 2: Export error path — missing env var

## Tests

### 1. Live export smoke test
expected: Running `./scripts/db-export.sh` with RAILWAY_DATABASE_URL exported produces a non-empty `railway-export-YYYYMMDD.sql` containing data for all 13 tables (12 application tables + flyway_schema_history)
result: passed

### 2. Export error path — missing env var
expected: Running `./scripts/db-export.sh` without RAILWAY_DATABASE_URL exits immediately with a human-readable error (e.g. "Error: RAILWAY_DATABASE_URL is not set...") before any pg_dump is attempted
result: [pending]

### 3. Import confirmation abort on bare Enter (default-N gate)
expected: Running `./scripts/db-import.sh railway-export-YYYYMMDD.sql` and pressing Enter at the "Continue? [y/N]:" prompt without typing 'y' prints "Aborted." and exits 1 without TRUNCATEing anything
result: [pending]

### 4. Live import + idempotency check
expected: Running `./scripts/db-import.sh railway-export-YYYYMMDD.sql` twice in sequence produces an identical Cloud SQL dataset on both runs (TRUNCATE RESTART IDENTITY CASCADE makes it idempotent)
result: [pending]

### 5. Import error path — missing CLOUDSQL_DATABASE_URL
expected: Running `./scripts/db-import.sh railway-export-YYYYMMDD.sql` without CLOUDSQL_DATABASE_URL exits immediately with a human-readable error before the Cloud SQL Proxy starts
result: [pending]

### 6. Import error path — nonexistent .sql file
expected: Running `./scripts/db-import.sh nonexistent.sql` exits with "Error: file not found: nonexistent.sql" before the Cloud SQL Proxy starts
result: [pending]

### 7. Proxy cleanup on interrupt
expected: After script exits (normally or via Ctrl-C), `pgrep cloud-sql-proxy` returns nothing — no orphaned proxy process left in the process table
result: [pending]

## Summary

total: 7
passed: 1
issues: 0
pending: 6
skipped: 0
blocked: 0

## Gaps
