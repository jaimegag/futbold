---
phase: 51-cup-penalty-shootouts
plan: "02"
subsystem: backend
tags: [penalty-shootout, bracket-dto, external-match, authz-test, tdd]
dependency_graph:
  requires: ["51-01"]
  provides: [bracket-penalty-fields, external-match-penalty-persistence, viewer-403-authz-test]
  affects: [bracket-response, external-match-create, external-match-update, viewer-authorization]
tech_stack:
  added: []
  patterns: [BracketMatchResponse-extended-record, isHome-conditional-penalty-mapping, WebMvcTest-authz-slice]
key_files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/tournament/TournamentDto.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
decisions:
  - "BracketMatchResponse record gains homePenalty/awayPenalty after awayScore (D-08)"
  - "OUR_MATCH mapping: homePenalty = isHome ? penaltyFor : penaltyAgainst (D-09)"
  - "EXTERNAL mapping passes em.getHomePenalty()/em.getAwayPenalty() directly"
  - "createExternalMatch builder + updateExternalMatch setters persist req penalty fields (D-07)"
  - "Viewer-403 authz test uses @WebMvcTest slice — security filter blocks before controller, no DB needed"
metrics:
  duration: "5m"
  completed: 2026-06-23
  tasks_completed: 2
  files_modified: 3
  files_created: 0
---

# Phase 51 Plan 02: Backend Bracket Penalty Wiring Summary

**One-liner:** BracketMatchResponse gains homePenalty/awayPenalty mapped via isOurTeamHome for our matches and directly from ExternalMatch; external match create/update persist penalties; viewer write is proven 403.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Penalty fields on tournament DTOs + bracket mapping + external persistence | f313fae | TournamentDto.java, TournamentService.java |
| 2 | Viewer-403 authz test for external match write | b563ca8 | ViewerAuthorizationTest.java |

## What Was Built

### TournamentDto Changes

`BracketMatchResponse` record extended with two new fields after `awayScore`:
```java
public record BracketMatchResponse(
        Long id, String type, String homeTeam, String awayTeam,
        Integer homeScore, Integer awayScore,
        Integer homePenalty, Integer awayPenalty,   // NEW
        boolean isOurTeamHome, Long matchId) {}
```

`CreateExternalMatchRequest` and `UpdateExternalMatchRequest` both gain optional (no `@NotBlank`) penalty fields after `awayScore`:
- `Integer homePenalty`
- `Integer awayPenalty`

### TournamentService Changes

**OUR_MATCH bracket mapping** (getBracket): penalty mapping follows the same `isHome` conditional as score mapping:
```java
Integer homePenalty = isHome ? m.getPenaltyFor() : m.getPenaltyAgainst();
Integer awayPenalty = isHome ? m.getPenaltyAgainst() : m.getPenaltyFor();
```
Both fields passed to the updated `BracketMatchResponse` constructor.

**EXTERNAL bracket mapping** (getBracket): passes `em.getHomePenalty(), em.getAwayPenalty()` from the entity.

**createExternalMatch**: builder gains `.homePenalty(req.homePenalty()).awayPenalty(req.awayPenalty())`.

**updateExternalMatch**: adds `em.setHomePenalty(req.homePenalty())` and `em.setAwayPenalty(req.awayPenalty())`.

Both create/update return the full updated `BracketMatchResponse` with penalty fields.

### ViewerAuthorizationTest Changes

Two new `@WithMockUser(roles = "VIEWER")` test methods added to the `@WebMvcTest` slice:
- `viewerPostExternalMatch_returns403()` — `POST /api/tournaments/1/bracket/external` → 403
- `viewerPutExternalMatch_returns403()` — `PUT /api/tournaments/1/bracket/external/1` → 403

Both pass via the SecurityConfig's `HttpMethod.POST /api/** → hasRole("MANAGER")` and `HttpMethod.PUT /api/** → hasRole("MANAGER")` rules from Phase 50. No TournamentController wiring needed in the slice — the security filter blocks at the authorization layer before the controller is reached.

## Deviations from Plan

None — plan executed exactly as written.

## TDD Gate Compliance

Task 2 was marked `tdd="true"`. The test was written and committed as `test(51-02)`.

**Note:** The tests passed immediately without an implementation step. This is expected because the behavior being tested (403 for VIEWER on `POST`/`PUT /api/**`) was already implemented by Phase 50's SecurityConfig. The test is an authz regression/verification assertion for T-51-04 (Elevation of Privilege threat), not a new feature test. No RED phase was achievable — the guard has been in place since Phase 50. Documented here per TDD gate compliance rules.

- GREEN commit: `test(51-02)` at b563ca8 (tests pass from the start; no separate implementation commit needed)

## Verification Results

- `cd backend && mvn -B -q compile` — PASSED
- `cd backend && mvn -B test` — PASSED (37 tests, 0 failures, 0 errors)
- `cd backend && mvn -B test -Dtest=ViewerAuthorizationTest` — PASSED (12 tests, 0 failures)
- `cd backend && mvn -B test -Dtest=MatchControllerIT` — PASSED (19 tests, 0 failures)
- Scope guard: standings W/D/L counters unchanged (not touched in this plan)
- BracketMatchResponse JSON includes homePenalty/awayPenalty for both OUR_MATCH and EXTERNAL rows

## Known Stubs

None — penalty fields are fully wired: entity getters (51-01) → service mapping → DTO record → API response.

## Threat Flags

None — no new network endpoints or auth paths introduced. The external-match penalty write path rides existing endpoints already covered by `hasRole('MANAGER')`. T-51-04 explicitly proven via the new MockMvc authz assertions.

## Self-Check: PASSED

- TournamentDto.java: FOUND at backend/src/main/java/com/futbold/tournament/TournamentDto.java
- TournamentService.java: FOUND at backend/src/main/java/com/futbold/tournament/TournamentService.java
- ViewerAuthorizationTest.java: FOUND at backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
- Commits: f313fae, b563ca8 — both present in git log
- 37/37 backend tests green; 12/12 ViewerAuthorizationTest green
