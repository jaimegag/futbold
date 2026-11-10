---
phase: 74-db-migration-ephemeral-postgres-test
plan: 04
subsystem: testing
tags: [bash, psql, pg_dump, postgres, docker, integration-test]

# Dependency graph
requires:
  - phase: 74-03
    provides: "scripts/__tests__/db-migration.integration.test.sh — working ephemeral-Postgres harness (preflight, container lifecycle, two Flyway-migrated databases, assert_ephemeral_target guard, fixture load, 13 self-check assertions)"
provides:
  - "scripts/__tests__/db-migration.integration.test.sh — the completed Phase 74 deliverable: the real, unmodified db-export-railway.sh / db-import-railway.sh / db-import-local.sh driven end-to-end with all four D-03 assertion classes (data fidelity, idempotency, guard-abort-with-surviving-row-evidence, cross-database portability), every prompt fed via stdin, 53 passing assertions"
  - "state_signature(url) — the idempotency/guard-abort comparison primitive (row counts + max(id) + sequence last_value + a specific field, joined) for any future destructive-script test in this repo to reuse"
  - "derive_target_db(url) — mirrors db-import-railway.sh's own TARGET_DB sed derivation so the test never hardcodes the typed confirmation string"
affects: [74-05]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "derive_target_db(url): re-derive the importer's own type-to-confirm string via the identical sed transform, rather than hardcoding it, so a future change to the importer's derivation breaks the test instead of silently diverging"
    - "state_signature(url): a single psql query producing counts + max(id) + sequence last_value + a field, joined with '|', used as the comparison unit for both idempotency (D-03.2) and guard-abort surviving-row evidence (D-03.3) — catches duplicate-append bugs (moves max(id)/last_value) and partial-truncate bugs (moves row counts) that a bare row-count check would miss"
    - "assert_nonzero_exit(label, rc): asserts on an already-captured exit code rather than re-invoking a command, needed because the destructive scripts under test cannot be safely re-run inside a helper the way assert_exit_code does"
    - "Local helper functions (assert_not_grep, assert_nonzero_exit, derive_target_db, state_signature) defined directly in the integration test file rather than in _helpers.sh, honoring this plan's declared files_modified scope of exactly one file"

key-files:
  created: []
  modified:
    - scripts/__tests__/db-migration.integration.test.sh

key-decisions:
  - "Kept all four new helper functions local to db-migration.integration.test.sh instead of extending _helpers.sh, since the plan's frontmatter declares files_modified as exactly one file — this keeps the diff's blast radius matching what was planned and re-verified against D-12 (the two pre-existing DB-free tests stay untouched)."
  - "Cast every state_signature subquery result to ::text explicitly before concatenating with || , rather than relying on Postgres's implicit numeric-to-text coercion for the concatenation operator, to remove any doubt about cross-version behavior."
  - "Reused the already-open TARGET_URL/SOURCE_URL/WORKDIR/DUMP_FILE variables from the 74-03 harness and Task 1 rather than re-deriving them, since the whole scenario runs as one continuous script — TYPED_TARGET_DB computed once in Task 1 is reused for both the Task 1 import and the Task 2 idempotency re-run."

patterns-established:
  - "assert_ephemeral_target(url) called immediately before every single destructive script invocation in this file (9 calls total across both tasks), not just once at setup — matching the phase's T-74-01/T-74-02 mitigation intent literally."

requirements-completed: [TEST-02]

# Metrics
duration: ~20min
completed: 2026-07-26
---

# Phase 74 Plan 04: Export/Import Scenario & D-03 Assertions Summary

**Completed the Phase 74 deliverable — drove the real, unmodified db-export-railway.sh, db-import-railway.sh, and db-import-local.sh end-to-end against the plan-74-03 ephemeral-Postgres harness, proving all four D-03 assertion classes (data fidelity, idempotency, guard-abort-before-TRUNCATE via surviving row data, and cross-database portability) with every confirmation prompt driven non-interactively from stdin: 53 passed, 0 failed.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-07-26 (continuing directly from 74-03)
- **Completed:** 2026-07-26T05:40:37Z
- **Tasks:** 2/2 completed
- **Files modified:** 1 (`scripts/__tests__/db-migration.integration.test.sh`, extended in both tasks)

## Accomplishments

- **Task 1 — export, cross-database import, data fidelity (D-01, D-03.1, D-03.4):** The real `db-export-railway.sh` runs unmodified from a `mktemp -d` workdir against `futbold_migr_source`; the dump is asserted to contain a `players` data section and no `flyway_schema_history` data section (proving `--exclude-table` did something); a second export in the same workdir is asserted to exit non-zero without clobbering the first dump (overwrite guard). The dump is then loaded via the real `db-import-railway.sh`, unmodified, into the differently-named `futbold_migr_target`, driving both prompts (`[y/N]` then the type-to-confirm database name) from piped stdin — the typed name derived via `derive_target_db()`, which mirrors the importer's own `sed` transform rather than hardcoding `futbold_migr_target`. Seven row counts, ten exact field values, and `players_id_seq.last_value` carried over from source to target are all asserted. Result after Task 1: **40 passed, 0 failed** (up from the 74-03 baseline of 13).
- **Task 2 — idempotency, guard-abort evidence, local round trip, non-interactive proof (D-03.2, D-03.3, D-01, SC-2):** Added `state_signature(url)` — row counts + `max(id)` + sequence `last_value` + a specific field, joined — as the comparison unit. Re-running `db-import-railway.sh` identically against the target twice produces an identical signature (D-03.2). Feeding a wrong typed database name, and separately a declined `[y/N]`, both exit non-zero **and** leave the target's signature (plus `players.name` id=1 = `Ada Fixture` and `players` row count = 3) unchanged — proving the abort happened before `TRUNCATE`, since exit code alone cannot distinguish that from truncated-then-failed (D-03.3). `db-import-local.sh`, invoked with an explicit `LOCAL_DATABASE_URL` override (never its real-localhost default), reloads the source database from its own dump and leaves its signature unchanged on both the accepted and declined paths (D-01). Finally, `db-import-local.sh` invoked with stdin from `/dev/null` exits non-zero rather than blocking, proving the suite can never hang on a non-TTY runner (SC-2). Result after Task 2: **53 passed, 0 failed**, exit code 0.
- Verified after every run: no `futbold-dbmigr-test-pg` container, no `futbold-dbmigr-test-net` network, `git status --porcelain` shows only the test file itself modified, and no new `railway-export-*.sql` files were created anywhere in the repo (two unrelated, pre-existing, gitignored dump files from prior manual sessions in the repo root were left untouched — out of scope for this task, see Deviations).
- Confirmed both pre-existing bash tests remain green: `db-import-local.test.sh` (4/4) and `csv-cleanup.test.sh` (13/13).
- Confirmed `git diff --stat` is empty for all five `scripts/db-*.sh` files under test — SC-1's "real, unmodified" guarantee holds.
- Marked `TEST-02` complete in `REQUIREMENTS.md` (the full integration test now genuinely exercises the scripts end-to-end with all four assertion classes). `TEST-03` remains Pending — CI wiring is 74-05's scope.

## Task Commits

Each task was committed atomically:

1. **Task 1: Export from source, import into the differently-named target, assert data fidelity** - `59a2e87` (feat)
2. **Task 2: Idempotency, guard-abort evidence, and the local importer round trip** - `d228285` (feat)

**Plan metadata:** (this commit, following SUMMARY.md write)

## Files Created/Modified

- `scripts/__tests__/db-migration.integration.test.sh` - Extended with the full export→import scenario: 4 new local helper functions (`assert_not_grep`, `assert_nonzero_exit`, `derive_target_db`, `state_signature`) plus 40 new assertions in Task 1 and 13 new assertions in Task 2, for a final total of 53 passing assertions (up from the 74-03 baseline of 13).

## Decisions Made

See `key-decisions` in frontmatter. Summary: kept all new assertion helpers local to the integration test file (not `_helpers.sh`) to honor the plan's declared single-file scope; explicitly cast every `state_signature` subquery to `::text` before concatenation; reused Task 1's `TYPED_TARGET_DB` in Task 2 rather than re-deriving it.

## Deviations from Plan

### Auto-fixed Issues

None — plan executed exactly as written. No bugs, missing functionality, or blocking issues were encountered during implementation.

### Out-of-Scope Discovery (logged, not fixed)

**Pre-existing stray `railway-export-*.sql` files in the repo root.** Before starting this plan, `git status --porcelain --ignored` showed two gitignored files (`railway-export-20260611.sql`, `railway-export-20260619.sql`) left in the repo root from earlier manual sessions (dated well before this plan). These are correctly gitignored (`git status --porcelain` without `--ignored` shows nothing) and are not created or touched by this test, which always runs the real exporter from a `mktemp -d` workdir. Per the scope-boundary rule, these pre-existing files were left alone rather than deleted — deleting another session's real local export dumps is out of scope for this plan and outside this executor's authority to judge as safe to discard.

---

**Total deviations:** 0 auto-fixed. 1 out-of-scope discovery logged (pre-existing gitignored files, not created by this plan, left untouched).

## Issues Encountered

None. Both scenario runs (Task 1 verification and the full Task 2 run) passed on the first attempt with no debugging required.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 74's actual deliverable is now complete and proven: the real, unmodified `db-export-railway.sh`, `db-import-railway.sh`, and `db-import-local.sh` are driven end-to-end against a throwaway `postgres:16` container, with all four D-03 assertion classes passing and every confirmation prompt fed non-interactively.
- `TEST-02` is closed. `TEST-03` (non-interactive driving + CI wiring) is partially satisfied here (the non-interactive-driving half, SC-2) — the remaining CI-wiring half is 74-05's explicit scope.
- No blockers for plan 74-05 (CI wiring into `ci-railway.yml` / `ci-cloudrun.yml`, plus the final phase-level `git diff --stat` re-check against the pre-phase history per T-74-07).

---
*Phase: 74-db-migration-ephemeral-postgres-test*
*Completed: 2026-07-26*

## Self-Check: PASSED

- FOUND: scripts/__tests__/db-migration.integration.test.sh
- FOUND: .planning/phases/74-db-migration-ephemeral-postgres-test/74-04-SUMMARY.md
- FOUND commit: 59a2e87
- FOUND commit: d228285
- FOUND commit: 750dbc7
