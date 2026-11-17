---
phase: 138-import-dialog-phone-fit
plan: 01
subsystem: ui
tags: [react, radix-select, tailwind, tanstack-table, vitest, csv-import]

requires:
  - phase: 137
    provides: prior import-dialog and roster work this layout sits on
provides:
  - "Below-md card stack for the CSV name-matching step (import-preview-cards / import-preview-card / import-preview-card-name)"
  - "Shared PlayerSelect and rowOptions in ImportPreviewTable.tsx, one dropdown for card and table"
  - "ImportDialog height cap (max-h-[calc(100dvh-2rem)] overflow-y-auto) and min-w-0 on every step root"
affects: [138-02 browser layout proof]

actuals:
  tokens: 6600
  tasks: 2
  commits: 2
plan_head_before: 987f8f7d740f498a6c09b63350da1e00b6b80854
plan_head_after: aa1560e9c0d2ebef44687915d7f77e549cd5a025

tech-stack:
  added: []
  patterns:
    - "One shared dropdown component rendered by both the md:hidden card and the hidden md:block table cell, so the two halves cannot drift"
    - "Truncation on an inner block span inside SelectValue children, never on the flex SelectTrigger or select-value span"

key-files:
  created: []
  modified:
    - frontend/src/features/import/ImportPreviewTable.tsx
    - frontend/src/features/import/ImportPreviewTable.test.tsx
    - frontend/src/features/import/ImportDialog.tsx
    - frontend/src/features/import/ImportDialog.test.tsx

key-decisions:
  - "Cards and table render one PlayerSelect over one resolvedOverrides entry; no new prop on ImportPreviewTable"
  - "SelectValue gets children (an inner truncate block min-w-0 span) so Radix stops mirroring item text"
  - "Rule 2(b): rowOptions lists the matched player for MATCHED rows after a Skip/Guest override"

patterns-established:
  - "rowOptions(m): skip, guest, then candidates or the single matched player"

requirements-completed: [IMPT-22, IMPT-23]

coverage:
  - id: D1
    description: "Below md every CSV row is a card (name, status badge, minutes and role, full-width player dropdown); the table is unchanged at md and up"
    requirement: IMPT-22
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#keeps the max-h-72 height cap on the md-and-up table box, and every row stays reachable below md as a card (D-04, 138 D-01)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#C (D-02 to D-05)"
        status: pass
    human_judgment: true
    rationale: "jsdom has no layout engine, so the 390px and 360px fit is only provable in a browser (Plan 02)"
  - id: D2
    description: "A pick made on a phone card changes the same state the table reads and reaches the confirm payload"
    requirement: IMPT-22
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportDialog.test.tsx#sets a player, Guest and Skip from the phone cards; the table mirrors each pick and Confirm sends them"
        status: pass
    human_judgment: false
  - id: D3
    description: "A long picked player name ends in an ellipsis on an inner block span in both halves, auto-matched and override cases"
    requirement: IMPT-22
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#A (D-06)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#B (D-06)"
        status: pass
    human_judgment: true
    rationale: "jsdom cannot observe overflow; real truncation needs a browser check (Plan 02)"
  - id: D4
    description: "The import dialog is capped to the screen height and scrolls as one area; step roots carry min-w-0; components/ui untouched"
    requirement: IMPT-23
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportDialog.test.tsx#sets a player, Guest and Skip from the phone cards (dialog classes, step root min-w-0)"
        status: pass
      - kind: other
        ref: "git diff --quiet f0f074e6 -- frontend/src/components/ui (UI_UNCHANGED)"
        status: pass
    human_judgment: true
    rationale: "Whether the cap actually keeps every step reachable on a 360px phone needs a real browser (Plan 02)"
  - id: D5
    description: "Rule 2(b) fix: a MATCHED row set to Skip or Guest can be set back to its matched player"
    verification:
      - kind: unit
        ref: "frontend/src/features/import/ImportPreviewTable.test.tsx#D (rule 2(b))"
        status: pass
    human_judgment: false

duration: 2min
completed: 2026-11-17
status: complete
---

# Phase 138 Plan 01: Import Dialog Phone Fit Summary

**Below-md card stack over one shared PlayerSelect for the CSV name-matching step, inner-span ellipsis for the picked player, and an import dialog capped to `100dvh - 2rem` that scrolls as one area.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-11-17T22:21:04Z
- **Completed:** 2026-11-17T22:23:27Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- `ImportPreviewTable` now returns a fragment: an `md:hidden` card stack (one card per CSV row: name left, status badge right, `NN min · Starter|Sub`, full-width dropdown) and the existing five-column table in a `hidden md:block max-h-72 overflow-y-auto border rounded` box. Desktop is unchanged in shape.
- Cards and table render the same module-level `PlayerSelect` over `rowOptions(m)` and the dialog's single `handleOverrideChange`, so a phone pick and a table pick are one `resolvedOverrides` entry (T-138-01). Cards are keyed by `row.id` and keep the parse order.
- The closed dropdown label is an inner `span.truncate.block.min-w-0` passed as `SelectValue` children. `truncate` is never on the `SelectTrigger` button or the flex select-value span.
- `ImportDialog`'s `DialogContent` carries `max-h-[calc(100dvh-2rem)] overflow-y-auto`; the footer scrolls with the content. All four step roots carry `min-w-0`. `frontend/src/components/ui` is byte-identical to the phase base.

## Task Commits

1. **Task 1: tracer, shared PlayerSelect, card stack, table box, height-capped dialog** - `6430b181` (feat)
2. **Task 2: inner-span ellipsis, one option list per row, Tests A-D, full gate** - `aa1560e9` (fix)

**Plan metadata:** committed separately after this file (docs: complete plan).

## Files Created/Modified

- `frontend/src/features/import/ImportPreviewTable.tsx` - `rowOptions`, `PlayerSelect`, card stack, `hidden md:block` table box, rewritten D-04 comment
- `frontend/src/features/import/ImportPreviewTable.test.tsx` - rewritten third test plus describe 'ImportPreviewTable phone cards and long names (IMPT-22, 138 D-02 to D-06)' with `LONG_MAPPINGS` and Tests A-D
- `frontend/src/features/import/ImportDialog.tsx` - `DialogContent` height cap, `min-w-0` on the four step roots
- `frontend/src/features/import/ImportDialog.test.tsx` - `PHONE_PARSE` and the tracer test (only existing line touched: the `@testing-library/react` import, to add `within`)

## Decisions Made

- No new prop on `ImportPreviewTable`: both halves already share `onOverrideChange={handleOverrideChange}`.
- `wrap-anywhere` (not `break-words`) on the CSV name so an unbroken token cannot widen the card (GetLinkDialog G-111-4 precedent).
- The JSX-comment explanation of the `DialogContent` cap sits above the element in `ImportDialog.tsx`; the preview-root `min-w-0` comment is a `//` comment inside the `&&` parentheses.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug, plan-declared rule 2(b)] MATCHED row set to Skip/Guest could not be set back**
- **Found during:** planning (fixed in Task 2)
- **Issue:** the override branch listed only `m.candidates`, which `CsvImportService` leaves empty for MATCHED rows, so after Skip or Guest the matched player was no longer an option.
- **Fix:** `rowOptions(m)` is the single list for every row (skip, guest, candidates, else the matched player); `PlayerSelect` collapsed to one Select. `handleConfirm`, matching rules and endpoints unchanged.
- **Files modified:** `ImportPreviewTable.tsx`, `ImportPreviewTable.test.tsx`
- **Verification:** Test D red against the Task 1 state ("Unable to find role=option and name Caspian Reeve") and green after; red-checked again by disabling the matched-player branch in `rowOptions` (Test D, A and B all failed, restored, 7/7 green).
- **Committed in:** `aa1560e9`

---

**Total deviations:** 1 auto-fixed, declared in the plan itself (rule 2(b)). **Impact:** none beyond the plan's scope.

## Required SUMMARY records (from the plan)

**Removed Phase 87 assertions in the rewritten D-04 test** (third test, now titled "keeps the max-h-72 height cap on the md-and-up table box, and every row stays reachable below md as a card (D-04, 138 D-01)"):

- Removed: `expect(document.querySelector('.hidden')).toBeNull();`
  Replaced by: `expect(container!.classList.contains('hidden')).toBeTruthy();`
- Removed: `expect(document.querySelector('[class*="md:block"]')).toBeNull();`
  Replaced by: `expect(container!.classList.contains('md:block')).toBeTruthy();`
- Plus the card-stack assertions: `import-preview-cards` carries `md:hidden`, sits outside the table box, has no `max-h-*` class and no `overflow-y-auto`; it holds `mappings.length` cards with one combobox each; the card names in order equal the table body rows' first-cell texts (ordering edge).

The two removed lines pinned Phase 87's "no phone-hiding split" rule, which existed because no card stack did. D-01 adds the split on purpose; the new assertions pin the property those lines protected: every row stays reachable below md. The four `max-h-72` box assertions and the first two tests are untouched.

**Desktop label change:** a picked player label wider than `w-48`'s text area now ends in an ellipsis on the inner span, where it was cut off before. Short labels look as they do today.

**Red runs:** Tests A, B and D were run against the Task 1 state before the implementation. A and B failed on `expected 'select-value' not to be 'select-value'` (the label was still rendered directly in the flex select-value span); D failed at the option lookup. The tracer test was also red-checked by wiring the cards to a no-op `onOverrideChange` (it failed, then restored).

## Gate Output

- `npm run lint`: clean (eslint, no output).
- `npm run test`: `Test Files 53 passed (53)`, `Tests 681 passed (681)`. No parallel flakiness seen; `--no-file-parallelism` not needed.
- `npm run build`: `built in 2.29s` (type-check passes; the existing >500 kB chunk warning is pre-existing).
- Two-file run: `Tests 26 passed (26)` (19 dialog cases, 7 preview tests). Declaration counts 7 and 14; zero skipped/focused tests.
- Plan gates: card stack grep 1, height cap grep 1, `min-w-0 space-y-4` grep 4, `hidden md:block ...` grep 1, `triggerClassName` greps 1 and 1, `function rowOptions` 1, `function PlayerSelect` 1, `truncate block min-w-0` 1, UI_UNCHANGED, DIALOG_TESTS_KEPT.
- `git diff --name-only f0f074e6 -- frontend backend` lists exactly the four import files.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input or dependency.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 02, which proves the layout at 390px and 360px in a real browser (jsdom cannot observe layout) and decides whether the opponent/date grid and score-conflict buttons need a width fix. Test ids Plan 02 reads: `import-preview-cards`, `import-preview-card`, `import-preview-card-name`, `import-preview-table`.

---
*Phase: 138-import-dialog-phone-fit*
*Completed: 2026-11-17*

## Self-Check: PASSED

- FOUND: frontend/src/features/import/ImportPreviewTable.tsx, ImportPreviewTable.test.tsx, ImportDialog.tsx, ImportDialog.test.tsx
- FOUND commits: 6430b181, aa1560e9 (ancestors of HEAD)
