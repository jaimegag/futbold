---
phase: 75-table-design-rollout
plan: 02
subsystem: ui
tags: [react, tailwind, tanstack-table, design-system, table-design]

# Dependency graph
requires:
  - phase: 75-table-design-rollout (plan 01)
    provides: "APPROVED-SKETCH.md — the binding design contract with exact CSS values for the maroon header, page shell, and row-tint decisions consumed by this plan's extraction"
provides:
  - "BrandTable — the single shared definition of the maroon-header + radius-clipped table shell (frontend/src/components/ui/brand-table.tsx)"
  - "PageShell — the single shared definition of the manager-page background + maroon-underlined title (frontend/src/components/layout/PageShell.tsx)"
  - "Roster (/players) refactored onto both shared components with byte-identical rendered output"
  - "Stats, Cards and Import pages on the shared shell (background + title only, tables untouched)"
affects: [75-03-plan, 75-04-plan, 75-05-plan]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "BrandTable wraps shadcn Table primitives, taking a caller-owned useReactTable instance + columnCount + emptyMessage + optional rowClassName/onRowClick — never a bare class-constant export, never per-table copy-paste"
    - "PageShell takes maxWidth as a literal Tailwind class prop (not composed via cn()) so per-page widths stay source-scanner-visible and never collapse"
    - "Row/container class composition in both new components uses plain string interpolation or .filter(Boolean).join(' '), explicitly avoiding cn()/twMerge to prevent a caller's semantic class (dimming, tint) from being silently dropped"

key-files:
  created:
    - frontend/src/components/layout/PageShell.tsx
    - frontend/src/components/ui/brand-table.tsx
  modified:
    - frontend/src/features/roster/RosterPage.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/cards/CardsPage.tsx
    - frontend/src/features/import/ImportPage.tsx

key-decisions:
  - "D-01/D-02: BrandTable extracted as a shell-only wrapper (owns markup + maroon header class), callers keep owning useReactTable/columns — PlayerTable refactored onto it with zero test changes"
  - "D-03/D-05: PageShell renders background/title/subtitle/actions with maxWidth as a required-default prop; RosterPage/StatsPage/CardsPage/ImportPage all consume it with their pre-existing max-widths preserved (ImportPage's ad hoc `container mx-auto` normalized to max-w-6xl per 75-PATTERNS.md guidance)"
  - "D-04: Stats/Cards/Import tables (AggregateStatsTable, TopPerformersTable, PositionBreakdownTable, ImportHistoryTable, ImportPreviewTable) received zero changes — verified via git diff against the pre-plan commit"
  - "D-11: brand-table.tsx documents the LeagueStandingsTable asymmetry inline so 75-04 doesn't read it as an oversight"

patterns-established:
  - "Shared shell/table components compose classes without cn()/twMerge — a project-wide precedent for any future shared UI wrapper that receives caller-supplied class strings"

requirements-completed: []

# Metrics
duration: ~25min
completed: 2026-07-28
---

# Phase 75 Plan 02: Table Design Rollout — Shared Components Summary

**Extracted BrandTable and PageShell from the shipped roster, refactored /players onto both with byte-identical output, and applied the shell (background + maroon title, no table changes) to /stats, /cards and /import.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-07-28T22:00:00-04:00 (approx.)
- **Completed:** 2026-07-28T22:12:00-04:00
- **Tasks:** 3 (all auto)
- **Files modified:** 7 (2 created, 5 modified)

## Accomplishments
- `PageShell` (`frontend/src/components/layout/PageShell.tsx`) is now the single source of the `#f8fafc` background + maroon-underlined title, exported as `PAGE_TITLE_CLASS`, with `maxWidth` as a literal-string prop (deliberately not run through `cn()`).
- `BrandTable` (`frontend/src/components/ui/brand-table.tsx`) is now the single source of the maroon-header + radius-clipped table shell, exported as `BRAND_TABLE_HEADER_CLASS`/`BRAND_TABLE_ROW_CLASS`, wrapping the shadcn `Table` primitives and consuming `SortableHeader` unmodified.
- `RosterPage.tsx` and `PlayerTable.tsx` are refactored onto both components across all three render branches; `PlayerTable.test.tsx` (11 tests) passes completely unmodified — the regression net for D-02's byte-identical claim.
- `StatsPage.tsx`, `CardsPage.tsx` (all three branches) and `ImportPage.tsx` now render through `PageShell` with their prior max-widths preserved (`max-w-4xl`, `max-w-6xl`, `max-w-6xl`); all five deferred tables (`AggregateStatsTable`, `TopPerformersTable`, `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable`) and `CardsPage.test.tsx` are byte-identical to the pre-plan commit (verified via `git diff --quiet`).
- Full frontend gate green: `npm run lint` (0 errors), `npm run test` (26 files / 191 tests passed, including all 11 `PlayerTable.test.tsx` and all 4 `CardsPage.test.tsx` cases), `npm run build` (tsc + vite clean).

## Task Commits

Each task was committed atomically:

1. **Task 1: Create PageShell and migrate RosterPage onto it** - `d3f133e` (feat)
2. **Task 2: Create the shared BrandTable components and refactor PlayerTable onto them** - `9c3e4b6` (feat)
3. **Task 3: Apply PageShell to the shell-only pages (Stats, Cards, Import)** - `bd75a6d` (feat)

**Plan metadata:** (this commit, docs: complete plan)

## Files Created/Modified
- `frontend/src/components/layout/PageShell.tsx` - Shared manager-page shell: `#f8fafc` background, prop-driven max-width, maroon-underlined `<h1>` via `PAGE_TITLE_CLASS`, subtitle + actions slots
- `frontend/src/components/ui/brand-table.tsx` - Shared maroon-header + radius-clipped table shell wrapping shadcn `Table`; row classes composed via `.filter(Boolean).join(' ')`, never `cn()`
- `frontend/src/features/roster/RosterPage.tsx` - Renders through `PageShell` on loading/error/success branches
- `frontend/src/features/roster/PlayerTable.tsx` - Desktop block replaced by `<BrandTable>`; mobile card-stack and test file untouched
- `frontend/src/features/stats/StatsPage.tsx` - Outer div replaced by `<PageShell title="Stats" maxWidth="max-w-4xl">`; tables untouched
- `frontend/src/features/cards/CardsPage.tsx` - All three branches on `<PageShell title="Squad Cards" maxWidth="max-w-6xl">`; sticky filter bar and card grid untouched
- `frontend/src/features/import/ImportPage.tsx` - `<PageShell title="CSV Import" maxWidth="max-w-6xl" actions={...}>` replaces the ad hoc `container mx-auto` pattern; `ImportHistoryTable` untouched

## Decisions Made
- Followed the plan's interface contracts exactly for `PageShellProps` and `BrandTableProps` — no additional props were needed.
- `PageShell`'s title row (`flex items-center justify-between`) is omitted entirely when neither `title` nor `actions` is supplied, so the loading/error branches render just the background + container, matching the plan's requirement that the background never flashes unstyled on load.
- Followed 75-PATTERNS.md's explicit call to normalize `ImportPage`'s `container mx-auto px-6 py-8` to the shell's prop-driven `max-w-6xl` (D-05 — the plan flagged `container` as "a different pattern entirely," not a deliberate width choice).

## Deviations from Plan

None — plan executed exactly as written. No auto-fixes were required; all acceptance criteria in the plan's own automated verify blocks passed on first attempt for all three tasks.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `PageShell` and `BrandTable` are ready for 75-03 (`/tournaments`), 75-04 (tournament detail: `LeagueStandingsTable` restyle-in-place per D-10/D-11 + `<MatchTable>` reuse), and 75-05 (mobile card-stacks) to consume per the `<interfaces>` contract this plan established.
- `BRAND_TABLE_HEADER_CLASS` is exported specifically so `LeagueStandingsTable` (75-04) can reuse the exact maroon value without adopting the component, per the documented D-11 asymmetry in `brand-table.tsx`.
- `PAGE_TITLE_CLASS` is exported specifically so `TournamentDetailPage` (75-05, whose title sits beside a format badge) can reuse the exact underline value while rendering its own heading.
- No blockers. `git status --porcelain frontend/` is clean after the final commit.

---
*Phase: 75-table-design-rollout*
*Completed: 2026-07-28*

## Self-Check: PASSED

All 8 claimed files verified present on disk; all 4 task/plan commit hashes
(`d3f133e`, `9c3e4b6`, `bd75a6d`, and this summary's own commit) verified
present in git log.
