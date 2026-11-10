---
phase: 58-table-a11y-null-date-sort
plan: "02"
subsystem: frontend
tags: [accessibility, sorting, tanstack-table, react]
dependency_graph:
  requires: [58-01]
  provides: [A11Y-01, SORT-01]
  affects: [MatchTable, TournamentTable]
tech_stack:
  added: []
  patterns:
    - SortableHeader generic component consumed by both tables
    - sortUndefined:'last' + null→undefined accessor for direction-immune null-last sort
    - sortDescFirst:true to preserve desc→asc cycling with accessorFn columns
key_files:
  created: []
  modified:
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchTable.test.tsx
    - frontend/src/features/tournament/TournamentTable.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx
decisions:
  - Added sortDescFirst:true to both date columns because accessorFn columns do not auto-infer sort direction from the field name; without it TanStack cycles desc→none (skip asc) instead of desc→asc
metrics:
  duration_minutes: 5
  completed_date: "2026-06-30"
  tasks_completed: 3
  files_modified: 4
---

# Phase 58 Plan 02: Wire SortableHeader + Null-Last Dates Summary

Wire the shared `SortableHeader` (58-01) into `MatchTable` and `TournamentTable`, and apply the verified null-last recipe to the `matchDate` / `startDate` date columns so missing-date rows sort last in both directions with full aria-sort keyboard accessibility.

## Tasks Completed

| Task | Commit | Description |
|------|--------|-------------|
| RED: MatchTable tests | bb28964 | Failing tests: null-last matchDate + aria-sort + button assertions |
| GREEN: MatchTable impl | 985a0e7 | Wire SortableHeader; null→undefined accessor + sortUndefined:'last' |
| RED: TournamentTable tests | 40785d3 | Failing tests: null-last startDate + aria-sort + button assertions |
| GREEN: TournamentTable impl | d4f8b58 | Wire SortableHeader; null→undefined accessor + sortUndefined:'last' |
| Frontend gate | (Task 3, no source commit) | lint + test (85 passed) + build all green |

## What Was Built

**MatchTable.tsx:**
- Import `SortableHeader` from `@/components/SortableHeader`
- Header group render block replaced: `headerGroup.headers.map(header => <SortableHeader key={header.id} header={header} />)`
- `matchDate` column changed from `accessorKey` to `accessorFn: (row) => row.matchDate != null ? row.matchDate : undefined` with `sortUndefined: 'last'` and `sortDescFirst: true`
- Removed direct `TableHead` import (now owned by SortableHeader)
- All existing tests preserved; 4 new tests added (aria-sort state, button presence, null-last in both directions)

**TournamentTable.tsx:**
- Same SortableHeader wiring pattern
- `startDate` column changed to `accessorFn: (row) => row.startDate ?? undefined` with `sortUndefined: 'last'` and `sortDescFirst: true`
- Removed direct `TableHead` import
- Existing test updated (factory now accepts `canWrite` prop); 2 new tests added

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Added sortDescFirst:true to both date columns**
- **Found during:** Task 1 GREEN phase (first test run after implementation)
- **Issue:** The plan's pattern specified `accessorFn` + `sortUndefined: 'last'` but did NOT specify `sortDescFirst`. TanStack Table does not auto-infer sort direction for `accessorFn` columns (unlike `accessorKey` columns). Without `sortDescFirst: true`, the sort cycle is `none → asc → desc → none`, meaning from the initial desc state one click goes directly to `none` (removes sort) rather than `asc`. The aria-sort test asserted `'ascending'` after one click but got `'none'`.
- **Fix:** Added `sortDescFirst: true` to the `matchDate` column in MatchTable and the `startDate` column in TournamentTable. This restores the expected cycling: `none → desc → asc → none`, so clicking from the initial desc state moves to asc (one click), and the null-last test correctly tests ascending order.
- **Files modified:** MatchTable.tsx line 54, TournamentTable.tsx line 63
- **D-07 safety:** `sortDescFirst` only affects the cycling order, not the `sortUndefined: 'last'` early-return path. Null-last behavior is unaffected. Tests confirm null is last in both directions.

## Test Coverage Added

| Test | File | Assertion |
|------|------|-----------|
| null matchDate last in desc (default) | MatchTable.test.tsx | `rows[rows.length-1]` contains 'No Date FC' |
| null matchDate last in asc (after click) | MatchTable.test.tsx | Still last after fireEvent.click on button |
| Date header aria-sort='descending' default | MatchTable.test.tsx | `.getAttribute('aria-sort') === 'descending'` |
| Date header aria-sort='ascending' after click | MatchTable.test.tsx | `.getAttribute('aria-sort') === 'ascending'` |
| Date header contains button | MatchTable.test.tsx | `.querySelector('button')` is truthy |
| Actions header has no aria-sort | MatchTable.test.tsx | `.getAttribute('aria-sort') === null` |
| null startDate last in desc (default) | TournamentTable.test.tsx | same pattern |
| null startDate last in asc (after click) | TournamentTable.test.tsx | same pattern |
| Start Date header aria-sort transitions | TournamentTable.test.tsx | desc→ascending |
| Actions header has no aria-sort | TournamentTable.test.tsx | `.getAttribute('aria-sort') === null` |

## Frontend Gate

`cd frontend && npm run lint && npm run test && npm run build` — all three green.
- lint: 0 errors, 0 warnings
- test: 85 tests passed (13 test files)
- build: TypeScript type-check + Vite production build succeeded (chunk size warning is pre-existing, unrelated to this plan)

## Threat Model Coverage

| Threat | Disposition | Verified |
|--------|-------------|---------|
| T-58-03: null-last sort correctness | mitigate | Tests assert null-last under BOTH directions, preventing regression to custom sortingFn approach |

## Known Stubs

None — both tables render live data from props. All cell renderers are complete.

## Self-Check: PASSED

All files found at expected paths. All 4 task commits verified in git log.
