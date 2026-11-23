# Phase 141: Mobile Stats Sort - Context

**Gathered:** 2026-11-23
**Status:** Ready for planning

<domain>
## Phase Boundary

On `/stats` below `md`, a "Sort by" select and a direction toggle sit above the player cards and
drive the same sort the desktop table's column headers drive (STAT-25, STAT-26, STAT-27). One sort
state for both views, default Goals descending. Frontend only: no backend change, no migration.
The visual design of the control (placement, toggle look, labels) is for `/gsd-ui-phase 141`
(the ROADMAP UI hint is `yes`). This file locks behavior only.

</domain>

<decisions>
## Implementation Decisions

### Sort state shape
- **D-01:** The sort is never empty. Sort removal is turned off on the stats table
  (TanStack `enableSortingRemoval: false`), so a desktop header click on the sorted column flips
  asc/desc instead of cycling to "unsorted". The select therefore always has a value and the
  phone view and the desktop view can never disagree about a "none" state. This is a deliberate,
  small desktop behavior change. Scope: `AggregateStatsTable` only; `PlayerTable` and the other
  tables keep their current cycle.
- **D-02:** One `SortingState` serves both views. `AggregateStatsTable` already renders the desktop
  `BrandTable` and the `md:hidden` cards from one `useReactTable` instance, so the phone control
  reads and writes that same `sorting` state. No second state, no syncing effect.

### Direction on column change
- **D-03:** Choosing a new column in the select applies that column's natural first direction,
  the same as a first desktop header click: Player ascending (A→Z), every numeric column
  descending (high→low). The toggle then flips it. Re-selecting the current column changes nothing.

### Hidden sort values on the cards
- **D-04:** The cards keep their 4-tile cap (90-REVIEW IN-02, the 360px width budget). While the
  sort column is Min/Game or % Min, the 4th tile (normally Mins) shows that stat instead, with its
  own label and the same formatting as the desktop cell (`42.5`, `61.3%`, `—` for null). For every
  other sort column the tiles are unchanged (GP, Goals, Assists, Mins). The IN-02 comment in
  `AggregateStatsTable.tsx` is updated to say so.

### Lost column and null values
- **D-05:** When the sorted column stops existing (Min/Game or % Min, on leaving the
  by-tournament tab, since `showMinPerGame`/`showPctMinutes` follow `tab === 'by-tournament'`
  and the component instance and its state persist across tabs), the sort resets to Goals
  descending. It is not remembered for a later return to that tab. The select and the headers
  always show a column that is on screen.
- **D-06:** Rows with a null Min/Game or % Min (shown as `—`) sort last in both directions.
  Stated as given in the discussion question and not objected to.

### Claude's Discretion
- How D-05's reset is implemented (an effect on the column flags, deriving a valid sort during
  render, or a `key`), provided the select never shows a missing column and there is no
  one-render flash of the wrong order.
- Whether the select's options are derived from the table's visible columns or listed by hand,
  provided they always match the desktop headers (STAT-25: Player, Games, Goals, Assists,
  Minutes, plus Min/Game and % Min when shown).
- How D-06's nulls-last ordering is done (TanStack `sortUndefined: 'last'` with null mapped to
  undefined, or a custom `sortingFn`).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and roadmap
- `.planning/REQUIREMENTS.md` — STAT-25, STAT-26, STAT-27
- `.planning/ROADMAP.md` § "Phase 141: Mobile Stats Sort" — the four success criteria, including
  the cross-`md` resize checks and the 390px/360px browser pass

### Prior decisions on this screen
- `.planning/milestones/v4.4-phases/90-stats-page-product-pass/90-REVIEW.md` — IN-02 (the
  4-tile card cap) and WR-02 (cards use `role="button"`, not a `<button>`, because of `truncate`)
- `.planning/milestones/v6.3-phases/137-top-5-performers/137-CONTEXT.md` — the most recent
  `/stats` phase (Top Performers cards below the table)
- `.claude/skills/sketch-findings-futbold/SKILL.md` — Stats page visual direction (load via
  `Skill("sketch-findings-futbold")`)
- `CLAUDE.md` § "UI Components" — 390px/360px widths, the `truncate`-on-button and flex-Badge traps

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/stats/AggregateStatsTable.tsx`: owns `sorting`
  (`[{ id: 'goals', desc: true }]`), the column defs (`getColumns(showMinPerGame, showPctMinutes)`)
  and the `md:hidden` card list, which already iterates `table.getRowModel().rows`, so the cards
  are already sorted by the shared state.
- `frontend/src/components/ui/select.tsx`: the shadcn Select for the "Sort by" control.
- `frontend/src/components/SortableHeader.tsx`: desktop header button; `aria-sort` and ↑/↓
  markers come from `column.getIsSorted()`, so D-01 needs no change here.

### Established Patterns
- `BrandTable` takes the caller's own `useReactTable` instance; callers own columns and sorting.
- Card stat tiles: `bg-slate-100` tiles, value in `text-[15px] tabular-nums`, label in
  `text-[9.5px] uppercase`.
- jsdom cannot see layout: no-horizontal-scroll and resize behavior need a real browser pass at
  390px and 360px.

### Integration Points
- `frontend/src/features/stats/StatsPage.tsx` (~line 141) renders `AggregateStatsTable` with
  `showMinPerGame`/`showPctMinutes={tab === 'by-tournament'}`; no `key`, so state survives tab switches (D-05).
- Tests: `AggregateStatsTable.test.tsx`, `StatsPage.test.tsx`. `PlayerTable.test.tsx:575`
  exercises the default removal cycle on the roster and must stay as it is (D-01 is stats-only).

</code_context>

<specifics>
## Specific Ideas

No specific visual references. Control appearance goes to `/gsd-ui-phase 141`.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: keyword match only; out of scope per REQUIREMENTS.md.
- `2026-11-05-make-repo-public-with-license.md`: keyword match only; out of scope (Support purge pending).
- `2026-11-20-revisit-postgres-18-upgrade.md`: keyword match only; out of scope (no trigger fired).

</deferred>

---

*Phase: 141-mobile-stats-sort*
*Context gathered: 2026-11-23*
