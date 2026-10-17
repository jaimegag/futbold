---
phase: 123-preferred-positions-removal
plan: 01
subsystem: backend-schema
tags: [spring-boot, flyway, jpa, testcontainers, postgres, db-migration]

requires:
  - phase: 116-117
    provides: "V16/V17 migrations and the 16-code Position vocabulary this plan leaves untouched"
provides:
  - "Flyway V18: DROP TABLE player_positions (first table removal)"
  - "Player API and player-view PlayerInfo with no positions component"
  - "DB-migration suite, fixture, README figure and demo seed working on the V18 schema (11 tables)"
  - "CLAUDE.md, README.md and docs/DB-MIGRATION.md describing the V18 schema; V19 is next"
affects: [123-03 export and ship, 123-04 prod confirmation, 124 roster redesign]

actuals:
  tokens: 3700
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "Raw-JSON (Map) assertions for wire-shape absence checks in ITs"
    - "Unknown-field tolerance via Spring Boot's default Jackson FAIL_ON_UNKNOWN_PROPERTIES=false, no guard added"

key-files:
  created:
    - backend/src/main/resources/db/migration/V18__drop_player_positions.sql
  modified:
    - backend/src/main/java/com/futbold/player/Player.java
    - backend/src/main/java/com/futbold/player/PlayerDto.java
    - backend/src/main/java/com/futbold/player/PlayerService.java
    - backend/src/main/java/com/futbold/player/Position.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewDto.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
    - backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
    - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
    - scripts/__tests__/db-migration-fixture.sql
    - scripts/__tests__/db-migration.integration.test.sh
    - scripts/__tests__/README.md
    - scripts/seed-demo.sql
    - CLAUDE.md
    - README.md
    - docs/DB-MIGRATION.md

key-decisions:
  - "V18 is a bare DROP TABLE with no IF EXISTS so a missing table fails loudly"
  - "Entity mapping removal and V18 land in one commit because ddl-auto=validate would otherwise break boot"
  - "Stale positions field on update is tolerated by Jackson defaults; no new guard (T-123-04)"

patterns-established:
  - "Removal phase: RED tests assert absence on the raw JSON wire shape, not on typed records"

requirements-completed: [POS-12, POS-13, POS-14]

duration: ~6 min (continuation run after a Docker-wedge checkpoint)
completed: 2026-10-17
status: complete
plan_head_before: eb2a2382bf38cbc8135f62dcf8d830f78444375b
plan_head_after: 1bb803ee
---

# Phase 123 Plan 01: Backend and Schema Summary

**Backend stops reading and writing preferred positions: players are created and edited with name and jersey only, PlayerInfo and PlayerResponse drop `positions`, and Flyway V18 drops `player_positions`, proven on real Postgres by nine green ITs, the DB-migration suite (56 assertions) and a demo-seed load.**

## Performance

- **Duration:** about 6 minutes for this continuation run (the earlier attempt stopped at a blocking-human Docker precondition and committed nothing)
- **Completed:** 2026-10-17T23:17Z
- **Tasks:** 3 (1 tracer with TDD, 2 auto)
- **Files modified:** 20 (1 created, 19 modified)

## Accomplishments

- Tracer: a player can be created (201) and updated (200) over HTTP with only name and jerseyNumber. Neither API returns a `positions` key, a stale `positions` field on update is ignored, and Spring boots under `ddl-auto=validate` on a V18 schema without the table.
- Flyway V18 (`DROP TABLE player_positions;`) and the removal of the `Player` entity mapping landed in the same commit (T-123-01).
- The DB-migration suite, its fixture, its self-checked README figure and `seed-demo.sql` all work on V18: 11 application tables on source and target, no fixture insert or row count for the dropped table, `self-count OK` at 56, and the seed loads with `ON_ERROR_STOP` into a Flyway-migrated V18 database.
- CLAUDE.md Database bullet now says 11 tables, describes V18 as the first table removal, and names V19 next. README's roster bullet no longer offers preferred positions. One docs sentence is count-free. One stale `Position.java` comment clause was removed.

## TDD Gate Compliance

**RED** (`03e35039`, `test(123-01)`): three new `PlayerControllerIT` tests plus the `PlayerViewControllerIT` raw-JSON assertion, run with `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT,PlayerViewControllerIT` against a real Testcontainers Postgres. Exit 1, Failsafe `Tests run: 47, Failures: 4`. Failing target-assertion tests:

| Test | Failure |
|---|---|
| `PlayerControllerIT.createPlayer_withNameAndJerseyOnly_returns201WithoutPositions` | expected 201 CREATED, was 400 BAD_REQUEST (NotEmpty positions validation) |
| `PlayerControllerIT.updatePlayer_ignoresStalePositionsField` | setup create expected 201, was 400 BAD_REQUEST |
| `PlayerControllerIT.v18_dropsPlayerPositionsTable` | `to_regclass('public.player_positions') IS NULL` expected true, was false |
| `PlayerViewControllerIT.getStats_validToken_returns200WithAggregates` | player entry `{"id"=7, ..., "positions"=["ST"]}` not to contain key `positions` |

`gsd_run check tdd-red-evidence` on the JUnit XML record for the first test returned `RED_EVIDENCE_OK` (`target_test_failed`, format `junit`, 3 failures in `PlayerControllerIT`, no report errors). Semantic assessment: every target ran on a live container and failed on the planned assertion, with no infrastructure fault. This replaces the earlier INVALID run (ryuk container failed to start, HTTP 500).

**GREEN** (`99777408`, `feat(123-01)`): the same command, exit 0, `BUILD SUCCESS`, `PlayerControllerIT` 10 tests (deleted order test, +3 new) and `PlayerViewControllerIT` 36 tests all passing. No REFACTOR commit was needed.

The tracer feedback gate ran in `end-of-phase` mode with an automated-only `<verify>`: the verify command was re-run green, so expansion to Tasks 2 and 3 proceeded.

## Task Commits

1. **Task 1 RED:** `03e35039` (test)
2. **Task 1 GREEN:** `99777408` (feat)
3. **Task 2: DB-migration suite, fixture, README figure, demo seed:** `4e48d96f` (chore)
4. **Task 3: docs and Position.java comment:** `1bb803ee` (docs)

**Plan metadata:** committed separately after this file (docs: complete plan).

The plan-head ledger reads `eb2a2382`, but `git rev-list --count eb2a2382..HEAD` also counts five interleaved non-plan commits (Plan 123-02's `e783727b`, `9e6929c8`, `8a152d87`, `e0a4e180` and the orchestrator's `46e3df1b`). The `commits: 4` above is the 123-01-scoped count by commit subject, as the continuation instructions directed.

## Verification Results

- `mvn -B -f backend/pom.xml verify` (full): exit 0, `BUILD SUCCESS`, 200 unit tests and 103 IT tests, 0 failures. All nine ITs ran: `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `MatchControllerIT`, `V17MatchFormationMigrationIT`, `V13BackfillMigrationIT`, `TournamentControllerIT`, `V16PositionRewriteMigrationIT`, `AggregateStatsControllerIT`, `PlayerControllerIT`.
- `bash scripts/__tests__/db-migration.integration.test.sh`: first run `Results: 56 passed, 0 failed` plus `SELF-COUNT DRIFT ... observed 56, README says 57` (expected). After the README edit: `Results: 56 passed, 0 failed` and `self-count OK: db-migration.integration.test.sh — 56 == README`.
- Seed check on a throwaway postgres:16 on port 55433: `SEED_ON_V18_OK players=13 v18=1 table_gone=true`. Container and network were removed (neither `futbold-seed123-pg` nor `futbold-seed123-net` remains).
- `bash scripts/__tests__/seed-demo.test.sh`: `Results: 55 passed, 0 failed`, `self-count OK`.
- `bash scripts/__tests__/doc-links.test.sh`: `Results: 6 passed, 0 failed`, `DOC-LINKS PASSED`.
- All Task 1, 2 and 3 acceptance greps passed, including V1-V17 byte-identical against `07437a49` and the csvimport/stats/`V16PositionRewriteMigrationIT`/`PositionTest` untouched checks.

## Decisions Made

None beyond the plan. V18 carries no `IF EXISTS`, and the entity mapping was removed in the same commit as V18, as specified.

## Deviations from Plan

None - plan executed exactly as written, with two process notes:

- The first GREEN commit (`989e0c49`) omitted two staged-but-forgotten test files (`PlayerControllerIT`, `PlayerViewControllerIT`) and would not have compiled alone. It was unpushed, so it was amended in place before any further work; the shipped GREEN commit is `99777408`.
- The RED record for the classifier had to live inside the project directory, so it was written to the gitignored `local/` and deleted afterwards.

**Total deviations:** 0 auto-fixed.

## Issues Encountered

- Prior attempt: Docker daemon wedged (ryuk start failure, HTTP 500), which produced an INVALID_RED run. The operator restarted Docker Desktop and the continuation ran cleanly on the first attempt with no retry needed.

## Named Residual

- README's `docs/images/roster.png` still shows the Preferred Positions column. Refreshing it needs a `scripts/seed-demo.sh` capture session and belongs after Phase 124's roster redesign, which changes the roster again. Not done here, by plan.

## Known Stubs

None.

## Threat Flags

None. The only new surface is none: the plan removes a field and a table, and takes no new untrusted input.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Everything is committed locally and unpushed. V18 reaches origin only after Plan 03's Cloud SQL export checkpoint (D-05).
- Plan 02 (frontend) is already complete, so Plan 03 (export and ship) is unblocked.

## Self-Check: PASSED

- V18 migration file exists; commits `03e35039`, `99777408`, `4e48d96f`, `1bb803ee` are all ancestors of HEAD.

---
*Phase: 123-preferred-positions-removal*
*Completed: 2026-10-17*
