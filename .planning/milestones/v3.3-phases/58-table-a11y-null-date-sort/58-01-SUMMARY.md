---
phase: 58-table-a11y-null-date-sort
plan: 01
subsystem: ui
tags: [react, tanstack-table, accessibility, aria, shadcn, vitest]

# Dependency graph
requires: []
provides:
  - "SortableHeader<TData, TValue> generic component — button-in-th + aria-sort, exported from frontend/src/components/SortableHeader.tsx"
  - "Unit test suite proving button presence, aria-sort mapping, click toggle, and non-sortable plain-th behavior"
affects: [58-02, 58-03]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "SortableHeader pattern: button-in-th with aria-sort; sortable → button+aria-sort, non-sortable → plain th"
    - "TanStack Header<TData, TValue> generic type accepted as prop; getCanSort/getIsSorted/getToggleSortingHandler API used"

key-files:
  created:
    - frontend/src/components/SortableHeader.tsx
    - frontend/src/components/SortableHeader.test.tsx
  modified: []

key-decisions:
  - "Bare <button> (not shadcn Button) inside TableHead — inherits all th typography/spacing, adds only focus ring"
  - "aria-sort on <th> (not on button) per WAI-ARIA 1.1 spec; non-sortable columns omit attribute entirely"
  - "fireEvent.click() in tests, not fireEvent.keyDown() — jsdom does not convert keyDown to click on button elements"

patterns-established:
  - "SortableHeader.tsx: import { flexRender, type Header } from '@tanstack/react-table'; import { TableHead } from '@/components/ui/table'"
  - "Button class contract: inline-flex items-center cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring rounded-sm"
  - "Test harness: useReactTable with getCoreRowModel+getSortedRowModel + useState<SortingState> in-file; Table>TableHeader>TableRow wrapper for columnheader ARIA role"

requirements-completed: [A11Y-01]

# Metrics
duration: 2min
completed: 2026-06-30
---

# Phase 58 Plan 01: SortableHeader Foundation Summary

**Shared `SortableHeader` generic component with button-in-th + aria-sort rendering and 4-assertion unit test covering sortable/non-sortable column contract**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-06-30T13:54:41Z
- **Completed:** 2026-06-30T13:57:00Z
- **Tasks:** 2
- **Files modified:** 2 (both new)

## Accomplishments

- Created `SortableHeader<TData, TValue>` generic component that encapsulates the WAI-ARIA button-in-th pattern for all three tables
- Sortable columns get `<th aria-sort=...>` + inner `<button>` with shadcn focus-visible ring; non-sortable columns get plain `<th>` with no aria-sort
- Unit test harness with in-file `TestHarness` component proves all four contract assertions: button presence, aria-sort 'none', aria-sort 'ascending' after click, non-sortable absence
- Full frontend gate passed: lint clean, 81 tests green (4 new), build success

## Task Commits

1. **Task 1: Create SortableHeader component + unit test** - `7c0349e` (feat)
2. **Task 2: Frontend gate (lint + test + build)** - (verification only, no source changes — gate passed in Task 1 run)

**Plan metadata:** (final metadata commit)

## Files Created/Modified

- `frontend/src/components/SortableHeader.tsx` — Generic `SortableHeader<TData, TValue>` component; exports `SortableHeader`
- `frontend/src/components/SortableHeader.test.tsx` — 4-test unit harness using `useReactTable` + `fireEvent.click`

## Decisions Made

- Used bare `<button>` (not shadcn `Button`) because button must carry zero additional padding/background/font — all typography inherited from the parent `<th>` per UI-SPEC constraint
- `aria-sort` placed on `<th>` (via `TableHead`'s `{...props}` spread) not on button, per WAI-ARIA 1.1 spec
- `ariaSort` variable defaults to `'none'` for unsorted sortable columns (false branch of getIsSorted())
- Non-sortable columns omit `aria-sort` entirely (attribute absent = screen reader doesn't announce sortability)

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None.

## Known Stubs

None — `SortableHeader` renders real TanStack sort state with no placeholder values.

## Threat Flags

No new network endpoints, auth paths, file access patterns, or schema changes introduced. Component is purely presentational, renders DOM attributes from in-memory TanStack sort state.

## Next Phase Readiness

- `SortableHeader` is exported and tested; plans 58-02 and 58-03 can import from `@/components/SortableHeader`
- Pattern: `import { SortableHeader } from '@/components/SortableHeader'` then `{headerGroup.headers.map(header => <SortableHeader key={header.id} header={header} />)}`
- No blockers

## Self-Check: PASSED

- `frontend/src/components/SortableHeader.tsx` exists: FOUND
- `frontend/src/components/SortableHeader.test.tsx` exists: FOUND
- Commit 7c0349e exists: FOUND
- `npm run lint && npm run test && npm run build` all exit 0: CONFIRMED

---
*Phase: 58-table-a11y-null-date-sort*
*Completed: 2026-06-30*
