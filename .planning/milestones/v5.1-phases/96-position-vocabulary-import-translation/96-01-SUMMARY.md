---
phase: 96-position-vocabulary-import-translation
plan: 01
subsystem: player
tags: [position-vocabulary, csv-import, java, typescript, tdd]

# Dependency graph
requires: []
provides:
  - "16-code position vocabulary (LCM/RCM advanced midfielders added), identical byte-for-byte in Position.java and frontend/src/types/player.ts, both drift guards updated"
  - "POSITION_GROUP, PITCH, COLUMN_RANK derived maps cover LCM/RCM per D-96-05/06/07"
  - "CsvImportService.POSITION_CODE_TRANSLATION — forward-only LF->LCM, RF->RCM translation at the preview-DTO build"
  - "CsvImportServiceTest.java — first test of CsvImportService in the repo"
affects: [96-02, 98]

# Actuals (#2632)
actuals:
  tokens: 3721
  tasks: 2
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Position vocabulary duplication pattern extended (0a9cf42 precedent) — one canonical list per side, each pinned by an independently-hardcoded drift-guard test"
    - "MockitoExtension constructor-injection unit test for a service with 8 repository dependencies, following R2StorageServiceTest's shape — no Spring context, no Testcontainers"

key-files:
  created:
    - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  modified:
    - backend/src/main/java/com/futbold/player/Position.java
    - backend/src/test/java/com/futbold/player/PositionTest.java
    - frontend/src/types/player.ts
    - frontend/src/types/position.test.ts
    - frontend/src/features/roster/PositionBadge.tsx
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java

key-decisions:
  - "D-96-05/06/07 implemented exactly as locked: LCM [32,31] and RCM [68,31] flank CAM [50,31]; COLUMN_RANK band LM6,CDM7,CM8,LCM9,CAM10,RCM11,RM12; canonical order GK,CB,LCB,RCB,LB,RB,LW,RW,CDM,CM,LCM,CAM,RCM,LM,RM,ST"
  - "D-96-03/04 implemented exactly as locked: translation lives at the matchNames DTO-build loop only, POSITION_CODE_TRANSLATION is a two-entry Map.of constant with getOrDefault pass-through"
  - "Task 1's tracer feedback gate resolved per the plan's own human_verify_mode_note: HUMAN_VERIFY_MODE defaults to end-of-phase and this plan explicitly defers UC-1/2/3 to end-of-phase UAT harvesting rather than a mid-plan checkpoint, so no checkpoint was synthesized after Task 1 — all four automated <verify> commands passed and execution proceeded straight to Task 2"
  - "gsd-tools' `check tdd-red-evidence` verb parses Node TAP summary lines only (# tests/# pass/# fail) and cannot classify Maven Surefire output, so RED evidence for Task 2 was verified manually (3/5 tests failed on real assertion mismatches, not a compile/fixture crash) rather than through the automated verb — documented under TDD Gate Compliance below"
  - "Committed directly to main per this project's documented config (git.branching_strategy: none) and CLAUDE.md/memory record of deliberate direct-to-main workflow, despite the generic protected-branch guard's default classification of main as protected"

requirements-completed: [POS-07, IMPT-13]

coverage:
  - id: D1
    description: "16-code position vocabulary (LCM/RCM added as advanced midfielders) identical across Position.java and POSITIONS, both drift guards passing byte-for-byte"
    requirement: POS-07
    verification:
      - kind: unit
        ref: "PositionTest.java#positionValues_matchCanonicalSixteenCodeVocabulary"
        status: pass
      - kind: unit
        ref: "position.test.ts > POSITIONS equals the canonical 16-code vocabulary shared with the backend guard"
        status: pass
    human_judgment: false
  - id: D2
    description: "LCM and RCM selectable in the player add/edit form's position picker, rendering as green midfield badges visually identical to CAM/CM/LM/RM"
    requirement: POS-07
    verification:
      - kind: unit
        ref: "position.test.ts > PositionBadge POSITION_GROUP covers every POSITIONS code"
        status: pass
    human_judgment: true
    rationale: "jsdom cannot observe layout or rendered color. UC-3 (picker reflow at 360px, wrapping in canonical order, no horizontal scroll) and the visual green-badge treatment are carried as Task 1's <human-check> questions 1-2, deferred to end-of-phase UAT per this plan's human_verify_mode_note."
  - id: D3
    description: "LCM/RCM pitch dots flank CAM at [32,31]/[68,31] on the advanced-midfield line, wider-spaced than the back three, LM/RM staying wider and lower"
    requirement: POS-07
    verification:
      - kind: unit
        ref: "npm run build (PITCH: Record<Position, readonly [number, number]> compile-time coverage check)"
        status: pass
    human_judgment: true
    rationale: "UC-1 (exact dot placement, spacing relative to LW/RW and CM, no overlap) is a jsdom-unobservable layout property. Carried as Task 1's <human-check> question 3, deferred to end-of-phase UAT."
  - id: D4
    description: "Position-breakdown matrix column order places LCM/RCM between CM and RM (COLUMN_RANK 9/11), reading left-to-right identically to the pitch, inside the existing overflow-x-auto wrapper with no column dropped or hidden"
    requirement: POS-07
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx > renders matrix columns in a static defense-to-offense order, independent of minutes magnitude (D-13)"
        status: pass
    human_judgment: true
    rationale: "UC-2 (16-column overflow-x-auto rendering at phone width, no column dropped/stacked/hidden) is a jsdom-unobservable layout property. Carried as Task 1's <human-check> question 4, deferred to end-of-phase UAT."
  - id: D5
    description: "A SubTime CSV whose canonical header carries LF and RF yields LCM and RCM in the parse response's playerMappings positionMinutes with minute values intact; LM/RM and unmapped codes pass through unchanged; LF/RF never survive in the returned mapping"
    requirement: IMPT-13
    verification:
      - kind: unit
        ref: "CsvImportServiceTest#parse_translatesLfPositionCodeToLcm"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_translatesRfPositionCodeToRcm"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_leavesLmAndRmUnchanged"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_translatedRowNeverCarriesTheSourceCodesLfOrRf"
        status: pass
      - kind: unit
        ref: "CsvImportServiceTest#parse_unmappedPositionCodePassesThroughUnchanged"
        status: pass
    human_judgment: false
  - id: D6
    description: "Order-sensitive consumers (PlayerForm.tsx, PlayerTradingCard.tsx, PlayerStatsTable.tsx) inherit the new codes and new order automatically, with zero edits"
    requirement: POS-07
    verification:
      - kind: other
        ref: "git status --porcelain frontend/src/features/roster/PlayerForm.tsx frontend/src/features/player-detail/PlayerTradingCard.tsx frontend/src/features/match/PlayerStatsTable.tsx (empty output)"
        status: pass
    human_judgment: false

duration: 9min
completed: 2026-09-16
status: complete
---

# Phase 96 Plan 01: Position Vocabulary Expansion & Import Translation Summary

**16-code position vocabulary (LCM/RCM advanced midfielders added, flanking CAM on the pitch, matrix, and picker) plus a two-entry `POSITION_CODE_TRANSLATION` map that turns SubTime CSV `LF`/`RF` rows into `LCM`/`RCM` at the preview-DTO build, TDD-proven with a new `CsvImportServiceTest`.**

## Performance

- **Duration:** 9 min
- **Started:** 2026-09-16T14:10:33Z
- **Completed:** 2026-09-16T14:19:35Z
- **Tasks:** 2 (Task 1 tracer, Task 2 TDD)
- **Files modified:** 9 (8 modified, 1 new)

## Accomplishments

- Added `LCM`/`RCM` to the canonical 16-code position vocabulary in both independently-maintained sources (`Position.java`, `frontend/src/types/player.ts`), both drift guards updated and passing byte-for-byte identical `EXPECTED` lists.
- Wired the two new codes through all three derived frontend maps: `POSITION_GROUP` (green `mid` group), `PITCH` (`LCM [32,31]`, `RCM [68,31]` flanking `CAM [50,31]`), and `COLUMN_RANK` (re-ranked band `LM 6, CDM 7, CM 8, LCM 9, CAM 10, RCM 11, RM 12`).
- Verified the three order-sensitive consumers (`PlayerForm.tsx`, `PlayerTradingCard.tsx`, `PlayerStatsTable.tsx`) needed zero edits — all three read `POSITIONS` directly and inherit the new codes/order automatically.
- Added `CsvImportService.POSITION_CODE_TRANSLATION`, a two-entry `Map.of("LF","LCM","RF","RCM")` constant applied at the `matchNames` preview-DTO build loop via `getOrDefault`, translating SubTime's legacy 9v9 flank-forward codes forward-only, with the parser (`CsvParser.java`) and write site (`:246`) both left untouched.
- Built `CsvImportServiceTest.java` — the first test of `CsvImportService` in the repo — via full TDD (RED then GREEN), exercising the translation end-to-end against an inline synthetic 9v9-shaped canonical CSV, using `MockMultipartFile` for the first time in this backend test suite.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end 16-code vocabulary** - `8eb83c4` (feat)
2. **Task 2 RED: failing test for LF/RF translation** - `9dbff22` (test)
3. **Task 2 GREEN: implement LF/RF translation** - `984e5f3` (feat)

_No REFACTOR commit — the GREEN implementation (two-line loop change plus a two-entry constant) needed no cleanup._

**Plan metadata:** committed with this SUMMARY (see below).

## Files Created/Modified

- `backend/src/main/java/com/futbold/player/Position.java` - enum body widened to 16 codes, `LCM`/`RCM` inserted flanking `CAM`
- `backend/src/test/java/com/futbold/player/PositionTest.java` - `EXPECTED` widened to 16 codes; renamed `positionValues_matchCanonicalSixteenCodeVocabulary`; added `positionValues_includeAdvancedMidfieldCodes`
- `frontend/src/types/player.ts` - `POSITIONS` array widened to 16 codes, same order as the backend enum
- `frontend/src/types/position.test.ts` - `EXPECTED` widened to match; renamed the vocabulary-count `it()`; added an `LCM`/`RCM` presence `it()`
- `frontend/src/features/roster/PositionBadge.tsx` - `POSITION_GROUP` gains `LCM: 'mid', RCM: 'mid'`
- `frontend/src/features/stats/PositionBreakdownTable.tsx` - `PITCH` gains `LCM [32,31]`/`RCM [68,31]`; `COLUMN_RANK` re-ranked per D-96-07
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` - stale "fourteen"/"eleven" comment updated to "sixteen"/"thirteen"
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` - `POSITION_CODE_TRANSLATION` constant added; `matchNames` DTO-build loop resolves each raw code through it
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` (new) - 5 tests covering the translation behavior end-to-end

## Decisions Made

- Followed D-96-01 through D-96-08 exactly as locked in `96-CONTEXT.md` — no re-litigation.
- Task 1's tracer feedback gate: per the plan's own `human_verify_mode_note`, `HUMAN_VERIFY_MODE` defaults to `end-of-phase` and this plan explicitly emits no mid-plan checkpoint for Task 1's `<human-check>` block — UC-1/2/3 are deferred to end-of-phase UAT harvesting. All four automated `<verify>` commands (backend unit test, two scoped frontend tests, full frontend gate) passed, so execution proceeded directly to Task 2 per the plan's explicit instruction.
- `gsd-tools check tdd-red-evidence` parses Node TAP output (`# tests`/`# pass`/`# fail` summary lines) and structurally cannot classify Maven Surefire's `Tests run: N, Failures: N` format. RED evidence for Task 2 was therefore verified manually: the full `mvn -B test -Dtest=CsvImportServiceTest` output showed exactly 3 of 5 named tests failing on real `AssertionError`s naming the missing `LCM`/`RCM` keys and the still-present `LF`/`RF` codes (not a compile error, not zero-test discovery, not a fixture crash), while the two pass-through-behavior tests passed as expected pre-fix. See TDD Gate Compliance below.
- Committed directly to `main` throughout, per this project's `config.json` (`git.branching_strategy: "none"`) and CLAUDE.md's documented "No EnterWorktree on main session" policy — confirmed against the session's own pre-existing commit history already on `main`.

## TDD Gate Compliance

Task 2 (`tdd="true"`) followed the RED → GREEN cycle; no REFACTOR was needed.

- **RED commit:** `9dbff22` — `test(96-01): add failing test for LF/RF-to-LCM/RCM position translation`. Verified: `mvn -B test -Dtest=CsvImportServiceTest` returned `Tests run: 5, Failures: 3, Errors: 0` with the three translation-behavior tests failing on real `AssertionError`s (missing `LCM`/`RCM` map entries; `LF`/`RF` present when they should be absent) — a genuine, intentional RED on the target behavior, not a compile/fixture/discovery failure.
- **GREEN commit:** `984e5f3` — `feat(96-01): translate LF/RF to LCM/RCM at the preview-DTO build`. Verified: `mvn -B test -Dtest=CsvImportServiceTest` returned `Tests run: 5, Failures: 0, Errors: 0`; full fast suite `mvn -B test` returned `Tests run: 65, Failures: 0, Errors: 0`.
- **Automated verb limitation:** `gsd_run check tdd-red-evidence` is Node-TAP-specific (its `parseNodeTestSummary` regexes match `^# tests (\d+)`, `^# pass (\d+)`, `^# fail (\d+)` — lines Maven Surefire never emits) and cannot classify a Java/JUnit backend test run. This is a tooling gap, not a shortcut taken on this plan's RED evidence — the manual verification above (real per-test assertion failures naming the exact expected/actual values, confirmed against the full Surefire log) satisfies the same intent the verb encodes for Node projects.

## Deviations from Plan

None - plan executed exactly as written. (Two process notes recorded above under Decisions Made and TDD Gate Compliance are not deviations from the plan's technical content — they document how the tracer feedback gate and the TDD RED-evidence gate were resolved given this plan's own explicit instructions and this backend's Maven-based test runner.)

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Task 1 Human-Check Verdicts (deferred to end-of-phase UAT)

Per the plan's `human_verify_mode_note`, these four questions from Task 1's `<verify>` block are recorded here verbatim for the verifier to harvest at end-of-phase UAT rather than answered mid-plan:

1. In the player add/edit form's position picker, do `LCM` and `RCM` appear as green badges visually identical in treatment to `CAM`, `CM`, `LM` and `RM`, and does toggling one show the selected ring the same way the existing codes do?
2. At 360px, does the picker grid reflow by wrapping, in canonical vocabulary order, with the final row fully visible and no horizontal scrollbar? (UC-3)
3. On the Stats page pitch diagram, for a player with minutes in those positions, do `LCM`, `CAM` and `RCM` sit as exactly three dots on one line with `LCM` left of `CAM` and `RCM` right of it, and do `LM` and `RM` stay wider and lower on their own line? (UC-1)
4. In the position-breakdown matrix, do the `LCM` and `RCM` columns appear between `CM` and `RM` in defense-to-offense order, with horizontal scrolling still the only accommodation and no column dropped, stacked or hidden? (UC-2)

Real-browser confirmation of pitch circle sizing and label legibility at 360px/390px is deliberately out of scope here — assigned to Phase 98's STAT-17.

## Next Phase Readiness

- Vocabulary and translation are both live; 96-02 can build the anonymized 9v9/7v7 CSV fixtures and `CsvParserTest` coverage on top of this without further vocabulary changes.
- `IMPT-13` is shared between 96-01 and 96-02 (both plans declare it) — per the execute-plan shared-ID gate, it will not be marked `Complete` in REQUIREMENTS.md until 96-02 finishes, even though this plan's service-level translation work for IMPT-13 is done.
- The four deferred human-check questions above must be answered during end-of-phase UAT before Phase 96 can close.

## Self-Check: PASSED

- All 9 key-files (8 modified + 1 new) confirmed present on disk with `[ -f ]`.
- `git log --oneline --all --grep="96-01"` returns 3 commits: `8eb83c4`, `9dbff22`, `984e5f3`.
- All acceptance criteria re-verified: `mvn -B test -Dtest=PositionTest,CsvImportServiceTest` → 8/8 pass; `npm run test -- src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx` → 12/12 pass; full fast backend suite `mvn -B test` → 65/65 pass (run during Task 2 GREEN); full frontend gate `npm run lint && npm run test -- --no-file-parallelism && npm run build` → lint clean, 440/440 tests pass across 42 files, build succeeds at 2,377 modules (run during Task 1).
- `PositionTest.java` EXPECTED and `position.test.ts` EXPECTED re-read side by side: both read `GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST` — byte-for-byte identical.
- `git status --porcelain` for `CsvParser.java`, `PlayerForm.tsx`, `PlayerTradingCard.tsx`, `PlayerStatsTable.tsx` — empty, confirming all four stay unmodified per the plan's prohibitions.
- No file under `backend/src/main/resources/db/migration/` was added — V16 stays free per D-96-02.

---
*Phase: 96-position-vocabulary-import-translation*
*Completed: 2026-09-16*
