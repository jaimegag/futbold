---
phase: 142-tournament-top-performers
plan: 01
subsystem: api
tags: [spring-boot, jpa, token-view, stats, testcontainers]

requires:
  - phase: 93-token-tournament-view
    provides: the /api/player/{token}/tournaments/{id}/** handler group and the unscoped-read rule (93-02 D-08)
provides:
  - "GET /api/player/{token}/tournaments/{tournamentId}/top-performers returning [{playerId, playerName, goals, assists}]"
  - "StatsDto.TopPerformerResponse and StatsService.getTournamentTopPerformers"
  - "Pins that deactivated scorers are counted by both the token endpoint and /api/stats (TOUR-09, D-11)"
affects: [142-02 tournament page Top Scorers / Top Assisters cards]

actuals:
  tokens: 4270
  tasks: 2
  commits: 2
plan_head_before: 21e57944f07d6fd2d048b37ff97d9a0378800a08
plan_head_after: b484e7de81f71154658ae0fb4d5cbe139efeab84
commits: 2

tech-stack:
  added: []
  patterns:
    - "Token read endpoint = resolvedPlayer guard + service call, 404 via existsById (IN-01 shape)"
    - "Token rows reuse the manager's aggregate query, then project to the minimum fields"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/stats/StatsDto.java
    - backend/src/main/java/com/futbold/stats/StatsService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
    - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java

key-decisions:
  - "getTournamentTopPerformers calls getAggregateStats(List.of(tournamentId), null) and filters to goals>0 || assists>0, so token and manager modes cannot count differently; no query edit and no active filter (D-09, D-11)"
  - "No server-side ranking: row order is the aggregate query's and is not part of the contract"

patterns-established:
  - "Red-check a regression pin by temporarily adding the forbidden predicate to the query, confirm red, revert, prove with git diff against the base"

requirements-completed: [VIEW-20, TOUR-09]

coverage:
  - id: D1
    description: "Token holder fetches a tournament's top performers: only players with a goal or assist, each as exactly {playerId, playerName, goals, assists}, counted for that tournament only"
    requirement: VIEW-20
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java#getTournamentTopPerformers_validToken_returnsOnlyScorersAndAssistersWithFourFields"
        status: pass
    human_judgment: false
  - id: D2
    description: "Invalid token 401 INVALID_TOKEN, expired token 401 EXPIRED, unknown tournament 404, fixture-less tournament 200 and []"
    requirement: VIEW-20
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java#getTournamentTopPerformers_invalidToken_returns401"
        status: pass
      - kind: integration
        ref: "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java#getTournamentTopPerformers_expiredToken_returns401WithExpiredCode"
        status: pass
      - kind: integration
        ref: "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java#getTournamentTopPerformers_validTokenUnknownTournament_returns404"
        status: pass
      - kind: integration
        ref: "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java#getTournamentTopPerformers_validTokenRealTournamentWithNoMatches_returns200AndEmptyList"
        status: pass
    human_judgment: false
  - id: D3
    description: "A deactivated scorer is counted by the token endpoint and by /api/stats?tournamentIds=; both pins were red under a temporary active filter"
    requirement: TOUR-09
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java#getTournamentTopPerformers_includesDeactivatedPlayer"
        status: pass
      - kind: integration
        ref: "backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java#singleTournament_includesDeactivatedPlayer"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-11-24
status: complete
---

# Phase 142 Plan 01: Tournament Top Performers API Summary

**Token-scoped `GET /api/player/{token}/tournaments/{id}/top-performers` returning only `{playerId, playerName, goals, assists}` for players with a goal or assist, built on the manager's own aggregate query so deactivated scorers are counted on both sides**

## Performance

- **Duration:** 4 min
- **Started:** 2026-11-24T15:07:57Z
- **Completed:** 2026-11-24T15:11:09Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- One DTO record, one service method and one handler give a token holder the data for the Top Scorers and Top Assisters cards (VIEW-20). Plan 02 calls it by the D-08 contract.
- The handler repeats the sibling `resolvedPlayer` guard. Invalid and expired tokens are refused by the unchanged interceptor, an unknown tournament is 404, and a tournament with no matches is 200 and `[]`.
- TOUR-09 is pinned on both sides without any query change: `findAggregateStats` and the migrations are byte-identical to base `b1bca7d6`.

## Task Commits

1. **Task 1: tracer, token holder fetches a tournament's top performers** - `aaba66bc` (feat)
2. **Task 2: edge cases, deactivated pins with red-check, full gate** - `b484e7de` (test)

**Plan metadata:** committed with this SUMMARY (docs: complete plan)

## Red and green evidence

- **Task 1 RED:** `mvn -B -f backend/pom.xml verify -Dit.test=PlayerViewControllerIT` ended `Tests run: 37, Failures: 0, Errors: 1` with `PlayerViewControllerIT.getTournamentTopPerformers_validToken_returnsOnlyScorersAndAssistersWithFourFields:886->getTopPerformers:204 » RestClient Error while extracting response for type [java.util.List<java.util.Map<java.lang.String, java.lang.Object>>] and content type [application/json]`. No handler mapped the path, so the 404 JSON object could not be read as a list. The 36 existing tests passed.
- **Task 1 GREEN:** `Tests run: 37, Failures: 0, Errors: 0 -- in com.futbold.playerview.PlayerViewControllerIT`, `BUILD SUCCESS`. (Surefire counts 37 methods: the plan's `grep -c '@Test'` count of 38 also matches the `@Testcontainers` annotation line.)
- **Task 2 red-check:** with `AND pms.player.active = true` temporarily added to `findAggregateStats`, both `PlayerViewControllerIT.getTournamentTopPerformers_includesDeactivatedPlayer` ("Deactivated scorer missing from top performers") and `AggregateStatsControllerIT.singleTournament_includesDeactivatedPlayer` ("Deactivated Player B missing from /api/stats") failed. The edit was reverted with `git checkout`, and `git diff --quiet b1bca7d6 -- PlayerMatchStatRepository.java db/migration` printed `QUERY_AND_SCHEMA_UNCHANGED`.
- **Full gate:** `mvn -B -f backend/pom.xml verify` ended `BUILD SUCCESS`: unit `Tests run: 201, Failures: 0, Errors: 0, Skipped: 0`, Failsafe `Tests run: 127, Failures: 0, Errors: 0, Skipped: 0` over all eleven ITs (PlayerViewControllerIT 42, AggregateStatsControllerIT 6 among them).

## Files Created/Modified

- `backend/src/main/java/com/futbold/stats/StatsDto.java` - `TopPerformerResponse(Long playerId, String playerName, long goals, long assists)`
- `backend/src/main/java/com/futbold/stats/StatsService.java` - `getTournamentTopPerformers`: 404 check, `getAggregateStats(List.of(tournamentId), null)`, filter, project
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` - the `top-performers` handler after `getTournamentMatches`
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` - `statRepository`, URL helper, four fixture helpers, six tests, stat cleanup in `setUp`
- `backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java` - `singleTournament_includesDeactivatedPlayer`

## Decisions Made

- Reuse `getAggregateStats` rather than a new query, so the token and manager counts cannot diverge (D-09). The cost is two extra aggregate queries per call (the per-player denominator map); acceptable for one team's data.
- No ranking or limit server-side; Plan 02 ranks client-side.

## Deviations from Plan

None - plan executed exactly as written. The tracer's RED was an unmapped-route deserialisation error rather than an assertion on the status code; it still proves the route did not exist and failed on the target test only.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Threat Flags

None. The one new surface (the token route) is T-142-01 to T-142-04 in the plan's register; T-142-01 and T-142-02 are mitigated and pinned by the invalid, expired and exact-key-set tests.

## Known Stubs

None.

## Next Phase Readiness

Plan 02 can fetch `/api/player/{token}/tournaments/{id}/top-performers` for the token view. No frontend file was touched here, so the frontend gate was not run (`git diff` shows backend files only).

## Self-Check: PASSED

---
*Phase: 142-tournament-top-performers*
*Completed: 2026-11-24*
