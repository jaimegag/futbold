---
phase: 126-residuals-paydown
plan: 01
subsystem: api
tags: [spring-boot, jpa, testcontainers, tournament, squad-size]

requires:
  - phase: 117
    provides: "MatchService read-time 9v9 formation gate (D-117-02)"
provides:
  - "MatchRepository.existsByTournamentId derived query"
  - "TournamentResponse.hasMatches boolean on every tournament response"
  - "409 on PUT /api/tournaments/{id} when the squad size changes and the tournament has matches"
affects: [126-04, frontend Tournament type, Edit tournament form]

plan_head_before: a0a6cdcc959e389852f8f89572e7f35409578ae6
plan_head_after: 2bec972e679b71f72e6c0e0d69a71dc6237ff691

actuals:
  tokens: 2300    # chars/4 over the added/removed backend diff lines (9111 chars)
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Derived read-only flag computed per response from an existing table, never stored"
    - "Refuse-before-write: the 409 check runs before any setter, so a refused PUT writes nothing"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/MatchRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentDto.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java

key-decisions:
  - "A stored NULL squad size counts as 7 for the lock comparison (D-116-07 NULL-as-7), so NULL to 7 with matches is accepted and NULL to 9 is refused"
  - "The 409 reason is one private static final String in TournamentService; no custom exception type (canonical CRUD pattern)"
  - "The two formation-gate ITs keep the read-time gate covered by writing the squad size through the repository, standing in for hand-written SQL (D-126-08)"

patterns-established:
  - "Raw-JSON key presence (Map) pins a new wire field, as isActive already does"

requirements-completed: [MATCH-16]

coverage:
  - id: D1
    description: "Every tournament response carries hasMatches, false until the tournament has a match and true after, on GET /{id} and GET list"
    requirement: MATCH-16
    verification:
      - kind: integration
        ref: "TournamentControllerIT#getTournament_hasMatches_isFalseUntilTheTournamentHasAMatch"
        status: pass
    human_judgment: false
  - id: D2
    description: "PUT with a changed squad size on a tournament with matches is 409 with the exact message and writes nothing (9-7, 9-11, 7-9, NULL-9)"
    requirement: MATCH-16
    verification:
      - kind: integration
        ref: "TournamentControllerIT#updateTournament_withMatches_refusesAChangedSquadSize"
        status: pass
    human_judgment: false
  - id: D3
    description: "The same squad size is accepted with matches (9-9, NULL-7), a missing size is still 400, and a tournament with no matches edits as before"
    requirement: MATCH-16
    verification:
      - kind: integration
        ref: "TournamentControllerIT#updateTournament_withMatches_acceptsTheSameSquadSize"
        status: pass
      - kind: integration
        ref: "TournamentControllerIT#updateTournament_withMatches_missingSquadSize_stillReturns400"
        status: pass
      - kind: integration
        ref: "TournamentControllerIT#updateTournament_updatesFields"
        status: pass
    human_judgment: false
  - id: D4
    description: "MatchService read-time 9v9 formation gate is unchanged and still tested through direct repository writes"
    requirement: MATCH-16
    verification:
      - kind: integration
        ref: "TournamentControllerIT#matchFormation_isReportedOnlyWhileTheTournamentIsNine"
        status: pass
      - kind: integration
        ref: "TournamentControllerIT#matchFormation_survivesADirectNineSevenNineRoundTrip"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-10-21
status: complete
---

# Phase 126 Plan 01: Squad size locked once matches exist, backend Summary

**Tournament API reports a derived `hasMatches` on every response and refuses a changed squad size with 409 once a match exists, with a stored NULL read as 7 and the read-time 9v9 formation gate left untouched.**

## Performance

- **Duration:** about 5 min
- **Started:** 2026-10-21T16:36:34Z
- **Completed:** 2026-10-21T16:41Z
- **Tasks:** 2
- **Files modified:** 5 (4 backend main/test source files plus MatchService comment)

## Accomplishments
- `hasMatches` on every `TournamentResponse` (manager and token-side), computed by `MatchRepository.existsByTournamentId` over the existing `matches.tournament_id`; no migration.
- `TournamentService.update` calls `validateSquadSize` first (missing size stays the 400), then `rejectSquadSizeChangeOnceMatchesExist` before any setter, so a refused PUT writes nothing.
- The two squad-size-via-API formation tests became `matchFormation_*` tests on a direct repository write, so the D-126-08 gate keeps its coverage.
- Two comments describing the squad-size edit round trip were reworded (`TournamentService.update`, `MatchService.toMatchResponse`); the gate expression is byte-identical.

## TDD Evidence

**Task 1 RED (tracer).** Two runs of `mvn -B -f backend/pom.xml verify -Dit.test=TournamentControllerIT` against the unchanged main code:
1. Compile error: `cannot find symbol: method hasMatches()` at `TournamentControllerIT.java:124`.
2. With that one typed line temporarily commented (restored afterwards), the target test failed on the planned assertion: `Expecting map: {"endDate"=null, ..., "isActive"=false, "name"="Torneo A", "season"="2025", "squadSize"=9, "startDate"=null} to contain entries: ["hasMatches"=false]` at line 137. `Tests run: 25, Failures: 1`; the other 24 passed.

semanticAssessment: the target test executed and failed on the planned assertion (key absent), not on setup or a fixture fault.

**Task 1 GREEN.** `Tests run: 25, Failures: 0, Errors: 0` in TournamentControllerIT, BUILD SUCCESS.

**Task 2 RED.** Against the Task 1 code, `Tests run: 32, Failures: 4`: all four `updateTournament_withMatches_refusesAChangedSquadSize` rows (9-7, 9-11, 7-9, NULL-9) failed at the status assertion, `expected: 409 CONFLICT but was: 200 OK`. The other 28 passed, including the accepted-same-size, missing-size-400 and direct-write gate tests (which pass pre-change by design).

**Task 2 GREEN.** `Tests run: 32, Failures: 0, Errors: 0` in TournamentControllerIT.

**Final `mvn -B -f backend/pom.xml verify`:** BUILD SUCCESS. Unit `Tests run: 200, Failures: 0`. Failsafe `Tests run: 114, Failures: 0, Errors: 0, Skipped: 0` across all nine ITs: PlayerViewControllerIT (36), PlayerViewDeactivatedResolutionIT (2), MatchControllerIT (23), V17MatchFormationMigrationIT (1), V13BackfillMigrationIT (1), TournamentControllerIT (32), V16PositionRewriteMigrationIT (1), AggregateStatsControllerIT (5), PlayerControllerIT (13). No container-startup flake occurred, so no re-run was needed.

## Task Commits

1. **Task 1: hasMatches tracer** - `c96823ae` (feat)
2. **Task 2: 409 on changed squad size, formation-gate tests moved, comments** - `2bec972e` (feat)

**Plan metadata:** committed separately as `docs(126-01): complete ...`.

_Note: each TDD task is one commit per the plan's "commit each task" rule; RED evidence is recorded above rather than as a separate failing commit, so the history stays green at every commit._

## Files Created/Modified
- `backend/src/main/java/com/futbold/match/MatchRepository.java` - `existsByTournamentId` derived query
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` - `Boolean hasMatches` appended after `isActive`
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` - `hasMatches` in `toResponse`, the 409 check, reason constant, reworded comment
- `backend/src/main/java/com/futbold/match/MatchService.java` - comment-only change above the unchanged gate
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` - raw-JSON test, refuse/accept parameterized tests, missing-size-400 test, two renamed gate tests, `putTournament` and `writeSquadSizeDirectly` helpers

## Decisions Made
- Stored NULL compared as 7 in the lock check, matching the project-wide NULL-as-7 rule and the Edit form's display.
- The 409 text lives in one `private static final String`; the IT asserts the exact em dash (U+2014) string.
- Replaced the old `updateSquadSize` helper with a generic `putTournament(id, name, size, responseType)` helper so both the typed and Map reads share it.

## Deviations from Plan

### Auto-fixed Issues

None for code. Two small additions within scope:

**1. [Test addition] Missing-size-with-matches 400 test**
- **Found during:** Task 2
- **Issue:** The plan's truth "a PUT with no squadSize is still the 400 whether or not the tournament has matches" had only a `verification: backstop` marker and no test for the with-matches case.
- **Fix:** Added `updateTournament_withMatches_missingSquadSize_stillReturns400`.
- **Files modified:** `TournamentControllerIT.java`
- **Committed in:** `2bec972e`

**2. [Process] RED captured twice for Task 1**
- The plan allows a compile error or the missing key as RED; both were recorded so the failure is on the planned assertion, not only on compilation.

---

**Total deviations:** 0 auto-fixed bugs; 1 extra test, within calibration (application behavior only, no guard).
**Impact on plan:** None. No scope creep, no migration, no new endpoint or guard.

## Issues Encountered
- `.planning/STATE.md` carried an uncommitted modification from before this plan started (the orchestrator's phase-context session); it is included in the metadata commit alongside this plan's own state updates.

## Known Stubs
None.

## Threat Flags
None. No new network endpoint, auth path or schema change; the 409 sits on the existing session-authenticated PUT and `hasMatches` is read-only. T-126-01 mitigated and asserted (name, size and stored formation unchanged after the 409, repeat PUT is 409 again, for four transitions including stored NULL). T-126-02, -03 and -04 accepted as planned.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 04 can mirror `hasMatches` (boolean) in `frontend/src/types/tournament.ts` and lock the Edit form's Squad Size Select. `MATCH-16` stays Pending in REQUIREMENTS.md until Plan 04 finishes, by the shared-ID gate.
- Flagged assumption carried forward: a match inserted between the exists read and commit could let one size change through; accepted for one manager, no lock added.

## Self-Check: PASSED

- All five modified files exist; both commits `c96823ae` and `2bec972e` are ancestors of HEAD.
- All Task 1 and Task 2 acceptance greps passed, including the comment-only diff check on `MatchService.java` and the unchanged gate line.
- `git diff --quiet 5d502f77 -- backend/src/main/resources/db/migration frontend/src/types/tournament.ts frontend/src/features/tournament` exits 0.

---
*Phase: 126-residuals-paydown*
*Completed: 2026-10-21*
