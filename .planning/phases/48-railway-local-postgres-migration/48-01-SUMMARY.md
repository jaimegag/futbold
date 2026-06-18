---
phase: 48-railway-local-postgres-migration
plan: "01"
subsystem: scripts/ops
tags: [ops, scripts, postgres, local-import, db-migration]
dependency_graph:
  requires: []
  provides: [local-postgres-import-script, dual-target-db-migration-runbook]
  affects: [docs/DB-MIGRATION.md, scripts/]
tech_stack:
  added: []
  patterns: [bash-ops-script, local-db-connection-url-with-default, psql-import]
key_files:
  created:
    - scripts/db-import-local.sh
    - scripts/__tests__/db-import-local.test.sh
  modified:
    - scripts/db-import-cloudsql.sh (renamed from scripts/db-import.sh via git mv)
    - docs/DB-MIGRATION.md
decisions:
  - "Standalone db-import-local.sh rather than --local flag on existing script, for symmetry and clarity"
  - "LOCAL_DATABASE_URL defaults to postgresql://futbold:futbold@localhost:5432/futbold (env-var-with-default, not required :?)"
  - "TRUNCATE + replay idempotency and quote_ident safety carried verbatim from Cloud SQL script"
metrics:
  duration: ~20 minutes
  completed: "2026-06-18T23:00:44Z"
  tasks_completed: 4
  tasks_total: 4
  files_changed: 4
---

# Phase 48 Plan 01: Railway Local Postgres Migration Summary

**One-liner:** Standalone `db-import-local.sh` that imports Railway exports into a local Postgres DB via `LOCAL_DATABASE_URL` (localhost default), with same TRUNCATE-and-reload idempotency as the Cloud SQL path, plus a dual-target runbook in `docs/DB-MIGRATION.md`.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Rename db-import.sh to db-import-cloudsql.sh | df67672 | scripts/db-import-cloudsql.sh (renamed) |
| 2 | Create scripts/db-import-local.sh | e162151 | scripts/db-import-local.sh |
| 3 | Rewrite docs/DB-MIGRATION.md | e9fbb45 | docs/DB-MIGRATION.md |
| 4 | Bash test for db-import-local.sh (optional) | 4aa1310 | scripts/__tests__/db-import-local.test.sh |

## What Was Built

- **scripts/db-import-cloudsql.sh** — renamed from `scripts/db-import.sh` via `git mv` (history preserved, content byte-identical, only the Cloud SQL proxy path).
- **scripts/db-import-local.sh** — new standalone ops script: reads `LOCAL_DATABASE_URL` (defaults to `postgresql://futbold:futbold@localhost:5432/futbold`); validates `.sql` arg + file existence; shows `[y/N]` TRUNCATE confirmation listing tables + target; runs `TRUNCATE ... RESTART IDENTITY CASCADE` then `psql -f` replay, both with `-v ON_ERROR_STOP=1`; no Cloud SQL proxy / ADC / GCP machinery. Idempotent.
- **docs/DB-MIGRATION.md** — retitled for both targets; shared export Step 1; Step 2a (Cloud SQL, proxy/ADC prereqs scoped there); Step 2b (NEW local Postgres, lighter prereqs — no proxy/ADC/stop-local-Postgres); LOCAL_DATABASE_URL default documented; idempotency noted for both; troubleshooting covers both paths. No stale `db-import.sh` reference.
- **scripts/__tests__/db-import-local.test.sh** — mirrors `csv-cleanup.test.sh` pattern; covers DB-free paths only (syntax, missing-arg, nonexistent-file, static default-URL grep); 4/4 pass without a running Postgres.

## Verification

All plan acceptance criteria passed:

- `bash -n` exits 0 on both import scripts
- `scripts/db-import.sh` no longer exists; both new scripts exist and are executable
- No `.sh`/`.yml`/`.yaml` references to old name remain outside docs/planning
- `docs/DB-MIGRATION.md` passes all content checks (both script names, LOCAL_DATABASE_URL default, Step 2b heading, idempotency, no stale db-import.sh reference)
- Test suite exits 0 without a live DB

## Deviations from Plan

None — plan executed exactly as written. All four tasks completed including the optional Task 4.

## Known Stubs

None.

## Threat Flags

No new threat surface introduced. The local import script's credential handling (T-48-01 through T-48-05) matches the threat model mitigations: env-var-with-default for credentials, `[y/N]` confirmation guard before TRUNCATE, `quote_ident()` for catalog-sourced table names, and `ON_ERROR_STOP=1` on both psql calls.

## Self-Check: PASSED

Files exist:
- scripts/db-import-cloudsql.sh: FOUND
- scripts/db-import-local.sh: FOUND
- scripts/__tests__/db-import-local.test.sh: FOUND
- docs/DB-MIGRATION.md: FOUND

Commits exist:
- df67672: FOUND (Task 1)
- e162151: FOUND (Task 2)
- e9fbb45: FOUND (Task 3)
- 4aa1310: FOUND (Task 4)
