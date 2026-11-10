---
phase: 117-formation-aware-9v9-import
plan: 05
subsystem: csv-import
tags: [spring-boot, csv-import, formation, 9v9, gap-closure, testcontainers]

requires:
  - phase: 117-formation-aware-9v9-import
    provides: "117-02 formation resolution and translation in confirm; 117-04 UI picker"
provides:
  - "D-117-14 formation-signature check: a 9v9 confirm whose CSV columns contradict the chosen formation is a 400 before any write"
  - "IN-01: a tournament squad size edited away from 9 clears the stored formation on that tournament's matches"
  - "ROADMAP criterion 3 reworded per D-117-14; WR-01, IN-01, IN-02 fixed in the review disposition (open 0)"
affects: [117-06, phase-117-verification]

actuals:
  tokens: 7200
  tasks: 4
  commits: 7

tech-stack:
  added: []
  patterns:
    - "Refuse-only operator-input check keyed on the resolved value, run before the first write"
    - "Tournament-scoped @Modifying JPQL update inside the existing service transaction"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
    - backend/src/main/java/com/futbold/match/MatchRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
    - .planning/ROADMAP.md
    - .planning/phases/117-formation-aware-9v9-import/117-REVIEW-DISPOSITION.md

key-decisions:
  - "The check only refuses; it never infers or switches the formation (D-117-01, D-117-13)"
  - "Zero-minute foreign columns are exempt, mirroring translatePositionMinutes"
  - "IN-02 is fixed by D-117-14 refusing its only realistic cause first; the collision message is unchanged"
  - "IN-01 clears only on a stored 9 to not-9 change; 7 to 9 leaves NULL for D-117-13's fallback"

requirements-completed: [IMPT-18]

plan_head_before: 04ea9fc53eaec6c22e29ecab7d7bd548d08e7a39
plan_head_after: ab388d349adc6563f040b1f68fd912b1872c42e3

coverage:
  - id: D1
    description: "A 9v9 confirm with non-zero minutes in a column only the other formation's export has (CB/CF under 1-2-1-2-2-1, CM/ST under 1-3-2-3) is a 400 naming the column and the Formation picker, with nothing written, across create, attach, keep-stored and fallback paths"
    requirement: IMPT-18
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_9v9_columnOnlyTheOtherExportHas_isA400BeforeAnyWrite (7 rows)"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_1323FixtureRoundTrip_savesUnder1323AndIsA400UnderTheDefault"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_9v9DefaultFixtureUnder1323_isA400AndWritesNothing"
        status: pass
    human_judgment: false
  - id: D2
    description: "Zero-minute foreign columns never trip the check, and the LM+RM carve-out did not widen (LF+LW is still the collision 400)"
    requirement: IMPT-18
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_9v9_zeroMinuteColumnOfTheOtherExport_isIgnored (2 rows)"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_1323_collisionOutsideTheLmRmPair_isStillA400"
        status: pass
    human_judgment: false
  - id: D3
    description: "Editing a tournament squad size from 9 to 7 or 11 clears its matches' formations; 9 to 9 and 7 to 9 do not; another tournament is untouched (IN-01)"
    requirement: IMPT-18
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java#updateTournament_squadSizeEdit_clearsFormationOnlyWhenLeavingNine (4 rows)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The 400 renders in the import dialog's error paragraph in the real app (UI-SPEC E4)"
    requirement: IMPT-18
    verification: []
    human_judgment: true
    rationale: "No browser step runs in this plan; plan 117-06 observes the rendering in the real app"

duration: 14min
completed: 2026-10-07
status: complete
---

# Phase 117 Plan 05: Formation-Signature Check and Stale-Formation Clear Summary

**A 9v9 confirm whose CSV columns contradict the chosen formation is now a 400 naming the column and the Formation picker before any write (WR-01 / D-117-14), and editing a squad size away from 9 clears that tournament's stored match formations (IN-01).**

## Performance

- **Duration:** about 14 min
- **Started:** 2026-10-07T18:11:49Z
- **Completed:** 2026-10-07T18:26Z
- **Tasks:** 4
- **Files modified:** 7

## Accomplishments

- `CsvImportService.rejectColumnsOfTheOtherFormation` runs right after `resolveFormation` and before the first `matchRepository.save`. It reads the resolved formation, so D-117-13's keep-stored and fallback paths are checked too. Non-zero CB or CF under 1-2-1-2-2-1, or CM or ST under 1-3-2-3, gives the exact reason text pinned in the plan.
- The committed 1-3-2-3 fixture is a 400 under the default and saves the exact 1-3-2-3 map when 1-3-2-3 is picked. The committed 1-2-1-2-2-1 fixture is a 400 under 1-3-2-3. Phase 116's default round trip is unchanged.
- IN-01: `TournamentService.update` calls `MatchRepository.clearFormationByTournamentId` once, only on a stored 9 to not-9 change, inside its existing transaction. Proven over HTTP against real Postgres in the existing `TournamentControllerIT`.
- IN-02 is fixed by the same check, with no message change.
- ROADMAP Phase 117 criterion 3 reworded per D-117-14. The review disposition records WR-01, IN-01 and IN-02 as fixed, open 0.

## Task Commits

1. **Task 1 (tracer): WR-01's repro**
   - RED: `7c1ac787` (test)
   - GREEN: `a78ecd79` (fix)
2. **Task 2: both directions, every resolution path**
   - Tests: `03c9e484` (test)
   - ROADMAP criterion 3: `f02ae7d2` (docs)
3. **Task 3: IN-01**
   - RED: `bc96a4a1` (test)
   - GREEN: `59c9a6a5` (fix)
4. **Task 4: red-checks and disposition**
   - Disposition: `ab388d34` (docs)

**Plan metadata:** the final docs(117-05) commit (SUMMARY, STATE, ROADMAP progress).

## RED evidence

- **Task 1**, `mvn -B test -Dtest='CsvImportServiceTest#confirm_1323FixtureRoundTrip_savesUnder1323AndIsA400UnderTheDefault'`:
  `Tests run: 1, Failures: 1` with `CsvImportServiceTest.confirm_1323FixtureRoundTrip_savesUnder1323AndIsA400UnderTheDefault:785` and AssertJ's `Expecting code to raise a throwable.`
- **Task 3**, `mvn -B test -Dtest=TournamentControllerIT`:
  `Tests run: 23, Failures: 2`. The failing rows were `updateTournament_squadSizeEdit_clearsFormationOnlyWhenLeavingNine[1]` (9 -> 7) and `[2]` (9 -> 11), each `expected: null but was: "1-3-2-3"`. The 9 -> 9 and 7 -> 9 rows and all existing tests passed.

## Test counts

- `CsvImportServiceTest`: 49 tests after Task 1, 60 after Task 2 (7 matrix rows, 2 zero-minute rows, 1 reverse fixture, 1 collision).
- `TournamentControllerIT`: 23 tests (19 existing plus 4 new rows, counted as the run reported).

## Red-checks (each mutation applied alone, then restored with `git checkout --`; none committed)

| Id | Mutation | Tests that turned red |
|---|---|---|
| a | Deleted the check's call line | `confirm_1323FixtureRoundTrip_savesUnder1323AndIsA400UnderTheDefault`; both rows of `confirm_1323_cmAlongsideLmOrRm_isRefusedByTheFormationCheck`; `confirm_9v9DefaultFixtureUnder1323_isA400AndWritesNothing`; all 7 rows of `confirm_9v9_columnOnlyTheOtherExportHas_isA400BeforeAnyWrite` (11 in all) |
| b | Counted zero-minute entries (dropped `pm.minutes() > 0`) | both rows of `confirm_9v9_zeroMinuteColumnOfTheOtherExport_isIgnored` (CB column under the default, CM column under 1-3-2-3) |
| c | Ran the check only when `req.formation() != null` | matrix rows `[1]` (create, default), `[5]` (attach, keep stored) and `[6]` (attach, fallback) of `confirm_9v9_columnOnlyTheOtherExportHas_isA400BeforeAnyWrite` |
| d | Dropped `lmRmPair` from `translatePositionMinutes`' merge guard | `confirm_1323_collisionOutsideTheLmRmPair_isStillA400` |
| e | Deleted `matchRepository.clearFormationByTournamentId(id);` | `updateTournament_squadSizeEdit_clearsFormationOnlyWhenLeavingNine[1]` (9 -> 7) and `[2]` (9 -> 11) |

Every mutation turned red at least the tests its plan row listed. After mutation e, `git status --porcelain -- backend frontend` was empty.

## Final gate

`cd backend && mvn -B verify`: BUILD SUCCESS, Total time 03:01 min, first run.
- Surefire: `Tests run: 199, Failures: 0, Errors: 0, Skipped: 0`.
- Failsafe: `Tests run: 100, Failures: 0, Errors: 0, Skipped: 0`.
- The nine ITs that ran:
  - `PlayerViewControllerIT` (36)
  - `PlayerViewDeactivatedResolutionIT` (2)
  - `MatchControllerIT` (23)
  - `V17MatchFormationMigrationIT` (1)
  - `V13BackfillMigrationIT` (1)
  - `TournamentControllerIT` (23)
  - `V16PositionRewriteMigrationIT` (1)
  - `AggregateStatsControllerIT` (5)
  - `PlayerControllerIT` (8)

`SCOPE_OK` printed: only the five allowed backend files changed, no frontend file, no migration, no new test class, and `REQUIREMENTS.md` is byte-identical to the base.

## Named residuals of the D-117-14 check (accepted, no handling built)

1. **False accept.** A mismatched CSV passes only if no player in the confirm request has non-zero minutes in any foreign column. In a real SubTime export, CB and CF (1-3-2-3) or CM and ST (1-2-1-2-2-1) are filled for the whole game, so every such minute would have to belong to players left out of the request. LF/RF, LB/RB and LM/RM appear in both exports and cannot tell them apart.
2. **False reject.** A game where the team switched formation mid-match, if SubTime ever exports both formations' columns with minutes, is refused under either pick and cannot be imported without editing the CSV. Accepted per the fail-loud norm; before D-117-14 the same file stored half the match under the wrong roles with no signal. A foreign column with zero minutes is not a false reject, because only non-zero minutes count (pinned by the zero-minute test and mutation b).

IN-01 and IN-02 are recorded as fixed.

## Decisions Made

- The check lives in `CsvImportService` beside its use, keyed by `PositionLabelTranslator`'s existing formation constants. The translator is untouched.
- The refusal text uses the literal em dash in main code and the `—` escape in tests, as the neighbouring messages do. The two round-trip tests assert the reason as written literals, not through the `formationCheckReason` helper.
- The new parameterized tests name their rows so Surefire shows them.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Testcontainers could not start ryuk on the first IT run**
- **Found during:** Task 3 (first `mvn -B test -Dtest=TournamentControllerIT`, RED run)
- **Issue:** `ContainerLaunch Container startup failed for image testcontainers/ryuk:0.11.0`, Docker API status 500. `docker info` and `docker run hello-world` worked.
- **Fix:** None needed. A single re-run, as the plan's Task 4 step 3 prescribes for infrastructure failures, started the container and ran all 23 tests. No assertion failure was retried.
- **Files modified:** none

---

**Total deviations:** 1 (a transient infrastructure retry, no code change)
**Impact on plan:** none. The plan's own wording for the new matrix rows was followed. Only the row labels in the parameterized names are mine.

## Issues Encountered

None beyond the one-off ryuk startup failure above.

## Known Stubs

None.

## Threat Flags

None. The plan adds a refusal in front of an existing write path and a tournament-scoped clear behind an existing edit. It adds no new endpoint or trust boundary.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 117-06 can now observe the 400 in the real app. Note the dev backend on :8080 restarted in place on each compile (devtools), and 117-06 re-proves the live code before using it.
- Not run here by design: the real-app rendering of the 400 in the dialog's error paragraph (117-06).
- `.planning/STATE.md` carried an uncommitted orchestrator edit when this plan started. It is committed with the plan metadata.

---
*Phase: 117-formation-aware-9v9-import*
*Completed: 2026-10-07*

## Self-Check: PASSED

- All seven modified files exist and `git status --porcelain -- backend frontend` is empty.
- Commits 7c1ac787, a78ecd79, 03c9e484, f02ae7d2, bc96a4a1, 59c9a6a5 and ab388d34 are in `git log`, and `git rev-list --count 04ea9fc5..HEAD` reads 7 before the metadata commit.
- TRACER_OK, CHECK_WIRING_OK, EXPANSION_OK (via the 60/73 green run), TESTS_PRESENT_OK, IN01_IT_OK, IN01_WIRING_OK, BACKEND_GATE_OK (via `mvn -B verify`, RC 0) and SCOPE_OK all held.
