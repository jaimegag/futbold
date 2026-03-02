---
phase: 01-foundation
plan: 06
subsystem: ui
tags: [react, typescript, tanstack-table, avatar, roster]

# Dependency graph
requires:
  - phase: 01-foundation/01-03
    provides: PlayerAvatar component and columns.tsx with TanStack Table
provides:
  - PlayerAvatar with index-based color selection (no collisions up to 12 players)
  - columns.tsx threading row.index from TanStack Table to PlayerAvatar
affects: [any phase rendering the roster table]

# Tech tracking
tech-stack:
  added: []
  patterns: [index-based palette assignment for avatar colors]

key-files:
  created: []
  modified:
    - frontend/src/features/roster/PlayerAvatar.tsx
    - frontend/src/features/roster/columns.tsx

key-decisions:
  - "Index-based avatar color instead of name-hash: guarantees uniqueness up to palette size (12), eliminates birthday-paradox collisions at 7+ players"

patterns-established:
  - "Avatar color: PALETTE[index % PALETTE.length] — never hash on name"

requirements-completed: [ROST-01]

# Metrics
duration: 1min
completed: 2026-03-01
---

# Phase 1 Plan 06: Avatar Color Collision Fix Summary

**Index-based avatar colors via PALETTE[row.index % PALETTE.length] — eliminates hash collisions guaranteed for rosters up to 12 players**

## Performance

- **Duration:** 1 min
- **Started:** 2026-03-02T00:19:32Z
- **Completed:** 2026-03-02T00:20:37Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Replaced djb2-XOR hash color function with index-based palette lookup in PlayerAvatar
- Deleted dead `colorForName` function
- Threaded `row.index` from TanStack Table cell context to PlayerAvatar in columns.tsx
- TypeScript build passes with zero errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Switch PlayerAvatar to index-based color** - `0b94511` (fix)
2. **Task 2: Thread row.index through columns.tsx** - `b8665a6` (fix)

## Files Created/Modified

- `frontend/src/features/roster/PlayerAvatar.tsx` - Added `index: number` prop, replaced `colorForName(name)` with `PALETTE[index % PALETTE.length]`, deleted `colorForName` function
- `frontend/src/features/roster/columns.tsx` - Pass `index={row.index}` to PlayerAvatar in photo column cell renderer

## Decisions Made

- Index-based palette assignment is strictly superior to name hashing for this use case: guaranteed uniqueness up to palette size, simpler code, no hash function needed.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Avatar color collision UAT issue (#5) is closed
- Roster table is ready; all known UAT gaps from Phase 1 are resolved
- Phase 2 (Tournament & Match Structure) can begin

---
*Phase: 01-foundation*
*Completed: 2026-03-01*

## Self-Check: PASSED

- FOUND: frontend/src/features/roster/PlayerAvatar.tsx
- FOUND: frontend/src/features/roster/columns.tsx
- FOUND: .planning/phases/01-foundation/01-06-SUMMARY.md
- FOUND: commit 0b94511 (Task 1)
- FOUND: commit b8665a6 (Task 2)
- CONFIRMED: colorForName function removed
- CONFIRMED: index prop added to PlayerAvatar
- CONFIRMED: row.index threaded in columns.tsx
