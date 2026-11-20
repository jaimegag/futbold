---
phase: 138-import-dialog-phone-fit
plan: 03
subsystem: ui
tags: [gap-closure, g-138-4, import-history, tailwind, overflow, browser-check, claude-in-chrome]

requires:
  - phase: 138
    provides: "138-01 phone card stack, 138-02 browser-check record and futbold_demo method (D-11)"
provides:
  - "ImportHistoryTable shell carries min-w-[560px], so the overflow-x-auto parent scrolls instead of the overflow-hidden shell clipping the table"
  - "ImportHistoryTable File cell wraps (wrap-anywhere) instead of ending in a hover-only 200px ellipsis"
  - "One red-checked G-138-4 regression test"
  - "138-BROWSER-CHECK.md G-138-4 section: three measured rows (1280/390/360), Verdict (G-138-4): PASS"
affects: [phase 138 verification and close]

actuals:
  tokens: 2241
  tasks: 2
  commits: 3
plan_head_before: ea812cf608a828033df24ee5ea885fc6feab07d2
plan_head_after: 915b0e64928720292316ba495e0595548b53df0a

tech-stack:
  added: []
  patterns:
    - "min-w on the overflow-hidden rounded shell, not the table (LeagueStandingsTable precedent), so an overflow-x-auto parent scrolls instead of the shell clipping"
    - "wrap-anywhere on a table cell in place of truncate + title (a touch screen cannot open a title tooltip)"

key-files:
  created: []
  modified:
    - frontend/src/features/import/ImportHistoryTable.tsx
    - frontend/src/features/import/ImportHistoryTable.test.tsx
    - .planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md

key-decisions:
  - "Scroll route (min-w-[560px] shell) plus a wrapping File cell, not wrap-only and not a card stack: the table's min-content is about 340px against a 328px phone column, and Phase 87 D-03 ruled out a card stack for this table"
  - "The File cell's keep-as-is choice from Phase 87 D-03a is replaced, per G-138-4"

requirements-completed: [IMPT-22]

coverage:
  - id: G1
    description: "At 360 and 390 the import history table's shell clips nothing: it scrolls inside its own box, the Rows column is reachable, and the page never scrolls sideways; at 1280 nothing scrolls"
    requirement: IMPT-22
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportHistoryTable.test.tsx#G-138-4: the overflow-hidden shell, not the <table>, carries min-w-[560px] inside the overflow-x-auto parent, and a long file name wraps in full"
        status: pass
      - kind: other
        ref: ".planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md#G-138-4 (RECORD-OK)"
        status: pass
    human_judgment: false
  - id: G2
    description: "Every import file name reads in full without hover at 1280, 390 and 360 (no ellipsis, no spill; the 70-character name wraps to 3 lines on phones)"
    requirement: IMPT-22
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportHistoryTable.test.tsx#G-138-4 (wrap-anywhere present, no .truncate on the name element or an ancestor)"
        status: pass
      - kind: other
        ref: ".planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md#G-138-4 (nameEll 0, nameSpill 0, longLines 3 at 390 and 360)"
        status: pass
    human_judgment: false

duration: interactive session plus headless executor (not timed)
completed: 2026-11-18
status: complete
---

# Phase 138 Plan 03: Import history table at 360px (G-138-4) Summary

**The /import history table now scrolls inside its own box on a phone instead of clipping its right-hand columns, and every import file name wraps in full instead of ending in a hover-only ellipsis. Verdict (G-138-4): PASS at 1280, 390 and 360.**

## Performance

- Task 1 (tracer, TDD) ran in a headless executor. Task 2 (blocking-human: Claude-in-Chrome) ran in the interactive session.
- Completed 2026-11-18.

## Accomplishments

- **Shell fix.** The rounded `overflow-hidden` shell div now carries `min-w-[560px]` (class order `min-w-[560px] rounded-md border overflow-hidden bg-white`), so a table wider than the phone column overflows into the `overflow-x-auto` parent, which scrolls, and the shell clips nothing at any width.
- **File cell fix.** The File cell is `py-2 pr-4 wrap-anywhere`, with the 200px max width, the ellipsis class and the `title` attribute removed. A long export name wraps, and an unbroken 64-letter token still breaks.
- **One regression test.** Test 2 of `ImportHistoryTable.test.tsx` was rewritten as the G-138-4 test with a 70-character synthetic name. It asserts the shell (not the `<table>`) carries `min-w-[560px]` inside the `overflow-x-auto` parent, and that the name element carries `wrap-anywhere` with `closest('.truncate')` null. Test 3 was renamed `preserves the empty state (D-03a)` and keeps only its empty-state half. The file still holds three tests, none skipped.
- **Real-browser record.** Three history rows measured on synthetic futbold_demo data (D-11), layout facts only:

| Width | scroll | pageOverX | tableOver | lastColOut | longLines | nameEll | nameSpill |
|-------|--------|-----------|-----------|------------|-----------|---------|-----------|
| 1280 | 0 | 0 | 0 | -1 | 1 | 0 | 0 |
| 390 | 202 | 0 | 0 | -1 | 3 | 0 | 0 |
| 360 | 232 | 0 | 0 | -1 | 3 | 0 | 0 |

  At all three widths `minW` is `560px`, the File cell's computed display is `table-cell`, and the page itself never scrolls sideways.

## Task Commits

1. **Task 1: tracer, red then green.**
   - `f2ac69fe` test(138-03): red G-138-4 regression for the import history table shell and file name.
   - `6a4370cb` fix(138-03): let the import history table scroll and wrap file names at 360px (G-138-4).
2. **Task 2: browser check.**
   - `915b0e64` docs(138-03): record G-138-4 browser check of the import history table at 1280, 390 and 360.

## Red-check evidence

- **Shell half, red at HEAD before the fix:** 1 failed, 2 passed, `AssertionError: expected false to be truthy` at `ImportHistoryTable.test.tsx:40:55`, the shell `min-w-[560px]` assertion. With the fix: 3 passed.
- **File-cell half, red when only the old File cell was restored** (the `max-w-[200px] truncate` class and the `title` attribute): 1 failed at `ImportHistoryTable.test.tsx:47:54`, the `wrap-anywhere` assertion. The shell half stayed green. With the fix restored: 3 passed.

## Deviations from Plan

None to the code or the plan's scope. No browser row failed, so no rule 2(b) fix commit was needed.

One operational note, not a deviation: `scripts/seed-demo.sh` could not create `futbold_demo` itself ("permission denied to create database"), so the session ran `createdb -O futbold futbold_demo`, as the script's own error message instructs. Both seed scripts are unchanged from `e6cbd83e`.

## Gate Output

- Frontend: `cd frontend && npm run lint && npm run test && npm run build` is green, 53 files and 686 tests.
- Plan verifies: SCOPE_OK (only the two ImportHistoryTable files differ under `frontend/` and `backend/`), RECORD-OK and TEARDOWN-OK.

## Issues Encountered

None beyond the `createdb` note above.

## Teardown

The futbold_demo backend (pid 58128) was stopped. :8080 was restarted with no prefix on the default database (pid 59025, no futbold_demo in `ps eww`). The :5173 Vite server (pid 45970) was already running before the check and was left untouched. `futbold_demo` was dropped and `local/138` was removed.

## Known Stubs

None.

## Threat Flags

None. The plan took no new untrusted input, and only the CSS of an already-escaped text node changed.

## Next Phase Readiness

All three Phase 138 plans are complete. G-138-4 is closed pending the orchestrator's verification and phase completion.

## Self-Check: PASSED

- FOUND: `frontend/src/features/import/ImportHistoryTable.tsx`
- FOUND: `frontend/src/features/import/ImportHistoryTable.test.tsx`
- FOUND: `.planning/phases/138-import-dialog-phone-fit/138-BROWSER-CHECK.md`
- FOUND commits: `f2ac69fe`, `6a4370cb`, `915b0e64`
