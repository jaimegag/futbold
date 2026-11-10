---
phase: 42-db-data-migration
plan: 01
subsystem: infra
tags: [shell, pg_dump, postgres, railway, ops]

# Dependency graph
requires: []
provides:
  - "scripts/db-export.sh — executable shell script that dumps all table data from Railway Postgres to a timestamped local .sql file"
affects: [42-02]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "db-export.sh: same shebang/strict-mode/section-comment/success-echo shell conventions as deploy-cloudrun.sh"
    - "RAILWAY_DATABASE_URL validated via :? idiom at script startup — no silent failure"
    - "pg_dump --data-only --no-owner --no-privileges for role-portable data dumps"

key-files:
  created:
    - scripts/db-export.sh
  modified: []

key-decisions:
  - "pg_dump --no-owner --no-privileges ensures dump replays cleanly into Cloud SQL under a different role without manual SQL editing"
  - "Date-stamped output filename (railway-export-YYYYMMDD.sql) prevents cross-day clobber without overwrite logic"
  - "RAILWAY_DATABASE_URL only required env var — export side needs no Cloud SQL knowledge"

patterns-established:
  - "ops scripts in scripts/ validate required env vars with :? idiom before any side-effecting commands"

requirements-completed: [OPS-01]

# Metrics
duration: 5min
completed: 2026-06-11
---

# Phase 42 Plan 01: DB Export Script Summary

**Standalone `scripts/db-export.sh` that validates RAILWAY_DATABASE_URL and runs `pg_dump --data-only --no-owner --no-privileges` to a date-stamped `railway-export-YYYYMMDD.sql` file in the current directory**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-06-11T22:59:36Z
- **Completed:** 2026-06-11T23:04:32Z
- **Tasks:** 1 completed
- **Files modified:** 1

## Accomplishments
- Created `scripts/db-export.sh` — executable, syntactically valid bash script satisfying OPS-01
- Script validates `RAILWAY_DATABASE_URL` with the `:?` idiom (exits immediately with human-readable error if unset)
- Uses `pg_dump --data-only --no-owner --no-privileges` — no schema export, no manual SQL editing required for role portability
- Output is date-stamped (`railway-export-YYYYMMDD.sql`) so re-running on a different day does not clobber prior exports

## Task Commits

Each task was committed atomically:

1. **Task 1: Create db-export.sh with env validation and data-only pg_dump** - `7a2218c` (feat)

## Files Created/Modified
- `scripts/db-export.sh` - Standalone bash ops script: validates env, runs data-only pg_dump, writes timestamped .sql output

## Decisions Made
- Follows deploy-cloudrun.sh shell conventions exactly: `#!/usr/bin/env bash`, `set -euo pipefail`, `# ── N. Section Name ──` comments, success echo style
- `--no-owner --no-privileges` flags chosen per D-01 context decision to ensure dump replays cleanly under Cloud SQL's role without manual editing

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## Threat Surface
- RAILWAY_DATABASE_URL is never echoed or written to the dump file or logs (T-42-01 mitigated by design — read from env only)
- Output .sql file lands in developer's cwd; .sql files are not committed (T-42-02 accepted per threat model)

## User Setup Required
None - no external service configuration required. Developer must export `RAILWAY_DATABASE_URL` before running the script.

## Next Phase Readiness
- `scripts/db-export.sh` is complete and ready for Plan 02 (db-import.sh) which will consume the `.sql` output
- Plan 02 will manage Cloud SQL Proxy lifecycle and TRUNCATE-before-insert idempotency

---
*Phase: 42-db-data-migration*
*Completed: 2026-06-11*
