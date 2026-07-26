---
phase: 74-db-migration-ephemeral-postgres-test
plan: 02
subsystem: testing
tags: [docs, bash, postgres, ci]

# Dependency graph
requires: []
provides:
  - "docs/DB-MIGRATION.md '## Test Coverage' section — operator-facing statement of which migration legs are machine-verified (Railway export/import + local import) vs indirectly covered (Cloud SQL pair) vs manually verified only (cloud-sql-proxy lifecycle)"
  - "CLAUDE.md Testing & Verification bullet documenting the DB-migration integration test command, prerequisites, skip/hard-fail semantics, and CI gate"
affects: [74-03, 74-04, 74-05]

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - docs/DB-MIGRATION.md
    - CLAUDE.md

key-decisions:
  - "D-02 documented literally as decided: Cloud SQL export/import pair covered only indirectly via the Railway pair's identical TRUNCATE/type-to-confirm/psql-f body; only the cloud-sql-proxy lifecycle is unverified by automation and stays manually verified"
  - "No hedging on the coverage gap — stated as a deliberate choice (stubbing the proxy would produce a test that passes without testing anything), not an oversight"

patterns-established: []

requirements-completed: [TEST-02]

# Metrics
duration: ~10min
completed: 2026-07-26
---

# Phase 74 Plan 02: Test Coverage Documentation Summary

**Documented the D-02 honest test-coverage gap in docs/DB-MIGRATION.md's new "Test Coverage" section, and added the DB-migration integration test's run command, prerequisites, and CI gate to CLAUDE.md's Testing & Verification section.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-07-26T05:20:00Z (approx.)
- **Completed:** 2026-07-26T05:30:00Z
- **Tasks:** 2/2 completed
- **Files modified:** 2

## Accomplishments
- `docs/DB-MIGRATION.md` gained a new `## Test Coverage` section, placed exactly between `## Prod-Import Safety Guard (type-to-confirm)` and `## Railway → Cloud SQL / Local Postgres`, matching the safety-guard section's declarative numbered-claim voice. It names the three directly-covered scripts (`db-export-railway.sh`, `db-import-railway.sh`, `db-import-local.sh`), states what the integration test asserts (row counts + exact field values, idempotency, guard-abort-before-TRUNCATE proven by surviving rows, cross-database portability), and states plainly that `db-export-cloudsql.sh`/`db-import-cloudsql.sh` are covered only indirectly, with the `cloud-sql-proxy` lifecycle as the specific unverified leg, manually verified only.
- The per-script bullet summary near the top of the doc now flags both `db-export-cloudsql.sh` and `db-import-cloudsql.sh` with a `(proxy leg manually verified — see Test Coverage)` pointer, giving a reader skimming the top the same signal.
- `CLAUDE.md`'s `## Testing & Verification` section gained a new bullet (after the existing "Backend tests" bullet, matching its shape) documenting `bash scripts/__tests__/db-migration.integration.test.sh`: what it covers (real unmodified scripts against an ephemeral `postgres:16` container on port 55432), its Docker/`psql`/`pg_dump` prerequisites, its `SKIPPED`-locally-but-hard-fail-in-CI behavior, the `test-scripts` CI job name in both `ci-railway.yml` and `ci-cloudrun.yml`, and when to run it locally.
- Confirmed via `diff` that the Cloud SQL importer's TRUNCATE/type-to-confirm/`psql -f` body follows the identical pattern as the Railway importer (same statements, only variable names/URLs differ) — supporting the "covered indirectly" claim made in the new doc section without overstating it.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add the Test Coverage section to the DB migration runbook** - `3503203` (docs)
2. **Task 2: Document the test command in CLAUDE.md** - `03814cb` (docs)

**Plan metadata:** (this commit, following SUMMARY.md write)

## Files Created/Modified
- `docs/DB-MIGRATION.md` - New `## Test Coverage` section (D-02 gap statement) + two flagged bullets in the per-script summary
- `CLAUDE.md` - New Testing & Verification bullet documenting the DB-migration integration test command

## Decisions Made
- No deviation from D-02's exact wording — the doc explicitly distinguishes "directly exercised," "covered indirectly," and "manually verified only" rather than collapsing the middle category into either extreme.
- Kept the CLAUDE.md bullet purely additive (0 deleted lines, confirmed via `git diff --numstat`) so the existing frontend/backend bullets are untouched.

## Deviations from Plan

None - plan executed exactly as written. Zero code, CI, or script files were touched; both scripts under test (`scripts/db-import-railway.sh`, `scripts/db-import-cloudsql.sh`) were only read (via `diff`) to confirm the doc's "identical body" claim, never modified.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- `docs/DB-MIGRATION.md` and `CLAUDE.md` now carry the honest coverage picture that plans 74-03/74-04 (which build the actual `scripts/__tests__/db-migration.integration.test.sh` and CI wiring) must satisfy — the documented claims (row counts + exact fields, idempotency, guard-abort-via-surviving-rows, cross-database portability, `test-scripts` CI job name, port 55432) are now the acceptance bar those plans need to hit.
- No blockers for 74-03.

---
*Phase: 74-db-migration-ephemeral-postgres-test*
*Completed: 2026-07-26*

## Self-Check: PASSED

- FOUND: docs/DB-MIGRATION.md contains `## Test Coverage`
- FOUND: CLAUDE.md contains `bash scripts/__tests__/db-migration.integration.test.sh`
- FOUND commit: 3503203
- FOUND commit: 03814cb
