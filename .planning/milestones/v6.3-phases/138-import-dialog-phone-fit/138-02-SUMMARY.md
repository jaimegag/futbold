---
phase: 138-import-dialog-phone-fit
plan: 02
subsystem: ui
tags: [browser-check, claude-in-chrome, csv-import, radix-select, tailwind, testcontainers]

requires:
  - phase: 138
    provides: "138-01 card stack, shared PlayerSelect and dialog height cap"
provides:
  - "138-BROWSER-CHECK.md: fifteen measured rows (1280/390/360 x upload/list-open/preview/conflict/warning), Verdict: PASS"
  - "Rule 2(b) fix: upload-step Tournament/Match triggers capped (max-w-full + inner truncate span)"
  - "Rule 2(b) fix: desktop table CSV name cell wraps (whitespace-normal wrap-anywhere span)"
  - "Rule 2(b) fix: attach-mode re-import parse no longer 500s (LazyInitializationException) — @EntityGraph on findByMatchIdAndSource"
affects: [phase 138 close]

actuals:
  tasks: 2
  commits: 3
plan_head_before: 8c0f43f6
plan_head_after: 6a0d0273

tech-stack:
  added: []
  patterns:
    - "@EntityGraph(attributePaths) on a derived finder whose rows are read outside a transaction (open-in-view off)"
    - "Same-origin iframe per width + script-tag-loaded M harness; Radix Select items driven by touch-type pointer events"

key-files:
  created:
    - .planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md
    - backend/src/test/java/com/futbold/csvimport/CsvImportReimportParseIT.java
  modified:
    - frontend/src/features/import/ImportDialog.tsx
    - frontend/src/features/import/ImportDialog.test.tsx
    - frontend/src/features/import/ImportPreviewTable.tsx
    - frontend/src/features/import/ImportPreviewTable.test.tsx
    - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
    - CLAUDE.md

key-decisions:
  - "Three defects found by the check were fixed in this plan under rule 2(b), each with one red-checked regression test"
  - "Upload-step fix applied to both Tournament and Match triggers (same w-fit defect class; the plan's named shape)"
  - "Backend regression test is a Testcontainers IT (a Mockito test cannot observe a lazy proxy); CLAUDE.md's IT list updated to eleven"

requirements-completed: [IMPT-22, IMPT-23]

coverage:
  - id: B1
    description: "No page or dialog horizontal overflow, dialog inside the viewport with overflow-y auto, footer reachable, at 1280, 390 and 360 in all five states"
    requirement: IMPT-23
    verification:
      - kind: other
        ref: ".planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md#Measurements (plan verify: RECORD-OK)"
        status: pass
    human_judgment: false
  - id: B2
    description: "390/360: 14 cards, one full-width dropdown each, meta line, badge inside and unclipped, long CSV name wraps, no inner scroll box; 1280 table unchanged (5 cols, 192px triggers, 288px box, 896px dialog)"
    requirement: IMPT-22
    verification:
      - kind: other
        ref: ".planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md#Measurements"
        status: pass
    human_judgment: false
  - id: B3
    description: "Long player name ends in an ellipsis on a block, non-BUTTON element in override and auto-matched cases; open list readable with no option spill"
    requirement: IMPT-22
    verification:
      - kind: other
        ref: ".planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md#Measurements (preview/conflict ellLong, list-open optSpill)"
        status: pass
    human_judgment: false
  - id: F1
    description: "Rule 2(b): upload-step triggers capped; label truncates on an inner span"
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportDialog.test.tsx#ImportDialog upload-step trigger fit (138-02 rule 2(b))"
        status: pass
    human_judgment: false
  - id: F2
    description: "Rule 2(b): desktop table CSV name wraps instead of widening the table"
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#E: the table renders the CSV name in an inner element that wraps"
        status: pass
    human_judgment: false
  - id: F3
    description: "Rule 2(b): attach parse of a re-import with MANUAL stats returns the edited player names instead of a 500"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/csvimport/CsvImportReimportParseIT.java"
        status: pass
    human_judgment: false

duration: ~45min
completed: 2026-11-17
status: complete
---

# Phase 138 Plan 02: Import dialog browser check, Summary

**The import dialog now fits at 1280, 390 and 360 in all five measured states: Verdict: PASS on all fifteen rows. The check found three defects, fixed here under rule 2(b).**

## Performance

- Task 1 (tracer) ran in a headless executor. Task 2 (blocking-human: Claude-in-Chrome) ran in the interactive session.
- Completed 2026-11-17.

## Accomplishments

- Synthetic futbold_demo data path: seed, Flyway through a backend bound to it, guarded scratch SQL and a fabricated CSV. The parse proved rows=14, MATCHED=5, AMBIGUOUS=1 and UNRECOGNIZED=8, with re-import, 10 edited names and a score conflict when attached to match 5.
- Fifteen M rows measured in same-origin iframes. Every pass completed Confirm Import. The 360 pass completed Overwrite and Import.
- The record holds layout facts only: no names, screenshots or DOM dumps.

## Task Commits

1. **Task 1: tracer.** No commit: it wrote only untracked scratch under `local/138`.
2. **Task 2: browser check.**
   - `3c5fa427` fix(138-02): cap upload-step triggers and wrap the desktop CSV name cell.
   - `33f90e78` fix(138-02): load the player with re-import MANUAL stats in attach parse.
   - `6a0d0273` docs(138-02): record IMPT-22/IMPT-23 browser check of the import dialog at 1280, 390 and 360.

## Deviations from Plan (rule 2(b) defect fixes)

1. **Attach-mode re-import parse returned 500.** Found by Task 1 and pre-existing. `CsvImportService.parse` read the LAZY `player` of MANUAL stat rows outside a session, and the plan's conflict and warning states were unreachable without a fix. An `@EntityGraph(attributePaths = "player")` on `findByMatchIdAndSource` loads the player with the rows. `CsvImportReimportParseIT` was red-checked and raised `LazyInitializationException` without the fix. The full `mvn -B verify` is green. CLAUDE.md now lists eleven ITs, a prose fix.
2. **The 1280 name-matching table overflowed horizontally.** It measured `dlg.out 41` and `spill 1`, because `TableCell` is `whitespace-nowrap`. An unbroken 51-character CSV name widened the table to 868px in an 844px box. The name now renders in a `whitespace-normal wrap-anywhere` span, and test E was red-checked. The table otherwise renders as before: 5 columns, 192px triggers, a 288px box.
3. **The 360 upload step overflowed horizontally.** The `w-fit` Tournament trigger was 320px in a 310px content box with the 40-character name. The Tournament and Match triggers now carry `max-w-full`, and the label truncates on an inner `span.truncate.block.min-w-0` (the D-06 shape). Two tests were red-checked.

The pre-fix M rows are kept in 138-BROWSER-CHECK.md under "Pre-fix measurements".

**After the phase code review:** WR-01 found the phone dialog ran edge to edge, because `max-w-4xl` displaced the primitive's 1rem gutter. The first post-fix walk had counted that as a pass. `9b6f7fa6` fixed it along with WR-02, IN-01 and IN-02 (see 138-REVIEW-DISPOSITION.md). All fifteen rows were then re-measured on `9b6f7fa6` with a fresh futbold_demo, and all pass. The dialog is now 358px at 390, 328px at 360 and 896px at 1280. The earlier set is kept as "Superseded measurements".

## Gate Output

- Frontend: `npm run lint` is clean, `npm run test` passes 53 files and 684 tests, and `npm run build` succeeds. `frontend/src/components/ui` is byte-identical to `f0f074e6`.
- Backend: `mvn -B verify` reports BUILD SUCCESS, including all eleven ITs.
- Plan verifies: RECORD-OK (15/15 rows ok) and TEARDOWN-OK.
- `scripts/seed-demo.sql` and `scripts/seed-demo.sh` are unchanged from the phase base.

## Issues Encountered

- `scripts/seed-demo.sh` could not create the database ("permission denied to create database"). Task 1 ran `createdb -O futbold futbold_demo` first.
- Radix Select items ignore a synthetic mouse-type pointerup in a real browser. Options were picked with touch-type pointer events, and triggers were opened with the unit tests' pointerdown+click sequence.

## Teardown

futbold_demo was dropped and `local/138` was removed. :8080, :5173 and the temporary :8138 harness server are free, as before the check.

## Next Phase Readiness

Phase 138's plans are complete. Phase verification is next.

## Self-Check: PASSED
