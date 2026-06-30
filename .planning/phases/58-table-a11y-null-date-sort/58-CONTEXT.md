# Phase 58: Table A11Y & Null-Date Sort - Context

**Gathered:** 2026-06-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Make the app's **interactive sortable table headers keyboard-accessible** (Tab focus, Enter/Space toggle, `aria-sort`) and make **null/missing-date rows sort deterministically last** on the `/matches` and `/tournaments` tables. Pure frontend, TanStack Table v8. This is an accessibility/correctness **fix** of existing mouse-only sorting — it does not add new sorting features or change mouse behavior or the visual look for sighted mouse users.

**In scope:**
- New shared `SortableHeader` component encapsulating focus + Enter/Space + `aria-sort`.
- Wire it into the three tables with interactive (clickable) sort headers: `MatchTable`, `TournamentTable`, `PlayerTable` (roster).
- Reusable null-last date comparator applied to the date columns (`matchDate` in MatchTable, `startDate` in TournamentTable).

**Out of scope (NOT this phase):**
- `ImportPreviewTable` — its headers are **static** (no `getToggleSortingHandler`/`getCanSort`); nothing to make keyboard-operable. Verified during scout.
- Any backend change; no new sorting capabilities; no visual redesign of tables.
- Other tables without interactive sort headers (LeagueStandingsTable, PositionBreakdownTable, TopPerformersTable, PlayerStatsTable, MatchEventTable, ImportHistoryTable) unless scout finds they have clickable sort headers — none observed.
</domain>

<decisions>
## Implementation Decisions

### A11y implementation shape (A11Y-01)
- **D-01:** Extract **one shared `SortableHeader` component** that encapsulates the keyboard + `aria-sort` behavior, and reuse it across every table with interactive sort headers. Do NOT duplicate the a11y logic inline per table (DRY, single place to maintain, consistent behavior).

### Keyboard pattern (A11Y-01)
- **D-02:** The shared header renders a **`<button>` wrapping the header label inside the `<th aria-sort=...>`** (WAI-ARIA recommended pattern). The native `<button>` provides Tab focus + Enter/Space activation for free and reuses the existing **shadcn `focus-visible` ring** — avoids hand-rolling key handling/focus styling on a non-interactive element. Style the button to look like the current plain-text header (no visual change for mouse users).
- **D-03:** `aria-sort` lives on the `<th>` and reflects current state: `ascending` / `descending` / `none`. Non-sortable columns (e.g. the Actions column) get **no** `aria-sort` and **no** button — they stay plain `<th>`.
- **D-04:** Preserve the existing ` ↑`/` ↓` visual sort indicator (text suffix) — it's a fix, the visible look stays the same aside from the focus ring.

### Table scope (A11Y-01)
- **D-05:** Apply the shared `SortableHeader` to **all tables with interactive sort headers**: `MatchTable`, `TournamentTable`, `PlayerTable`. (`ImportPreviewTable` excluded — static headers, verified.) The success criterion is "any sortable column header," so every clickable-to-sort header must become keyboard-operable.

### Null-last date sorting (SORT-01)
- **D-06:** Force null/missing-date rows **last in BOTH ascending and descending** directions via a **reusable null-last date comparator**, applied to the date columns (`matchDate`, `startDate`). Scope is the date columns of `/matches` and `/tournaments` (per the requirement) — not a blanket change to every nullable column.
- **D-07 (landmine — MANDATORY for research/planner):** TanStack Table v8 **inverts a custom `sortingFn`'s return value when the column is sorted descending**, so a naive comparator that returns "null is greater" will flip nulls to the **top** on descending sort. To keep nulls last in *both* directions the implementation must make the null-handling **direction-immune** — typically by using the framework's `sortUndefined: 'last'` column option (which is applied independent of the asc/desc inversion) combined with normalizing `null → undefined` in the accessor, OR another mechanism the researcher confirms survives inversion. Honor the "custom comparator" intent (a small reusable helper) but verify it actually produces null-last under descending before claiming SORT-01 done. Add a test asserting null-last under BOTH directions.

### Claude's Discretion
- Exact name/file location of the shared component (`SortableHeader` vs a sortable `TableHead` wrapper) and the comparator helper location.
- Precise button styling to match current header text (planner/UI discretion), as long as the shadcn focus ring is visible and labels are unchanged.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — A11Y-01 (line 23, tracked backlog WR-01), SORT-01 (line 24, tracked backlog WR-03), traceability (lines 60–61).
- `.planning/ROADMAP.md` — Phase 58 goal + 5 success criteria.

### Code to change / reference
- `frontend/src/features/match/MatchTable.tsx` — header render (≈L140–160: `<TableHead getCanSort/onClick getToggleSortingHandler>`), `matchDate` column (≈L49), `sorting` default `[{id:'matchDate',desc:true}]` (≈L45).
- `frontend/src/features/tournament/TournamentTable.tsx` — same header pattern (≈L108–115), `startDate` column (≈L57), default sort `[{id:'startDate',desc:true}]` (≈L29).
- `frontend/src/features/roster/PlayerTable.tsx` — sortable headers (same TanStack pattern); apply shared component.
- `frontend/src/components/ui/table.tsx` — shadcn `TableHead`/`TableHeader` primitives the shared component builds on.
- `frontend/src/components/ui/button.tsx` — Button (focus-visible ring) for the in-header button, or its focus-ring classes if a bare `<button>` is used.
- `frontend/src/features/import/ImportPreviewTable.tsx` — confirm static headers (out of scope reference).

### External
- TanStack Table v8 sorting docs — `sortingFn`, `sortUndefined` option, and the desc-inversion behavior (D-07). Researcher should cite the exact v8 semantics.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- shadcn `TableHead`/`TableHeader`/`TableRow` (`@/components/ui/table`) and `Button` focus-ring classes — the shared `SortableHeader` composes these.
- TanStack column API already in use: `header.column.getCanSort()`, `getToggleSortingHandler()`, `getIsSorted()` — the shared component consumes the same `header`/`column` objects.

### Established Patterns
- All three sortable tables use the **identical** header-render block: `<TableHead className={getCanSort()?'cursor-pointer hover:text-foreground':''} onClick={header.column.getToggleSortingHandler()}>` + ` ↑`/` ↓` indicator. This uniformity is exactly why a single shared component fits (D-01).
- Date columns are plain `columnHelper.accessor` with NO custom `sortingFn` today → default comparison, nulls land wherever and flip with direction. SORT-01 adds the comparator (D-06/D-07).
- Frontend test gate (CLAUDE.md): `cd frontend && npm run lint && npm run test && npm run build` MUST be green before completion (CI gates Railway deploy; GSD post-merge gate does NOT run on this monorepo).

### Integration Points
- `SortableHeader` plugs into each table's `headerGroup.headers.map(...)` render; `getToggleSortingHandler` moves from the `<th>` onClick onto the inner `<button>` (mouse behavior preserved).
- The null-last comparator attaches to the date columns' `sortingFn` (and/or `sortUndefined`) — confined to MatchTable/TournamentTable date columns.

### Testing notes
- Add tests: header is focusable + Enter/Space toggles sort + `aria-sort` reflects state (jsdom + RTL, fireEvent.keyDown / userEvent if available — note: no `@testing-library/user-event` installed, use fireEvent); null-date sorts last in BOTH asc and desc (the D-07 landmine assertion). Keep existing MatchTable.test.tsx / TournamentTable tests green.
</code_context>

<specifics>
## Specific Ideas

- This is framed by the user explicitly as a **fix**, not a feature: mouse sorting already works; the gap is keyboard + screen-reader access and undefined null-date ordering. No change to mouse UX or visual look beyond the focus ring.
- WAI-ARIA recommended pattern (button-in-`th` + `aria-sort` on `th`) is the chosen approach.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.
</deferred>

---

*Phase: 58-table-a11y-null-date-sort*
*Context gathered: 2026-06-30*
