---
phase: 42-db-data-migration
plan: "02"
subsystem: ops-scripts
tags: [shell, cloud-sql, import, ops, idempotency]
dependency_graph:
  requires: []
  provides: [scripts/db-import.sh]
  affects: [scripts/]
tech_stack:
  added: []
  patterns: [cloud-sql-proxy-lifecycle, trap-exit-cleanup, confirmation-default-n, dynamic-pg-tables-query, truncate-restart-identity-cascade]
key_files:
  created:
    - scripts/db-import.sh
  modified: []
decisions:
  - "ADC-only proxy auth (no credentials-file flag) — reuses developer's gcloud identity; no long-lived key on disk (D-06)"
  - "Dynamic pg_tables query excludes flyway_schema_history — migration history preserved across re-runs (D-10)"
  - "trap before sleep ensures proxy is always reaped regardless of failure point (D-06, T-42-09)"
  - "ON_ERROR_STOP=1 on both psql calls — any SQL error fails the script loudly rather than partial-applying (T-42-08)"
  - "Default-N confirmation prompt shows table list + target DB/host but never echos CLOUDSQL_DATABASE_URL (T-42-07)"
metrics:
  duration_minutes: 1
  completed_date: "2026-06-11"
  tasks_completed: 2
  files_created: 1
  files_modified: 0
---

# Phase 42 Plan 02: DB Import Script Summary

**One-liner:** Cloud SQL Proxy lifecycle + default-N confirmation + TRUNCATE RESTART IDENTITY CASCADE + psql replay in a single executable shell script.

## What Was Built

`scripts/db-import.sh` — a standalone bash script that restores an exported `.sql` data file into the Cloud SQL instance. It:

1. Validates `CLOUDSQL_DATABASE_URL` env var and the `.sql` file argument before doing anything destructive
2. Launches `cloud-sql-proxy` in the background via Application Default Credentials (ADC), registers a `trap EXIT` to guarantee cleanup, then waits `sleep 3` for the proxy to become ready
3. Queries `pg_tables` dynamically to list all public tables (excluding `flyway_schema_history`) and presents a default-N confirmation block showing the table list plus `Target DB: futbold @ 127.0.0.1`
4. On explicit `y`/`Y` confirmation: TRUNCATEs all listed tables with `RESTART IDENTITY CASCADE` for idempotency, then replays the `.sql` file via `psql -f` — both psql calls use `-v ON_ERROR_STOP=1` so any SQL error fails the script loudly

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create db-import.sh with proxy lifecycle, env/arg validation, and config block | 4ab4d5f | scripts/db-import.sh (created) |
| 2 | Add confirmation prompt, dynamic TRUNCATE, and idempotent psql import | f3f9aa3 | scripts/db-import.sh (completed) |

## Verification

All acceptance criteria passed:
- `bash -n scripts/db-import.sh` exits 0
- `shellcheck` not installed — bash -n syntax check used
- Proxy launched in background with `PROXY_PID=$!` and `trap ... EXIT` before sleep
- File is executable (`chmod +x`)
- 45 lines (meets min_lines: 45)
- No `credentials-file` flag (ADC-only, D-06)
- `CLOUDSQL_DATABASE_URL` validated via `: "${VAR:?}"` colon-question-mark idiom
- Dynamic `pg_tables` query excludes `flyway_schema_history`
- Default-N prompt: bare Enter aborts via `[[ "$CONFIRM" != "y" && "$CONFIRM" != "Y" ]]`
- `TRUNCATE ${TABLES} RESTART IDENTITY CASCADE` present
- Both `psql` calls use `-v ON_ERROR_STOP=1`
- Confirmation block shows DB name + 127.0.0.1, never the credential URL

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None — `db-import.sh` is a complete, fully wired operational script. No placeholder values or TODO markers in the output.

## Threat Flags

None — all threat mitigations from the plan's `<threat_model>` were implemented:

| Threat | Mitigation Implemented |
|--------|------------------------|
| T-42-05: TRUNCATE destructive confirmation | Default-N prompt with table list + host before any wipe |
| T-42-06: Proxy auth | ADC only, no key file |
| T-42-07: CLOUDSQL_DATABASE_URL disclosure | Read from env var only; never echoed; confirmation shows only DB name + 127.0.0.1 |
| T-42-08: Untrusted .sql file | ON_ERROR_STOP=1 + file existence check |
| T-42-09: Orphaned proxy | `trap 'kill "${PROXY_PID}"' EXIT` registered before sleep |

## Self-Check: PASSED

- `scripts/db-import.sh` exists: confirmed
- Commit 4ab4d5f exists: confirmed (Task 1)
- Commit f3f9aa3 exists: confirmed (Task 2)
