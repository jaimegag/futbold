# Phase 49: Default Date-Descending Table Sort - Context

**Gathered:** 2026-06-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Frontend-only. Two TanStack Table v8 list views — `MatchTable.tsx` (`/matches`) and `TournamentTable.tsx` (`/tournaments`) — must (a) default to a **descending date sort** on first load (most recent first) and (b) expose **clickable column headers** so the user can re-sort, mirroring the existing `AggregateStatsTable.tsx` pattern.

Covers UX-05 (MatchTable → `matchDate` desc) and UX-06 (TournamentTable → `startDate` desc). No backend, no API, no new dependencies.

</domain>

<decisions>
## Implementation Decisions

### Sort affordance (UX-05, UX-06, success criterion 3)
- **D-01:** Go beyond just the default sort — **wire clickable sort headers on BOTH tables**, mirroring `frontend/src/features/stats/AggregateStatsTable.tsx` verbatim in approach: in the `<TableHead>` render, add `className={header.column.getCanSort() ? 'cursor-pointer hover:text-foreground' : ''}`, `onClick={header.column.getToggleSortingHandler()}`, and an `↑`/`↓` indicator appended via `header.column.getIsSorted()`. This makes success criterion 3 ("user can still click a column header to re-sort") literally true and verifiable, and matches the stats-table UX already in the app.
- **D-02:** Sortability is **automatic per column type** — accessor columns (`matchDate`, `opponent`, `result`, `tournamentName`, `homeAway`, `status`; `name`, `format`, `season`, `startDate`) are sortable; `display` columns (`score`, `actions`) return `getCanSort() === false`, so they render non-clickable with no indicator. No per-column `enableSorting` overrides needed.

### Default sort state
- **D-03:** **TournamentTable** — change the initial sorting from `useState<SortingState>([])` to `useState<SortingState>([{ id: 'startDate', desc: true }])` (TournamentTable.tsx line 28).
- **D-04:** **MatchTable** — already initializes to `[{ id: 'matchDate', desc: true }]` (MatchTable.tsx line 43); keep that default unchanged. MatchTable is still edited this phase **only** to add the clickable-header rendering (D-01). (Per the "touch only if adding clickable headers" decision — since D-01 adds headers, both tables change; no purely-cosmetic normalization beyond what D-01 requires.)
- **D-05 [informational]:** Tie-breaking for equal dates is left to TanStack's default (stable original order) — not in scope to define a secondary sort key. (Tagged informational: this is a deliberate scope exclusion with nothing to implement, so it is not tracked by the decision-coverage gate.)

### Tests (success criterion 4)
- **D-06:** Add a **focused default-sort unit test for each table** — `MatchTable.test.tsx` and `TournamentTable.test.tsx` — asserting the most-recent-date row renders first on initial mount. Mirror the harness in the existing `frontend/src/features/stats/TopPerformersTable.test.tsx` (vitest + Testing Library). Both tables call `useNavigate()`, so the tests MUST wrap the component in a router provider (e.g. `MemoryRouter`) — see how TopPerformersTable.test.tsx handles its render wrapper.
- **D-07:** The phase is NOT complete until `cd frontend && npm run lint && npm run test && npm run build` all pass (CLAUDE.md frontend test gate + success criterion 4). This is mandatory verification, not optional.

### Claude's Discretion
- Exact placement of the `↑`/`↓` glyph and any spacing, as long as it matches AggregateStatsTable's rendering.
- Whether the test asserts on rendered date text vs an accessible row query — follow whatever TopPerformersTable.test.tsx does most cleanly.
- Whether to factor the shared header-rendering into a helper — acceptable but not required; inlining per-table (as AggregateStatsTable does) is fine and keeps the diff local.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Files to change
- `frontend/src/features/match/MatchTable.tsx` — add clickable headers (D-01); default already correct (D-04).
- `frontend/src/features/tournament/TournamentTable.tsx` — add clickable headers (D-01) + set `startDate` desc default (D-03).

### Pattern to mirror (READ FIRST — the source of truth for the header rendering)
- `frontend/src/features/stats/AggregateStatsTable.tsx` — established clickable-sort-header pattern: `useState<SortingState>([{ id, desc: true }])`, `getCanSort()`/`getToggleSortingHandler()`/`getIsSorted()` in the `<TableHead>` (≈ lines 63, 92–100).
- `frontend/src/features/stats/TopPerformersTable.test.tsx` — the vitest + Testing Library harness to mirror for D-06 (incl. router wrapper for `useNavigate`).

### Requirements / roadmap
- `.planning/REQUIREMENTS.md` — UX-05, UX-06.
- `.planning/ROADMAP.md` §"Phase 49" — goal + 4 success criteria (note criterion 4 = lint/test/build green).

### Project rules
- `CLAUDE.md` — "Frontend test gate" (MUST run `cd frontend && npm run lint && npm run test`, plus `npm run build` for type-check); CI's `test-frontend` gates the Railway deploy on this exact suite.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AggregateStatsTable.tsx`: copy its `<TableHead>` rendering (cursor/onClick/indicator) into both target tables. Same `@tanstack/react-table` imports (`getSortedRowModel`, `SortingState`) are already present in MatchTable and TournamentTable.
- `TopPerformersTable.test.tsx`: template for the two new tests.

### Established Patterns
- Both target tables already use `state: { sorting }`, `onSortingChange: setSorting`, `getSortedRowModel()` — the sorting machinery is wired; only the default state (TournamentTable) and the header UI (both) are missing.
- MatchTable rows have a row-level `onClick` navigate; the header `onClick` (sort) lives on `<TableHead>` in the header row, so there is no click conflict.

### Integration Points
- None beyond these two components. Data is passed in as props from `MatchesPage.tsx` / `TournamentPage.tsx`; no fetching or sorting changes needed upstream.

</code_context>

<specifics>
## Specific Ideas

- The `↑`/`↓` ASCII indicators and `cursor-pointer hover:text-foreground` styling should match AggregateStatsTable exactly so the three sortable tables feel identical.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 49-default-date-descending-table-sort*
*Context gathered: 2026-06-18*
