---
phase: 70-position-model
plan: 01
subsystem: api
tags: [spring-boot, jpa, flyway, postgres, junit5]

# Dependency graph
requires: []
provides:
  - "14-code backend Position enum (GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST)"
  - "PositionTest backend vocabulary drift guard (POS-06 backend half)"
  - "tournaments.squad_size column (V13), backfilled to 7 on all existing rows"
  - "TournamentService.validateSquadSize() server-side {7,9,11} enforcement"
  - "squadSize on TournamentResponse/CreateTournamentRequest/UpdateTournamentRequest"
affects: [70-02-frontend-vocabulary-guard, 71-roster-redesign, tournament-form]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Backend enum vocabulary drift guard: plain JUnit5 assertEquals over Position.values() names vs a canonical List.of(...), no codegen"
    - "Flyway ADD COLUMN + single UPDATE backfill mirrors V6 game_duration precedent exactly"
    - "validateSquadSize() private helper modeled 1:1 on parseFormat()'s validate-or-throw pattern"

key-files:
  created:
    - backend/src/main/resources/db/migration/V13__add_squad_size_to_tournaments.sql
    - backend/src/test/java/com/futbold/player/PositionTest.java
  modified:
    - backend/src/main/java/com/futbold/player/Position.java
    - backend/src/main/java/com/futbold/tournament/Tournament.java
    - backend/src/main/java/com/futbold/tournament/TournamentDto.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java

key-decisions:
  - "D-01 ordering applied exactly: GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST"
  - "No Flyway migration needed for the enum change — player_positions/player_match_position_minutes are free-form VARCHAR (V7 precedent)"
  - "Drift guard is a plain JUnit5 assertion over Position.values(), not codegen — confirmed non-vacuous by temporarily removing LWB/RWB and observing a compile failure"
  - "squad_size validated in the service layer (not @Min/@Max on the DTO) since {7,9,11} is a closed membership set, mirroring parseFormat()'s pattern"

patterns-established:
  - "Pattern: backend cross-file vocabulary invariants get a plain JUnit5 test asserting exact ordered equality, not a generation step"

requirements-completed: [POS-01, POS-02, POS-06]

# Metrics
duration: 9min
completed: 2026-07-19
---

# Phase 70 Plan 01: Backend Position Vocabulary + Tournament Squad Size Summary

**Extended the backend Position enum to 14 codes (added LWB/RWB/LCB/RCB), added a JUnit5 drift guard proving the vocabulary can't silently change, and wired `tournaments.squad_size` end-to-end (V13 migration → entity → DTO → service) with server-side `{7,9,11}` validation.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-07-19T02:29:00Z
- **Completed:** 2026-07-19T02:37:14Z
- **Tasks:** 3
- **Files modified:** 8 (2 created, 6 modified)

## Accomplishments
- `Position` enum now recognizes all 14 codes required for 9v9 (D-01 ordering)
- `PositionTest` fails CI if `Position.values()` ever adds/removes/reorders a code — verified non-vacuous by a live break/restore cycle during execution
- `tournaments.squad_size` persists end-to-end; every pre-existing tournament backfilled to 7 (7v7); new/updated tournaments reject null and non-{7,9,11} values with HTTP 400
- Full backend suite (unit + Testcontainers ITs) verified green with Docker running: 61/61 tests pass, including the new squadSize validation coverage

## Task Commits

1. **Task 1: Add LWB and RWB to the Position enum** - `4845dff` (feat)
2. **Task 2: Add the backend vocabulary drift-guard test (POS-06 backend half)** - `1bd5407` (test)
3. **Task 3: V13 squad_size migration + wire squadSize through tournament CRUD with validation** - `9e78f75` (feat)

**Plan metadata:** pending (docs: complete plan)

_Note: Task 2 was marked `tdd="true"` in the plan, but Task 1 (which implements the target enum) had already landed in a prior commit per the plan's own task split — so there was no genuine RED phase available for Task 2 to fail against. Instead, non-vacuousness was proven by temporarily reverting `Position.java` to 12 codes, confirming `PositionTest` fails to compile (missing `LWB`/`RWB` symbols), then restoring the correct enum before running the real GREEN test. This satisfies the acceptance criterion "temporarily removing LWB would make this test fail" without a literal RED commit._

## Files Created/Modified
- `backend/src/main/java/com/futbold/player/Position.java` - 14-code enum, LCB/RCB/LWB/RWB inserted per D-01 ordering
- `backend/src/test/java/com/futbold/player/PositionTest.java` - drift guard: exact ordered-name assertion + LWB/RWB regression anchor
- `backend/src/main/resources/db/migration/V13__add_squad_size_to_tournaments.sql` - ADD COLUMN squad_size INTEGER + backfill UPDATE to 7
- `backend/src/main/java/com/futbold/tournament/Tournament.java` - `squadSize` field (plain Integer, mirrors `gameDuration`)
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` - `squadSize` added to `TournamentResponse`, `CreateTournamentRequest`, `UpdateTournamentRequest`
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` - `validateSquadSize()` helper + wiring in `create`/`update`/`toResponse`
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` - updated constructor call sites for the new required param; added `createTournament_missingSquadSize_returns400`, `createTournament_invalidSquadSize_returns400`, `updateTournament_missingSquadSize_returns400`; existing tests assert the round-tripped `squadSize`
- `backend/src/test/java/com/futbold/match/MatchControllerIT.java` - updated `createTournament()`/`createCupTournament()` helper constructor call sites

## Decisions Made
- Enum ordering follows D-01 exactly: centre-back family (CB/LCB/RCB) grouped, wing-backs (LWB/RWB) after RB and before CDM.
- No Flyway migration for the Position enum change — confirmed via the V7 precedent that position columns are unconstrained VARCHAR.
- `validateSquadSize` lives in `TournamentService` (not DTO-level `@Min`/`@Max`) since {7,9,11} is a 3-value closed set, not a numeric range — mirrors the existing `parseFormat()` validate-or-throw idiom.
- Error copy taken verbatim from the plan/UI-SPEC Copywriting Contract: "Squad size is required" (null) / "Must be 7, 9, or 11" (out-of-set).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Updated existing IT test constructor call sites for the new required `squadSize` field**
- **Found during:** Task 3 (V13 migration + squad_size wiring)
- **Issue:** Adding `squadSize` to the `CreateTournamentRequest`/`UpdateTournamentRequest` records is a source-breaking change for every existing positional-constructor call site. `TournamentControllerIT.java` (7 call sites) and `MatchControllerIT.java` (2 call sites) would fail to compile, blocking `mvn test`'s `testCompile` phase entirely (not just their own execution).
- **Fix:** Added a `squadSize` argument (7, 9, or 11 as contextually appropriate) to every existing constructor call; added `.squadSize()` assertions to `createTournament_returnsCreated` and `updateTournament_updatesFields`; added three new tests (`createTournament_missingSquadSize_returns400`, `createTournament_invalidSquadSize_returns400`, `updateTournament_missingSquadSize_returns400`) covering the new validation path.
- **Files modified:** `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java`, `backend/src/test/java/com/futbold/match/MatchControllerIT.java`
- **Verification:** `mvn -B test` compiles cleanly; explicit run of `TournamentControllerIT`/`MatchControllerIT`/`PlayerControllerIT`/`PlayerViewControllerIT`/`PlayerViewDeactivatedResolutionIT`/`AggregateStatsControllerIT` with Docker running passes 61/61 (Flyway confirms "Successfully applied 13 migrations... now at version v13").
- **Committed in:** `9e78f75` (part of Task 3 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Necessary to keep the build compiling; no scope creep — only touched call sites of the exact DTO change the plan specified, plus added the missing/invalid-squadSize test coverage the plan's acceptance criteria already implied.

## Issues Encountered
- **Docker Desktop was not running at session start**, so `mvn test` initially only exercised the 51-53 plain-JUnit unit tests (Testcontainers `*IT.java` classes aren't picked up by the default Surefire include patterns — this project has no Failsafe plugin bound, a pre-existing quirk predating this plan, out of scope to fix here). Started Docker Desktop and waited for it to become ready, then explicitly ran the IT suite (`-Dtest=TournamentControllerIT,MatchControllerIT,...`) to get real Testcontainers-backed verification of the V13 migration and squad_size validation before committing Task 3. All 61 tests (unit + IT) pass.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Backend `Position` enum and `squad_size` are ready for the frontend half of this phase (70-02): the frontend vitest drift guard must assert the exact same 14-code canonical list (`GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST`) so the two guards can never disagree.
- `TournamentResponse.squadSize()` is available for the tournament form (D-05: new tournaments default to 9) and any read-only squad-size display on tournament header/list views.
- No blockers for Phase 70's remaining plans (actual-role derivation, roster indicator, preferred-positions detail page element).

---
*Phase: 70-position-model*
*Completed: 2026-07-19*

## Self-Check: PASSED

All 9 claimed files verified present on disk; all 4 claimed commit hashes (4845dff, 1bd5407, 9e78f75, d366782) verified present in git log.
