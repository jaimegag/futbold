---
phase: 90-stats-page-product-pass
plan: 01
subsystem: ui
tags: [react, tanstack-table, brand-table, stats, tailwind]

# Dependency graph
requires: []
provides:
  - "AggregateStatsTable renders through BrandTable at md+ and a data-testid=\"stats-cards\" card stack below md"
  - "The BrandTable + card-stack architecture proven end-to-end on the riskiest of the three Phase 90 components (tracer)"
  - "D-12 negative-structural-assertion test form applied to a second component (MatchDetailPage.test.tsx was the first)"
affects: [90-02, 90-03, 90-04]

# Actuals (#2632)
actuals:
  tokens: 6300
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "AggregateStatsTable adopts BrandTable + md:hidden card stack, deleting its hand-rolled sortable <th> block in favor of BrandTable's internal SortableHeader"
    - "Card-stack truncating name lives on an inner <span className=\"truncate block\">, never the flex row or a button (D-12)"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/AggregateStatsTable.tsx
    - frontend/src/features/stats/AggregateStatsTable.test.tsx

key-decisions:
  - "D-07 executed as planned: AggregateStatsTable adopts BrandTable in full rather than an in-place restyle, since it already owned a useReactTable instance and duplicated SortableHeader's behavior."
  - "Card stack passes photoUrl={null} to PlayerAvatar and adds no jersey line — AggregateStat carries neither field, and this phase adds no API surface."
  - "Min/Game and % Min stay desktop-only columns; the mobile card grid is a fixed 4-up (GP/Goals/Assists/Mins), never a conditional 5th cell."

requirements-completed: [STAT-13, STAT-14]

coverage:
  - id: D1
    description: "AggregateStatsTable renders via BrandTable at md+ (maroon header, SortableHeader affordances) and a data-testid=\"stats-cards\" card stack below md, mirroring PlayerTable.tsx"
    requirement: "STAT-13"
    verification:
      - kind: unit
        ref: "src/features/stats/AggregateStatsTable.test.tsx#renders sortable headers as keyboard-operable buttons (A11Y-01)"
        status: pass
      - kind: unit
        ref: "src/features/stats/AggregateStatsTable.test.tsx#exposes aria-sort reflecting the current sort state (default goals desc)"
        status: pass
      - kind: unit
        ref: "src/features/stats/AggregateStatsTable.test.tsx#toggles aria-sort when a header button is activated"
        status: pass
    human_judgment: false
  - id: D2
    description: "PlayerMatchBreakdownDialog opens from a desktop row click AND from a mobile card tap via the same onRowClick prop"
    requirement: "STAT-13"
    verification:
      - kind: unit
        ref: "cd frontend && npm run build — TypeScript verifies the onRowClick call sites on both the BrandTable prop and the card div's onClick"
        status: pass
    human_judgment: true
    rationale: "The prop is wired identically in both renders and type-checks, but visually confirming the dialog actually opens from a phone-width tap is deferred to plan 90-04's live-browser check per the plan's own must_haves.truths."
  - id: D3
    description: "Card-stack player name truncates on an inner SPAN, never the flex row and never a button — D-12 negative structural assertion, identity checks before class-presence checks"
    requirement: "STAT-14"
    verification:
      - kind: unit
        ref: "src/features/stats/AggregateStatsTable.test.tsx#card-stack player name truncates on an inner SPAN, never the flex row or a button (D-12)"
        status: pass
    human_judgment: false
  - id: D4
    description: "by-tournament-only Min/Game and % Min columns still render the em-dash fallback for null values after BrandTable adoption (E5 partial backstop)"
    requirement: "STAT-13"
    verification:
      - kind: unit
        ref: "src/features/stats/AggregateStatsTable.test.tsx#renders the em-dash fallback for null minPerGame/pctMinutes after BrandTable adoption (E5 partial backstop)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Empty state: both the desktop BrandTable empty row and the mobile stats-cards block show the unchanged copy"
    requirement: "STAT-13"
    verification:
      - kind: unit
        ref: "src/features/stats/AggregateStatsTable.test.tsx#shows the empty-state copy inside data-testid=\"stats-cards\" when data is empty (E5 empty)"
        status: pass
    human_judgment: false

duration: 40min
completed: 2026-09-05
status: complete
---

# Phase 90 Plan 01: AggregateStatsTable BrandTable Adoption Summary

**AggregateStatsTable rewritten to render through BrandTable (maroon header, SortableHeader) at md+ with a `data-testid="stats-cards"` mobile card stack below md, closing the phase's tracer slice.**

## Performance

- **Duration:** ~40 min
- **Started:** 2026-09-05T04:58:00Z (approx)
- **Completed:** 2026-09-05T05:38:41Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- `AggregateStatsTable` now renders its desktop table via `BrandTable` — the hand-rolled sortable `<th>` block (the exact `SortableHeader` duplication D-07 called out) is deleted outright, and the maroon accent has exactly one definition (no hex literal in the file).
- A `md:hidden space-y-2` card stack (`data-testid="stats-cards"`) mirrors `PlayerTable.tsx:72+`: avatar + truncating name span on top, a 4-up GP/Goals/Assists/Mins grid below. The `onRowClick` prop that opens `PlayerMatchBreakdownDialog` fires identically from the desktop row and the mobile card tap.
- The D-12 negative-structural-assertion test form (`MatchDetailPage.test.tsx`'s pattern) is now applied to a second component: the card-stack player name is proven to be a `<span>`, not a `<button>`, with no button ancestor and not the flex row — asserted before any class-presence check.
- The `by-tournament`-only `Min/Game`/`% Min` null-fallback (em-dash) is pinned as a backstop, confirming it survived the `BrandTable` rewrite unchanged.
- Full frontend gate green throughout: `lint` clean, `test -- --no-file-parallelism` 36 files / 332 tests, `build` 2,375 modules with no `error TS`.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end tracer — AggregateStatsTable through BrandTable, card stack, dialog tap, green frontend gate** - `d0109c0` (feat)
2. **Task 2: Pin the D-12 negative structural assertion and the by-tournament null-fallback backstop** - `bbe87ff` (test)

## Files Created/Modified

- `frontend/src/features/stats/AggregateStatsTable.tsx` — rewritten render path: `BrandTable` desktop table + `md:hidden` card stack, hand-rolled sortable header deleted
- `frontend/src/features/stats/AggregateStatsTable.test.tsx` — 3 new test cases (D-12 negative assertion, null-fallback backstop, empty-state backstop) added to the existing 3

## Decisions Made

- D-07 (per-component table route) executed exactly as UI-SPEC/CONTEXT locked it: `AggregateStatsTable` gets full `BrandTable` adoption, not an in-place restyle, because it already owned a `useReactTable` instance.
- `photoUrl={null}` passed to `PlayerAvatar` in the card stack with no jersey line added — `AggregateStat` carries neither field, and adding one would be new API surface out of this plan's scope.
- Card-stack stat grid stays a fixed 4-up (`GP`/`Goals`/`Assists`/`Mins`); `Min/Game` and `% Min` stay desktop-only per the plan's explicit prohibition against a conditional 5th cell.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The first `npm run test -- --no-file-parallelism` (full suite) run exceeded the 120s default Bash timeout and moved to a background task; re-run with an explicit 180s timeout completed cleanly (36 files / 332 tests passed, ~142s). No test or code issue — purely a tool-timeout artifact, not a deviation from the plan.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The BrandTable + `md:hidden` card-stack architecture, the D-12 negative-assertion test form, and the full frontend gate are all proven end-to-end on the riskiest component. Plans 90-02 (`TopPerformersTable`) and 90-03 (`PositionBreakdownTable`) can proceed on their own component-specific routes (neither adopts `BrandTable`, per D-07) without re-validating the shared chrome layer.
- This plan's phone-width claims are explicitly deferred to plan 90-04's live-browser check (STAT-14) — no vitest assertion here is cited as phone-width evidence, per the plan's own prohibition.

---
*Phase: 90-stats-page-product-pass*
*Completed: 2026-09-05*

## Self-Check: PASSED

- FOUND: frontend/src/features/stats/AggregateStatsTable.tsx
- FOUND: frontend/src/features/stats/AggregateStatsTable.test.tsx
- FOUND commit d0109c0 (git log --oneline --all)
- FOUND commit bbe87ff (git log --oneline --all)
- Re-ran plan-level `<verification>`: lint clean, test 36/332 passed, build green (2,375 modules, no `error TS`), `aria-sort` grep count 0, `git diff --stat` shows only the two expected files changed.
