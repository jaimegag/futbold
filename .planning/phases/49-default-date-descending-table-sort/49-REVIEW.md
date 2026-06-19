---
phase: 49-default-date-descending-table-sort
reviewed: 2026-06-18T00:00:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/tournament/TournamentTable.tsx
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
findings:
  critical: 0
  warning: 3
  info: 3
  total: 6
status: issues_found
---

# Phase 49: Code Review Report

**Reviewed:** 2026-06-18T00:00:00Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

The change adds clickable sort headers to `MatchTable` and `TournamentTable`, mirroring the
existing `AggregateStatsTable.tsx` pattern, plus a default date-descending sort
(`matchDate` desc / `startDate` desc) and two new vitest + Testing Library tests.

The TanStack Table API usage is correct: `getCanSort()` gates the cursor class,
`getToggleSortingHandler()` is wired to the header `onClick`, and `getIsSorted()` drives the
arrow indicator. The `actions` and `score` `display()` columns are correctly non-sortable
(display columns return `false` from `getCanSort()` by default), so their headers get no
pointer affordance. The row-level navigate `onClick` in `MatchTable` lives in `<TableBody>`
while the sort `onClick` lives in `<TableHeader>` — there is no event-bubbling conflict
between them, and the `actions` cell already calls `e.stopPropagation()` so the Delete button
does not trigger row navigation.

The tests use a `MemoryRouter` wrapper (required for `useNavigate`), supply fixtures in
ascending order so the assertion genuinely proves reordering, and correctly index past the
header row (`rows[1]`). No blocking defects were found. The findings below concern
accessibility, test coverage depth, and a latent null-sort edge case.

## Warnings

### WR-01: Click-to-sort headers are inaccessible (no keyboard, no `aria-sort`, no role)

**File:** `frontend/src/features/match/MatchTable.tsx:139-143`, `frontend/src/features/tournament/TournamentTable.tsx:103-107`
**Issue:** The sortable `<TableHead>` (`<th>`) elements attach `onClick` but expose no
keyboard or assistive-technology affordance:
- No `tabIndex={0}` and no `onKeyDown` handler, so the sort control cannot be reached or
  activated by keyboard. The sort feature is mouse-only.
- No `aria-sort` attribute, so screen readers never announce the current sort column or
  direction. The `↑`/`↓` glyphs are appended as bare text with no accessible label, so a
  screen-reader user hears "Date ↓" with no semantic meaning.
- The clickable element is a `<th>` with no `role="button"`, so its interactivity is not
  conveyed.

This mirrors the pre-existing `AggregateStatsTable.tsx` pattern, but replicating an
inaccessible pattern into two more tables widens the defect rather than containing it.
**Fix:** Make the header interactive and announce sort state. Minimal version:
```tsx
<TableHead
  key={header.id}
  className={header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}
  onClick={header.column.getToggleSortingHandler()}
  onKeyDown={(e) => {
    if (header.column.getCanSort() && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      header.column.getToggleSortingHandler()?.(e);
    }
  }}
  tabIndex={header.column.getCanSort() ? 0 : undefined}
  aria-sort={
    header.column.getIsSorted() === 'asc' ? 'ascending'
    : header.column.getIsSorted() === 'desc' ? 'descending'
    : header.column.getCanSort() ? 'none' : undefined
  }
>
```

### WR-02: Tests assert only the first row, not the full descending order

**File:** `frontend/src/features/match/MatchTable.test.tsx:36-39`, `frontend/src/features/tournament/TournamentTable.test.tsx:35-38`
**Issue:** Each test checks only that `rows[1]` (the first body row) contains the most-recent
label. With two fixtures, "the most recent is first" does imply "the oldest is last", so the
direction is proven for this case — but the assertion does not verify the relative order of
the remaining rows. A regression that, for example, sorted only the first element correctly
(or stable-sorted incorrectly with 3+ rows) would not be caught. The test also never
inspects `rows[2]`, so it would still pass if the older row were dropped entirely.
**Fix:** Assert the full ordering against the body rows and confirm row count. Example for
`MatchTable`:
```tsx
const bodyRows = screen.getAllByRole('row').slice(1);
expect(bodyRows).toHaveLength(2);
expect(bodyRows[0].textContent).toContain('Recent FC');
expect(bodyRows[1].textContent).toContain('Old Rivals');
```

### WR-03: Default `startDate` sort can reorder rows unexpectedly when `startDate` is null

**File:** `frontend/src/features/tournament/TournamentTable.tsx:28`
**Issue:** `startDate` is typed `string | null` (`types/tournament.ts:5`) and the cell renders
`'—'` for null. The default sort is now `[{ id: 'startDate', desc: true }]`. TanStack's
built-in `alphanumeric` sort function coerces values via its comparison and places
null/empty values together, but the resulting position of null-dated tournaments under a
descending sort is non-obvious to the user (they cluster at one end with no visible date),
and is not covered by any test. This is a latent UX/correctness gap rather than a crash:
tournaments with no start date will silently group at the top or bottom. The test fixtures
both supply a non-null `startDate`, so this path is untested.
**Fix:** Either set an explicit `sortUndefined`/`sortingFn` for the `startDate` column so
null-dated rows deterministically sort last, e.g.:
```tsx
columnHelper.accessor('startDate', {
  header: 'Start Date',
  sortUndefined: 'last',
  // ...
})
```
and add a fixture with `startDate: null` to the test asserting it lands last. (Note:
`sortUndefined` keys off `undefined`, not `null`; if the API returns `null`, add a
`sortingFn` that treats null as lowest, or normalize null → undefined.)

## Info

### IN-01: `select-none` dropped relative to the reference pattern

**File:** `frontend/src/features/match/MatchTable.tsx:141`, `frontend/src/features/tournament/TournamentTable.tsx:105`
**Issue:** The reference `AggregateStatsTable.tsx:91` includes `select-none` on the sortable
header so repeated clicks do not highlight the header text. The two new tables omit it, so
double/triple-clicking a sort header selects the label text — a minor polish regression
versus the pattern being mirrored.
**Fix:** Add `select-none` to the header `className` string in both files.

### IN-02: Sort-indicator and class logic duplicated across three tables

**File:** `frontend/src/features/match/MatchTable.tsx:139-153`, `frontend/src/features/tournament/TournamentTable.tsx:103-117`
**Issue:** The header block (cursor class + `getToggleSortingHandler` + `↑`/`↓` indicator) is
now copy-pasted verbatim across `AggregateStatsTable`, `MatchTable`, and `TournamentTable`.
Any accessibility fix (WR-01) or indicator change must now be applied in three places, and
the divergence in IN-01 already shows the copies drifting.
**Fix:** Extract a shared `SortableHeader`/`renderSortIndicator` helper (or a small
`<SortableTableHead>` component) and reuse it across the three tables.

### IN-03: MatchTable test fixtures all share identical result/score, weakening readability

**File:** `frontend/src/features/match/MatchTable.test.tsx:25-28`
**Issue:** Both fixtures default to `result: 'W'`, `goalsFor: 2`, `goalsAgainst: 1`. This is
harmless for the date-order assertion, but means the test row content is near-identical apart
from the opponent name, which makes the fixture intent (proving date sort specifically) less
self-documenting. Differentiating the fixtures would make a future failure message clearer.
**Fix:** Vary the fixture fields (or add an inline comment) so the date column is the only
plausible sort key under test.

---

_Reviewed: 2026-06-18T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
