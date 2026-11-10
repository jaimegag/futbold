---
phase: 116-position-roles-format-aware-translation
plan: 02
subsystem: api
tags: [spring-boot, csv-import, subtime, position-translation, junit5, mockito]

requires:
  - phase: 96-position-vocabulary-import-translation
    provides: LF/RF to LCM/RCM translation (D-96-04), now moved from parse to confirm
provides:
  - PositionLabelTranslator, the one format-aware label-to-code function (D-116-02)
  - Verbatim /api/import/parse and confirm-time translation keyed on the resolved match's tournament squadSize (D-116-01)
  - D-116-05 collision 400 when two non-zero labels translate to one code
affects: [116-04, 117-formation-aware-translation]

actuals:
  tokens: 5659
  tasks: 3
  commits: 3
plan_head_before: 9216736861c0d908deb757428c9667933f6f9bf3
plan_head_after: 16d808a870dbd6be494f8a1ee2fc2a307e6d9c37

tech-stack:
  added: []
  patterns:
    - "One translation site: PositionLabelTranslator.translate called only from CsvImportService.translatePositionMinutes at confirm"
    - "Format read from finalMatch.getTournament().getSquadSize() for create and attach mode alike; NULL treated as 7"

key-files:
  created:
    - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
    - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
    - .planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md

key-decisions:
  - "D-116-01: parse returns SubTime labels verbatim; translation runs only in confirm (supersedes D-96-03)"
  - "D-116-02: LF/RF -> LCM/RCM everywhere; LB/RB -> LCB/RCB at 7 and 9; CM -> CDM at 9 only; all else verbatim"
  - "D-116-05: two non-zero labels translating to one code is a 400 naming both labels, the code, the player, the format and the fix"

patterns-established:
  - "Collision check runs after translation, so 11v11 (which keeps LB) never collides LB with LCB"

requirements-completed: [IMPT-15, IMPT-16]

coverage:
  - id: D1
    description: "SubTime import into 7v7/9v9 saves LB/RB as LCB/RCB with the same minutes; 11v11 keeps LB/RB"
    requirement: IMPT-15
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_createMode_savesTheFormatTranslatedRole"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java#translate_followsTheD11602Table"
        status: pass
    human_judgment: false
  - id: D2
    description: "9v9 import saves CM as CDM; 7v7 and 11v11 keep CM"
    requirement: IMPT-16
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_createMode_sameParsedPayloadFollowsTheChosenTournament"
        status: pass
    human_judgment: false
  - id: D3
    description: "Create and attach mode translate by the tournament finally chosen; parse and preview carry no translated code"
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_attachMode_translatesByTheAttachedMatchTournament"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#parse_9v9Fixture_noMappingCarriesATranslatedCode"
        status: pass
    human_judgment: false
  - id: D4
    description: "Collision 400 with the plan's exact message; zero-minute and 11v11 non-collisions"
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_rejectsTwoLabelsMappingToOneCode"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_zeroMinuteLabelNeverCollides"
        status: pass
    human_judgment: false
  - id: D5
    description: "Collision 400 rolls back the create-mode match save / attach-mode wipes (confirm stays @Transactional); observed against a real database in Plan 04"
    verification: []
    human_judgment: true
    rationale: "Unit tests use mocked repositories and cannot observe a rollback; Plan 04 observes it against a real database"

duration: 4min
completed: 2026-10-06
status: complete
---

# Phase 116 Plan 02: Format-aware confirm-time position translation Summary

**SubTime position labels now parse verbatim and are translated once at confirm by the final tournament's squad size (LB/RB to LCB/RCB at 7v7/9v9, CM to CDM at 9v9, LF/RF to LCM/RCM everywhere), with a 400 when two labels would collapse into one code.**

## Performance

- **Duration:** about 4 min of execution (start 2026-10-06T18:04:54Z, end 2026-10-06T18:07:56Z, excluding SUMMARY write)
- **Tasks:** 3
- **Files modified:** 5 (2 created, 3 modified)

## Accomplishments

- `PositionLabelTranslator` (package-private, `translate(label, squadSize)` and `effectiveSquadSize(Integer)`) is the single translation site; the parse-time `POSITION_CODE_TRANSLATION` constant is gone.
- `CsvImportService.parse` returns labels verbatim; `confirm` reads the format from `finalMatch.getTournament().getSquadSize()` (NULL as 7), so create and attach mode share one code path and the preview cannot diverge from what is saved.
- D-116-05 collision rule: two non-zero labels translating to the same code throw `ResponseStatusException(400)` before any stat is touched, with no summing or dropping. `confirm` keeps `@Transactional`.
- `CsvImportDto`, `CsvParser`, `CsvImportController` and every frontend import file are unchanged (D-116-03); D-96-03 carries its supersede pointer.

## Task Commits

1. **Task 1: Tracer, 9v9 fixture round trip** - `187dace3` (feat)
2. **Task 2: Format matrix, tournament-follows, attach parity** - `e700bc73` (test)
3. **Task 3: Collision 400, D-96-03 pointer, unit gate** - `16d808a8` (feat)

**Plan metadata:** committed separately (docs: complete plan)

## Files Created/Modified

- `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` - the D-116-02 table, D-116-07 null-as-7, D-116-08 forward note as comment only
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` - verbatim parse, confirm-time translation, collision 400
- `backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java` - 15-cell table plus pass-through and null-as-7 (43 cases)
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` - five parse tests flipped to verbatim; eight new confirm tests (22 cases)
- `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md` - one pointer line under D-96-03

## TDD Evidence

**Task 1 RED** (before the translator existed; run of `CsvImportServiceTest`, 11 tests, 6 failures):
`parse_returnsLfVerbatim`, `parse_returnsRfVerbatim`, `parse_rowCarriesNoTranslatedCode`, `parse_9v9Fixture_returnsLfAndRfVerbatimWithExactMinutes`, `parse_9v9Fixture_noMappingCarriesATranslatedCode`, `confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles` (an assertion on the saved exact map). Then GREEN: `TRACER_OK`, `WIRING_OK`.

**Task 2 mutation red-check** (CM rule changed to fire at squad size 7 instead of 9, never committed): 9 failures across the two classes, `confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles`, `confirm_attachMode_translatesByTheAttachedMatchTournament` (both 7 and 9), `confirm_createMode_sameParsedPayloadFollowsTheChosenTournament`, `confirm_createMode_savesTheFormatTranslatedRole` (three of four rows), and `PositionLabelTranslatorTest.translate_followsTheD11602Table` (two cells). Restored with `git checkout`; green re-run: `MATRIX_OK`, `TESTS_PRESENT_OK`.

**Task 3 RED** (collision tests added before the check existed): `confirm_rejectsTwoLabelsMappingToOneCode` and `confirm_9v9CmAndCdmCollide` failed (no exception thrown); the zero-minute and 11v11 tests were already green by construction. Then GREEN: `COLLISION_OK` (65 tests across the two classes), `UNIT_GATE_OK` (`mvn -B test`, 131 tests, 0 failures), `SCOPE_OK`.

**Exact 400 reason (LB/LCB, 7v7):**
`Position labels LB and LCB both map to LCB for Long-Named Test Player in this 7v7 match — remove one column from the CSV and re-import.`

## Decisions Made

None beyond the plan's D-116-01, D-116-02, D-116-05 and D-116-07, implemented as specified.

## Deviations from Plan

None - plan executed exactly as written. (Procedural note: the first red-check attempt failed on a macOS `sed -i` syntax error before changing anything, `git diff` confirmed the file was untouched, and the mutation was then applied with a Python one-liner.)

## Issues Encountered

None.

## FLAGGED assumptions carried forward for UAT

- **D-116-05 zero-minute interpretation:** the collision check considers only entries with non-zero minutes, the same set the write loop already persists. A zero-minute label never collides and is never saved. Raise at UAT if a stricter label-presence reading was meant (it would reject any canonical SubTime CSV, which lists every column).
- **IMPT-15 / IMPT-16 edge classification:** the edge probe could not classify either requirement; boundary cases were reviewed manually and each has a test (collision, zero-minute pair, 11v11 exclusion, NULL as 7, create/attach parity).
- **Rollback is unit-untestable:** that a collision 400 rolls back the create-mode match save or the attach-mode wipes depends on `confirm` staying `@Transactional` (asserted by `WIRING_OK`). Plan 04 observes it against a real database.

## Known Stubs

None.

## Threat Flags

None. The only new surface is the 400 reason echoing CSV labels and a roster player's name to the same manager (T-116-07, accepted in the plan).

## Verification Results

- `TRACER_OK`, `WIRING_OK` (Task 1); `MATRIX_OK`, `TESTS_PRESENT_OK` (Task 2); `COLLISION_OK`, `UNIT_GATE_OK`, `SCOPE_OK` (Task 3), all printed.
- `grep -c 'HttpStatus.BAD_REQUEST'` in `CsvImportService.java` prints 3, as the acceptance criteria require.
- No frontend file changed, so the frontend gate does not apply; no IT exercises the import service.

## Next Phase Readiness

Plan 04 can observe the collision rollback against a real database. Phase 117 can key `PositionLabelTranslator` on formation, with the current table as the default.

## Self-Check: PASSED

---
*Phase: 116-position-roles-format-aware-translation*
*Completed: 2026-10-06*
