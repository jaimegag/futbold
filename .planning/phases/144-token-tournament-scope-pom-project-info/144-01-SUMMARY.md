---
phase: 144-token-tournament-scope-pom-project-info
plan: 01
subsystem: api
tags: [spring-boot, jpa, token-auth, access-control, integration-test]

requires:
  - phase: 93-player-token-tournament-scope
    provides: "findByPlayerSquadMembership membership rule and the five token tournament reads (93-01, 93-02)"
  - phase: 142-tournament-top-performers
    provides: "token /top-performers endpoint and accepted risk AR-142-01"
provides:
  - "The five token tournament endpoints answer only for tournaments the token's player has a match_squads row in"
  - "Out-of-scope tournaments get the unknown-id 404 exactly (status and body), on all five endpoints"
  - "TournamentRepository.existsPlayerSquadMembership and TournamentService.requirePlayerInTournament"
affects: [144-02, secure-phase 144, 142-SECURITY AR-142-01]

actuals:
  tokens: 3600
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Membership exists-query mirroring the list query's join, so list and detail never disagree"
    - "Scope check in the controller before the service call, so format validation cannot become an existence oracle"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java

key-decisions:
  - "D-01 kept: one exists check covers both 'no such tournament' and 'not yours', so both give the identical 404 with the shared TOURNAMENT_NOT_FOUND message"
  - "D-02 kept: membership is a match_squads row only (never player_match_stats), same join as the list query; the CASE WHEN COUNT form was accepted by Hibernate, so no fallback to a long-returning count was needed"
  - "93-02 D-09 kept: /matches still returns the tournament's full fixture list for an in-scope tournament"

patterns-established:
  - "assertTournamentNotFound / assertAllFiveTokenReadsNotFound IT helpers pin the D-01 contract in one place"

requirements-completed: [VIEW-21]

coverage:
  - id: D1
    description: "A token holder whose player has no squad row in a tournament gets the unknown-id 404 (same status and body) from all five token tournament endpoints"
    requirement: "VIEW-21"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId"
        status: pass
    human_judgment: false
  - id: D2
    description: "For the player's own tournament all endpoints still answer 200, /matches returns every match including ones the player has no squad row in, and the token list and detail agree"
    requirement: "VIEW-21"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getTournamentDetailAndMatches_ownTournament_returns200WithEveryMatchIncludingOnesThePlayerMissed"
        status: pass
    human_judgment: false
  - id: D3
    description: "Empty edge and check-order edge: a zero-match CUP answers 404 on all five endpoints, including /standings which would otherwise be a 400"
    requirement: "VIEW-21"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#tokenTournamentReads_tournamentWithNoMatches_return404OnAllFive"
        status: pass
    human_judgment: false
  - id: D4
    description: "Manager routes are unchanged: tournament, standings, bracket, matches and stats reads still answer 200 for a tournament the token's player has no squad row in"
    requirement: "VIEW-21"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#managerTournamentReads_playerHasNoSquadRow_stillReturn200"
        status: pass
    human_judgment: false

duration: 6min
completed: 2026-11-28
plan_head_before: c3ffa5118922630ecd823c31092c5615381e5cea
plan_head_after: d6a92bfb04cf290ea954c93b5eb711102aa02c3c
commits: 2
status: complete
---

# Phase 144 Plan 01: Token Tournament Scope Summary

**The five token tournament reads now answer only for tournaments the token's player has a `match_squads` row in; every other id, existing or not, gets the identical `404 {"error":"Tournament not found"}` (VIEW-21, closes AR-142-01).**

## Performance

- **Duration:** about 6 min
- **Started:** 2026-11-28T13:14:29Z
- **Tasks:** 2 of 2
- **Files modified:** 4 (no new files)

## Accomplishments

- `TournamentRepository.existsPlayerSquadMembership(playerId, tournamentId)`: `@Query` over the exact Tournament, Match, MatchSquad join of `findByPlayerSquadMembership`, so the token list and the five detail reads cannot disagree.
- `TournamentService.requirePlayerInTournament(playerId, tournamentId)`: throws the unknown-id 404 using a new shared `TOURNAMENT_NOT_FOUND` constant, which `findOrThrow` now uses too.
- `PlayerViewController`: one added line in each of the five token handlers (detail, standings, bracket, matches, top-performers), after the WR-02 `resolvedPlayer` check and before the delegating call, so a LEAGUE `/bracket` or a CUP `/standings` never answers 400 for a tournament the player is not in. The 93-02 D-08 and 142 D-10 comments are rewritten to the VIEW-21 rule.
- `PlayerViewControllerIT` reworked from 42 to 44 tests, pinned in both directions.

## Task Commits

1. **Task 1 (tracer): scope the token tournament detail read end to end** - `8d7a6d6a` (feat)
2. **Task 2: scope standings, bracket, matches and top performers; rewrite comments; pin edges and manager contrast** - `d6a92bfb` (feat)

## Red and Green Runs

Command: `mvn -B -f backend/pom.xml verify -Dit.test=PlayerViewControllerIT` (Docker up, `docker info` answered).

| Step | Result |
|------|--------|
| Task 1 red (before repository/service/handler) | 43 tests, 1 failure: `tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId` at its first detail assertion (status 200, not 404). Nothing else failed. |
| Task 1 green | 43 tests, 0 failures, BUILD SUCCESS. |
| Task 2 red (before the four remaining handlers) | 44 tests, 2 failures, both as predicted: `tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId` (`/standings` answered 200) and `tokenTournamentReads_tournamentWithNoMatches_return404OnAllFive` (`/standings` on the CUP answered 400). |
| Task 2 green | 44 tests, 0 failures, 0 errors, 0 skipped, BUILD SUCCESS. |

No container or Docker failure occurred in any run, so no infrastructure re-run was needed.

## Verification Evidence

- `grep -c "tournamentService.requirePlayerInTournament(player.getId(), tournamentId)"` on the controller prints 5.
- `grep -c "^    @Test$"` on the IT prints 44; the Failsafe report line reads `Tests run: 44, Failures: 0, Errors: 0, Skipped: 0`.
- Old comment literals ("deliberately NOT scoped", "any token holder may read any existing tournament") and old test names print 0; `VIEW-21 replaces 142 D-10` prints 1.
- `SCOPE_UNCHANGED`: `git diff --quiet e5d6ac7d` over `backend/.../match`, `.../stats`, `.../config`, `TournamentController.java`, `PlayerViewInterceptor.java`, `db/migration` and `frontend`, plus a clean `git status --porcelain` for the last two. No manager controller, delegate service, security config, migration or frontend file changed, so the frontend gate does not apply and V19 stays free.
- The full eleven-IT `mvn -B verify` is plan 144-02's last task, as the plan states.

## Decisions Made

See `key-decisions` above. No decision deviated from CONTEXT D-01, D-02 or D-03; no UI change (the existing `TournamentDetailPage` not-found branch handles the new 404).

## Deviations from Plan

None - plan executed exactly as written. One harmless slip: a no-op `Edit` attempt on the unchanged "Top Performers League" fixture was rejected by the tool and changed nothing.

The `CASE WHEN COUNT(ms) > 0` JPQL form was accepted at context startup, so the plan's documented fallback (a long-returning `COUNT` compared in the service) was not used.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or schema; the change narrows what an existing token surface returns. Threat register disposition: T-144-01 (scope on all five endpoints), T-144-02 (identical status and body, check before format validation) and T-144-03 (manager reads untouched) are each covered by an IT assertion named above. Marking AR-142-01 closed in `142-SECURITY.md` is left to the secure-phase step, as the plan says.

## Notes for the Orchestrator

- `.planning/STATE.md` carried an uncommitted modification before this plan started (visible in the initial git status); this plan's final state update builds on it.

## Self-Check: PASSED

- FOUND: backend/src/main/java/com/futbold/tournament/TournamentRepository.java
- FOUND: backend/src/main/java/com/futbold/tournament/TournamentService.java
- FOUND: backend/src/main/java/com/futbold/playerview/PlayerViewController.java
- FOUND: backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
- FOUND commit 8d7a6d6a, FOUND commit d6a92bfb
