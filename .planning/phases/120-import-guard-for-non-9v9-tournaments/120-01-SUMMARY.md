---
phase: 120-import-guard-for-non-9v9-tournaments
plan: 01
subsystem: backend-csvimport
tags: [csv-import, guard, 7v7, subtime, mockito]
requires: []
provides:
  - reject9v9ColumnsInA7v7Tournament in CsvImportService.confirm (400 before any write on non-zero LF/RF minutes into an effective-7 tournament)
  - D-120-07's unit-test matrix in CsvImportServiceTest
affects: [122]
key-files:
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
key-decisions:
  - "Signature is exactly non-zero LF or RF minutes (D-120-01/02); 7v7 only, 11v11 deliberately unguarded (D-120-03)"
  - "Format read through confirm's existing effectiveSquadSize, so NULL counts as 7 with no new code (D-120-04)"
  - "New private method called directly after rejectColumnsOfTheOtherFormation, before the first matchRepository.save (D-120-05)"
requirements-addressed: [IMPT-19, IMPT-20]
duration: single session
completed: 2026-10-15
status: complete
actuals:
  tokens: 2600   # chars/4 over the +/- lines of the backend diff (10254 chars)
  tasks: 2
  commits: 3
plan_head_before: c25fc08015e26a6e6c49d12abf0911b988d8b779
plan_head_after: ee79cada4dd29d47b91f5516bc689c5707ae34ff
---

# Phase 120 Plan 01: Import guard for 7v7 tournaments Summary

A 9v9 SubTime CSV confirmed into a 7v7 tournament is now refused with a 400 before any write (create and attach mode), via one private check keyed on non-zero LF/RF minutes; a real 7v7 export (GK,LB,RB,LM,CM,RM,ST) still imports with the unchanged 7v7 translation.

## What was built

- `CsvImportService`: constant `COLUMNS_ONLY_A_9V9_EXPORT_HAS = Set.of("LF", "RF")`, private `reject9v9ColumnsInA7v7Tournament(players, squadSize)` (early return unless `squadSize == 7`; first non-zero LF/RF in request order throws the D-120-06 message, the format text derived from `squadSize + "v" + squadSize`), one call in `confirm` after `rejectColumnsOfTheOtherFormation`. Two prose edits (step-2 comment, `rejectColumnsOfTheOtherFormation` Javadoc pointer).
- `CsvImportServiceTest`: helper `reasonFor9v9ColumnIn7v7`, parameterised `confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite` (Princeton header create + attach, 1-2-1-2-2-1 header create), `confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute` (committed incident fixture, refused on RF), `confirm_real7v7ExportColumns_importsWithThe7v7Translation` (IMPT-20 pin), `confirm_7v7_zeroMinuteLfAndRf_isNotRefused`.
- Amended the tests the check overturns: `formatMatrix` (rows 7 and NULL removed), `formationMatrix` (rows (7, null) and (null, null) and the `sevenOrNullSize` local removed), `confirm_nonNineVNine_storesNoFormation` (LF 7 became LB 7, saves LCB 7).

## TDD record

**RED** (`38c701fa`, test only). `mvn -B test -Dtest='CsvImportServiceTest#confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite'`, 2 tests, 2 failures, both rows:

```
CsvImportServiceTest.confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite:951
Expecting actual throwable to be an instance of:
  org.springframework.web.server.ResponseStatusException
  java.lang.NullPointerException: Cannot invoke "com.futbold.match.Match.getId()" because "match" is null
```

Semantic assessment: the target test executed and failed on the planned assertion (the unfixed service ran past the check into the unstubbed match save, so the exception was not the expected 400). Not a compile, fixture or discovery fault. The gsd `check tdd-red-evidence` classifier was not run: the plan is `type: execute`, not `type: tdd`, and the evidence was read directly from the Surefire output.

**GREEN** (`c37582d7`). Check added and wired, three overturned tests amended. `CsvImportServiceTest` 58/58 and `PositionLabelTranslatorTest` 73/73 green; WIRING_OK printed. No other test went red.

**Expansion** (`ee79cada`). Remaining D-120-07 cases added; full `mvn -B test`: 201 tests, 0 failures.

No REFACTOR commit (none needed).

## Red-checks (each mutation applied alone to CsvImportService.java, reverted with `git checkout --`, never committed)

| Mutation | Expected red | Actual red (Surefire) |
|---|---|---|
| a. drop `pm.minutes() > 0 &&` | `confirm_7v7_zeroMinuteLfAndRf_isNotRefused` | `confirm_7v7_zeroMinuteLfAndRf_isNotRefused` (ERROR, 400 on LF) and also `confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute` (the fixture's first LF/RF entry then becomes a zero-minute one, so the named column changes). 62 run, 1 failure, 1 error |
| b. `Set.of("LF", "RF", "ST")` | `confirm_real7v7ExportColumns_importsWithThe7v7Translation` | exactly that test (ERROR, 400 on ST). 62 run, 1 error |
| c. `if (squadSize == 9) return;` | the 11 rows of the two matrices | `confirm_createMode_savesTheFormatTranslatedRole[2]` and `confirm_createMode_savesTheFormationTranslatedRole[2]` (400 on LF, "tournament is 11v11"). 62 run, 2 errors |

After the three reverts `git status --porcelain -- backend frontend` was empty.

## Gate output (finished tree)

`cd backend && mvn -B verify`: BUILD SUCCESS, Total time 35.410 s, Docker up (`docker info` exit 0), single run, no infrastructure re-run needed.
Surefire: `Tests run: 201, Failures: 0, Errors: 0, Skipped: 0`.
Failsafe: `Tests run: 101, Failures: 0, Errors: 0, Skipped: 0`.
Nine ITs run: MatchControllerIT, V17MatchFormationMigrationIT, PlayerControllerIT, PlayerViewControllerIT, PlayerViewDeactivatedResolutionIT, AggregateStatsControllerIT, V16PositionRewriteMigrationIT, TournamentControllerIT, V13BackfillMigrationIT.

SCOPE_OK: the only changed files under `backend/` and `frontend/` versus the base are `CsvImportService.java` and `CsvImportServiceTest.java`. `PositionLabelTranslator.java` is byte-identical to base. The frontend suite was not run because `frontend/` is unchanged.

## Named residuals (recorded, nothing built for them)

1. **False accept.** A 9v9 CSV gets through if every LF and RF minute belongs to players left out of the request (skipped or guest-mapped). Both 9v9 formations field LF and RF for the whole game, so this needs every one of those players dropped (D-120-02).
2. **11v11 unguarded.** A 9v9 CSV into an 11v11 tournament is still translated with the 11v11 map. Deliberate (D-120-03), deferred until a real 11v11 export exists.

## Deviations from Plan

None - plan executed as written. One mechanical note: the production message was written as a single unbroken literal for the `which only a 9v9 SubTime export has, but the tournament is ` text so the plan's WIRING_OK grep matches it.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input or trust boundary; the check only adds a refusal in front of the existing authenticated confirm path.

## Self-Check: PASSED

- `CsvImportService.java` and `CsvImportServiceTest.java` exist and are committed.
- Commits `38c701fa` (test), `c37582d7` (feat), `ee79cada` (test) are ancestors of HEAD.
- `git rev-list --count c25fc080..HEAD` printed 3, matching `commits: 3`.
