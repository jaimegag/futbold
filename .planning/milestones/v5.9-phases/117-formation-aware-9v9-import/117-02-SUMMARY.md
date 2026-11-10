---
phase: 117-formation-aware-9v9-import
plan: 02
subsystem: api
tags: [spring-boot, csv-import, formation, position-translation, mockito]
status: complete

requires:
  - phase: 117-formation-aware-9v9-import
    provides: "Plan 01: V17 matches.formation + Match.formation (field, builder, getter/setter)"
  - phase: 116-position-model
    provides: "D-116-02 single translation site, D-116-05 collision 400, D-116-07 NULL squad size as 7"
provides:
  - "PositionLabelTranslator.translate(label, squadSize, formation): the D-117-04 table, plus FORMATION_1_2_1_2_2_1 / FORMATION_1_3_2_3 / DEFAULT_9V9_FORMATION / KNOWN_9V9_FORMATIONS"
  - "ConfirmRequest.formation (nullable String, last component)"
  - "confirm resolves tournament/match, squad size, formation before its first write; stores the formation on create and attach (NULL for non-9v9)"
  - "LM+RM carve-out under 9v9 1-3-2-3 (one pair merges into CM); every other collision stays a 400"
  - "test-game-9v9-1323.csv synthetic fixture (demo-roster first names)"
affects: [117-04 real-database rollback observation and fixture upload against futbold_demo]

actuals:
  tokens: 10200
  tasks: 3
  commits: 3
plan_head_before: 71bf10fa14e853caa973c4a9293db2f12b51106b
commits: 3
plan_head_after: 67500c369b085f7a8eb629210e9abc5ae126cb22

tech-stack:
  added: []
  patterns:
    - "One translator function keyed on (label, squadSize, formation); formation consulted only for 9v9"
    - "Resolve-then-write confirm: every formation 400 is raised before the first repository write"

key-files:
  created:
    - backend/src/test/resources/csvimport/test-game-9v9-1323.csv
  modified:
    - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
    - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java

key-decisions:
  - "Formation constants live in PositionLabelTranslator (the consumer); Match holds a plain String"
  - "Formation matched by exact string equality, no trim or case folding; the non-9v9 check runs before the unknown-value check"
  - "A non-9v9 confirm sets matches.formation to NULL, which also clears a stale value left after a squad-size edit"
  - "LM+RM carve-out fires at most once per code (mergedCodes); keyed on 9v9 + 1-3-2-3 + exactly the LM/RM pair"

requirements-completed: [IMPT-17, IMPT-18]

duration: ~20 min
completed: 2026-10-07

coverage:
  - deliverable: "9v9 import stores the roles of the chosen formation; 1-2-1-2-2-1 default equals Phase 116; 1-3-2-3 gives LW/RW, LB/RB and CM mids"
    verification:
      - {kind: test, ref: "backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java (73 cases)", status: pass}
      - {kind: test, ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation", status: pass}
      - {kind: test, ref: "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java#confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles (Phase 116 maps unchanged)", status: pass}
    human_judgment: false
  - deliverable: "Formation resolution (request, else stored, else default), 400s before any write, NULL outside 9v9, idempotent re-import"
    verification:
      - {kind: test, ref: "CsvImportServiceTest#confirm_rejectsAnUnknownFormation / confirm_rejectsAFormationForANonNineVNineMatch / confirm_attach_noFormation_keepsTheStored1323 / confirm_nonNineVNine_storesNoFormation / confirm_attach_sameRequestTwice_storesTheSameRowsAndFormation", status: pass}
    human_judgment: false
  - deliverable: "Transaction rollback of a collision 400 against a real database"
    verification: []
    human_judgment: false
    rationale: "Mockito units cannot observe rollback; plan 04 owns the real-database observation (T-117-05)"
---

# Phase 117 Plan 02: Formation-Aware Confirm and the D-117-04 Role Table Summary

**A 9v9 SubTime import now stores the roles of the formation the manager picked: `ConfirmRequest.formation` flows through one three-argument translator (1-2-1-2-2-1 = Phase 116's map, 1-3-2-3 = LW/RW, LB/RB, CM mids, one LM+RM pair merged into CM), is resolved and validated before any write, and is stored on the match.**

## Accomplishments

- `PositionLabelTranslator.translate(label, squadSize, formation)` replaces the two-argument method: LF/RF to LW/RW, LB/RB stay, CM stays, LM/RM to CM under 9v9 1-3-2-3; CF to ST in every format (D-117-07); 7v7/11v11 unchanged except CF. Class Javadoc rewritten to the D-117-04 table.
- `confirm` loads the tournament (create) or the match (attach), reads the squad size once, calls `resolveFormation`, and only then writes: create builds the match with `.formation(formation)`, attach calls `setFormation(formation)` before its save.
- `resolveFormation` order: non-9v9 with a value is a 400; unknown value is a 400; non-9v9 stores NULL; else request, else stored, else `1-2-1-2-2-1`.
- `translatePositionMinutes` keeps `minutesByCode`, `sourceLabelByCode`, `mergedCodes`; the carve-out sums exactly one LM and one RM under 9v9 1-3-2-3, everything else is the D-116-05 400 (formation-aware reason for 9v9, byte-identical for 7v7/11v11).
- Synthetic `test-game-9v9-1323.csv` (GK, LB, CB, RB, LM, RM, LF, CF, RF; Milo carries LM and RM) confirmed into one 9v9 tournament under both formations saves two different exact maps.

## Evidence

- **Task 1 RED**: `COMPILATION ERROR`: `constructor ConfirmRequest ... cannot be applied to given types` (CsvImportServiceTest lines 315, 370, 381) and `method translate ... cannot be applied to given types` (PositionLabelTranslatorTest lines 34, 50); `BUILD FAILURE`.
- **Task 1 GREEN**: `Tests run: 23` (CsvImportServiceTest) and `43` (PositionLabelTranslatorTest), 0 failures, `TRACER_OK`. `WIRING_OK` printed once the pre-existing comment text `@Transactional` in the collision branch was reworded (the plan's `grep -c '@Transactional' == 1` counted that comment; base had 2 hits). `MAPS_KEPT_OK`: no Phase 116 expected map removed. Tracer gate: `HUMAN_VERIFY_MODE` end-of-phase and automated-only verify, so the same verify was re-run on the committed tree (green) and expansion continued.
- **Task 2 RED** (12 failures, 2 errors): `confirm_1323_cmAlongsideLmOrRmIsStillA400` [1],[2]; `confirm_1323_sumsOnePlayersLmAndRmIntoOneCm` (2 errors: `400 Position labels LM and RM both map to CM`); `confirm_attach_noFormation_keepsTheStored1323`; `confirm_rejectsAnUnknownFormation` x6; `confirm_rejectsAFormationForANonNineVNineMatch` x3. The other new tests were already green from Task 1's slice. GREEN: `Tests run: 86, Failures: 0`, `EDGES_OK`.
- **Task 3**: `Tests run: 124, Failures: 0` for the two classes, `MATRIX_OK`; full `mvn -B test`: `Tests run: 190, Failures: 0, Errors: 0, BUILD SUCCESS`, `UNIT_GATE_OK`; `SCOPE_OK` (parser, controller, `Position.java`, `types/player.ts`, Phase 116 fixture unchanged).
- **Red-check a** (carve-out widened by dropping `lmRmPair`): `confirm_1323_cmAlongsideLmOrRmIsStillA400` (the `CM, LM` case) fails. Restored with `git checkout`.
- **Red-check b** (1-3-2-3 LF row back to LCM): `translate_followsTheD11704Table_under1323`, `confirm_createMode_savesTheFormationTranslatedRole` (the 9, 1-3-2-3 row), `confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation`, plus `confirm_createMode_1323_savesTheFormationRolesAndStoresIt` and `confirm_attach_noFormation_keepsTheStored1323` and `confirm_attach_sameRequestTwice_storesTheSameRowsAndFormation`. Restored.
- **Red-check c** (stored-value step dropped from `resolveFormation`): `confirm_attach_noFormation_keepsTheStored1323` fails. Restored. No mutation committed; scratch logs deleted.
- No frontend file changed, so no frontend gate applies. `mvn -B verify` over the final tree runs in plan 04.

## Exact 400 reasons produced

- Formation on a 7v7 match: `Formation '1-3-2-3' is not valid for a 7v7 match — choose a 9v9 match or leave the formation out.` (11v11 likewise; a NULL squad size reads 7v7.)
- Unknown value on a 9v9 match, e.g. `'1-3-2-3 '`: `Unknown formation '1-3-2-3 ' — use 1-2-1-2-2-1 or 1-3-2-3, or leave the formation out.`
- LM+RM+CM under 9v9 1-3-2-3: `Position labels LM and CM both map to CM for <player> in this 9v9 match (formation 1-3-2-3) — remove one column from the CSV and re-import.` (CM then LM reads `CM and LM`.)
- 7v7 collision is unchanged: `... in this 7v7 match — remove one column from the CSV and re-import.`

## Task Commits

1. Task 1 (tracer): `d3451fe6` feat(117-02): formation-aware confirm and the D-117-04 role table (tracer)
2. Task 2: `f1144270` feat(117-02): keep-stored formation, formation 400s, and the 1-3-2-3 LM+RM merge
3. Task 3: `67500c36` test(117-02): D-117-04 matrix, (squadSize, formation) service matrix, 1-3-2-3 fixture round trip

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] WIRING_OK count of `@Transactional`**
- **Found during:** Task 1
- **Issue:** The plan's check requires `grep -c '@Transactional'` to be 1, but an existing comment in the collision branch also contains the token (base count was already 2), so the check could not pass without a text change.
- **Fix:** Reworded the comment to "transactional (the annotation below)". No behavior change.
- **Files modified:** backend/src/main/java/com/futbold/csvimport/CsvImportService.java
- **Commit:** d3451fe6

**2. [Check-text mismatch, no code change] EDGE_TESTS_PRESENT_OK's last clause**
- The plan's `grep -qF` for the Phase 116 exact-string line uses a literal em dash, but the test source writes it as `—`, so that one clause cannot match. The assertion is unedited: `git diff af4f3008` over `CsvImportServiceTest.java` shows no removed line from it (only the three constructor lines and the `stubAttachMode` builder line). All eleven edge-test names are present exactly once.
- Also, the fixture is 11 lines (`wc -l` prints 11), inside the accepted 10 or 11.

No other deviations.

## Assumptions carried forward for UAT

- Canon: formation injection is covered by `/gsd-secure-phase`; the value is matched by exact equality and bound through JPA parameters.
- Wording of the two formation 400s and the formation-aware 9v9 collision reason is discretionary (above); the 7v7/11v11 reason is byte-identical to Phase 116.
- Formation constants live in `PositionLabelTranslator`; `ConfirmRequest.formation` is the record's last component (JSON name `formation`).
- Resolution order: tournament/match, squad size, formation, then writes. A non-9v9 confirm stores NULL.
- LM+RM carve-out fires at most once per code.
- `test-game-9v9-1323.csv` is synthetic (no real 1-3-2-3 SubTime export available); first names match the demo roster so plan 04 can upload it to `futbold_demo`.
- Strict Mockito stubs: each test stubs only what it reaches.
- The collision 400 fires inside the write loop and relies on `@Transactional`; rollback against a real database is plan 04's observation (T-117-05).

## Known Stubs

None.

## Threat Flags

None. T-117-03 (formation resolution), T-117-04 (carve-out widening) mitigated by the Task 2 tests and red-checks a and c; T-117-05 (partial write) mitigated by resolve-before-write plus `@Transactional`, observed in plan 04.

## Next

Ready for 117-04 (real database and browser verification).

## Self-Check: PASSED

- `test-game-9v9-1323.csv` present; commits `d3451fe6`, `f1144270`, `67500c36` in `git log`; `git status --porcelain -- backend` empty; `commits: 3` measured from the persisted ledger.
