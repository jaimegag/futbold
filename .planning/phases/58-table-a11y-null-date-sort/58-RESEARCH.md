# Phase 58: Table A11Y & Null-Date Sort — Research

**Researched:** 2026-06-30
**Domain:** TanStack Table v8 sort internals, WAI-ARIA sortable table headers, vitest + RTL testing
**Confidence:** HIGH (all critical findings verified against installed source)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** One shared `SortableHeader` component encapsulates keyboard + `aria-sort` behavior, reused across all three tables. No inline duplication.
- **D-02:** `<button>` wrapping header label inside `<th aria-sort=...>` (WAI-ARIA pattern). Native button provides Tab focus + Enter/Space for free. Uses shadcn focus-visible ring. No visual change for mouse users.
- **D-03:** `aria-sort` on `<th>`, values `ascending` / `descending` / `none`. Non-sortable columns get no `aria-sort` and no button.
- **D-04:** Preserve existing ` ↑`/` ↓` visual sort indicator (text suffix).
- **D-05:** Apply SortableHeader to MatchTable, TournamentTable, PlayerTable. ImportPreviewTable excluded (static headers verified).
- **D-06:** Null/missing-date rows last in BOTH asc and desc, reusable null-last comparator on `matchDate` (MatchTable) and `startDate` (TournamentTable) only.
- **D-07 (landmine):** TanStack v8 inverts custom `sortingFn` return on desc. Implementation must be direction-immune. Researcher must confirm mechanism. See finding below.

### Claude's Discretion
- Exact name/file location of shared component (`SortableHeader` vs a sortable `TableHead` wrapper).
- Precise button styling to match current header text, as long as shadcn focus ring is visible and labels are unchanged.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| A11Y-01 | Sortable table headers keyboard-operable (Tab, Enter/Space toggle, aria-sort) | WAI-ARIA button-in-th pattern confirmed; native button provides Tab+Enter/Space; TanStack column API already provides getToggleSortingHandler()/getIsSorted() |
| SORT-01 | Null-date rows always sort last on /matches and /tournaments regardless of direction | sortUndefined:'last' confirmed direction-immune in installed source; recipe: accessorFn null→undefined + sortUndefined:'last' |
</phase_requirements>

---

## Summary

Phase 58 is a pure-frontend accessibility and correctness fix with no new packages, no backend changes, and no visual redesign. The research verified two implementation questions against the installed TanStack Table source:

**D-07 (null-last sorting):** `sortUndefined: 'last'` in @tanstack/table-core 8.21.3 exits the sort comparator via an **early `return`** before the desc-inversion multiplication (`sortInt *= -1`). This makes it unconditionally direction-immune. A custom `sortingFn` does NOT have this property — its return value IS multiplied by -1 on descending sort, which would flip nulls to the top. The required recipe is: `accessorFn` that converts `null → undefined` (because `sortUndefined` checks `=== undefined`, not `== null`) combined with `sortUndefined: 'last'` on the column definition.

**WAI-ARIA header pattern:** `aria-sort` on the `<th>`, `<button>` inside for keyboard access. TanStack's `getIsSorted()` returns `'asc'`, `'desc'`, or `false` — map directly to `'ascending'`, `'descending'`, `'none'`. Non-sortable columns (`getCanSort() === false`) get no attribute and no button.

**Testing:** No `@testing-library/user-event` is installed and jsdom's `fireEvent.keyDown` does not auto-trigger a button's click handler. The recommended approach: assert the sortable header **contains a button element** (guarantees native Tab focus + Enter/Space), and use `fireEvent.click(button)` to simulate sort toggles. `aria-sort` assertions use `.getAttribute('aria-sort')` with standard vitest `.toBe()`.

**Primary recommendation:** Use `accessorFn: (row) => row.startDate ?? undefined` (or `row.matchDate != null ? row.matchDate : undefined`) + `sortUndefined: 'last'` on each date column. Do NOT use a custom `sortingFn` for null handling — it will flip on desc.

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Keyboard focus on sort headers | Browser / Client | — | DOM focus, Tab order, button semantics — all client-side HTML |
| aria-sort state | Browser / Client | — | Attribute derived from TanStack sort state, rendered by React |
| Sort state management | Browser / Client | — | TanStack Table's useState<SortingState> in each table component |
| Null-last comparator logic | Browser / Client | — | Column definition option evaluated by TanStack's getSortedRowModel |
| Data fetching | API / Backend | — | Unchanged; matches/tournaments already fetched; no backend changes |

---

## Standard Stack

No new packages are installed. This phase uses libraries already present in `frontend/`.

### Core (already installed — no new installs)
| Library | Installed Version | Purpose | Role in this phase |
|---------|------------------|---------|-------------------|
| @tanstack/react-table | 8.21.3 (exact) | Table engine | Provides `sortUndefined`, `getIsSorted()`, `getCanSort()`, `getToggleSortingHandler()` |
| @testing-library/react | 16.3.2 | Component testing | `render`, `screen`, `fireEvent` for a11y + sort tests |
| vitest | 4.0.18 | Test runner | `describe`, `it`, `expect`, `vi.fn()` |

**No new packages.** The Package Legitimacy Audit section is omitted — zero installs this phase.

---

## Architecture Patterns

### System Architecture Diagram

```
[User: Tab key / Enter / Space / Mouse click]
       |
       v
[SortableHeader <button> onClick]
       |
       v
[header.column.getToggleSortingHandler()]   ← TanStack column API
       |
       v
[table's setSorting() / SortingState update]
       |
       v
[getSortedRowModel() re-evaluates]
       |
       +---> [sortUndefined: 'last' check]  ← per column def
       |         |  value === undefined?
       |         +--  YES → early return (direction-immune)
       |         +--  NO  → call sortingFn → apply desc inversion
       |
       v
[Sorted rows render]

[aria-sort on <th>] ← derived from getIsSorted() in SortableHeader render
```

### Recommended Project Structure

```
frontend/src/
├── components/
│   └── SortableHeader.tsx          ← new shared component (D-01)
├── features/
│   ├── match/
│   │   ├── MatchTable.tsx          ← wire SortableHeader + null-last matchDate
│   │   └── MatchTable.test.tsx     ← extend: aria-sort + null-date sort tests
│   ├── tournament/
│   │   ├── TournamentTable.tsx     ← wire SortableHeader + null-last startDate
│   │   └── TournamentTable.test.tsx ← extend: aria-sort + null-date sort tests
│   └── roster/
│       ├── PlayerTable.tsx         ← wire SortableHeader (no date columns)
│       └── PlayerTable.test.tsx    ← NEW: basic sort + aria-sort tests
```

### Pattern 1: SortableHeader Component Shape

**What:** A component that renders a complete `<th>` for a TanStack header. Sortable columns get a `<button>` child and `aria-sort` attribute; non-sortable columns get plain content.

**Interface:** Receives the full TanStack `header` object (type `Header<TData, unknown>` from `@tanstack/react-table`). Wraps `TableHead` from `@/components/ui/table`.

**Exact element structure (from UI-SPEC.md — locked):**
```tsx
// Source: 58-UI-SPEC.md component contract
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

Usage in each table's header group render:
```tsx
// replaces the current headerGroup.headers.map(...) block
{table.getHeaderGroups().map(headerGroup => (
  <TableRow key={headerGroup.id}>
    {headerGroup.headers.map(header => (
      <SortableHeader key={header.id} header={header} />
    ))}
  </TableRow>
))}
```

### Pattern 2: Null-Last Date Column Definition

**What:** Column definition that ensures null/undefined dates sort last in both directions.

**Why the recipe works (VERIFIED from installed source `@tanstack/table-core/build/umd/index.development.js` lines 3482–3505):**

The sort comparator in `getSortedRowModel` checks `sortUndefined` BEFORE the desc-inversion block:
```javascript
// Lines 3482–3492: sortUndefined check — runs first
if (sortUndefined) {
  const aUndefined = aValue === undefined;   // strict === undefined, NOT == null
  const bUndefined = bValue === undefined;
  if (aUndefined || bUndefined) {
    if (sortUndefined === 'last') return aUndefined ? 1 : -1;  // EARLY RETURN
    // ... numeric path sets sortInt (NOT an early return)
  }
}
// Lines 3498–3505: desc inversion — only reached when sortUndefined was NOT 'first'/'last'
if (sortInt !== 0) {
  if (isDesc) { sortInt *= -1; }  // never reached for sortUndefined: 'last'
  return sortInt;
}
```

`'last'` exits the comparator function immediately, bypassing the `isDesc` multiplication. **This is the only safe option for "always last in both directions."**

**Critical pitfall:** `aValue === undefined` is strict equality. A `null` value is NOT caught. Accessor must convert `null → undefined`.

**Recipe for `startDate: string | null` (TournamentTable):**
```typescript
// Source: verified against installed @tanstack/table-core 8.21.3
columnHelper.accessor(
  (row) => row.startDate ?? undefined,   // null → undefined; string → string
  {
    id: 'startDate',
    header: 'Start Date',
    sortUndefined: 'last',               // TypeScript: false | -1 | 1 | 'first' | 'last'
    cell: ({ getValue }) => {
      const v = getValue();
      return v ? format(parseISO(v), 'MMM d, yyyy') : '—';
    },
  }
)
```

**Recipe for `matchDate: string` (MatchTable — TypeScript non-null but null at runtime):**
```typescript
columnHelper.accessor(
  (row) => row.matchDate != null ? row.matchDate : undefined,  // runtime null guard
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
)
```

Note: TypeScript types `matchDate: string` (non-null) in `Match` but the existing cell renderer has a try/catch fallback, indicating null arrives at runtime. The `!= null` guard handles both null and undefined defensively without changing the TypeScript type of the accessor's return (TypeScript sees `string`, runtime correctly returns `undefined` for null).

### Pattern 3: PlayerTable Header Wiring

PlayerTable currently has **no** `onClick`, `cursor-pointer`, or sort indicators on headers — Phase 49 only touched MatchTable and TournamentTable. The SortableHeader refactor adds this:

```typescript
// Before (PlayerTable.tsx ~L47-51):
{headerGroup.headers.map(header => (
  <TableHead key={header.id}>
    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
  </TableHead>
))}

// After: same as Match/Tournament
{table.getHeaderGroups().map(headerGroup => (
  <TableRow key={headerGroup.id}>
    {headerGroup.headers.map(header => (
      <SortableHeader key={header.id} header={header} />
    ))}
  </TableRow>
))}
```

PlayerTable sortable columns (auto-detected via `!!column.accessorFn`):
- `jerseyNumber` (accessorKey) → sortable, gets button + aria-sort
- `name` (accessorKey) → sortable, gets button + aria-sort
- `positions` (accessorKey) → sortable, gets button + aria-sort
- `photo` (display id, no accessorFn) → NOT sortable, plain th
- `actions` (display id, no accessorFn) → NOT sortable, plain th

The sorting machinery is already wired in PlayerTable (`getSortedRowModel()`, `state: { sorting }`, `onSortingChange`). Only the header UI was missing.

### Anti-Patterns to Avoid

- **Using a custom `sortingFn` for null handling:** `sortingFn` return values ARE multiplied by -1 on descending sort. A comparator that returns `+1` for null vs non-null will flip to `-1` (null-first) in desc mode. [VERIFIED: source line 3500]
- **Using `sortUndefined: 1` or `-1` (numeric):** These set `sortInt` (not an early return), so they go through desc inversion. `sortUndefined: 1` (the DEFAULT) means undefined sorts LAST in asc but FIRST in desc. Never use numeric sortUndefined for "always last" requirement.
- **Using `sortUndefined: false`:** Passes undefined to the sortingFn, which cannot distinguish null-last vs null-first without itself being direction-aware.
- **Putting `aria-sort` on the button:** ARIA spec requires `aria-sort` on the `th` element (role `columnheader`), not on the button child. [ASSUMED — WAI-ARIA 1.1 spec, not re-verified this session, but matches UI-SPEC contract]
- **Setting `aria-sort="none"` on non-sortable columns:** ARIA spec: only columns where sorting IS possible should have `aria-sort`. Non-sortable columns should have no `aria-sort` attribute at all.
- **Checking `== null` in accessorFn:** The `sortUndefined` check uses `=== undefined`. Only `undefined` (not `null`) triggers it. The accessor MUST convert null to undefined explicitly.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Null-position sort logic | Custom sort comparator with direction argument | `sortUndefined: 'last'` column option | The only direction-immune option; custom comparators go through desc inversion |
| Keyboard handler for button | `onKeyDown` checking key === 'Enter' | Native `<button>` element | Native button fires click on Enter/Space in all browsers; no handler needed |
| Focus ring | Custom `outline` or `box-shadow` CSS | `focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:border-ring` | Exact same classes used by shadcn buttonVariants (button.tsx line 8); consistent with all other interactive elements |

**Key insight:** The only part that requires non-standard implementation is the null→undefined accessor conversion. Everything else — keyboard access, focus ring, sort toggle — is either a browser native or a single TanStack column option.

---

## Common Pitfalls

### Pitfall 1: null is not undefined (D-07 Landmine)

**What goes wrong:** Developer adds `sortUndefined: 'last'` to the column but leaves the accessor returning `null` for missing dates. The null-date rows still flip to the top on descending sort.

**Why it happens:** `sortUndefined` checks `aValue === undefined` (strict equality, line 3485 in installed source). `null === undefined` is `false` in JavaScript. The sortUndefined block is skipped for null values, which then flow into `sortingFn`. Most string comparators place `null` before or after the string values based on coercion, and that comparison result DOES go through desc inversion.

**How to avoid:** Use `accessorFn` that converts null → undefined: `(row) => row.startDate ?? undefined` for nullable fields.

**Warning signs:** All tests pass in ascending sort but null-date rows appear at the TOP in descending sort.

### Pitfall 2: Choosing `sortUndefined: -1` instead of `'last'`

**What goes wrong:** In ascending sort, `-1` makes undefined sort before non-undefined (i.e., first, not last). In descending sort, `sortInt = -1` goes through `*= -1` becoming `+1`, making undefined sort last. This is the opposite of what you want in asc — null-date rows appear FIRST in ascending order.

**Why it happens:** Confusion between "negative comparator means less than" and "sortUndefined semantic". The numeric `sortUndefined` values don't have a "last in both directions" mode.

**How to avoid:** Always use `sortUndefined: 'last'` (string literal) for "always last". Never use numeric values for this requirement.

### Pitfall 3: `getToggleSortingHandler()` on the `<th>` AND the `<button>`

**What goes wrong:** If the onClick remains on the `<th>` AND is also added to the `<button>`, a mouse click fires the handler twice (bubbling) — toggling twice and landing on the same direction as before.

**Why it happens:** Refactoring oversight — the handler is moved from `<th>` to `<button>` but the old `<th>` onClick is not removed.

**How to avoid:** Remove `onClick` from the `<th>` entirely when adding the SortableHeader button. The button's click propagates up naturally; no duplicate handler.

### Pitfall 4: aria-sort value `"none"` vs attribute absence

**What goes wrong:** Non-sortable columns (Actions header) get `aria-sort="none"`, which tells assistive tech "this column is sortable but currently not sorted" — a false claim.

**Why it happens:** Applying `aria-sort` to all headers uniformly rather than conditionally on `getCanSort()`.

**How to avoid:** `SortableHeader` only sets `aria-sort` on the `<th>` when `getCanSort() === true`. Non-sortable columns render a plain `<th>` with no `aria-sort` attribute.

### Pitfall 5: jsdom fireEvent.keyDown does not trigger button click

**What goes wrong:** Test asserts `fireEvent.keyDown(button, { key: 'Enter' })` and then checks `aria-sort` changed — but it doesn't, because jsdom doesn't simulate the browser's native Enter→click conversion on button elements.

**Why it happens:** jsdom's button event model doesn't include the implicit click-on-Enter/Space behavior that real browsers implement.

**How to avoid:** Test keyboard accessibility by asserting the element IS a `<button>` (guarantees Tab focus + browser-native Enter/Space). Test the sorting behavior itself with `fireEvent.click(button)`. Do not use `fireEvent.keyDown` to test button activation.

---

## Code Examples

### Full D-07 Recipe: startDate null-last column

```typescript
// Source: pattern verified against installed @tanstack/table-core 8.21.3
// File: frontend/src/features/tournament/TournamentTable.tsx

columnHelper.accessor(
  (row) => row.startDate ?? undefined,   // null coalesces to undefined
  {
    id: 'startDate',
    header: 'Start Date',
    sortUndefined: 'last',               // direction-immune (early return in comparator)
    cell: ({ getValue }) => {
      const v = getValue();
      return v ? format(parseISO(v), 'MMM d, yyyy') : '—';
    },
  }
)
```

### sortUndefined TypeScript type (from installed .d.ts)

```typescript
// Source: /node_modules/@tanstack/table-core/build/lib/features/RowSorting.d.ts line 62
sortUndefined?: false | -1 | 1 | 'first' | 'last';
// Default (from getDefaultColumnDef): 1
```

### Test: aria-sort reflects TanStack sort state

```typescript
// Source: pattern; uses @testing-library/react fireEvent (no user-event)
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

it('date header has aria-sort="descending" by default and "ascending" after click', () => {
  render(
    <MemoryRouter>
      <TournamentTable tournaments={[makeTournament(...)]} onEdit={vi.fn()} onDelete={vi.fn()} />
    </MemoryRouter>
  );

  const headers = screen.getAllByRole('columnheader');
  const dateHeader = headers.find(h => h.textContent?.match(/Start Date/));
  expect(dateHeader?.getAttribute('aria-sort')).toBe('descending'); // default state

  const sortButton = dateHeader?.querySelector('button');
  expect(sortButton).toBeTruthy(); // button exists → Tab-focusable

  fireEvent.click(sortButton!);
  // Re-query after re-render:
  const headersAfter = screen.getAllByRole('columnheader');
  const dateHeaderAfter = headersAfter.find(h => h.textContent?.match(/Start Date/));
  expect(dateHeaderAfter?.getAttribute('aria-sort')).toBe('ascending');
});
```

### Test: null-date rows sort last in BOTH asc and desc

```typescript
// Source: pattern for SORT-01 D-07 assertion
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

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `onClick` on `<th>` (mouse only) | `<button>` inside `<th>` | Phase 58 | Tab + Enter/Space + focus ring |
| No `aria-sort` | `aria-sort` on `<th>` | Phase 58 | Screen readers announce sort state |
| Default `sortUndefined: 1` | `sortUndefined: 'last'` per date column | Phase 58 | Null dates deterministically last in both directions |

**Prior art (Phase 49 — Default Date-Descending Table Sort):**
Phase 49 established the header pattern now in use: `className={getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}`, `onClick={getToggleSortingHandler()}`, ` ↑`/` ↓` via `getIsSorted()`. Phase 58 wraps this SAME pattern inside `SortableHeader` (adds button + aria-sort, moves onClick from th to button) — it does not change the visual or sort behavior for mouse users. Phase 49 also created `MatchTable.test.tsx` and `TournamentTable.test.tsx` with the row-order assertion pattern that Phase 58 tests extend.

**Note:** Phase 49 did NOT touch PlayerTable. PlayerTable's header row currently has NO `onClick`, NO `cursor-pointer`, and NO sort indicators — the sorting machinery is wired but headers were never made interactive. Phase 58 is the first time PlayerTable gets interactive sort headers.

---

## Open Questions (RESOLVED)

1. **`matchDate: string` nullability**
   - What we know: TypeScript types `matchDate` as `string` (non-null) in `Match`; existing cell renderer has try/catch suggesting null arrives at runtime
   - What's unclear: Does the backend ever actually send null for `matchDate`, or is the try/catch purely defensive?
   - RESOLVED: Apply the null-last recipe to `matchDate` defensively regardless — zero cost, prevents future breakage if the field ever becomes nullable. (Implemented in 58-02 Task 1.)

2. **`positions` column sorting in PlayerTable**
   - What we know: `positions` column uses `accessorKey: 'positions'` which returns `string[]`; TanStack's 'auto' sortingFn will use alphanumeric on array stringification — gives weird but non-crashing results
   - What's unclear: Should positions sorting be disabled (`enableSorting: false`)?
   - RESOLVED: Leave as-is (pre-existing behavior) — Phase 58 scope is a11y fix, not UX improvement. A future phase can address this. (Noted in 58-03 objective.)

---

## Environment Availability

Step 2.6: SKIPPED — phase is purely frontend code changes with no external tools, services, or CLIs beyond the existing frontend development environment.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 + @testing-library/react 16.3.2 |
| Config file | `frontend/vitest.config.ts` (`environment: 'jsdom'`, `globals: true`, no setupFiles) |
| Quick run command | `cd frontend && npm run test` (runs `vitest run` — all tests, one-shot) |
| Full suite command | `cd frontend && npm run lint && npm run test && npm run build` |

**Note:** `@testing-library/jest-dom` is installed (v6.9.1) but NOT configured in setupFiles. Existing tests use `.toBeDefined()` (vitest built-in), not jest-dom extended matchers (`.toBeInTheDocument()`). New tests must follow the same pattern: standard vitest matchers + direct `.getAttribute()` for DOM assertions.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| A11Y-01 | Sortable column header contains a `<button>` element | unit | `cd frontend && npm run test` | ❌ Wave 0 — extend MatchTable.test.tsx, TournamentTable.test.tsx; create PlayerTable.test.tsx |
| A11Y-01 | `aria-sort="descending"` on date th by default | unit | `cd frontend && npm run test` | ❌ Wave 0 |
| A11Y-01 | `aria-sort` updates to `"ascending"` after click | unit | `cd frontend && npm run test` | ❌ Wave 0 |
| A11Y-01 | Non-sortable column header (Actions) has no `aria-sort` | unit | `cd frontend && npm run test` | ❌ Wave 0 |
| SORT-01 | Null-date tournament sorts last in descending (default) | unit | `cd frontend && npm run test` | ❌ Wave 0 |
| SORT-01 | Null-date tournament sorts last in ascending (after click) | unit | `cd frontend && npm run test` | ❌ Wave 0 |
| SORT-01 | Null-date match sorts last in descending (default) | unit | `cd frontend && npm run test` | ❌ Wave 0 |
| SORT-01 | Null-date match sorts last in ascending (after click) | unit | `cd frontend && npm run test` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `cd frontend && npm run test` (full vitest suite — fast, ~2s)
- **Per wave merge:** `cd frontend && npm run lint && npm run test && npm run build`
- **Phase gate:** Full suite green before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] `frontend/src/features/roster/PlayerTable.test.tsx` — NEW FILE (no existing PlayerTable tests)
- [ ] Extend `frontend/src/features/match/MatchTable.test.tsx` — add aria-sort + null-date sort tests (file exists, tests pass)
- [ ] Extend `frontend/src/features/tournament/TournamentTable.test.tsx` — add aria-sort + null-date sort tests (file exists, tests pass)

*(No framework install needed — vitest + RTL already installed and configured.)*

---

## Security Domain

This phase has no security-relevant changes: no authentication, no input handling, no data persistence, no network calls, no cryptography. All changes are client-side DOM attribute additions and TanStack column option additions.

ASVS coverage: Not applicable for this phase scope.

---

## Project Constraints (from CLAUDE.md)

The following CLAUDE.md directives apply to this phase:

| Directive | Applies To |
|-----------|-----------|
| Frontend test gate: `cd frontend && npm run lint && npm run test && npm run build` MUST be green before completion | All plans touching frontend/ |
| No `@testing-library/user-event` installed — use `fireEvent` | Test authoring |
| shadcn/ui new-york style, slate base, Tailwind v4 | SortableHeader styling |
| Focus ring: `focus-visible:ring-ring/50` token only — no custom colors | SortableHeader button classes |
| No Maven wrapper — use `mvn` directly (no backend changes this phase, N/A) | Backend N/A |
| CI test-frontend job gates Railway auto-deploy on `npm run test` | Verification |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `aria-sort` on `<th>` (not button) is WAI-ARIA 1.1 spec requirement | WAI-ARIA header pattern | Wrong element placement; screen readers may not announce sort state correctly. Low risk — confirmed by UI-SPEC contract which was independently produced. |
| A2 | matchDate can be null at runtime (backend returns null despite TypeScript `string` type) | Null-Last Recipe | If matchDate is never null at runtime, the null guard is harmless dead code — no breakage |

**All critical implementation claims (sortUndefined behavior, exact source line references, installed versions) are VERIFIED against the installed node_modules source.**

---

## Sources

### Primary (HIGH confidence — verified against installed source)
- `@tanstack/table-core/build/umd/index.development.js` lines 3482–3505 — sortUndefined 'last' early return, confirmed direction-immune in @tanstack/table-core 8.21.3
- `@tanstack/table-core/build/lib/features/RowSorting.js` — default `sortUndefined: 1`, `getCanSort()`, `getToggleSortingHandler()`
- `@tanstack/table-core/build/lib/features/RowSorting.d.ts` line 62 — TypeScript type: `false | -1 | 1 | 'first' | 'last'`
- `frontend/src/features/match/MatchTable.tsx` — exact current header render block, matchDate column def, default sort state
- `frontend/src/features/tournament/TournamentTable.tsx` — exact current header render block, startDate column def, default sort state
- `frontend/src/features/roster/PlayerTable.tsx` + `columns.tsx` — confirmed no onClick on headers, sortable columns list
- `frontend/src/components/ui/table.tsx` — TableHead primitive classes
- `frontend/src/components/ui/button.tsx` line 8 — exact focus-visible ring classes: `focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]`
- `frontend/src/types/match.ts` — `matchDate: string` (non-null type)
- `frontend/src/types/tournament.ts` — `startDate: string | null` (nullable)
- `frontend/package.json` — `@tanstack/react-table: "^8.21.3"`, no `@testing-library/user-event`
- `frontend/vitest.config.ts` — `environment: 'jsdom'`, `globals: true`, `setupFiles: []`
- `frontend/src/features/match/MatchTable.test.tsx` — existing test pattern (MemoryRouter, vi.fn, toBeDefined)
- `frontend/src/features/tournament/TournamentTable.test.tsx` — existing test pattern
- `.planning/milestones/v2.9-phases/49-default-date-descending-table-sort/` — Phase 49 CONTEXT + SUMMARY (prior art)

### Secondary (MEDIUM confidence — from project documents, independently verified by code reading)
- `58-UI-SPEC.md` — button class contract, aria-sort semantics table, file scope table

---

## Metadata

**Confidence breakdown:**
- D-07 sortUndefined behavior: HIGH — read exact source lines in installed build; early return on line 3489 bypasses line 3500
- WAI-ARIA aria-sort pattern: MEDIUM/HIGH — locked by UI-SPEC; `[ASSUMED]` for exact spec wording but consistent with universal practice
- Testing approach: HIGH — verified no user-event installed; verified jsdom behavior matches documented limitation; pattern mirrors existing tests
- PlayerTable current state: HIGH — read PlayerTable.tsx source directly

**Research date:** 2026-06-30
**Valid until:** 2026-07-30 (stable libraries; TanStack Table 8.x is stable)
