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
  - "Card toggle visible to both manager and external token users"
  - "Red rgba gradient for position badges: opacity 10–90 scaled by percentage (mirrors PositionBreakdownTable)"

requirements-completed: [CARD-04, CARD-05, CARD-06, CARD-07]

# Metrics
duration: 15min
completed: 2026-04-01
---

# Phase 20 Plan 02: Trading Card Frontend Summary

**Dark gradient FIFA-style PlayerTradingCard with All Time / By Season / By Tournament stats selector, toggle for all users (manager + token), red-scale position badges, circle photo with team logo and jersey number overlay**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-04-01T04:06:16Z
- **Completed:** 2026-04-01
- **Tasks:** 3 of 3 (including checkpoint feedback round)
- **Files modified:** 4

## Accomplishments
- Exported `PALETTE` and `initials` from `PlayerAvatar.tsx` enabling reuse without duplication
- Extended `getManagerStats` to accept optional `{ tournamentId?, season? }` params using URLSearchParams pattern
- Created `PlayerTradingCard.tsx`: dark gradient card with photo/initials fallback, position badges with %, GLS/AST/GP stats row, and filter selector
- Added CreditCard toggle button to manager header in `PlayerDetailPage.tsx`
- **Checkpoint feedback applied:** card toggle added to external users, border+padding added, red-scale badge gradients, circle photo layout with team logo and jersey number overlay

## Task Commits

Each task was committed atomically:

1. **Task 1: Export PALETTE + initials, extend getManagerStats** - `5a450b1` (feat)
2. **Task 2: Create PlayerTradingCard and wire toggle** - `89b046b` (feat)
3. **Task 3: Apply checkpoint feedback fixes** - `467e387` (fix)

## Files Created/Modified
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` - Self-contained trading card with filter state, query, dark gradient layout
- `frontend/src/features/roster/PlayerAvatar.tsx` - PALETTE and initials exported
- `frontend/src/api/playerView.ts` - getManagerStats extended with optional filter params
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` - Toggle button + conditional card/tab render

## Decisions Made
- Used `'card-stats'` queryKey prefix instead of `'stats'` to avoid cache collision with the table view's `['player-detail', 'stats', playerId]` query
- Photo fallback uses `player.id % PALETTE.length` (not row index) since the card doesn't have a TanStack Table row — consistent with CLAUDE.md semantics

## Deviations from Plan

### Auto-fixed Issues (Checkpoint Feedback)

These were not in the original plan but applied based on user visual review:

**1. [User Fix 1] External users now see the card toggle**
- **Found during:** Task 3 (checkpoint review)
- **Issue:** Plan spec said token users see no toggle; user requested change
- **Fix:** Added toggle button + conditional card render to external user layout in `PlayerDetailPage.tsx`
- **Files modified:** `frontend/src/features/player-detail/PlayerDetailPage.tsx`
- **Commit:** `467e387`

**2. [User Fix 2] Card border and padding**
- **Found during:** Task 3 (checkpoint review)
- **Fix:** Added `border border-slate-600` and `p-3` to card container
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
- **Commit:** `467e387`

**3. [User Fix 3] Position badges use red-scale gradient**
- **Found during:** Task 3 (checkpoint review)
- **Fix:** Replaced Tailwind gradient classes with `rgba(239,68,68,opacity)` inline style where opacity scales 0.1–0.9 by percentage — mirrors `PositionBreakdownTable` approach
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
- **Commit:** `467e387`

**4. [User Fix 5] Photo redesigned as circle with team logo + jersey number**
- **Found during:** Task 3 (checkpoint review)
- **Fix:** Photo/initials area is now a `w-28 h-28 rounded-full` circle; `VITE_TEAM_LOGO_URL` displayed upper-left (`absolute left-0 top-0`); jersey number displayed upper-right (`absolute right-0 top-0`)
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
- **Commit:** `467e387`

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All TypeScript compiles clean (exit 0)
- Trading card available at `/players/:id` for both managers and external token users via toggle button
- All 5 user fix requests applied and committed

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
- FOUND commit: 4edce05 (Task 3 checkpoint feedback — cherry-picked to main)
- Fix 1 verified: external layout has cardView toggle (PlayerDetailPage.tsx line 208+)
- Fix 2 verified: card has border border-slate-600 and p-3
- Fix 3 verified: redBadgeStyle() function with rgba(239,68,68,opacity) scaling
- Fix 4 verified: PALETTE[player.id % PALETTE.length] for fallback bgClass
- Fix 5 verified: w-28 h-28 rounded-full photo with absolute-positioned team logo + jersey number
