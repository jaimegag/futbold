---
phase: 67-reverse-data-migration-cloud-sql-railway
plan: 01
subsystem: infra
tags: [bash, postgres, pg_dump, psql, cloud-sql-proxy, railway, cloud-sql, db-migration]

# Dependency graph
requires:
  - phase: 48-db-migration-local-import (v2.9)
    provides: db-import-cloudsql.sh (proxy lifecycle template), db-import-local.sh (direct-psql template), original db-export.sh (Railway exporter template)
provides:
  - scripts/db-export-railway.sh (renamed Railway exporter, history preserved)
  - scripts/db-export-cloudsql.sh (new Cloud SQL exporter via proxy)
  - scripts/db-import-railway.sh (new Railway importer, direct psql)
  - scripts/db-import-cloudsql.sh (retrofitted with type-to-confirm guard)
  - docs/DB-MIGRATION.md bidirectional runbook
affects: [68-architecture-diagram-set, ops-runbooks]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Type-to-confirm guard: TARGET_DB derived via sed from connection URL path segment, second read -r prompt, abort on != comparison — applied symmetrically to both prod-target import scripts"
    - "Matched exporter/importer script-naming pairs (db-export-<target>.sh / db-import-<target>.sh) for scripts/ directory symmetry"

key-files:
  created:
    - scripts/db-export-cloudsql.sh
    - scripts/db-import-railway.sh
  modified:
    - scripts/db-export.sh (renamed to scripts/db-export-railway.sh via git mv, contents unchanged)
    - scripts/db-import-cloudsql.sh (added type-to-confirm guard)
    - docs/DB-MIGRATION.md (bidirectional restructure)

key-decisions:
  - "D-01: scripts/ reads as symmetric pairs after git mv db-export.sh -> db-export-railway.sh (history preserved) + new db-export-cloudsql.sh"
  - "D-02: Cloud SQL export uses the Cloud SQL Proxy + local pg_dump (not gcloud sql export), mirroring db-import-cloudsql.sh's proxy lifecycle exactly"
  - "D-03: Both prod imports (Cloud SQL, Railway) require typing the TARGET_DB name (derived live from the connection URL, never hardcoded) in addition to y/N; db-import-local.sh stays plain y/N, untouched"
  - "D-04: docs/DB-MIGRATION.md restructured bidirectionally with a direction-chooser table; zero remaining bare db-export.sh references"

patterns-established:
  - "TARGET_DB variable name is mandatory (not discretionary) so future scripts/verification can grep-assert on it"
  - "Password-masked DISPLAY_TARGET (sed strip userinfo) used for any terminal echo of a connection URL; raw URL with userinfo is never printed"

requirements-completed: [OPS-09]

# Metrics
duration: ~2min (task work; excludes context-gathering/planning)
completed: 2026-07-13
---

# Phase 67 Plan 01: Reverse Data Migration (Cloud SQL → Railway) Summary

**Added the reverse Cloud SQL → Railway data-copy direction (git-mv'd exporter rename, new proxy-based Cloud SQL exporter, new direct-psql Railway importer) and hardened both prod-target imports with a type-to-confirm guard requiring the operator to type the live target DB name before a destructive TRUNCATE.**

## Performance

- **Duration:** ~2 min of task execution (52fdb80 → 7fd266f, 22:24:08 → 22:25:26 local time)
- **Started:** 2026-07-12T22:24:08-04:00
- **Completed:** 2026-07-12T22:25:26-04:00
- **Tasks:** 3/3 completed
- **Files modified:** 5 (1 renamed, 2 created, 2 modified)

## Accomplishments
- `scripts/db-export.sh` renamed to `scripts/db-export-railway.sh` via `git mv` (history preserved via `git log --follow`, contents byte-identical) — confirmed post-commit.
- New `scripts/db-export-cloudsql.sh`: data-only `pg_dump` from Cloud SQL through the Cloud SQL Proxy (start bg, trap-reap, sleep 3, `kill -0` alive-check), same overwrite guard (CR-01) and atomic temp-then-rename (WR-01) as the Railway exporter, output `cloudsql-export-YYYYMMDD.sql`.
- New `scripts/db-import-railway.sh`: direct-`psql` import into Railway (no proxy — public connection URL), mirroring `db-import-local.sh`'s `quote_ident` table-list / `TRUNCATE … RESTART IDENTITY CASCADE` / `ON_ERROR_STOP=1` / password-masked `DISPLAY_TARGET`, plus the new type-to-confirm guard.
- `scripts/db-import-cloudsql.sh` retrofitted with the identical type-to-confirm guard (`TARGET_DB` derived from `CLOUDSQL_DATABASE_URL`), proxy lifecycle and TRUNCATE logic otherwise unchanged.
- `scripts/db-import-local.sh` left byte-for-byte unchanged (`git diff --exit-code` confirmed clean).
- `docs/DB-MIGRATION.md` bidirectionally restructured: direction-chooser table up top, Cloud SQL → Railway path documented end-to-end (export + import), prod-import type-to-confirm guard documented in both Steps and Troubleshooting, zero remaining bare `db-export.sh` references.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rename Railway exporter + add Cloud SQL exporter (D-01, D-02)** - `52fdb80` (feat)
2. **Task 2: Add Railway importer + retrofit type-to-confirm guard into Cloud SQL importer (D-03)** - `05dd870` (feat)
3. **Task 3: Bidirectionally restructure DB-MIGRATION.md (D-04, D-01 doc refs)** - `7fd266f` (docs)

**Plan metadata:** (this commit, following SUMMARY.md creation)

## Files Created/Modified
- `scripts/db-export-railway.sh` - Renamed from `db-export.sh` (git mv, history preserved); Railway data-only exporter, unchanged behavior.
- `scripts/db-export-cloudsql.sh` - New; Cloud SQL data-only exporter via Cloud SQL Proxy + local `pg_dump`.
- `scripts/db-import-railway.sh` - New; Railway importer via direct `psql` with full safety set + type-to-confirm guard.
- `scripts/db-import-cloudsql.sh` - Retrofitted with the same type-to-confirm guard; proxy lifecycle/TRUNCATE logic unchanged.
- `docs/DB-MIGRATION.md` - Bidirectionally restructured runbook with direction chooser, new Cloud SQL → Railway section, and documented prod-import guard.

## Decisions Made
Followed the plan's locked D-01..D-04 decisions exactly. No deviations from the CONTEXT.md-recorded decisions were required. One executor-level judgment call (within "Claude's Discretion" per CONTEXT.md): the destructive-warning banner wording and the DB-MIGRATION.md section/heading layout were chosen for clarity and consistency with existing doc tone — no functional ambiguity.

## Deviations from Plan

None - plan executed exactly as written. One process note (not a deviation from plan content): the Task 1 `<automated>` verify command includes a `git log --follow` assertion that structurally requires the rename to already be committed (git only detects a rename via `--follow` once it exists in commit history, not while only staged). All other Task 1 assertions (bash -n, file-existence, greps) were verified pre-commit as specified; the `git log --follow` check was verified immediately post-commit and passed (confirmed the renamed file's history traces back through `52fdb80 → 29615bc → cc4cbf6 → 7a2218c`, its original Phase 42 creation commit).

## Issues Encountered
None.

## User Setup Required

None - no external service configuration required. This phase only adds/modifies local bash scripts and documentation; no code was run against live Cloud SQL or Railway databases (verification was static-only per plan requirement — `bash -n` + grep + git checks).

## Next Phase Readiness
- OPS-09 satisfied: `scripts/` now reads as three matched exporter/importer pairs (`db-export-railway.sh`/`db-export-cloudsql.sh` exporters; `db-import-cloudsql.sh`/`db-import-railway.sh`/`db-import-local.sh` importers), both prod-target imports share the identical type-to-confirm guard, and `docs/DB-MIGRATION.md` documents both directions co-equally.
- This plan touched no `frontend/` app code — the CLAUDE.md frontend lint/test/build gate did not apply and was not run.
- Ready for phase-level verification (UAT + `/gsd-secure-phase`) before Phase 67 is marked complete in ROADMAP.md, consistent with the "no premature phase-complete" project rule.
- No blockers for Phase 68 (architecture diagram set) or Phase 69 (UAT debt closure) — both are independent of this phase's scope.

---
*Phase: 67-reverse-data-migration-cloud-sql-railway*
*Completed: 2026-07-13*

## Self-Check: PASSED

All 7 created/modified/renamed files confirmed present on disk (`scripts/db-export-railway.sh`, `scripts/db-export-cloudsql.sh`, `scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`, `scripts/db-import-local.sh`, `docs/DB-MIGRATION.md`, this SUMMARY.md). All 3 task commits (`52fdb80`, `05dd870`, `7fd266f`) confirmed present in `git log`.
