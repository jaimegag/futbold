---
phase: 20-trading-card-view
plan: 02
subsystem: ui
tags: [react, tanstack-query, tailwind, shadcn, trading-card]

# Dependency graph
requires:
  - phase: 20-01
    provides: Backend stats endpoint extended with tournamentId + season filter params
provides:
  - PlayerTradingCard component with dark gradient FIFA-style design
  - Stats selector (All Time / By Season / By Tournament) with secondary selects
  - Toggle button in manager header to switch between table and card view
  - Exported PALETTE and initials from PlayerAvatar for shared use
affects: [player-detail, roster, stats]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "card-stats queryKey prefix to avoid collision with table view stats"
    - "playerId % PALETTE.length for photo fallback color (not name-hash)"

key-files:
  created:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
  modified:
    - frontend/src/features/roster/PlayerAvatar.tsx
    - frontend/src/api/playerView.ts
    - frontend/src/features/player-detail/PlayerDetailPage.tsx

key-decisions:
  - "Used 'card-stats' queryKey (not 'stats') to avoid TanStack Query cache collision with the table view"
  - "playerId % PALETTE.length for photo fallback color — consistent with CLAUDE.md index-based rule"

patterns-established:
  - "Filter selector above card mirrors StatsPage.tsx selector pattern exactly"
  - "Card toggle is manager-only; external token layout untouched"

requirements-completed: [CARD-04, CARD-05, CARD-06, CARD-07]

# Metrics
duration: 2min
completed: 2026-04-01
---

# Phase 20 Plan 02: Trading Card Frontend Summary

**Dark gradient FIFA-style PlayerTradingCard with All Time / By Season / By Tournament stats selector, manager-only toggle button in player detail header**

## Performance

- **Duration:** 2 min
- **Started:** 2026-04-01T04:06:16Z
- **Completed:** 2026-04-01T04:08:38Z
- **Tasks:** 2 of 3 (Task 3 is human-verify checkpoint — awaiting visual approval)
- **Files modified:** 4

## Accomplishments
- Exported `PALETTE` and `initials` from `PlayerAvatar.tsx` enabling reuse without duplication
- Extended `getManagerStats` to accept optional `{ tournamentId?, season? }` params using URLSearchParams pattern
- Created `PlayerTradingCard.tsx`: dark gradient card with photo/initials fallback, position badges with %, GLS/AST/GP stats row, and filter selector
- Added CreditCard toggle button to manager header in `PlayerDetailPage.tsx`; external token layout unchanged

## Task Commits

Each task was committed atomically:

1. **Task 1: Export PALETTE + initials, extend getManagerStats** - `5a450b1` (feat)
2. **Task 2: Create PlayerTradingCard and wire toggle** - `89b046b` (feat)

**Plan metadata:** pending (after human-verify approval)

## Files Created/Modified
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` - Self-contained trading card with filter state, query, dark gradient layout
- `frontend/src/features/roster/PlayerAvatar.tsx` - PALETTE and initials exported
- `frontend/src/api/playerView.ts` - getManagerStats extended with optional filter params
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` - Toggle button + conditional card/tab render

## Decisions Made
- Used `'card-stats'` queryKey prefix instead of `'stats'` to avoid cache collision with the table view's `['player-detail', 'stats', playerId]` query
- Photo fallback uses `player.id % PALETTE.length` (not row index) since the card doesn't have a TanStack Table row — consistent with CLAUDE.md semantics

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Task 3 (visual verification checkpoint) is pending user approval
- All TypeScript compiles clean (`npx tsc --noEmit` exits 0)
- Backend compiles clean (`mvn compile -q` exits 0)
- Trading card available at `/players/:id` for managers via toggle button

---
*Phase: 20-trading-card-view*
*Completed: 2026-04-01*

## Self-Check: PASSED

- FOUND: frontend/src/features/player-detail/PlayerTradingCard.tsx
- FOUND: frontend/src/features/player-detail/PlayerDetailPage.tsx
- FOUND: frontend/src/features/roster/PlayerAvatar.tsx
- FOUND: frontend/src/api/playerView.ts
- FOUND: .planning/phases/20-trading-card-view/20-02-SUMMARY.md
- FOUND commit: 5a450b1 (Task 1)
- FOUND commit: 89b046b (Task 2)
