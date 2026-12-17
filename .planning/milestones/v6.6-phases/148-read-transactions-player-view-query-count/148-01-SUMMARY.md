---
phase: 148-read-transactions-player-view-query-count
plan: 01
subsystem: api
tags: [spring-data-jpa, hibernate, n-plus-one, player-view]
requires: []
provides:
  - "getMatchHistory loads all of a player's match events in one query (PERF-01)"
affects: [player-view, manager player page]
actuals:
  tokens: 1200
  tasks: 2
  commits: 1
plan_head_before: 727890a7239165fd892ce231830a92d6ed2a5ac9
plan_head_after: 4d0a5a5d3afe8eb059bc4af25752dc92bf52c628
tech-stack:
  added: []
  patterns: ["IN-list fetch plus in-memory groupingBy to replace a per-row repository call in a read loop"]
key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/MatchEventRepository.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
key-decisions:
  - "D-10: fix applied, the statement count grew by one per match (2 + M)"
  - "D-12: no statistics setting and no count assertion committed"
requirements-completed: [PERF-01]
status: complete
---

# Phase 148 Plan 01: Player-view match-history query count Summary

The match-history read behind `/api/player/{token}/matches` and `/api/players/{playerId}/view/matches` now issues 3 statements for every player; before it issued 2 + one per match.

**Dev backend note:** the executor stopped the pre-existing dev backend on :8080 (started 2026-12-13 with `SPRING_PROFILES_ACTIVE=local`) for both measurement runs and restarted it in place at the end with the same one-shot profile prefix. The old background shell that held it has exited. `/api/auth/me` returns 401 (unauthenticated) on the restored backend, as expected.

## Measurement (D-09), 2026-12-14

Local dev DB (`futbold` on localhost:5432), one request to `GET /api/players/{id}/view/matches` per window, second (warm) window kept, Hibernate statistics switched on by the one-shot override `--spring.jpa.properties.hibernate.generate_statistics=true --logging.level.org.hibernate.SQL=DEBUG` passed through `-Dspring-boot.run.arguments`. The summed `Session Metrics` JDBC statement count equalled the count of logged SQL statements in every window. Cold and warm windows did not differ.

| Player id | Role | Matches (M) | Statements before | Statements after |
|-----------|------|-------------|-------------------|------------------|
| 21 | fewest matches | 1 | 3 | 3 |
| 4 | most matches (lowest id on the tie of 7) | 7 | 9 | 3 |

- Growth per extra match, before: (9 - 3) / (7 - 1) = 1 statement per match (the predicted 2 + M).
- Growth per extra match, after: 0. The after count is the same for both players.
- All 12 dev-DB players with stat rows were also measured: before, each took M + 2 statements (M = 1 to 7); after, each took 3.

## D-10 outcome

Fix applied. The many-match player issued more statements than the few-match player, so the growth was material.

## What changed (D-11)

- `MatchEventRepository.findByMatchIdInOrderByMinute(Collection<Long>)`: the existing per-match JPQL with `e.match.id IN :matchIds`, same three `LEFT JOIN FETCH`es and the same `ORDER BY e.minute ASC NULLS LAST, e.id ASC`. `findByMatchIdOrderByMinute` stays (MatchService.getEvents uses it).
- `PlayerViewService.getMatchHistory`: collects the distinct match ids from the stat rows, runs the one query, groups by `e.getMatch().getId()`, and looks each match up with `getOrDefault`. A player with no matches skips the query, so no empty `IN ()` is bound. `isPlayerInvolved` filtering and `@Transactional(readOnly = true)` are untouched.

## Verification

- Events comparison: the per-match `{matchId, events}` arrays of the before and after responses are identical for 12 of 12 players (same matches, same order, same events in the same order).
- `./mvnw -B verify -Dit.test=PlayerViewControllerIT`: 44 tests, 0 failures, with `PlayerViewControllerIT.java` unchanged since c30206d4.
- `./mvnw -B verify` (full suite): BUILD SUCCESS, 129 integration tests, 0 failures.
- D-12: no statement-count assertion and no statistics setting was committed. `git grep` for `generate_statistics` / `hibernate.stat` under `backend/` and for `getStatistics()` / `SessionStatistics` / `getPrepareStatementCount` under `backend/src/test` both find nothing.
- Coverage note: `PlayerViewControllerIT` covers match history only for a zero-match player, so event grouping is proven by the 12-player before/after comparison above, not by a committed test (D-12, CLAUDE.md rules 1 and 5).
- Player ids and counts only appear in this record. The captured response bodies and logs stayed in the session scratchpad and were deleted. The human check (event list on `/players/4` at desktop width) is left to the user.

## Deviations from Plan

None - plan executed exactly as written.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- FOUND: backend/src/main/java/com/futbold/match/MatchEventRepository.java
- FOUND: backend/src/main/java/com/futbold/playerview/PlayerViewService.java
- FOUND commit: 4d0a5a5d
