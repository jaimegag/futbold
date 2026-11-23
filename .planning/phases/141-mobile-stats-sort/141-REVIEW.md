---
phase: 141-mobile-stats-sort
reviewed: 2026-11-23T22:43:56Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/stats/AggregateStatsTable.tsx
  - frontend/src/features/stats/AggregateStatsTable.test.tsx
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
  necessity: 1
status: issues_found
---

# Phase 141: Code Review Report

**Reviewed:** 2026-11-23T22:43:56Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

I reviewed the Phase 141 diff (`git diff 4b1037ea HEAD`) for `AggregateStatsTable.tsx` and its test file. I also read the code it depends on: `SortableHeader`, `BrandTable`, the shadcn `select.tsx` and `button.tsx`, how `StatsPage.tsx` uses the table, and the installed TanStack Table 8.21.3 (`RowSorting.js`, `getSortedRowModel.js`) and Radix Select 2.4.1 / `use-controllable-state` sources.

The core mechanics are correct:
- The phone controls and desktop headers share one `SortingState`.
- `enableSortingRemoval: false` and `enableMultiSort: false` give the never-empty, single-column cycle.
- The render-time reset to `effectiveSorting` terminates after one extra pass, because `DEFAULT_SORTING` is always valid.
- TanStack's updater functions receive React's stored state, which the render-phase reset has already fixed before any event can fire.
- `getFirstSortDir` reads the explicit `sortDescFirst`.
- The comment saying Radix's `SelectValue` drops `className` is accurate: it destructures `className`/`style` away.

No security surface: the component is client-only and handles no untrusted input.

The one Warning is a premise problem. Sort state survives a tab or filter change only when the new query key is already cached. Otherwise `StatsPage` unmounts the table while loading, so the shipped "survives the tab change" behavior holds only some of the time on the real page. The Info items are:
- an unreachable re-select guard whose test cannot red-check it;
- a TanStack comparator that breaks the sort contract when two rows are null;
- sort validity tied to the type of the header;
- label and id strings duplicated between the column defs and the tile helper.

## Warnings

### WR-01: Sort state is lost on every uncached tab or filter change, because StatsPage unmounts the table while loading

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:142` (state owner); cause at `frontend/src/features/stats/StatsPage.tsx:48-49,136-147`; the test asserting the opposite is at `frontend/src/features/stats/AggregateStatsTable.test.tsx:428-439`
**Issue:** `sorting` is local `useState` in `AggregateStatsTable`. `StatsPage` renders the table only in the final branch of `isEmptySelection ? … : aggregateError ? … : isLoading ? <Loading…> : <AggregateStatsTable …/>`. The aggregate query key is `queryKeys.stats.aggregate(tab, selectedTournamentIds, selectedSeasons)`, and the query has no `placeholderData`. So any key not yet in the cache (the first visit to a tab, or adding or removing a tournament or season in the filter) gives `isLoading === true`, which unmounts the table and resets the sort to Goals descending. The same happens on an empty selection.

Two consequences:
1. A manager on a phone who picks "Sort by Assists" and then changes the tournament filter is silently put back on Goals. STAT-27 promises one sort state that holds across the views, and this reset is not what D-05 decided: D-05 resets only a *vanished* column.
2. 141-CONTEXT's premise ("the component instance and its state persist across tabs") holds only for cached keys. The test `D-05: a sort on a column that still exists survives the tab change` rerenders with the same data and no loading gap, so it asserts behavior the real page gives only on a cache hit. The render-time D-05 reset is likewise reachable only on a cache hit; on a miss the remount does the reset.

**Fix:** Pick one and record it:
- **(a) Keep the table mounted across refetches:** add `placeholderData: keepPreviousData` to the aggregate `useQuery` in `StatsPage.tsx`, so `isLoading` stays false after the first load and the existing render-time reset covers the column-vanish case. Add a `StatsPage.test.tsx` regression test: choose Assists, change the filter to a new key, and assert "Sort by Assists" is still selected once the new data resolves.
- **(b) Lift `sorting` into `StatsPage`:** pass it in as `sorting`/`onSortingChange` props. The column-vanish reset then has to move into the tab-change handler, or stay a pure derivation in the child. A child calling the parent's setter during render triggers React's "Cannot update a component while rendering a different component" warning.
- **(c) Accept the reset on refetch as intended:** correct the 141-CONTEXT D-05 premise and the test name and comment so they say persistence holds only for a cached key. This is a prose-only fix.

## Info

### IN-01: Already-defended-elsewhere: the re-select guard is unreachable, and the D-03 test cannot red-check it

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:179`; test at `frontend/src/features/stats/AggregateStatsTable.test.tsx:313-324`
**Category:** necessity
**Issue:** `if (id === current.id) return;` defends against `onValueChange` firing with the value that is already selected. In controlled mode Radix never does that. `@radix-ui/react-use-controllable-state` (installed with `@radix-ui/react-select` 2.4.1) calls `onChange` only `if (value2 !== prop)`, so choosing the current option never reaches `handleSortColumnChange`. As a result, the test "D-03: re-selecting the current column changes nothing" passes with or without the guard. It proves Radix's behavior, not this line. That is the failure mode the project's "red-check every regression test" note warns about.
**Fix:** Either remove the guard and add a comment that Radix suppresses same-value changes, or keep it as cheap defense and note in the test that it covers Radix's same-value suppression rather than the guard. No behavior change either way.

### IN-02: `sortUndefined: 'last'` is a comparator that breaks the sort contract when two rows are null; the D-06 fixture has only one null row

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:112,123`; test at `frontend/src/features/stats/AggregateStatsTable.test.tsx:152,378-394`
**Issue:** In TanStack 8.21.3, `getSortedRowModel.js:59-61` returns `aUndefined ? 1 : -1` whenever either value is undefined. For two undefined rows the comparator therefore returns `1` for both `(a,b)` and `(b,a)`, and it never reaches the row-index tie-break. ECMAScript leaves the result of a sort with such a comparator implementation-defined. A probe of the same comparator on this box's V8 kept the null rows in input order at 6 and 40 elements, so I see no visible defect today. The order of several `—` rows rests on V8's sort internals, though, not on the stable tie-break the other columns get. `SORT_DATA` has one null row (Dov), so the multi-null case is never exercised.
**Fix:** Add a second null row to the D-06 fixture and assert that the two null rows keep input order in both directions. That pins the observed behavior and fails loudly if an engine or TanStack change ever reorders them. If it ever does, switch to a custom `sortingFn` that reads the sort direction from `table.getState()`.

### IN-03: Sort validity depends on the header being a string, so a future non-string header would make its column silently unsortable

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:133-139,154-155`
**Issue:** `validIds` is built from `sortOptions`, and `getSortOptions` silently drops any column whose `header` is not a string. If a column ever gets a JSX or function header, a desktop click on it stores its id, `sortValid` comes out false, and the render-time reset immediately reverts to Goals. The header then appears dead, with no error. The STAT-25 header-vs-option tests would likely catch this. Even so, the comment "the two lists cannot drift apart" overstates the guarantee, and validity is conceptually "the column exists", not "the column has a string label".
**Fix:** Build validity from the column ids rather than the labels, e.g. `const validIds = new Set(columns.map(c => c.id))`, and keep `getSortOptions` for labels only. Or make `getSortOptions` throw in development when an id has no string header.

### IN-04: Column ids and labels duplicated between `getColumns` and `fourthTile`

**File:** `frontend/src/features/stats/AggregateStatsTable.tsx:58-66,109-110,119-121`
**Issue:** `fourthTile` hard-codes `'minPerGame'`/`'pctMinutes'` and the labels `'Min/Game'`/`'% Min'`, which repeat the ids and `header` strings in `getColumns`. The formatters are shared, as the UI-SPEC asks; the labels and ids are not. Renaming a header (for example to "Min/GP") would update the desktop header and the select option but leave the tile label stale. The D-04 test pins only the current literals, so it would not catch the drift.
**Fix:** Hoist `const MIN_PER_GAME = { id: 'minPerGame', label: 'Min/Game' } as const` (and the same for `% Min`) and use the constants in both `getColumns` and `fourthTile`.

---

_Reviewed: 2026-11-23T22:43:56Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
