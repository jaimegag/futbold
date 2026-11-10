---
phase: 58-table-a11y-null-date-sort
plan: "03"
subsystem: frontend
tags: [a11y, aria-sort, tdd, PlayerTable, SortableHeader]
one_liner: "PlayerTable headers wired to SortableHeader giving jerseyNumber/name/positions keyboard-operable buttons with aria-sort for the first time (D-05)"

dependency_graph:
  requires:
    - "58-01 (SortableHeader component)"
  provides:
    - "PlayerTable with SortableHeader"
    - "PlayerTable.test.tsx (new)"
  affects:
    - "frontend/src/features/roster/PlayerTable.tsx"

tech_stack:
  added: []
  patterns:
    - "TDD RED/GREEN cycle on single-file table component"
    - "SortableHeader delegation — getCanSort() branching in SortableHeader handles all per-column logic"

key_files:
  created:
    - frontend/src/features/roster/PlayerTable.test.tsx
  modified:
    - frontend/src/features/roster/PlayerTable.tsx

decisions:
  - "D-05 (carried from plan): PlayerTable interactive sort headers are intentionally first-time — Phase 49 did not touch PlayerTable. The positions column gains a (pre-existing-quality) array sort; this is left as-is per Phase 58 scope (a11y fix, not sort-UX improvement)."

metrics:
  duration: "~4 minutes"
  completed: "2026-06-30"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 2
---

# Phase 58 Plan 03: PlayerTable SortableHeader Wiring Summary

## What Was Built

`PlayerTable.tsx` now renders its header row through the shared `SortableHeader` component. The three sortable columns (`jerseyNumber`, `name`, `positions` — all `accessorKey` columns) get keyboard-operable `<button>` elements and `aria-sort` attributes. The two display columns (`photo`, `actions` — no `accessorFn`) render as plain `<th>` elements with no button and no `aria-sort`, which is correct per WAI-ARIA spec.

A new `PlayerTable.test.tsx` test file verifies:
- Sortable headers contain a `<button>` (Tab-focusable + Enter/Space for free)
- `jerseyNumber` (`#`) header carries `aria-sort="ascending"` in the default sort state
- Clicking the Name header button toggles `aria-sort` from `none` to `ascending`
- Non-sortable photo column has neither a button nor `aria-sort`

## Commits

| Task | Commit | Description |
|------|--------|-------------|
| Task 1 RED | `589a560` | test(58-03): add failing tests for PlayerTable SortableHeader |
| Task 1 GREEN | `9d035e6` | feat(58-03): wire SortableHeader into PlayerTable |

## TDD Gate Compliance

| Gate | Commit | Status |
|------|--------|--------|
| RED (`test(...)` commit with failing tests) | `589a560` | 3 tests failed as expected (button null, aria-sort null) |
| GREEN (`feat(...)` commit with implementation) | `9d035e6` | All 89 tests pass |
| REFACTOR | — | Not needed (minimal change, no cleanup required) |

## Frontend Gate (Task 2)

`cd frontend && npm run lint && npm run test && npm run build` — all three green.

| Check | Result |
|-------|--------|
| `npm run lint` | 0 errors, 0 warnings |
| `npm run test` | 89/89 tests pass (14 test files) |
| `npm run build` | tsc-b + vite build success, 734 kB bundle |

## Changes Made

### `frontend/src/features/roster/PlayerTable.tsx`

Diff summary (3 lines changed, 4 lines removed):
1. Added `import { SortableHeader } from '@/components/SortableHeader'`
2. Removed `TableHead` from `@/components/ui/table` import (no longer directly used — SortableHeader owns the `<th>` rendering)
3. Replaced the `headerGroup.headers.map(header => <TableHead key={header.id}>...</TableHead>)` block with `headerGroup.headers.map(header => <SortableHeader key={header.id} header={header} />)`

Body cell rendering and all column definitions are unchanged. Default sort state `[{ id: 'jerseyNumber', desc: false }]` is unchanged.

### `frontend/src/features/roster/PlayerTable.test.tsx` (new)

Four test cases in a `describe('PlayerTable')` block:
- Button presence on `Name` columnheader
- `aria-sort="ascending"` on `#` columnheader (default sort)
- `aria-sort` toggles to `"ascending"` after `fireEvent.click` on Name button
- `photo` columnheader has no button and no `aria-sort`

## Deviations from Plan

None — plan executed exactly as written.

## Phase 58 A11Y Coverage — Complete

With this plan, all three interactive tables now route their header rendering through `SortableHeader`:

| Table | File | Status |
|-------|------|--------|
| MatchTable | `features/match/MatchTable.tsx` | Wired in 58-02 |
| TournamentTable | `features/tournament/TournamentTable.tsx` | Wired in 58-02 |
| PlayerTable | `features/roster/PlayerTable.tsx` | Wired in 58-03 (this plan) |

ROADMAP success criteria 1 & 2 (keyboard-operable headers + aria-sort on any sortable column header) are now satisfied for the roster table, completing full coverage across all three interactive tables.

## Self-Check

Files exist:
- `frontend/src/features/roster/PlayerTable.tsx` — modified (verified by edit success)
- `frontend/src/features/roster/PlayerTable.test.tsx` — created (verified by write success)

Commits exist:
- `589a560` (test RED)
- `9d035e6` (feat GREEN)

## Self-Check: PASSED
