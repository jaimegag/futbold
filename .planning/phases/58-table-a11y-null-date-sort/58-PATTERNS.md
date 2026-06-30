# Phase 58: Table A11Y & Null-Date Sort — Pattern Map

**Mapped:** 2026-06-30
**Files analyzed:** 6 (1 new component, 2 new test files, 3 modified tables)
**Analogs found:** 5 / 6 (SortableHeader is a new abstraction with no prior analog; its constituent pieces are fully sourced from existing code)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/components/SortableHeader.tsx` | component | event-driven | `frontend/src/components/ui/table.tsx` + `button.tsx` (constituent parts) | partial (new abstraction; no single prior analog) |
| `frontend/src/features/match/MatchTable.tsx` | component | event-driven | `frontend/src/features/tournament/TournamentTable.tsx` | exact (identical header block) |
| `frontend/src/features/tournament/TournamentTable.tsx` | component | event-driven | `frontend/src/features/match/MatchTable.tsx` | exact (identical header block) |
| `frontend/src/features/roster/PlayerTable.tsx` | component | event-driven | `frontend/src/features/match/MatchTable.tsx` | role-match (adds interactive headers; same TanStack wiring, currently missing onClick/indicator) |
| `frontend/src/features/match/MatchTable.test.tsx` (extend) | test | request-response | existing file (itself) | exact |
| `frontend/src/features/tournament/TournamentTable.test.tsx` (extend) | test | request-response | existing file (itself) | exact |
| `frontend/src/features/roster/PlayerTable.test.tsx` (new) | test | request-response | `frontend/src/features/match/MatchTable.test.tsx` | exact |

---

## Pattern Assignments

### `frontend/src/components/SortableHeader.tsx` (component, event-driven)

This is a new abstraction. Its element structure is fully specified in `58-RESEARCH.md` §Pattern 1 and `58-UI-SPEC.md` §Component Contract. The constituent patterns are all sourced from existing code:

**TableHead primitive to wrap** — `frontend/src/components/ui/table.tsx` lines 66–77:
```tsx
function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props}
    />
  )
}
```
Key insight: `{...props}` passes through arbitrary HTML attributes including `aria-sort`. The `className` merge via `cn()` allows adding `hover:text-foreground` on the sortable path.

**Focus-visible ring classes to copy** — `frontend/src/components/ui/button.tsx` line 8 (inside `cva` base string):
```
outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
```
Add `rounded-sm` (not `rounded-md` which button.tsx uses) per `58-UI-SPEC.md` button class contract.

**Full button class string for SortableHeader's inner `<button>`** (from `58-UI-SPEC.md` §Button class contract):
```
inline-flex items-center cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring rounded-sm
```
Note: `focus-visible:ring-[3px]` before `focus-visible:ring-ring/50` matches the order in button.tsx's cva string; `rounded-sm` replaces `rounded-md`. No background, padding, height, or border — inherited from parent `<th>`.

**Imports pattern** — derived from both MatchTable.tsx and TournamentTable.tsx:
```tsx
import { flexRender, type Header } from '@tanstack/react-table';
import { TableHead } from '@/components/ui/table';
```
No `Button` import needed — the inner element is a bare `<button>`, not the shadcn component.

**Core component pattern** (from `58-RESEARCH.md` §Pattern 1 — locked by UI-SPEC):
```tsx
function SortableHeader<TData, TValue>({ header }: { header: Header<TData, TValue> }) {
  const isSorted = header.column.getIsSorted();
  const canSort = header.column.getCanSort();

  const ariaSort = isSorted === 'asc'
    ? 'ascending'
    : isSorted === 'desc'
    ? 'descending'
    : 'none';

  if (!canSort) {
    return (
      <TableHead key={header.id}>
        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
      </TableHead>
    );
  }

  return (
    <TableHead
      key={header.id}
      aria-sort={ariaSort}
      className="hover:text-foreground"
    >
      {header.isPlaceholder ? null : (
        <button
          type="button"
          onClick={header.column.getToggleSortingHandler()}
          className="inline-flex items-center cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring rounded-sm"
        >
          {flexRender(header.column.columnDef.header, header.getContext())}
          {isSorted === 'asc' ? ' ↑' : isSorted === 'desc' ? ' ↓' : ''}
        </button>
      )}
    </TableHead>
  );
}
```

**aria-sort value mapping** (from `58-UI-SPEC.md` §aria-sort semantics):
| `getIsSorted()` return | `aria-sort` on `<th>` |
|------------------------|----------------------|
| `'asc'` | `"ascending"` |
| `'desc'` | `"descending"` |
| `false` | `"none"` |
| column not sortable (`getCanSort() === false`) | attribute absent (no `aria-sort`) |

---

### `frontend/src/features/match/MatchTable.tsx` (component, event-driven — modify)

**Analog:** `frontend/src/features/tournament/TournamentTable.tsx` (identical structure)

**Current header render block to REPLACE** (MatchTable.tsx lines 141–162):
```tsx
{table.getHeaderGroups().map(headerGroup => (
  <TableRow key={headerGroup.id}>
    {headerGroup.headers.map(header => (
      <TableHead
        key={header.id}
        className={header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}
        onClick={header.column.getToggleSortingHandler()}
      >
        {header.isPlaceholder ? null : (
          <>
            {flexRender(header.column.columnDef.header, header.getContext())}
            {header.column.getIsSorted() === 'asc'
              ? ' ↑'
              : header.column.getIsSorted() === 'desc'
              ? ' ↓'
              : ''}
          </>
        )}
      </TableHead>
    ))}
  </TableRow>
))}
```
Replace with (after importing `SortableHeader`):
```tsx
{table.getHeaderGroups().map(headerGroup => (
  <TableRow key={headerGroup.id}>
    {headerGroup.headers.map(header => (
      <SortableHeader key={header.id} header={header} />
    ))}
  </TableRow>
))}
```

**Current matchDate column def to MODIFY** (MatchTable.tsx lines 49–59):
```tsx
columnHelper.accessor('matchDate', {
  header: 'Date',
  cell: ({ getValue }) => {
    const v = getValue();
    try {
      return format(parseISO(v), 'EEE, MMM d, yyyy');
    } catch {
      return v;
    }
  },
}),
```
Change to (null-last recipe from `58-RESEARCH.md` §Pattern 2):
```tsx
columnHelper.accessor(
  (row) => row.matchDate != null ? row.matchDate : undefined,
  {
    id: 'matchDate',
    header: 'Date',
    sortUndefined: 'last',
    cell: ({ getValue }) => {
      const v = getValue();
      if (!v) return '—';
      try {
        return format(parseISO(v), 'EEE, MMM d, yyyy');
      } catch {
        return v;
      }
    },
  }
),
```
Note: `matchDate` is typed `string` (non-null) in `frontend/src/types/match.ts` line 24, but the existing try/catch in the cell renderer signals null arrives at runtime. The `!= null` guard is defensive and cost-free. `sortUndefined: 'last'` is the ONLY direction-immune option — see `58-RESEARCH.md` §Anti-Patterns for why numeric values and custom sortingFns both fail.

**Default sort state** (MatchTable.tsx line 45) — unchanged:
```tsx
const [sorting, setSorting] = useState<SortingState>([{ id: 'matchDate', desc: true }]);
```

**Import to add:**
```tsx
import { SortableHeader } from '@/components/SortableHeader';
```
Remove `TableHead` from the `@/components/ui/table` import only if `SortableHeader` becomes the sole consumer — but `SortableHeader` itself imports `TableHead`, so `MatchTable` no longer needs it directly after the refactor.

---

### `frontend/src/features/tournament/TournamentTable.tsx` (component, event-driven — modify)

**Analog:** `frontend/src/features/match/MatchTable.tsx` (identical header structure)

**Current header render block to REPLACE** (TournamentTable.tsx lines 107–128) — IDENTICAL to MatchTable block above:
```tsx
{headerGroup.headers.map(header => (
  <TableHead
    key={header.id}
    className={header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}
    onClick={header.column.getToggleSortingHandler()}
  >
    {header.isPlaceholder ? null : (
      <>
        {flexRender(header.column.columnDef.header, header.getContext())}
        {header.column.getIsSorted() === 'asc'
          ? ' ↑'
          : header.column.getIsSorted() === 'desc'
          ? ' ↓'
          : ''}
      </>
    )}
  </TableHead>
))}
```
Replace with same `<SortableHeader key={header.id} header={header} />` pattern.

**Current startDate column def to MODIFY** (TournamentTable.tsx lines 57–63):
```tsx
columnHelper.accessor('startDate', {
  header: 'Start Date',
  cell: ({ getValue }) => {
    const v = getValue();
    return v ? format(parseISO(v), 'MMM d, yyyy') : '—';
  },
}),
```
Change to (null-last recipe):
```tsx
columnHelper.accessor(
  (row) => row.startDate ?? undefined,
  {
    id: 'startDate',
    header: 'Start Date',
    sortUndefined: 'last',
    cell: ({ getValue }) => {
      const v = getValue();
      return v ? format(parseISO(v), 'MMM d, yyyy') : '—';
    },
  }
),
```
Note: `startDate` is typed `string | null` in `frontend/src/types/tournament.ts` line 6. The `?? undefined` coalesces `null → undefined` (required because `sortUndefined` checks `=== undefined`, not `== null`).

**Default sort state** (TournamentTable.tsx line 29) — unchanged:
```tsx
const [sorting, setSorting] = useState<SortingState>([{ id: 'startDate', desc: true }]);
```

---

### `frontend/src/features/roster/PlayerTable.tsx` (component, event-driven — modify)

**Analog:** `frontend/src/features/match/MatchTable.tsx`

**Current header render block to REPLACE** (PlayerTable.tsx lines 46–52):
```tsx
{headerGroup.headers.map(header => (
  <TableHead key={header.id}>
    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
  </TableHead>
))}
```
PlayerTable currently has NO `onClick`, NO `cursor-pointer` class, NO sort indicator — headers are visually static despite `getSortedRowModel()` and `onSortingChange` being fully wired (PlayerTable.tsx lines 32–39).

Replace with same `<SortableHeader key={header.id} header={header} />` pattern. The `SortableHeader` component's `getCanSort()` branch handles which columns get a button vs plain text — no per-column logic needed in PlayerTable.

**SortableHeader will expose these as interactive** (from `58-RESEARCH.md` §Pattern 3 — auto-detected by `getCanSort()`):
- `jerseyNumber` (accessorKey) → button + aria-sort
- `name` (accessorKey) → button + aria-sort
- `positions` (accessorKey) → button + aria-sort
- `photo` (display column, no accessorFn) → plain `<th>`, no aria-sort
- `actions` (display column, no accessorFn) → plain `<th>`, no aria-sort

**Default sort state** (PlayerTable.tsx lines 26–28) — unchanged:
```tsx
const [sorting, setSorting] = useState<SortingState>([
  { id: 'jerseyNumber', desc: false },
]);
```

**Import to add:**
```tsx
import { SortableHeader } from '@/components/SortableHeader';
```
Remove `flexRender` from the `@tanstack/react-table` import if PlayerTable no longer calls it directly in the header row (it still calls it in the body row cells).

---

### Test files (test, request-response)

**Primary analog:** `frontend/src/features/match/MatchTable.test.tsx` (lines 1–90)

**Imports pattern** (MatchTable.test.tsx lines 1–6):
```tsx
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { MatchTable } from './MatchTable';
import type { Match } from '@/types/match';
```
For tests that simulate clicks, add `fireEvent` to the import (it IS imported in `PlayerDetailPage.test.tsx` line 3):
```tsx
import { render, screen, fireEvent } from '@testing-library/react';
```

**Factory function pattern** (MatchTable.test.tsx lines 8–23):
```tsx
function makeMatch(overrides: Partial<Match> & { id: number; matchDate: string; opponent: string }): Match {
  return {
    tournamentId: 1,
    tournamentName: 'Test Tournament',
    venue: null,
    homeAway: 'HOME',
    status: 'COMPLETED',
    goalsFor: 2,
    goalsAgainst: 1,
    penaltyFor: null,
    penaltyAgainst: null,
    round: null,
    result: 'W',
    ...overrides,
  };
}
```
Mirror this pattern for `makeTournament` (already in TournamentTable.test.tsx lines 7–15) and create `makePlayer` for PlayerTable.test.tsx.

**Row-order assertion pattern** (MatchTable.test.tsx lines 26–43):
```tsx
const rows = screen.getAllByRole('row');
// rows[0] = header row, rows[1] = first body row
const firstBodyRow = rows[1];
expect(firstBodyRow.textContent).toContain('Recent FC');
```

**columnheader query pattern** (MatchTable.test.tsx lines 86–88):
```tsx
expect(screen.getByRole('columnheader', { name: /actions/i })).toBeDefined();
```

**aria-sort assertion pattern** (from `58-RESEARCH.md` §Code Examples — no jest-dom; use `.getAttribute()`):
```tsx
const headers = screen.getAllByRole('columnheader');
const dateHeader = headers.find(h => h.textContent?.match(/Start Date/));
expect(dateHeader?.getAttribute('aria-sort')).toBe('descending'); // default state
```

**Button-in-header assertion** (from `58-RESEARCH.md` §Code Examples):
```tsx
const sortButton = dateHeader?.querySelector('button');
expect(sortButton).toBeTruthy(); // confirms element is keyboard-focusable
```

**Sort toggle via click pattern** (from `58-RESEARCH.md` §Code Examples — NO fireEvent.keyDown; jsdom doesn't convert keyDown to click on button):
```tsx
fireEvent.click(sortButton!);
const headersAfter = screen.getAllByRole('columnheader');
const dateHeaderAfter = headersAfter.find(h => h.textContent?.match(/Start Date/));
expect(dateHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');
```

**Null-last assertion pattern** (from `58-RESEARCH.md` §Code Examples — D-07 assertion, BOTH directions):
```tsx
it('sorts null startDate rows last in ascending AND descending order', () => {
  const tournaments = [
    makeTournament({ id: 1, name: 'Dated', startDate: '2024-06-01' }),
    makeTournament({ id: 2, name: 'No Date', startDate: null }),
  ];

  render(
    <MemoryRouter>
      <TournamentTable tournaments={tournaments} onEdit={vi.fn()} onDelete={vi.fn()} />
    </MemoryRouter>
  );

  // Default: descending — "No Date" must still be last
  let rows = screen.getAllByRole('row');
  expect(rows[rows.length - 1].textContent).toContain('No Date');

  // Click to ascending
  const dateHeader = screen.getAllByRole('columnheader').find(h => h.textContent?.match(/Start Date/));
  fireEvent.click(dateHeader!.querySelector('button')!);

  rows = screen.getAllByRole('row');
  expect(rows[rows.length - 1].textContent).toContain('No Date'); // still last
});
```

**Non-sortable column has no aria-sort** (from `58-RESEARCH.md` §Validation Architecture):
```tsx
// The Actions column header must NOT have aria-sort
const actionsHeader = screen.getByRole('columnheader', { name: /actions/i });
expect(actionsHeader.getAttribute('aria-sort')).toBeNull();
```
Note: `.toBeNull()` is standard vitest — `.toBeInTheDocument()` is NOT available (jest-dom not in setupFiles, `frontend/vitest.config.ts` has `setupFiles: []`).

---

## Shared Patterns

### TanStack Table header API
**Source:** `frontend/src/features/match/MatchTable.tsx` lines 143–162 (current pattern being abstracted)
**Apply to:** `SortableHeader.tsx` (encapsulates these calls)

The three column API calls used identically in both MatchTable and TournamentTable:
```tsx
header.column.getCanSort()          // boolean — whether column supports sort
header.column.getToggleSortingHandler()  // MouseEventHandler — cycles asc/desc/none
header.column.getIsSorted()         // 'asc' | 'desc' | false
```

### Table structure (outer shell)
**Source:** `frontend/src/features/match/MatchTable.tsx` lines 137–188
**Apply to:** All three table modifications (structure is identical; only the header group map changes)

The three-table wrapper pattern is identical across MatchTable, TournamentTable, and PlayerTable:
```tsx
<div className="rounded-md border">
  <Table>
    <TableHeader>
      {table.getHeaderGroups().map(headerGroup => (
        <TableRow key={headerGroup.id}>
          {/* header.headers.map → SortableHeader */}
        </TableRow>
      ))}
    </TableHeader>
    <TableBody>
      {/* rows */}
    </TableBody>
  </Table>
</div>
```

### TanStack table init pattern
**Source:** `frontend/src/features/match/MatchTable.tsx` lines 128–135
**Apply to:** No change needed — all three tables already have `getSortedRowModel()` wired; just verifying it is present before adding `sortUndefined`

```tsx
const table = useReactTable({
  data: matches,
  columns,
  state: { sorting },
  onSortingChange: setSorting,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
});
```

### Vitest + RTL test conventions
**Source:** `frontend/src/features/match/MatchTable.test.tsx`
**Apply to:** All new and extended test files

- `render(<MemoryRouter><Component ... /></MemoryRouter>)` — tables require router context for `useNavigate`
- `vi.fn()` for all callback props
- Standard vitest matchers only: `.toBeDefined()`, `.toBe()`, `.toContain()`, `.toBeNull()`, `.toBeTruthy()`
- NO jest-dom matchers (`.toBeInTheDocument()`, `.toHaveAttribute()`) — `setupFiles: []` in vitest.config.ts
- DOM assertions via `.getAttribute()` and `.textContent`
- `fireEvent.click()` to simulate sort toggle — NOT `fireEvent.keyDown()` (jsdom limitation documented in `58-RESEARCH.md` §Pitfall 5)

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `frontend/src/components/SortableHeader.tsx` | component | event-driven | No prior shared table header component exists; the abstraction is new. Its constituent pieces (TableHead primitive, focus ring classes, TanStack column API calls) are all sourced from existing code cited above. |

---

## Critical Anti-Patterns (Do Not Copy)

These patterns appear in the current codebase and are the specific things Phase 58 is fixing — do NOT propagate them:

1. **`onClick` on `<th>` (lines 147, 113 in MatchTable/TournamentTable)** — mouse-only; not Tab-accessible. Phase 58 moves onClick to the inner `<button>`.

2. **`className={getCanSort() ? 'cursor-pointer ...' : ''}` on `<th>` (lines 146, 112)** — the `cursor-pointer` moves to the `<button>`; `hover:text-foreground` stays on `<th>` (or moves to button — both produce same visible result).

3. **`flexRender(...)` + sort indicator directly in `<th>` without a `<button>` wrapper (lines 149–156, 115–122)** — replaced by the `<button>` wrapping in `SortableHeader`.

4. **Plain `<TableHead>` with no sort interactivity in PlayerTable (lines 48–51)** — replaced by `<SortableHeader>` which handles the `getCanSort() === false` branch (returns plain th).

---

## Metadata

**Analog search scope:** `frontend/src/components/ui/`, `frontend/src/features/match/`, `frontend/src/features/tournament/`, `frontend/src/features/roster/`, `frontend/src/features/player-detail/`
**Files scanned:** 7 source files + 2 test files
**Pattern extraction date:** 2026-06-30
