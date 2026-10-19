---
phase: 124-roster-rework
plan: 01
subsystem: api
tags: [spring-boot, jpa, jpql, testcontainers, roster]

requires:
  - phase: 123-roster-form-simplification
    provides: V18 schema (player_positions dropped), PlayerResponse without positions
provides:
  - "GET /api/players and every single-player response carry lastAppeared (YYYY-MM-DD or null) and joinedSeason (string or null)"
  - "PlayerRepository.findLastAppearedDates and findJoinedSeasons aggregate queries keyed by player id"
affects: [124-02, 124-03, roster, frontend Player type]

actuals:
  tokens: 2343
  tasks: 2
  commits: 4
plan_head_before: 1ae6e3bceacdc44e621d246124d4d445fda65004
plan_head_after: 409f08fc7db3a83de2559696a37679aa3f3eadd5

tech-stack:
  added: []
  patterns:
    - "Whole-team aggregate lookup (two JPQL queries, Maps keyed by player id) built once per call and read by id in toResponse, instead of per-player queries"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/player/PlayerDto.java
    - backend/src/main/java/com/futbold/player/PlayerRepository.java
    - backend/src/main/java/com/futbold/player/PlayerService.java
    - backend/src/test/java/com/futbold/player/PlayerControllerIT.java

key-decisions:
  - "lastAppeared counts only a stats row with minutes_played > 0 (D-01); squad membership alone never sets it"
  - "joinedSeason is MIN(tournaments.season) over any squad, SCHEDULED matches included, null seasons ignored (D-09/D-10)"
  - "Single-player paths run the same whole-team aggregate lookup so every response path carries the real values (D-03)"
  - "No Flyway migration; V19 stays free. Player-view package, stats package and migrations untouched (T-124-01)"

patterns-established:
  - "PlayerActivity private record in PlayerService: two Maps keyed by player id, absent id reads null"

requirements-completed: [ROST-22, ROST-23]

coverage:
  - id: D1
    description: "GET /api/players returns lastAppeared per player: latest match date with recorded minutes, null otherwise"
    requirement: ROST-22
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/player/PlayerControllerIT.java#getAll_lastAppeared_isLatestMatchDateWithRecordedMinutes"
        status: pass
    human_judgment: false
  - id: D2
    description: "GET /api/players returns joinedSeason per player: lowest non-null season of any squad, null otherwise"
    requirement: ROST-23
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/player/PlayerControllerIT.java#getAll_joinedSeason_isLowestNonNullSeasonOfAnySquad"
        status: pass
    human_judgment: false
  - id: D3
    description: "Single-player GET and deactivate responses carry the same two keys and values as the list"
    requirement: ROST-22
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/player/PlayerControllerIT.java#getById_carriesLastAppearedAndJoinedSeason"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-10-19
status: complete
---

# Phase 124 Plan 01: Player API lastAppeared and joinedSeason Summary

**Player API gains `lastAppeared` (latest match date with recorded minutes) and `joinedSeason` (lowest non-null season of any squad), computed in two aggregate JPQL queries and pinned on raw JSON by Testcontainers ITs written red first**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-10-19T02:28:00Z (approximate; not captured at start)
- **Completed:** 2026-10-19T02:34:00Z
- **Tasks:** 2 (tracer + auto, both TDD)
- **Files modified:** 4

## Accomplishments

- `PlayerResponse` appends `LocalDate lastAppeared` and `String joinedSeason` after `active`; serialized as `"2026-03-21"` / `"2024-25"` or `null`.
- `PlayerRepository.findLastAppearedDates()` (MAX match date over stats with `minutesPlayed > 0`) and `findJoinedSeasons()` (MIN season over `MatchSquad`, non-null seasons only, no status filter).
- `PlayerService` builds a private `PlayerActivity` record once per call (two queries, never per player) and `toResponse` is the single `PlayerResponse` constructor site; `findAll`/`findById` are read-only transactions.
- `PlayerControllerIT` gained a `seedActivity()` fixture (five players, three tournaments, five matches, squads, stats) and three raw-JSON tests. `cleanUp` now `TRUNCATE ... CASCADE` because squads and stats reference players with no cascade.

## TDD Gate Compliance

Both TDD tasks have a `test(124-01)` commit before the matching `feat(124-01)` commit.

**Task 1 (tracer) RED** (`a2054fea`): command `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT`, exit 1. `Tests run: 11, Failures: 1` in `PlayerControllerIT`; target `getAll_lastAppeared_isLatestMatchDateWithRecordedMinutes` failed with `Expecting map: {"active"=true, "id"=1, "jerseyNumber"=10, "name"="Regular", "photoUrl"=null} to contain entries: ["lastAppeared"="2026-03-21"]`. The 10 existing tests passed. Semantic assessment: the target ran and failed on the planned assertion for the planned reason (key absent from the unchanged response); no compile, fixture or load fault. Not run through `gsd_run check tdd-red-evidence`: `workflow.tdd_mode` is not enabled in `.planning/config.json` and this plan is `type: execute`, so the gate is advisory here.

**Task 1 GREEN** (`5e48d3a1`): `Tests run: 11, Failures: 0`, BUILD SUCCESS. Tracer feedback gate: `<verify>` is automated-only and `human_verify_mode` is the default `end-of-phase`, so the verify command was re-run (the GREEN run above) and passed. Tracer verified end-to-end, expansion continued.

**Task 2 RED** (`8a46020d`): same command, exit 1, `Tests run: 13, Failures: 2`. `getAll_joinedSeason_isLowestNonNullSeasonOfAnySquad` and `getById_carriesLastAppearedAndJoinedSeason` both failed with `could not find the following map entries: ["joinedSeason"="2024-25"]`. The getById test passed its `lastAppeared` assertions first and failed on `joinedSeason`, as intended. The other 11 tests passed. Semantic assessment: both targets ran and failed on the missing key.

**Task 2 GREEN** (`409f08fc`): `PlayerControllerIT` `Tests run: 13, Failures: 0`. Full `mvn -B -f backend/pom.xml verify`: unit `Tests run: 200, Failures: 0, Errors: 0`; Failsafe `Tests run: 106, Failures: 0, Errors: 0, Skipped: 0`, BUILD SUCCESS. All nine ITs reported: `PlayerViewControllerIT` (36), `PlayerViewDeactivatedResolutionIT` (2), `MatchControllerIT` (23), `V17MatchFormationMigrationIT` (1), `V13BackfillMigrationIT` (1), `TournamentControllerIT` (24), `V16PositionRewriteMigrationIT` (1), `AggregateStatsControllerIT` (5), `PlayerControllerIT` (13).

No REFACTOR commit was needed.

## Task Commits

1. **Task 1: Tracer, lastAppeared** - `a2054fea` (test, RED), `5e48d3a1` (feat, GREEN)
2. **Task 2: joinedSeason, single-player paths, full gate** - `8a46020d` (test, RED), `409f08fc` (feat, GREEN)

**Plan metadata:** committed separately as `docs(124-01): complete player activity API plan`.

## Files Created/Modified

- `backend/src/main/java/com/futbold/player/PlayerDto.java` - `PlayerResponse` appends `lastAppeared`, `joinedSeason`
- `backend/src/main/java/com/futbold/player/PlayerRepository.java` - the two aggregate JPQL queries
- `backend/src/main/java/com/futbold/player/PlayerService.java` - `PlayerActivity` record, `loadActivity()`, `toResponse(p, activity)`; all response paths use it
- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` - TRUNCATE cleanup, `seedActivity()`, `getAllByName()`, three new tests

## Decisions Made

None beyond the plan. Followed D-01 to D-03 and D-09 to D-12 as written; no migration added (V19 stays free).

## Deviations from Plan

None - plan executed exactly as written. Two small notes, not deviations: the plan's Task 1 GREEN used a single `Map<Long, LocalDate>`, which Task 2 then replaced with the `PlayerActivity` record exactly as Task 2's action describes; and the `getById` test uses `getForEntity(...)` on `Map.class` without the `@SuppressWarnings` I briefly added, since it was unnecessary.

## Issues Encountered

None. One `ERROR ... duplicate key value violates unique constraint "players_jersey_number_key"` line appears in the IT log; it is the expected output of the existing `duplicateJerseyNumber_returns409` test.

## Known Stubs

None.

## Threat Flags

None. The new fields live on `PlayerResponse` only. `git diff --quiet 049f240a -- backend/src/main/java/com/futbold/playerview backend/src/main/java/com/futbold/stats backend/src/main/resources/db/migration` exits 0 (T-124-01 mitigation verified). One `new PlayerDto.PlayerResponse` constructor site and two aggregate queries per call (T-124-03).

Flagged assumptions carried forward from the plan for UAT: a stats row with minutes > 0 on a SCHEDULED or CANCELLED match would count toward `lastAppeared` (not expected, imports only write stats for played matches); a blank-string season written by a direct API call would sort lowest and show as an empty cell.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

The JSON contract for Plan 02 is fixed: `lastAppeared` is a `YYYY-MM-DD` string or `null`, `joinedSeason` is a string or `null`, both present on every player response. Plan 02 can mirror them in `frontend/src/types/player.ts`. Local data for Plan 03's browser UAT: match 32 is SCHEDULED with a 10-player squad and 0 minutes; tournament 8 has a null season.

## Self-Check: PASSED

- Modified files exist: PlayerDto.java, PlayerRepository.java, PlayerService.java, PlayerControllerIT.java (FOUND)
- Commits `a2054fea`, `5e48d3a1`, `8a46020d`, `409f08fc` are ancestors of HEAD (FOUND)
- Acceptance greps and the unchanged-paths diff against `049f240a` pass

---
*Phase: 124-roster-rework*
*Completed: 2026-10-19*
