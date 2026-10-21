---
phase: 126-residuals-paydown
plan: 02
subsystem: api
tags: [spring-boot, csv-import, junit5, parameterized-test, squad-size]

requires:
  - phase: 120
    provides: "reject9v9ColumnsInA7v7Tournament (D-120-01/03/05/06) and the 120-REVIEW IN-01/IN-02 residuals"
provides:
  - "Attach-mode 7v7 refusal worded for the attached match's tournament (D-126-01)"
  - "Confirm-level proof that a NULL squad size translates as 7 (D-126-02)"
affects: [126-05, docs/POSITION-MAPPING.md]

plan_head_before: ede13457dbbdd7d1be41cca83dc84109f0550396
plan_head_after: e3ea72c05c1baf2f3c113d730321ee59345eec1c

actuals:
  tokens: 890    # chars/4 over the added/removed backend diff lines (3547 chars)
  tasks: 2
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Per-mode refusal tail on a shared message head, branching on existing != null"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java

key-decisions:
  - "Pass existing != null (true exactly in attach mode) as a boolean parameter rather than two message constants (Claude's discretion in CONTEXT)"
  - "The refusal predicate and create-mode text are untouched; only the tail of the reason branches by mode"

requirements-completed: [IMPT-21, TEST-27]

coverage:
  - id: D1
    description: "Attach mode refuses a 9v9 CSV into a 7v7 tournament's match with the match-worded remedy; create mode keeps D-120-06's text"
    requirement: IMPT-21
    verification:
      - kind: unit
        ref: "CsvImportServiceTest#confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite (attach row asserts the attach string, create rows the create string)"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute (create)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A NULL squad size on the attached match's tournament is translated as 7v7 at confirm level"
    requirement: TEST-27
    verification:
      - kind: unit
        ref: "CsvImportServiceTest#confirm_attachMode_translatesByTheAttachedMatchTournament (null, 7, 9 rows)"
        status: pass
    human_judgment: false

duration: 2 min
completed: 2026-10-21
status: complete
---

# Phase 126 Plan 02: Attach-mode 7v7 refusal wording and the NULL squad size row Summary

**The 7v7 CSV refusal now tells an attach-mode operator to import into a 9v9 tournament's match (create mode keeps its text), and the attach-mode parameterized test gained a red-checked null row proving a NULL squad size translates as 7.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-10-21T16:42:30Z
- **Completed:** 2026-10-21T16:44:16Z (plus the full `mvn -B verify` run)
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- IMPT-21 / D-126-01: `reject9v9ColumnsInA7v7Tournament(players, squadSize, boolean attach)` builds one shared head and branches only the tail. Attach: "...but the match's tournament is 7v7 — import it into a 9v9 tournament's match instead." Create: unchanged "...but the tournament is 7v7 — pick a 9v9 tournament and import again." Predicate, guard and loop untouched; both modes still write nothing (`verifyNothingWritten`).
- TEST-27 / D-126-02: `confirm_attachMode_translatesByTheAttachedMatchTournament` takes `Integer`, carries `@org.junit.jupiter.params.provider.NullSource` above its `@ValueSource(ints = {7, 9})`, and expects the 7v7 translation for null. No new test method (annotation count equals `5d502f77`).

## Task Commits

1. **Task 1: tracer, attach-mode refusal wording** - `113f6458` (test, RED) then `a133d426` (feat, GREEN)
2. **Task 2: null row, red-checked, full gate** - `e3ea72c0` (test)

**Plan metadata:** the docs commit following this file.

## TDD Evidence

**Task 1 RED** (`mvn -B -f backend/pom.xml test -Dtest=CsvImportServiceTest` against the unchanged service, helper already taking the mode): `Tests run: 62, Failures: 1`, only `confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite[2]` (the "Princeton 1-3-2-3 header, attach" row), on the planned assertion:

```
expected: "This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the match's tournament is 7v7 — import it into a 9v9 tournament's match instead."
 but was: "This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the tournament is 7v7 — pick a 9v9 tournament and import again."
```

Both create rows and the 1323 fixture test passed. Semantic assessment: the target row executed and failed on exactly the planned wording difference, no setup or compile fault. The `gsd_run check tdd-red-evidence` classifier was not run (the orchestrator did not pass `TDD_MODE`; the surefire output above is the unmodified evidence).

**Task 1 GREEN:** `Tests run: 62, Failures: 0, Errors: 0`, BUILD SUCCESS.

**Task 2 baseline vs final:** baseline `Tests run: 62`, after the null row `Tests run: 63` (baseline + 1, one more row, not one more method).

**Task 2 red check** (temporary `tournament.getSquadSize() == null ? 9 : PositionLabelTranslator.effectiveSquadSize(...)` at confirm's call, reverted with `git checkout`, never committed): `Tests run: 63, Failures: 2`:

```
confirm_attachMode_translatesByTheAttachedMatchTournament(Integer)[1]  (the null row)
expected: {"CM"=5, "LCB"=2, "RCB"=3}
 but was: {"CDM"=5, "LCB"=2, "RCB"=3}
```

The other failure, `confirm_rejectsAFormationForANonNineVNineMatch:609`, is the pre-existing NullSource row of that test, which depends on the same null-as-7 mapping; it confirms the mapping is guarded from two places. After revert, `git status --porcelain -- backend/src/main` was empty and `PositionLabelTranslator.java` is identical to `5d502f77`.

## Full backend gate

`mvn -B -f backend/pom.xml verify`: BUILD SUCCESS. Surefire `Tests run: 201, Failures: 0, Errors: 0, Skipped: 0`; Failsafe `Tests run: 114, Failures: 0, Errors: 0, Skipped: 0` across all nine ITs: PlayerViewControllerIT (36), PlayerViewDeactivatedResolutionIT (2), MatchControllerIT (23), V17MatchFormationMigrationIT (1), V13BackfillMigrationIT (1), TournamentControllerIT (32), V16PositionRewriteMigrationIT (1), AggregateStatsControllerIT (5), PlayerControllerIT (13). No container-startup flake, no re-run needed.

## Files Created/Modified

- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` - per-mode refusal tail, new `attach` parameter, javadoc cites D-126-01
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` - `reasonFor9v9ColumnIn7v7(column, mode)` with two literals; null row on the attach-mode parameterized test

## Decisions Made

- Boolean parameter fed from `existing != null` rather than two message constants; `existing` is set only in confirm's attach branch.
- No create-mode null row, since D-126-02 names the attach-mode source only (the plan's flagged assumption, taken as written).

## Deviations from Plan

None - plan executed exactly as written. (Task 1 produced two commits, RED then GREEN, per the TDD gate sequence rather than one.)

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input or trust boundary; T-126-05 (predicate untouched, `verifyNothingWritten` in both modes) and T-126-06 (exact-string assertion per mode, seen failing first) are mitigated.

## TDD Gate Compliance

RED `113f6458` (`test(126-02)`) precedes GREEN `a133d426` (`feat(126-02)`). No refactor commit. Task 2's null row is a test-only addition over already-correct production code, validated by the red check above rather than a RED/GREEN pair.

## Next Phase Readiness

Plan 05 can quote the attach-mode message in `docs/POSITION-MAPPING.md` (line 130 still carries only the create text).

## Self-Check: PASSED

- `CsvImportService.java` and `CsvImportServiceTest.java` found; commits `113f6458`, `a133d426`, `e3ea72c0` are ancestors of HEAD.

---
*Phase: 126-residuals-paydown*
*Completed: 2026-10-21*
