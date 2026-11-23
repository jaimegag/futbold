# Phase 141: Mobile Stats Sort - Pattern Map

**Mapped:** 2026-11-23
**Files analyzed:** 2 modified (plus 1 verify-only guard)
**Analogs found:** 2 / 2 (all frontend, no backend, no migration, no new file)

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---------------|------|-----------|----------------|---------------|
| `frontend/src/features/stats/AggregateStatsTable.tsx` | component | transform (client-side sort state) | itself (`sorting` state, lines 90-105); Select usage: `features/match/MatchEventTable.tsx:100-125`; nulls-last: `features/match/MatchTable.tsx:80-86` | exact (self) + role-match |
| `frontend/src/features/stats/AggregateStatsTable.test.tsx` | test | request-response (render + events) | itself (lines 1-60); Radix Select driving: `features/tournament/TournamentForm.test.tsx:28-75` | exact + role-match |
| `frontend/src/features/roster/PlayerTable.test.tsx` (~575) | test | verify-only, DO NOT EDIT | n/a | n/a |

`StatsPage.tsx` / `StatsPage.test.tsx`: no change required (already passes `showMinPerGame`/`showPctMinutes={tab === 'by-tournament'}`, no `key`; D-05 handled inside `AggregateStatsTable`). Optionally add one tab-switch test in `StatsPage.test.tsx`, or cover D-05 via `rerender` in `AggregateStatsTable.test.tsx`.

## Pattern Assignments

### `AggregateStatsTable.tsx` (component, shared sort state)

**Analog:** itself, plus MatchEventTable (Select) and MatchTable (null sorting).

**Existing sort state and table instance** (lines 90-105). Extend this, do not add a second state (D-02):
```tsx
const [sorting, setSorting] = useState<SortingState>([{ id: 'goals', desc: true }]);
const columns = useMemo(() => getColumns(showMinPerGame ?? false, showPctMinutes ?? false), [showMinPerGame, showPctMinutes]);
const table = useReactTable({
  data, columns,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  state: { sorting },
  onSortingChange: setSorting,
});
const rows = table.getRowModel().rows;
const isEmpty = rows.length === 0;
```
Add to the options: `enableSortingRemoval: false` (D-01) and `enableMultiSort: false` (UI-SPEC recommendation). Neither option is used anywhere else in the app (grep: no `enableSortingRemoval` or `enableMultiSort` hits, only a comment in `PlayerTable.test.tsx:575`). Both are table-level options. Pass them in the `useReactTable` call only here, so `PlayerTable` keeps its default cycle.

**Natural first direction (D-03).** Player asc, numerics desc. Pattern for explicit per-column direction: `MatchTable.tsx:80-86` uses `sortDescFirst: true`. Add `sortDescFirst: false` on `playerName` and `sortDescFirst: true` on the numeric accessors. TanStack's auto pick keys off the first data row's value, and `roster/columns.tsx:152-158` comments that a null first row flips it, so set it explicitly. Then the select handler can call `column.toggleSorting(undefined)` semantics, or just compute `desc = id !== 'playerName'` and `setSorting([{ id, desc }])`. Re-selecting the same column is a no-op. Guard `if (id === sorting[0]?.id) return`.

**Nulls-last (D-06), two existing analogs.**

1. `features/match/MatchTable.tsx:78-86` (simplest, map null to undefined):
```tsx
columnHelper.accessor(
  (row) => row.matchDate != null ? row.matchDate : undefined,
  { id: 'matchDate', header: 'Date', sortDescFirst: true, sortUndefined: 'last',
    cell: ({ getValue }) => formatMatchDate(getValue() ?? null) }
)
```
For `minPerGame` / `pctMinutes` this needs `id: 'minPerGame'` / `'pctMinutes'` and `sortUndefined: 'last'`. TanStack's `sortUndefined: 'last'` keeps undefined last in both directions.

2. `features/roster/columns.tsx:35-47` `nullsLastSortingFn(columnId, desc)` (custom sortingFn that needs the live direction passed in; heavier). Prefer analog 1. The current `cell` uses `info.getValue()`, so with the undefined mapping `v != null` still yields `—`.

**Select usage analog** (`features/match/MatchEventTable.tsx:9-15, 100-103`; plain controlled Select, no react-hook-form):
```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
...
<Select value={selectValue} onValueChange={handleValueChange} disabled={disabled}>
  <SelectTrigger className={fullWidth ? 'w-full text-xs' : 'w-40 text-xs'}>
    <SelectValue placeholder={placeholder ?? 'Select player'} />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value={...}>...</SelectItem>
  </SelectContent>
</Select>
```
Closest "full-width select inside a mobile card" precedent (`fullWidth` comment at line 84: cards need full-width controls). For this phase: `className="w-full bg-white"` on the trigger, a `<span className="text-muted-foreground">Sort by</span>` before `<SelectValue />` with `font-medium` (UI-SPEC). `SelectTrigger` (`components/ui/select.tsx:27-50`) is `data-[size=default]:h-9`, `flex w-fit`, and `*:data-[slot=select-value]:line-clamp-1`. Do not add `truncate` to it (CLAUDE.md: inert on `<button>`).

**Options derived from visible columns** (Claude's Discretion; avoids drift): `table.getAllLeafColumns()` gives each column's `id` and `columnDef.header`. The headers are plain strings (`'Player'`, `'Games'`, ..., `'% Min'`), so `columns.map(c => ({ id, label: c.columnDef.header as string }))` is safe. Alternative: hand-list and drift-guard in a test against `screen.getAllByRole('columnheader')`. Option value is the column id (`playerName`, `appearances`, `goals`, `assists`, `minutesPlayed`, `minPerGame`, `pctMinutes`).

**Direction button.** `Button` from `@/components/ui/button` (`variant="outline" size="icon"`), lucide `ArrowUp`/`ArrowDown` with `aria-hidden`, state-dependent `aria-label` per UI-SPEC. Flip: `setSorting([{ id: current.id, desc: !current.desc }])`.

**D-05 reset without a one-render flash.** No existing analog. Derive during render instead of an effect:
```tsx
const visibleIds = new Set(columns.map(c => (c as {accessorKey?: string; id?: string}).accessorKey ?? ...));
const sortValid = sorting.every(s => visibleIds.has(s.id));
const effectiveSorting = sortValid ? sorting : DEFAULT_SORTING; // [{ id:'goals', desc:true }]
// state: { sorting: effectiveSorting }
// plus setSorting(DEFAULT_SORTING) in an effect or a "set state during render" guard so it is not remembered (D-05)
```
Simplest correct pair: compute `effectiveSorting` for the table `state`, and commit the reset with React's set-state-during-render guard (`if (!sortValid) setSorting(DEFAULT_SORTING)`), so returning to by-tournament does not restore Min/Game. A `useEffect` alone gives one wrong-order render (the TanStack table would see a missing column id, which is also not guaranteed to be safe). The `columns` memo (line 93) already depends on the two flags.

**Card tile 4 (D-04).** Existing tile (lines 156-159):
```tsx
<div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
  <span className="block text-[15px] tabular-nums font-medium">{stat.minutesPlayed}</span>
  <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">Mins</span>
</div>
```
Make value and label depend on `sorting[0]?.id`: `minPerGame` gives `Min/Game` with `v != null ? v.toFixed(1) : '—'`, `pctMinutes` gives `% Min` with `` `${v.toFixed(1)}%` ``, else `Mins`/`minutesPlayed`. Extract the two formatters currently inline in `getColumns` (lines 69-72, 80-83) into shared module-level `formatMinPerGame(v)` / `formatPctMinutes(v)` and use them in both the column cells and the tile (UI-SPEC: one formatter). Update the IN-02 comment at lines 139-142.

**Control row placement and structure** (UI-SPEC). First child of the `md:hidden` region, above `data-testid="stats-cards"` (line 116). That div is currently the `md:hidden` region itself, so either wrap both in a fragment or place the control row as a sibling `<div className="md:hidden flex items-center gap-2 mb-2" data-testid="stats-sort-controls">`. Render only when `!isEmpty`. Include `<span role="status" className="sr-only">Sorted by {label}, {ascending|descending}</span>`.

**Imports to add:** `Select*` from `@/components/ui/select`, `Button` from `@/components/ui/button`, `ArrowUp, ArrowDown` from `lucide-react`. Path alias `@/` as in lines 9-11.

---

### `AggregateStatsTable.test.tsx` (test)

**Analog:** itself for structure and sort assertions; `TournamentForm.test.tsx` for Radix Select in jsdom.

**Existing fixtures/assertions to reuse** (lines 1-40): `makeStat(...)`, `data`, `screen.getAllByRole('columnheader')`, `h.getAttribute('aria-sort')`, `render(<AggregateStatsTable data={data} onRowClick={vi.fn()} />)`, and `within(screen.getByTestId('stats-cards'))`. Existing "toggles aria-sort" test (line 33-40) expects Player `none` then `ascending` after one click, which still holds under D-01 (removal is only affected on the third click).

**Radix Select in jsdom, copy exactly** (`features/tournament/TournamentForm.test.tsx:31-36, 49-73`):
```tsx
beforeEach(() => {
  // jsdom does not implement these; Radix Select's pointer-based open/scroll handling needs them stubbed
  Element.prototype.hasPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});
...
const trigger = screen.getAllByRole('combobox')[0];
fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
fireEvent.click(trigger);
const opt = await screen.findByRole('option', { name: 'Assists' });
fireEvent.pointerUp(opt);
fireEvent.click(opt);
```
Select the trigger by `within(screen.getByTestId('stats-sort-controls')).getByRole('combobox')` (accessible name "Sort by Goals").

**Tests to add (map to STAT-25/26/27, D-01..D-06):** options equal the visible desktop headers with/without `showMinPerGame`/`showPctMinutes`; direction button flips `aria-label`, icon and card order, and the desktop `aria-sort` follows; picking Player gives ascending and picking Goals descending (D-03), and re-select is a no-op; third header click on the sorted column still has `aria-sort` of ascending or descending, never `none` (D-01); tile 4 swap for Min/Game and `% Min`, with `—` for null; nulls last in both directions; `rerender` with the flags turned off while sorted by Min/Game resets to Goals desc, and flipping them on again does not restore it (D-05); control row has `md:hidden` class, and is absent when `data={[]}`. Structural assertions (identity first, class last) per the D-12 comment at lines 42-45. Red-check each regression test against the unfixed component (memory: regression-test-red-check).

---

### `PlayerTable.test.tsx:575` (verify-only)
Third header click removes sort via TanStack default cycle. Must stay green and unedited: D-01 is set on the `AggregateStatsTable` `useReactTable` call only, never in `BrandTable` or a shared helper.

## Shared Patterns

### Radix Select / jsdom stubs
**Source:** `features/tournament/TournamentForm.test.tsx:31-36` (also `MatchDetailPage.test.tsx`, `PlayerDetailPage.test.tsx`, `ImportDialog.test.tsx` use the same stub trio). Apply to every new test that opens the Select.

### Frontend gate (CLAUDE.md)
Run `cd frontend && npm run lint && npm run test` and `npm run build`. Per memory, full `vitest run` is flaky under parallelism here: use `--no-file-parallelism` or per-feature isolation. Real-browser pass at 390px and 360px (never 320px), plus a resize across `md`.

## No Analog Found

| Concern | Reason |
|---------|--------|
| `enableSortingRemoval: false`, `enableMultiSort: false` | Not used anywhere in `frontend/src` yet; take from the TanStack v8 table options. |
| D-05 derived-valid-sort reset | No existing "reset state when its column disappears" pattern; use the derive-during-render approach above. |
| Labelled Select above a list | No exact precedent; closest are `MatchEventTable.tsx` PlayerSelect (full-width in cards) and the `MultiSelectDropdown` filters directly above this control (same 36px height, `components/ui/multi-select-dropdown.tsx`). |

## Metadata

**Analog search scope:** `frontend/src/features/{stats,match,roster,tournament}`, `frontend/src/components/ui`
**Files scanned:** about 12 (all tracked source; `git ls-files` confirmed for `AggregateStatsTable.tsx`)
**Pattern extraction date:** 2026-11-23
