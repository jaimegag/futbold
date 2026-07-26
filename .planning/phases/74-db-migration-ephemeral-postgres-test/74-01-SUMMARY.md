---
phase: 74-db-migration-ephemeral-postgres-test
plan: 01
subsystem: testing
tags: [bash, psql, flyway, postgres, docker, testcontainers-style]

# Dependency graph
requires: []
provides:
  - "scripts/__tests__/_helpers.sh — shared sourced assert-helper library (PASS_COUNT/FAIL_COUNT, 8 assert_* helpers incl. psql-backed assert_row_count/assert_field_equals, print_results)"
  - "scripts/__tests__/db-migration-fixture.sql — purpose-built FK-linked seed data for the Phase 74 integration test, independent of scripts/seed-demo.sql"
  - "Rehearsed flyway/flyway Docker-image + volume-mount + container-name-DNS approach for applying the real Flyway schema to an ephemeral postgres:16 container (D-04)"
affects: [74-02, 74-03, 74-04, 74-05]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sourced bash helper library (_helpers.sh) shared across future test files without retrofitting existing tests"
    - "psql -t -A -c single-value query pattern for shell-based DB assertions, wrapped with `|| echo \"<psql-error>\"` to survive `set -e`"
    - "Fixture SQL omits explicit BIGSERIAL ids so sequence state (last_value) is deterministic and assertable"
    - "flyway/flyway Docker image + -v host-path:/flyway/sql mount + container-name DNS on a user-defined docker network, not localhost/host.docker.internal"

key-files:
  created:
    - scripts/__tests__/_helpers.sh
    - scripts/__tests__/db-migration-fixture.sql
  modified: []

key-decisions:
  - "D-11 discretion exercised: did NOT retrofit csv-cleanup.test.sh / db-import-local.test.sh onto _helpers.sh — kept blast radius to two new files, keeping D-12's 'still passes, unmodified' evidence trivially strong"
  - "Fixture omits id columns entirely so BIGSERIAL sequences advance naturally (players_id_seq.last_value=3), which plan 74-04's idempotency assertion depends on"
  - "Fixture validated against a real Flyway-migrated schema (not just eyeballed) using disposable container futbold-fixchk-pg / network futbold-fixchk-net on port 55432 — proves D-04's flyway/flyway approach works before plan 74-03 depends on it"

patterns-established:
  - "assert_row_count / assert_field_equals: psql-backed assertions that delegate PASS/FAIL bookkeeping to assert_eq, keeping message format uniform across the whole bash test suite"

requirements-completed: [TEST-02, TEST-03]

# Metrics
duration: ~20min (includes an unplanned macOS Docker Desktop daemon restart mid-verification)
completed: 2026-07-26
---

# Phase 74 Plan 01: Shared Test Helpers & DB-Migration Fixture Summary

**Extracted a sourced psql-aware assert-helper library and authored a purpose-built FK-linked SQL fixture, both validated against a real Flyway-migrated `postgres:16` schema via the `flyway/flyway` Docker image.**

## Performance

- **Duration:** ~20 min (includes recovery from a transient Docker Desktop daemon outage during Task 2 verification)
- **Started:** 2026-07-26T05:03:00Z (approx.)
- **Completed:** 2026-07-26T05:14:00Z
- **Tasks:** 2/2 completed
- **Files modified:** 2 created, 0 modified

## Accomplishments
- `scripts/__tests__/_helpers.sh` created: sourced (not executed) bash library owning `PASS_COUNT`/`FAIL_COUNT` and 8 `assert_*` helpers — the six existing ones migrated verbatim from `db-import-local.test.sh`/`csv-cleanup.test.sh`, plus two new psql-backed helpers (`assert_row_count`, `assert_field_equals`) that the Phase 74 integration test (plans 74-03/74-04) will depend on.
- `scripts/__tests__/db-migration-fixture.sql` created: 20 plain `INSERT`-only statements spanning `tournaments`, `players`, `player_positions`, `matches`, `match_squads`, `player_match_stats`, and `player_match_position_minutes` — FK-linked, ids omitted so `BIGSERIAL` sequences advance deterministically.
- Both pre-existing bash tests (`db-import-local.test.sh`, `csv-cleanup.test.sh`) remain byte-identical and green (D-12) — confirmed via `git status --porcelain` (no diff) and re-running both suites (17/17 assertions passing combined).
- Fixture provably loads into a real Flyway-migrated schema: ran `flyway/flyway` against a throwaway `postgres:16` container (D-04 rehearsal), then `psql -v ON_ERROR_STOP=1 -f` loaded the fixture with exit 0, and the exact plan-specified assertion string (`3/2/3/3/Ada Fixture/3` — players/matches/stats counts, `players_id_seq.last_value`, `players.name`, `matches.goals_for`) matched exactly.
- Container (`futbold-fixchk-pg`) and network (`futbold-fixchk-net`) removed after validation; confirmed absent via `docker ps -a --filter` / `docker network ls --filter`.
- All five `scripts/db-*.sh` migration scripts remain byte-for-byte unmodified (`git status --porcelain` / `git diff --name-only` both empty) — SC-1/D-13 compliance verified.

## Task Commits

Each task was committed atomically:

1. **Task 1: Extract the shared assert-helper library** - `e7ce922` (feat)
2. **Task 2: Author and validate the DB-migration fixture** - `06a9b69` (feat)

**Plan metadata:** (this commit, following SUMMARY.md write)

## Files Created/Modified
- `scripts/__tests__/_helpers.sh` - Sourced assert-helper library: counters + 8 `assert_*` helpers (6 migrated verbatim, 2 new psql-backed) + `print_results`
- `scripts/__tests__/db-migration-fixture.sql` - FK-linked INSERT-only seed data for tournaments/players/player_positions/matches/match_squads/player_match_stats/player_match_position_minutes

## Decisions Made
- Did not retrofit `csv-cleanup.test.sh` / `db-import-local.test.sh` onto `_helpers.sh` in this phase — explicitly permitted by D-11's Claude's-discretion clause, and keeps D-12's "unmodified and still passing" evidence maximally strong for this plan.
- Fixture rows and exact values (players, jersey numbers, match scores, stat lines, position minutes) follow the plan's literal specification exactly — no deviation needed since the plan fully specified FK-safe insertion order and expected post-load state.

## Deviations from Plan

None — plan executed exactly as written. One environmental interruption occurred (see Issues Encountered) but required no code or scope changes.

## Issues Encountered
- Mid-way through Task 2's fixture-validation step, the local Docker Desktop daemon became transiently unavailable (`Docker Desktop is unable to start`, `500 Internal Server Error` on the docker socket ping). This was an environment issue, not a code or plan defect. Restarted Docker Desktop (`osascript -e 'tell application "Docker" to quit'` then `open -a Docker`), waited for `docker info` to succeed again, re-ran the full container-create → Flyway-migrate → fixture-load → assert → cleanup sequence from scratch, and it completed successfully with the exact expected result. No leftover containers/networks from the failed first attempt (the `--rm` container had already exited; a stale `futbold-fixchk-pg`/`futbold-fixchk-net` from the aborted run was removed before retrying).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- `_helpers.sh` is ready to be sourced by `db-migration.integration.test.sh` in plans 74-03/74-04 — `assert_row_count`/`assert_field_equals` are the exact-value assertion primitives D-03.1 requires.
- `db-migration-fixture.sql` is proven to load cleanly against the real V1–V13 Flyway schema with deterministic sequence state, ready to be the seed data plan 74-03's export step reads from.
- The `flyway/flyway` image + volume-mount + container-name-DNS approach (D-04) is now rehearsed end-to-end and known to work on this macOS Docker Desktop box — plan 74-03 can reuse this exact container-lifecycle pattern with confidence.
- No blockers for plan 74-02.

---
*Phase: 74-db-migration-ephemeral-postgres-test*
*Completed: 2026-07-26*

## Self-Check: PASSED

- FOUND: scripts/__tests__/_helpers.sh
- FOUND: scripts/__tests__/db-migration-fixture.sql
- FOUND commit: e7ce922
- FOUND commit: 06a9b69
