---
phase: 49-default-date-descending-table-sort
plan: "01"
subsystem: frontend
tags: [tanstack-table, sorting, ux, unit-tests]
dependency_graph:
  requires: []
  provides: [default-date-sort-match-table, default-date-sort-tournament-table, match-table-sort-tests, tournament-table-sort-tests]
  affects: [frontend/src/features/match/MatchTable.tsx, frontend/src/features/tournament/TournamentTable.tsx]
tech_stack:
  added: []
  patterns: [tanstack-table-sort-headers, vitest-testing-library, memoryrouter-test-wrapper]
key_files:
  created:
    - frontend/src/features/match/MatchTable.test.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx
  modified:
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/tournament/TournamentTable.tsx
decisions:
  - "TournamentTable default sort changed from [] to [{ id: 'startDate', desc: true }] — MatchTable already had [{ id: 'matchDate', desc: true }]"
  - "Sort header pattern: getCanSort()/getToggleSortingHandler()/getIsSorted() on <TableHead>, mirroring AggregateStatsTable; no raw <th> swap"
  - "Tests use MemoryRouter wrapper (both components call useNavigate); fixtures provided in ascending date order to prove reordering"
metrics:
  duration: "192s (~3 min)"
  completed: "2026-06-19"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 4
---

# Phase 49 Plan 01: Default Date-Descending Table Sort Summary

**One-liner:** TanStack Table v8 clickable sort headers + startDate-desc default on TournamentTable, with vitest unit tests proving first-load row order.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Add clickable sort headers to both tables + startDate desc default on TournamentTable | 8b52ee2 | MatchTable.tsx, TournamentTable.tsx |
| 2 | Add default-sort unit tests for MatchTable and TournamentTable | 9cddf72 | MatchTable.test.tsx, TournamentTable.test.tsx |

## What Was Built

**Task 1 — Sort headers + default sort:**
- `TournamentTable.tsx`: changed `useState<SortingState>([])` to `useState<SortingState>([{ id: 'startDate', desc: true }])` so tournaments sort most-recent-first on initial load (UX-06, D-03).
- `MatchTable.tsx`: default sort `[{ id: 'matchDate', desc: true }]` was already correct (D-04) — only the header rendering was added.
- Both tables: `<TableHead>` now receives `className={header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}`, `onClick={header.column.getToggleSortingHandler()}`, and `↑`/`↓` sort indicators via `getIsSorted()`. Matches AggregateStatsTable's pattern exactly.
- Display columns (`score`, `actions`) return `getCanSort() === false` automatically — they render non-clickable with no indicator, no `enableSorting` overrides needed (D-02).

**Task 2 — Unit tests:**
- `MatchTable.test.tsx`: two fixtures (`Old Rivals` at 2024-01-01, `Recent FC` at 2024-12-31) supplied in ascending order; asserts `Recent FC` is in the first body row.
- `TournamentTable.test.tsx`: two fixtures (`Spring League` at 2024-03-01, `Winter Cup` at 2024-11-15) supplied in ascending order; asserts `Winter Cup` is in the first body row.
- Both tests wrap the component in `<MemoryRouter>` (D-06 — both components call `useNavigate()`).
- Both tests use `vi.fn()` for callback props.

## Verification Results

**Targeted tests (both new tests):** 2/2 passed.
- `MatchTable.test.tsx`: 1 test PASS
- `TournamentTable.test.tsx`: 1 test PASS

**Full frontend gate (from main repo's `frontend/`):**
- `npm run lint`: PASS (0 errors)
- `npm run test`: PASS (31/31 tests, 7 files — existing suite unaffected)
- `npm run build`: PASS (built in ~2s)

Note: The worktree's `frontend/` has no `node_modules` (shared with the git linked repo). New test files were verified by temporarily copying them to the main repo's `frontend/src/` and running `vitest run` — both passed. The full gate was also run from the main repo to confirm no regressions.

## Deviations from Plan

None — plan executed exactly as written.

## Threat Flags

None — client-side presentational sort with no new data flow, auth, input handling, or network calls.

## Known Stubs

None.

## Self-Check: PASSED

- [x] `frontend/src/features/match/MatchTable.tsx` modified: commit 8b52ee2 exists
- [x] `frontend/src/features/tournament/TournamentTable.tsx` modified: commit 8b52ee2 exists
- [x] `frontend/src/features/match/MatchTable.test.tsx` created: commit 9cddf72 exists
- [x] `frontend/src/features/tournament/TournamentTable.test.tsx` created: commit 9cddf72 exists
- [x] Both tests pass
- [x] All frontend gates (lint/test/build) pass
