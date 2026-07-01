---
phase: 58-table-a11y-null-date-sort
reviewed: 2026-06-30T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - frontend/src/components/SortableHeader.tsx
  - frontend/src/components/SortableHeader.test.tsx
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/tournament/TournamentTable.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  resolved: 4
status: clean
resolved: 2026-07-01T13:03:33Z
---

# Phase 58: Code Review Report

**Reviewed:** 2026-06-30
**Depth:** standard
**Files Reviewed:** 8
**Status:** clean — all 4 findings resolved 2026-07-01

## Resolution (2026-07-01)

All findings from this review have been addressed:

| Finding | Resolution | Commit |
|---------|-----------|--------|
| WR-01 | `Match.matchDate` retyped `string \| null`; null guards added at `MatchDetailPage`, `TournamentDetailPage` (render `'—'`, null-last sort), `MatchForm` (`?? ''`); `as unknown as Match` cast dropped from the test. | `d2372f5` |
| IN-01 | `ariaSort`/`isSorted` moved below the non-sortable early return (computed only on the sortable path). | `920a454` |
| IN-02 | Stable `data-testid="header-{columnId}"` added to every `SortableHeader` `<th>`; PlayerTable test selects the photo header by testid instead of `headers[0]`. | `920a454` |
| IN-03 | Full three-click sort-cycle test (ascending → descending → none, with ↑/↓ indicators) added to `SortableHeader.test.tsx`. | `920a454` |

Frontend gate green after fixes (lint, 90 tests, build). The original findings below are retained for history.

## Summary

Phase 58 introduced a shared `SortableHeader` component (button-in-th, aria-sort) and wired it into three TanStack Table views, plus applied null-last date sort via `sortUndefined: 'last'` and `null → undefined` accessor normalization to `matchDate` (MatchTable) and `startDate` (TournamentTable).

The implementation is structurally correct. The D-07 null-last concern is handled properly: TanStack Table v8.21 source confirms that `sortUndefined === 'last'` uses a direct `return` at line 3485 of the sorted-row-model, bypassing the descending-direction inversion entirely — undefined values stay last in both directions. The `aria-sort` semantics comply with WAI-ARIA 1.1. The `SortableHeader` button class contract matches the UI-SPEC exactly.

One warning was found: a type declaration in the production `Match` interface contradicts runtime behavior and forces a type-safety bypass in the new test. Three informational quality items round out the findings.

## Warnings

### WR-01: `Match.matchDate` typed `string` (non-nullable) but is null at runtime — test must use `as unknown as Match`

**File:** `frontend/src/types/match.ts:24`, `frontend/src/features/match/MatchTable.test.tsx:22`

**Issue:** `Match.matchDate` is declared `string` (never null), but the backend demonstrably sends `null` for scheduled matches without a date. Evidence:

1. `MatchTable.tsx:51` — the new accessor has `row.matchDate != null ? row.matchDate : undefined`. TypeScript sees this branch as unreachable because `matchDate: string` can never be `null`. The guard is real runtime defense against a runtime truth that the type hides.
2. `MatchTable.test.tsx:22` — the `makeMatch` factory must use `as unknown as Match` to pass `matchDate: null`, the only way to satisfy TypeScript while testing the null code path.

The `as unknown as Match` double-cast disables TypeScript's null-propagation safety for the entire returned object in tests. Any future test code that accesses a field on the result without null checking will not be caught by the type checker.

**Fix:** Update `match.ts` line 24:
```typescript
// Before
matchDate: string;          // ISO date "YYYY-MM-DD"

// After
matchDate: string | null;   // ISO date "YYYY-MM-DD"; null for unscheduled matches
```

After fixing the interface, `MatchTable.test.tsx` can drop `as unknown as Match`:
```typescript
function makeMatch(
  overrides: Partial<Match> & { id: number; matchDate: string | null; opponent: string }
): Match {
  return {
    tournamentId: 1,
    ...
    ...overrides,
  };
  // No 'as unknown as Match' needed once matchDate is string | null
}
```

The null guard in `MatchTable.tsx:51` (`row.matchDate != null ? row.matchDate : undefined`) and the cell renderer's `if (!v) return '—'` remain correct and serve as runtime defense.

**Impact:** Currently, any callsite that accesses `match.matchDate` directly (e.g., string methods) will not receive a TypeScript warning despite the field being null at runtime. The type lie also silently propagates if the `Match` type is shared across other features.

---

## Info

### IN-01: `SortableHeader.tsx:8-12` — `ariaSort` computed unconditionally before the non-sortable early return

**File:** `frontend/src/components/SortableHeader.tsx:8`

**Issue:** `ariaSort` is computed for every header regardless of `canSort`. For non-sortable columns (`!canSort`), `isSorted` is always `false`, so `ariaSort` is always `'none'` — and the value is never used (the early return path sets no `aria-sort` attribute). This is a minor readability and micro-efficiency concern.

**Fix:**
```tsx
// Move the computation inside the sortable branch:
if (!canSort) {
  return (
    <TableHead>
      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
    </TableHead>
  );
}

const ariaSort = isSorted === 'asc'
  ? 'ascending'
  : isSorted === 'desc'
  ? 'descending'
  : 'none';

return (
  <TableHead aria-sort={ariaSort} className="hover:text-foreground">
    ...
  </TableHead>
);
```

---

### IN-02: `PlayerTable.test.tsx:107` — Positional `headers[0]` lookup for the photo column

**File:** `frontend/src/features/roster/PlayerTable.test.tsx:107`

**Issue:** The photo column has `header: ''` (empty string), so text-based queries are unavailable. The test falls back to `headers[0]` based on known column order. If column order in `columns.tsx` changes, the assertion silently validates the wrong header.

The comment acknowledges this (`// photo is the first column`), and the photo column IS intentionally first. However, `actions` also has `header: ''`, so two columns share the same empty label — if they ever swapped positions, `headers[0]` would test the actions column (which also has no `aria-sort`), giving a false pass for photo while leaving photo untested.

**Fix (preferred):** Add a `data-testid` to the photo column header:
```tsx
// columns.tsx
{
  id: 'photo',
  header: () => <span data-testid="photo-col-header" />,
  cell: ({ row }) => <PlayerAvatar ... />,
},
```
Then in the test:
```tsx
const photoHeader = document.querySelector('[data-testid="photo-col-header"]')?.closest('th');
```

**Fix (minimal):** Leave as-is with the existing comment, treating the column position as a stable contract. Acceptable given the photo column's purpose (always first/leftmost).

---

### IN-03: `SortableHeader.test.tsx` — Full sort-cycle (asc → desc → no sort) not covered

**File:** `frontend/src/components/SortableHeader.test.tsx:70`

**Issue:** The test `'updates aria-sort to "ascending" after clicking the sort button'` verifies one click from unsorted → ascending but does not continue through the full cycle (ascending → descending → no sort). The component's indicator logic (`' ↑'`, `' ↓'`, `''`) and `aria-sort` value for the descending and cleared states are not exercised by the `SortableHeader` unit tests (those paths ARE indirectly tested by the MatchTable and TournamentTable integration tests).

**Fix:** Extend the existing test or add a new one:
```tsx
it('cycles aria-sort: none → ascending → descending → none', () => {
  const { getAllByRole } = render(<TestHarness />);

  const getNameHeader = () =>
    getAllByRole('columnheader').find(h => h.textContent?.includes('Name'));

  // Initial: unsorted
  expect(getNameHeader()?.getAttribute('aria-sort')).toBe('none');

  // First click: ascending
  fireEvent.click(getNameHeader()!.querySelector('button')!);
  expect(getNameHeader()?.getAttribute('aria-sort')).toBe('ascending');

  // Second click: descending
  fireEvent.click(getNameHeader()!.querySelector('button')!);
  expect(getNameHeader()?.getAttribute('aria-sort')).toBe('descending');

  // Third click: back to none
  fireEvent.click(getNameHeader()!.querySelector('button')!);
  expect(getNameHeader()?.getAttribute('aria-sort')).toBe('none');
});
```

---

_Reviewed: 2026-06-30_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
