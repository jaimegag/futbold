---
phase: 02-tournament-match-structure
plan: "05"
subsystem: backend-match
tags: [match, squad, events, backend, jpa, testcontainers]
dependency_graph:
  requires: [02-01, 02-03]
  provides: [match-backend-api]
  affects: []
tech_stack:
  added: []
  patterns:
    - JOIN FETCH JPQL query to prevent N+1 on match list
    - EmbeddedId composite PK for match_squads
    - deriveResult at read time (W/D/L never stored)
    - squad lock check (409 COMPLETED unless unlock=true)
    - bulk replace pattern (delete-all then save-all in @Transactional)
key_files:
  created:
    - backend/src/main/java/com/futbold/match/Match.java
    - backend/src/main/java/com/futbold/match/MatchStatus.java
    - backend/src/main/java/com/futbold/match/HomeAway.java
    - backend/src/main/java/com/futbold/match/MatchRepository.java
    - backend/src/main/java/com/futbold/match/MatchSquad.java
    - backend/src/main/java/com/futbold/match/MatchSquadId.java
    - backend/src/main/java/com/futbold/match/MatchSquadRepository.java
    - backend/src/main/java/com/futbold/match/SquadRole.java
    - backend/src/main/java/com/futbold/match/MatchEvent.java
    - backend/src/main/java/com/futbold/match/EventType.java
    - backend/src/main/java/com/futbold/match/MatchEventRepository.java
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/main/java/com/futbold/match/MatchController.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  modified: []
decisions:
  - W/D/L result derived at read time from goals + COMPLETED status — never stored as column
  - Status transitions are manual-only — updateScore does not change status
  - Squad lock returns 409 on COMPLETED match unless unlock=true query param provided
  - SUBSTITUTION validation: playerOutId required; own goal (isOwnGoal=true) requires null playerId
  - findMatchOrThrow uses findByIdWithTournament (JOIN FETCH) to avoid LazyInitializationException
metrics:
  duration: "12 minutes"
  completed_date: "2026-03-04"
  tasks_completed: 2
  files_created: 15
---

# Phase 02 Plan 05: Match Backend CRUD Summary

Full `com.futbold.match` package implementing all match-related backend endpoints: CRUD for matches with JOIN FETCH to prevent N+1, squad management with lock protection, and bulk event replace with GOAL/SUBSTITUTION/own-goal validation.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Match entities, enums, repositories, and DTOs | 96b1c15 | 12 files created |
| 2 (RED) | Integration test (failing) | 47d1f5a | MatchControllerIT.java |
| 2 (GREEN) | MatchService and MatchController | 427c1f5 | MatchService.java, MatchController.java |

## Endpoints Delivered

```
GET    /api/matches               → list with tournamentName embedded (JOIN FETCH)
GET    /api/matches/{id}          → single match with tournamentName
POST   /api/matches               → 201 Created
PUT    /api/matches/{id}          → update date/opponent/venue/homeAway
PATCH  /api/matches/{id}/score    → update goals (status unchanged)
PATCH  /api/matches/{id}/status   → manual status transition
DELETE /api/matches/{id}          → 204 No Content

GET    /api/matches/{id}/squad    → squad with player name and role
PUT    /api/matches/{id}/squad    → full replace; 409 if COMPLETED unless ?unlock=true

GET    /api/matches/{id}/events   → events sorted by minute ASC NULLS LAST
POST   /api/matches/{id}/events   → bulk replace events
```

## Key Design Decisions

1. **W/D/L derived at read time** — `deriveResult(Match m)` returns null unless status=COMPLETED and both score fields non-null. Never stored.
2. **Status manual-only** — `updateScore` sets goals only; status transitions require explicit `PATCH /status`.
3. **Squad lock** — `updateSquad` throws 409 when match is COMPLETED unless `?unlock=true` passed. Pattern: check before delete-all.
4. **Bulk replace events** — `@Transactional` delete-all then save-all. Validates SUBSTITUTION requires `playerOutId`; own goal requires null `playerId`.
5. **findMatchOrThrow uses JOIN FETCH** — all service methods that need tournament name use `findByIdWithTournament` to avoid `LazyInitializationException`.

## Integration Test Coverage

12 test cases in `MatchControllerIT` (skip gracefully without Docker via `disabledWithoutDocker=true`):
- createMatch_returnsCreated
- getMatch_withTournamentName
- getAllMatches_returnsList
- updateScore_derivesResult (W/D/L only after COMPLETED)
- updateStatus_manually (CANCELLED, result=null)
- updateSquad_lockedWhenCompleted (409 without unlock)
- updateSquad_unlocksWithParam (200 with ?unlock=true)
- bulkReplaceEvents_ownGoal (null playerId, isOwnGoal=true)
- bulkReplaceEvents_substitution (playerOutId required)
- getEvents_sortedByMinute (ascending order)
- deleteMatch_returns204
- updateSquad_squadReplacedCompletely (full replace verification)

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED
