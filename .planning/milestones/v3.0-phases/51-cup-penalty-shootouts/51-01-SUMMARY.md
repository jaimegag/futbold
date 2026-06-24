---
phase: 51-cup-penalty-shootouts
plan: "01"
subsystem: backend
tags: [penalty-shootout, migration, match-result, player-view, tdd]
dependency_graph:
  requires: []
  provides: [V12-migration, penalty-aware-derive-result, penalty-dto-fields, penalty-validation]
  affects: [match-result-derivation, player-view-match-history, match-score-endpoint]
tech_stack:
  added: []
  patterns: [ResponseStatusException-BAD_REQUEST, nullable-Integer-entity-column, Flyway-V12]
key_files:
  created:
    - backend/src/main/resources/db/migration/V12__add_penalty_columns.sql
  modified:
    - backend/src/main/java/com/futbold/match/Match.java
    - backend/src/main/java/com/futbold/tournament/ExternalMatch.java
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewDto.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
decisions:
  - "V12 adds penalty_for/penalty_against to matches and home_penalty/away_penalty to external_matches (D-08)"
  - "deriveResult flips D->W/L when regulation tied and unequal penalties set (D-05)"
  - "updateScore rejects equal penalty values with 400 BAD_REQUEST (D-04)"
  - "PlayerViewService.computeResult mirrors the same penalty-tiebreak branch (D-10)"
  - "UpdateScoreRequest penalty fields are optional (no @NotNull) — null means no shootout"
metrics:
  duration: "5m"
  completed: 2026-06-23
  tasks_completed: 3
  files_modified: 7
  files_created: 1
---

# Phase 51 Plan 01: Backend Penalty Foundation Summary

**One-liner:** V12 migration adds nullable penalty columns to both tables; MatchService.deriveResult and PlayerViewService.computeResult both flip D→W/L on unequal penalty scores; equal penalty values rejected 400.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | V12 migration + entity penalty columns | 93b9026 | V12__add_penalty_columns.sql, Match.java, ExternalMatch.java |
| 2 | Penalty-aware deriveResult + computeResult + updateScore validation + DTO fields | e2b677d | MatchDto.java, MatchService.java, PlayerViewDto.java, PlayerViewService.java |
| 3 | Integration test — penalty derivation + equal-penalty rejection | d78920c | MatchControllerIT.java |

## What Was Built

### V12 Migration
`V12__add_penalty_columns.sql` adds four nullable INTEGER columns (no DEFAULT):
- `matches.penalty_for`, `matches.penalty_against` — our team's penalty perspective
- `external_matches.home_penalty`, `external_matches.away_penalty` — home/away perspective matching existing score naming

### Entity Extensions
- `Match.java`: `penaltyFor` / `penaltyAgainst` nullable Integer fields mapped to `@Column(name = "penalty_for")` / `@Column(name = "penalty_against")`
- `ExternalMatch.java`: `homePenalty` / `awayPenalty` nullable Integer fields

### MatchDto Changes
- `MatchResponse`: added `Integer penaltyFor` / `Integer penaltyAgainst` after `goalsAgainst`, before `round`
- `UpdateScoreRequest`: added optional `Integer penaltyFor` / `Integer penaltyAgainst` (no `@NotNull`)

### MatchService Changes
- `deriveResult`: penalty-tiebreak branch — when `gf == ga`, checks if both penalties non-null and unequal; returns W/L based on penalty count; otherwise returns D
- `updateScore`: validates equal penalty values → throws `ResponseStatusException(BAD_REQUEST)` with message "Penalty scores must differ — a shootout always has a winner."; sets both penalty fields from request
- `toMatchResponse`: passes `m.getPenaltyFor()` / `m.getPenaltyAgainst()` into `MatchResponse` constructor

### PlayerViewDto / PlayerViewService Changes
- `PlayerViewDto.MatchEntry`: added `Integer penaltyFor` / `Integer penaltyAgainst` after `goalsAgainst`
- `PlayerViewService.computeResult`: same penalty-tiebreak branch as `MatchService.deriveResult` (D-10)
- `PlayerViewService.getMatchHistory`: passes `match.getPenaltyFor()` / `match.getPenaltyAgainst()` into `MatchEntry` constructor

### Integration Tests (MatchControllerIT)
Three new test methods:
1. `updateScore_penaltyShootout_tiedRegulation_derivesWin` — tied 2-2 + penalties 4-3 → HTTP 200, result "W", penaltyFor=4
2. `updateScore_equalPenalties_returns400` — tied 2-2 + equal penalties 3-3 → HTTP 400
3. `updateScore_nonTiedRegulation_nopenalties_derivesWin` — non-tied 2-1, no penalties → HTTP 200, result "W", null penaltyFor

Fixed existing test: `UpdateScoreRequest(2, 1)` updated to `UpdateScoreRequest(2, 1, null, null)` to match the extended record.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed existing UpdateScoreRequest call in MatchControllerIT**
- **Found during:** Task 3 (TDD RED phase)
- **Issue:** Adding two new fields to the `UpdateScoreRequest` record broke the existing test at line 157 which called `new MatchDto.UpdateScoreRequest(2, 1)` with only 2 args
- **Fix:** Updated to `new MatchDto.UpdateScoreRequest(2, 1, null, null)` — null penalty fields = no shootout
- **Files modified:** MatchControllerIT.java
- **Commit:** d78920c

## TDD Gate Compliance

- RED gate: `test(51-01)` commit d78920c exists
- GREEN gate: Implementation was already committed in `feat(51-01)` e2b677d (Task 2). Tests pass — 19/19 green on `mvn -B test -Dtest=MatchControllerIT`.

## Verification Results

- `cd backend && mvn -B -q compile` — PASSED
- `cd backend && mvn -B test` (unit suite) — PASSED (35 tests, 0 failures)
- `cd backend && mvn -B test -Dtest=MatchControllerIT` — PASSED (19 tests, 0 failures)
- V12 migration verified via Testcontainers boot in IT
- `TournamentService` standings W/D/L counters unchanged (scope guard respected)

## Known Stubs

None — penalty fields are fully wired through entity → service → DTO → IT test.

## Threat Flags

None — no new network endpoints or auth paths introduced. Penalty writes ride the existing `PATCH /api/matches/{id}/score` endpoint already covered by `hasRole('MANAGER')` (T-51-02 mitigated by existing auth, verified by Phase 50's ViewerAuthorizationTest).

## Self-Check: PASSED

- V12__add_penalty_columns.sql: FOUND at backend/src/main/resources/db/migration/V12__add_penalty_columns.sql
- Commits: 93b9026, e2b677d, d78920c — all present in git log
- 19 MatchControllerIT tests green including 3 new penalty tests
