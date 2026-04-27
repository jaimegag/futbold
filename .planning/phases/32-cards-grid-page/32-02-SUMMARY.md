---
phase: 32-cards-grid-page
plan: 02
subsystem: ui
tags: [react, react-router, tanstack-query, shadcn, responsive-grid, mobile]

requires:
  - phase: 32-01
    provides: PlayerTradingCard with controlledTab/controlledSeason/controlledTournamentId props

provides:
  - CardsPage at /cards — responsive 1/2/3-column trading-card grid
  - Sticky page-level filter bar (All Time / By Season / By Tournament) driving all cards simultaneously
  - Cards nav entry between Stats and Import (desktop + mobile drawer)
  - max-w-[357px] card cap consistent across grid and PlayerDetailPage

affects: [navigation, player-detail, roster]

tech-stack:
  added: []
  patterns: [page-owned filter state passed as controlled props to child components, shared queryKey cache reuse across pages]

key-files:
  created:
    - frontend/src/features/cards/CardsPage.tsx
  modified:
    - frontend/src/components/layout/AppNav.tsx
    - frontend/src/App.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.tsx

key-decisions:
  - "max-w-[357px] used as card width cap — matches natural 3-col column width at 1300px viewport"
  - "queryKeys ['players'], ['stats-seasons'], ['tournaments'] reuse existing cache entries from RosterPage and StatsPage"
  - "Cards nav entry inserted between Stats and Import per D-04 decision"
  - "controlledSeason/controlledTournamentId passed as null (not undefined) when the respective tab is not active — mirrors filterParams shape inside PlayerTradingCard"

patterns-established:
  - "Page-owned filter state: single useState for tab/season/tournament at page level, passed as controlled props to each card"
  - "Card width cap: max-w-[357px] wrapper div inside grid cells enforces consistent card size across breakpoints"

requirements-completed: [GRID-01, GRID-02, GRID-03]

duration: 45min
completed: 2026-04-26
---

# Phase 32-02: Cards Grid Page Summary

**Responsive squad cards page at /cards with sticky shared filter bar driving all trading cards simultaneously via controlled props**

## Performance

- **Duration:** ~45 min
- **Completed:** 2026-04-26
- **Tasks:** 3 (including human UAT checkpoint)
- **Files modified:** 4

## Accomplishments
- Created `CardsPage` — fetches active players, sorts by jersey number, renders one `PlayerTradingCard` per player in a 1/2/3-column responsive grid
- Sticky filter bar at top of page owns tab/season/tournament state and passes it to every card via controlled props — single filter change updates all card stats simultaneously
- Wired `/cards` route inside `ProtectedRoute > ManagerLayout` and added "Cards" nav entry between Stats and Import (both desktop and mobile drawer)
- Fixed card width consistency: `max-w-[357px]` cap applied in grid wrappers and to self-managed card in PlayerDetailPage so both views use the same card size
- Human UAT passed — all 7 verification groups confirmed

## Task Commits

1. **Task 1: Create CardsPage** - `a92e3b2` (feat)
2. **Task 2: Add Cards nav entry and /cards route** - `be25833` (feat)
3. **Task 3: Human UAT** - approved (no code changes)

## Files Created/Modified
- `frontend/src/features/cards/CardsPage.tsx` — new page with grid, sticky filter bar, loading/error/empty states
- `frontend/src/components/layout/AppNav.tsx` — added `{ to: '/cards', label: 'Cards' }` between Stats and Import
- `frontend/src/App.tsx` — added CardsPage import and `/cards` route inside ManagerLayout block
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — updated `max-w-xs` → `max-w-[357px]` in self-managed mode (card container + selector row wrapper)

## Decisions Made
- `max-w-[357px]` chosen as the card cap — matches the natural column width in the 3-col layout at a 1300px viewport, so cards in 2-col and 1-col views never exceed that size
- `queryKey: ['players']`, `['stats-seasons']`, `['tournaments']` reuse existing cache entries from RosterPage and StatsPage — no duplicate fetches on navigation
- `controlledSeason` and `controlledTournamentId` are passed as `null` (not `undefined`) when their tab is not active — this correctly bypasses the default-first-item fallback inside `PlayerTradingCard`

## Deviations from Plan

### Post-UAT adjustments

**Card width cap refinement (UAT feedback)**
- **Found during:** Task 3 human UAT
- **Issue:** Cards grew larger in 2-col/1-col layouts than in 3-col; initial `max-w-sm` (384px) too loose; `max-w-[364px]` still slightly larger than 3-col natural width
- **Fix:** Set `max-w-[357px]` to exactly match the natural 3-col column width; applied same cap to PlayerDetailPage card for visual consistency
- **Files modified:** CardsPage.tsx, PlayerTradingCard.tsx

## Issues Encountered
None beyond the card width cap iteration resolved during UAT.

## Next Phase Readiness
- All GRID-01, GRID-02, GRID-03 requirements satisfied
- Cards page fully integrated into nav and router
- PlayerDetailPage regression-free — card displays identically at same max width
