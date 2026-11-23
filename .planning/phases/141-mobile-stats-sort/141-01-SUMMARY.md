---
phase: 141-mobile-stats-sort
plan: 01
subsystem: ui
tags: [react, tanstack-table, radix-select, shadcn, vitest, stats]

requires:
  - phase: 90
    provides: "AggregateStatsTable mobile card stack (WR-02 card roles, IN-02 four-tile cap) and the /stats page"
provides:
  - "Phone 'Sort by' select and direction button over the one TanStack SortingState the desktop headers use"
  - "Never-empty, single-column stats sort (D-01) with explicit per-column first directions (D-03)"
  - "Fourth card tile swapped to Min/Game or % Min while that column is sorted (D-04), shared formatters"
  - "Derived effectiveSorting reset when the sorted column disappears (D-05) and nulls-last sorting on Min/Game and % Min (D-06)"
affects: [141-02 real-browser check, stats page]

actuals:
  tokens: 5850
  tasks: 3
  commits: 6
plan_head_before: 4b1037ea1d074b3ef31f635a7251ce8ac28d18d2
plan_head_after: ab1577e076000bd3af8a798df4c5a253441dea77

tech-stack:
  added: []
  patterns:
    - "One TanStack SortingState drives desktop headers and a phone select (no second state, no sync effect)"
    - "Derive effectiveSorting from the stored sort during render, and commit a reset with a guarded render-time setState"
    - "Select options read from the same column defs the headers render"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/AggregateStatsTable.tsx
    - frontend/src/features/stats/AggregateStatsTable.test.tsx

key-decisions:
  - "D-05 shipped as a guarded setState during render (lint accepts it), not a useEffect"
  - "D-06 via sortUndefined 'last' on null-to-undefined accessors rather than a custom sortingFn"
  - "Select options derived by getSortOptions(columns) from the column defs"
  - "enableSortingRemoval and enableMultiSort set on AggregateStatsTable's own useReactTable call only"

patterns-established:
  - "Test a tab-switch reset by swapping the data array together with the flags, as StatsPage does"

requirements-completed: [STAT-25, STAT-26, STAT-27]

coverage:
  - id: D1
    description: "Below md, a 'Sort by' select lists the visible desktop headers (5, or 7 with Min/Game and % Min) and reorders cards and desktop rows through one shared sort"
    requirement: "STAT-25"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#STAT-25: lists exactly the five visible desktop headers"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#STAT-25/STAT-27: choosing Assists sorts both views"
        status: pass
    human_judgment: false
  - id: D2
    description: "A direction button flips the current column between descending and ascending, showing the direction by icon, aria-label and an sr-only status line"
    requirement: "STAT-26"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#STAT-26: the direction button flips the order"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#D-03: re-selecting the current column changes nothing"
        status: pass
    human_judgment: false
  - id: D3
    description: "Default sort is Goals descending in both views; phone control and desktop headers are one never-empty, single-column state"
    requirement: "STAT-27"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#STAT-27: defaults to Goals descending in both views"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#D-01: clicking the sorted desktop header flips its direction and never clears the sort"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#a shift-click on a second desktop header replaces the sort"
        status: pass
    human_judgment: false
  - id: D4
    description: "Fourth card tile shows Min/Game or % Min with the desktop formatting while that column is sorted, Mins otherwise, with no highlight"
    requirement: "STAT-25"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#D-04: the 4th tile shows Min/Game or % Min"
        status: pass
    human_judgment: false
  - id: D5
    description: "Null Min/Game and % Min sort last both ways; a vanished sort column resets to Goals descending with no missing-column read and is not remembered"
    requirement: "STAT-27"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#D-06: null Min/Game and % Min sort last in both directions"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/AggregateStatsTable.test.tsx#D-05: leaving by-tournament while sorted by Min/Game resets to Goals descending"
        status: pass
    human_judgment: false
  - id: D6
    description: "The control row fits at 390px and 360px with no horizontal scroll, and behaves across the md breakpoint"
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine; the fit and resize checks are Plan 02's real-browser check"

duration: 6min
completed: 2026-11-23
status: complete
---

# Phase 141 Plan 01: Mobile Stats Sort Summary

**Phone "Sort by" select and direction button on /stats driving the same TanStack sort as the desktop headers: never empty, one column, D-03 first directions, a Min/Game or % Min fourth tile, nulls-last, and a derived reset when the sorted column vanishes**

## Performance

- **Duration:** 6 min
- **Started:** 2026-11-23T22:26:51Z
- **Completed:** 2026-11-23T22:32:30Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- STAT-25: below `md` a control row (`stats-sort-controls`, `md:hidden`) sits directly above the card stack, outside it. The select lists the desktop headers in header order, 5 options or 7 with Min/Game and % Min, derived from the column defs by `getSortOptions`. The trigger's accessible name is "Sort by {column}" (`aria-labelledby` over the visible prefix and value).
- STAT-26: an outline icon button flips the current column's direction only. Its icon and `aria-label` show the current state, and an sr-only `role="status"` line announces "Sorted by Goals, descending".
- STAT-27 and D-01 to D-03: one `SortingState` drives both views. `enableSortingRemoval: false` and `enableMultiSort: false` sit on this component's own `useReactTable` call only. Every column has an explicit `id` and `sortDescFirst` (Player ascending, the other six descending). Picking a different column applies its first direction, and re-picking the current one is a no-op.
- D-04: the fourth card tile shows Min/Game or % Min (labelled, desktop-formatted, same classes as the other tiles) while that column is sorted, and Mins otherwise. The two shared formatters are the only place one-decimal formatting happens.
- D-05 and D-06: null Min/Game and % Min map to undefined with `sortUndefined: 'last'`. A derived `effectiveSorting` keeps the table from seeing a vanished column's id, and the stored sort is reset in the same pass so returning to by-tournament does not restore it.

## Task Commits

1. **Task 1 (tracer): phone select over the shared sort** - `6a6f37a6` (feat)
2. **Task 2: direction button and status line** - `d6d621df` (test, RED) then `2b95f693` (feat, GREEN)
3. **Task 3: tile swap, nulls-last, D-05 reset** - `7abd7ee8` (test, RED) then `00356bac` (feat, GREEN)
4. **Task 3 follow-up: reset test made able to observe the stale id** - `ab1577e0` (test, see Deviations)

**Plan metadata:** committed with this SUMMARY (docs: complete plan)

## Red-first evidence

- **Task 1:** 8 new tests failed and the 10 existing passed. One failing line: `TestingLibraryElementError: Unable to find an element by: [data-testid="stats-sort-controls"]`. After the change: 18 passed. Targeted red-checks:
  - Without `enableSortingRemoval: false`, the D-01 test fails: `AssertionError: expected 'none' to be 'descending'`.
  - Without `enableMultiSort: false`, the shift-click test fails: `AssertionError: expected 'descending' to be 'none'`.
- **Task 2:** 3 new tests failed and 18 passed (`Unable to find an accessible element with the role "button" and name "Sorted descending. Switch to ascending"`). After the change: 21 passed. `PlayerTable.test.tsx` passes (52 tests) and `SHARED_UNCHANGED` printed.
- **Task 3:** T12 to T14 failed and the other 22 passed (T15 passes before the change, as planned). After the change: 25 passed. Red-checks against the green commit:
  - (a) Without `sortUndefined: 'last'` on Min/Game, the D-06 test fails: `expected [ 'Dov', 'Abe', 'Cleo', 'Bea', 'Eve' ] to deeply equal [ 'Abe', 'Cleo', 'Bea', 'Eve', 'Dov' ]`.
  - (b) With `state: { sorting }` instead of `effectiveSorting`, the D-05 test fails on its console.error check: `AssertionError: expected true to be false` (after the test fix below).
  - (c) Without the reset commit, the D-05 test fails: `Unable to find role="combobox" and name "Sort by Goals"`.
  - After the last restore, `git diff --quiet HEAD -- frontend/src/features/stats/AggregateStatsTable.tsx` exited 0.

## Gate results

- Lint: clean (eslint, zero output).
- Unit suite: `npm run test` gave 53 test files and 701 tests passed on the first, default-parallelism run. It needed no `--no-file-parallelism` re-run, so the final result is the parallel run.
- Build: `tsc -b` plus `vite build` green.
- `AggregateStatsTable.test.tsx`: 25 tests, no skipped or focused test.
- Scope: `git diff --name-only e05e3608 -- frontend backend` lists only the two AggregateStatsTable files. `StatsPage.tsx` is unchanged.

## Files Created/Modified

- `frontend/src/features/stats/AggregateStatsTable.tsx` - the control row, sort options, direction button and status, formatters, fourth-tile helper, derived sort, null handling and per-column ids
- `frontend/src/features/stats/AggregateStatsTable.test.tsx` - the 'mobile sort control (Phase 141)' describe: 15 tests over a fabricated five-player fixture (Abe, Bea, Cleo, Dov, Eve)

## Decisions Made

- D-05 shipped as a guarded `setState` during render, which `react-hooks/set-state-in-render` accepted, so no `useEffect` fallback was needed.
- D-06 uses `sortUndefined: 'last'` over null-to-undefined accessors, as MatchTable does, instead of a custom sorting function.
- Options come from `getSortOptions(columns)`, so the select and the headers cannot drift.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The D-05 test could not red-check `effectiveSorting` as written**
- **Found during:** Task 3, red-check (b)
- **Issue:** The plan has T14 rerender with the same `data` and expects the `state: { sorting }` mutation to log `does not exist`. With unchanged data TanStack's sorted-row memo does not recompute, so it never reads the stale id, and the mutation passed all 25 tests. That left the derived `effectiveSorting` unproven.
- **Fix:** T14's rerender now passes a fresh data array with the flags off (`[...SORT_DATA]`), which models StatsPage's tab switch (it swaps data and flags together). Red-checks (b) and (c) both fail on it now.
- **Files modified:** `frontend/src/features/stats/AggregateStatsTable.test.tsx`
- **Verification:** (b) now fails on `expected true to be false`, (c) still fails, the file is 25/25 green.
- **Committed in:** `ab1577e0`

---

**Total deviations:** 1 auto-fixed (1 Rule 1 plan-premise correction in a test)
**Impact on plan:** Test-only, with no change to shipped behaviour. The regression test now proves what the plan claimed it proved.

## Issues Encountered

None beyond the deviation above.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, input, storage or dependency.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 02, the real-browser check at 390px and 360px, no horizontal scroll, and the resize across `md` (jsdom cannot observe layout). The DOM contract Plan 02 reads is in place: `stats-sort-controls`, the `combobox` named "Sort by {column}", the direction button labels, the `status` line and the 4th-tile labels.

## Self-Check: PASSED

Both modified files exist, and all six task commits (`6a6f37a6`, `d6d621df`, `2b95f693`, `7abd7ee8`, `00356bac`, `ab1577e0`) are ancestors of HEAD. The per-task verify gates and acceptance greps were re-run and pass, and the full frontend gate is green.

---
*Phase: 141-mobile-stats-sort*
*Completed: 2026-11-23*
