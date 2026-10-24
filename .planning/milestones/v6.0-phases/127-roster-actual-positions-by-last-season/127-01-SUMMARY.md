---
phase: 127-roster-actual-positions-by-last-season
plan: 01
subsystem: api
tags: [spring-boot, jpa, jpql, testcontainers, roster, positions]

requires:
  - phase: 124-roster-rework
    provides: PlayerActivity assembly (lastAppeared/joinedSeason) and the T-124-01 player-view boundary
provides:
  - "GET /api/players lastSeasonPositionMinutes: per-position minutes in each player's own last season, [] when none"
  - "PlayerRepository.findSeasonPositionMinutes aggregate and PlayerService.pickLastSeasonPositionMinutes reduction"
affects: [127-02 roster frontend, ROST-25]

tech-stack:
  added: []
  patterns:
    - "One aggregate query per request, reduced in memory by player id (third PlayerActivity map)"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/player/PlayerDto.java
    - backend/src/main/java/com/futbold/player/PlayerRepository.java
    - backend/src/main/java/com/futbold/player/PlayerService.java
    - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java

key-decisions:
  - "Reused StatsDto.PositionMinuteResponse for the new field; no new type, no migration (V19 stays free)"
  - "HAVING SUM(minutes) > 0 so a season of only zero-minute rows is never a last season (Claude's discretion, flagged in the plan)"
  - "Season pick is a service-side reduction over per-season rows, not SQL window functions"

patterns-established:
  - "Last season = lexical MAX non-null tournaments.season among position-minute rows; null-season rows ignored next to a real season, all kept when every season is null"

requirements-completed: [ROST-25]

duration: 25min
completed: 2026-10-22
status: complete
commits: 2
plan_head_before: 887fad05eed82317448562253cc57df28a33d025
plan_head_after: 7a62d024b3b577187569bc1119728e4c42096443
actuals:
  tokens: 4000
  tasks: 2
  commits: 2
---

# Phase 127 Plan 01: Last-season position minutes on the player API Summary

**`GET /api/players` now carries `lastSeasonPositionMinutes` per player (his own lexical-MAX season's per-position minutes, `[]` when none), picked from one aggregate query, with the token-reachable player view proven to stay without it.**

## Performance

- **Duration:** about 25 min
- **Tasks:** 2
- **Files modified:** 5 (3 backend main, 2 backend IT)

## Accomplishments

- `PlayerResponse` gains `List<StatsDto.PositionMinuteResponse> lastSeasonPositionMinutes`, the single constructor site in `PlayerService.toResponse`, so list, single GET, create, update, deactivate, reactivate and photo upload all carry it.
- `findSeasonPositionMinutes` groups position minutes by player, season, position (HAVING sum > 0, ordered minutes DESC then position code); `pickLastSeasonPositionMinutes` keeps each player's lexical-MAX non-null season, skips null-season rows next to a real season, and keeps them all when every season is null.
- Four `getAll_lastSeasonPositionMinutes_*` ITs over a six-player, five-tournament fixture plus a `doesNotContainKey` assertion on the player-view map.

## Task Commits

1. **Task 1: Tracer, lastSeasonPositionMinutes end to end** - `b094f8b5` (feat)
2. **Task 2: Null-season fallback, recorded-minutes rule, player-view boundary** - `7a62d024` (feat)

TDD note: the plan is `type: execute` and `workflow.tdd_mode` is false, so each task is one commit carrying its test and implementation together. RED was run and recorded before every GREEN, but there are no separate `test(...)` commits. Not a gate violation under this config.

## RED evidence

**Task 1** (`mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT`, before any production change): 14 tests run, 1 failure, the target `getAll_lastSeasonPositionMinutes_isEachPlayersOwnLastSeason` at the first extraction, `Expecting actual not to be null` (the key was absent, so the list read null). The 13 existing tests passed. Semantic assessment: the target ran and failed on the planned assertion for the intended reason (missing field), not on setup or fixture.

**Task 2** (before the HAVING and fallback changes): 17 tests run, 2 failures, as the plan predicted.
- `getAll_lastSeasonPositionMinutes_fallsBackToAllMinutesWhenEverySeasonIsNull`: expected `[("ST", 70)]`, actual `[]`.
- `getAll_lastSeasonPositionMinutes_countsOnlyRecordedMinutes`: expected `[("CM", 30)]`, actual `[("ST", 0)]`.
- `getAll_lastSeasonPositionMinutes_ignoresNullSeasonNextToARealSeason` already passed (Task 1 skips null-season rows), so it was red-checked by mutation.

## Red-checks by mutation

- **D-127-03:** changed the pass-two guard to also keep null-season rows for a player with a real season. `getAll_lastSeasonPositionMinutes_ignoresNullSeasonNextToARealSeason` failed with actual `[("RB", 25), ("GK", 80)]` against expected `[("RB", 25)]`. Code restored (byte-identical to the committed version).
- **D-127-08:** changed the `PlayerViewControllerIT` key from `lastSeasonPositionMinutes` to `name`. `getStats_validToken_returns200WithAggregates` failed at the new assertion (the player map does contain `name`). Restored.

## Verification

- Two-class run (`-Dit.test=PlayerControllerIT,PlayerViewControllerIT`): BUILD SUCCESS, PlayerViewControllerIT 36/36, PlayerControllerIT 17/17.
- Full `mvn -B -f backend/pom.xml verify`: BUILD SUCCESS. 201 unit tests; 118 IT tests across all nine ITs: PlayerViewControllerIT 36, PlayerViewDeactivatedResolutionIT 2, MatchControllerIT 23, V17MatchFormationMigrationIT 1, V13BackfillMigrationIT 1, TournamentControllerIT 32, V16PositionRewriteMigrationIT 1, AggregateStatsControllerIT 5, PlayerControllerIT 17. No container-startup flake, so no re-run was needed.
- `git diff --quiet 5fbb99f9` over `playerview`, `stats` and `db/migration`: unchanged.
- One `new PlayerDto.PlayerResponse` site and one `findSeasonPositionMinutes` call in `PlayerService`.

## Deviations from Plan

None. The plan was executed as written. The tracer gate was satisfied by the Task 1 green run (a passing end-to-end `verify` of the slice before expansion). Not tracked as a deviation: `PlayerService`'s `lastSeason.merge` lambda picks the larger season with `compareTo >= 0`, equivalent to the plan's "lexical MAX".

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input or trust boundary; T-127-01 (player-view leak) is mitigated and red-checked, T-127-02 by the fixture, T-127-03 by the single aggregate query.

## Issues Encountered

None.

## Next Phase Readiness

Plan 02 can mirror the contract: JSON key `lastSeasonPositionMinutes`, a list of `{position: string, minutes: number}`, always present and `[]` when empty, minutes descending.

## Self-Check: PASSED

- FOUND: all five modified files.
- FOUND commits `b094f8b5` and `7a62d024` in HEAD's history; `rev-list` count from the recorded base is 2.
