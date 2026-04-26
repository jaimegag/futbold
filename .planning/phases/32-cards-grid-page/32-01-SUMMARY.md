---
phase: 32-cards-grid-page
plan: "01"
subsystem: ui
tags: [react, tanstack-query, controlled-component, refactor, player-trading-card]

requires:
  - phase: 29-trading-card-redesign
    provides: PlayerTradingCard with tier badges, SVG wave divider, gold stat boxes

provides:
  - "PlayerTradingCard with optional controlledTab/controlledSeason/controlledTournamentId props"
  - "isControlled flag that selects between self-managed and externally-driven filter mode"
  - "Backwards-compatible extension — PlayerDetailPage call site unchanged"

affects:
  - 32-02-cards-page

tech-stack:
  added: []
  patterns:
    - "Controlled vs self-managed component pattern: presence of controlledTab prop switches rendering mode at runtime"
    - "activeTab derived from isControlled ? controlledTab : tab — single resolution point used for queryKey and filterParams"

key-files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx

key-decisions:
  - "Tab type declaration moved above interface so interface can reference it without forward-ref ambiguity"
  - "isControlled = controlledTab !== undefined — undefined (not null) is the absent-prop signal, consistent with TypeScript optional prop semantics"
  - "Inner Select row still references tab/setSelectedSeason/setSelectedTournamentId (not activeTab) because it only renders when !isControlled — the self-managed state IS the source of truth in that branch"
  - "max-w-xs kept inside the !isControlled selector row div (selector row layout) AND conditionally on the card outer div — two occurrences of max-w-xs is intentional and correct"

patterns-established:
  - "Controlled-mode pattern for PlayerTradingCard: pass controlledTab prop to suppress internal filter UI and drive stats query from external state"

requirements-completed:
  - GRID-03

duration: 5min
completed: "2026-04-26"
---

# Phase 32 Plan 01: PlayerTradingCard Controlled Mode Summary

**PlayerTradingCard extended with optional controlledTab/controlledSeason/controlledTournamentId props, enabling a parent grid page to drive all card stats queries from a single filter bar without modifying PlayerDetailPage**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-04-26T13:41:25Z
- **Completed:** 2026-04-26T13:45:32Z
- **Tasks:** 2 (applied atomically in one file write)
- **Files modified:** 1

## Accomplishments

- Extended `PlayerTradingCardProps` with three optional controlled props: `controlledTab?: Tab`, `controlledSeason?: string | null`, `controlledTournamentId?: number | null`
- Added `isControlled` flag and `activeTab` resolution that selects between controlled and self-managed mode at runtime
- Updated `effectiveSeason`/`effectiveTournamentId` derivations to respect controlled vs self-managed sources
- Wrapped stats selector row in `{!isControlled && (...)}` guard — row is not mounted (not just hidden) in grid mode
- Made outer card `max-w-xs` conditional via template literal: absent in controlled mode, present in self-managed mode
- `PlayerDetailPage` call site untouched; TypeScript compiles clean; Vite build succeeds

## Task Commits

1. **Tasks 1 + 2: Extend props, add isControlled/activeTab, hide selector row, conditional max-w-xs** - `96d1112` (feat)

**Plan metadata:** (docs commit pending)

## Files Created/Modified

- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — Extended with controlled-mode support; both tasks applied in a single atomic write

## Decisions Made

- `Tab` type declaration moved above the interface to keep the file readable (TypeScript allows forward refs but the order is cleaner)
- Inner selector row Selects retain references to `tab`/`setSelectedSeason`/`setSelectedTournamentId` (not `activeTab`) because they only render when `!isControlled` — the self-managed state is the exclusive source of truth in that branch
- `max-w-xs` appears twice: once inside the selector row `div` (selector layout, inside the `!isControlled` guard) and once in the card outer `div` conditional className. Both are intentional — the plan's count=1 criterion referred to the old static outer className being gone, which is confirmed (0 matches for `className="w-full max-w-xs mx-auto rounded-2xl`)

## Deviations from Plan

None - plan executed exactly as written. Both tasks applied in one atomic write against the same file.

## Issues Encountered

None. TypeScript check passed first attempt; build succeeded.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Foundation complete for Plan 02 (CardsPage): `PlayerTradingCard` now accepts `controlledTab`, `controlledSeason`, `controlledTournamentId`
- CardsPage can render all active player cards in a grid, passing page-level filter state as controlled props to each card
- `PlayerDetailPage` continues to work without any modification

---
*Phase: 32-cards-grid-page*
*Completed: 2026-04-26*
