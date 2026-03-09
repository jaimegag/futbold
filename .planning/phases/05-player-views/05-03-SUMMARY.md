---
phase: 05-player-views
plan: "03"
subsystem: ui
tags: [react, tanstack-query, shadcn-ui, radix-ui, typescript]

# Dependency graph
requires:
  - phase: 05-02
    provides: "Backend token endpoints (GET/POST /api/player/{playerId}/token) and player view API"
provides:
  - "Tabs component (shadcn/ui wrapper over radix-ui Tabs)"
  - "playerViewApi module with EXPIRED error code handling"
  - "TanStack Query hooks for player stats, match history, and token generation"
  - "GetLinkDialog: manager UI for generating, copying, and regenerating player links"
  - "Roster table updated with Get Link button replacing disabled Stats placeholder"
affects:
  - "05-04 (player view page uses Tabs, playerViewApi, and usePlayerView hooks)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "playerViewApi: separate API module for player-facing routes vs manager API"
    - "EXPIRED error code: thrown Error with .code property for client-side error type discrimination"
    - "GetLinkDialog: useQuery to pre-populate existing token on open, useEffect with open in deps for Radix Dialog reset"

key-files:
  created:
    - frontend/src/components/ui/tabs.tsx
    - frontend/src/api/playerView.ts
    - frontend/src/features/player-view/usePlayerView.ts
    - frontend/src/features/roster/GetLinkDialog.tsx
  modified:
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/RosterPage.tsx

key-decisions:
  - "Separate playerViewApi module (not merged with players.ts) — player-facing routes have different auth semantics (token vs manager session)"
  - "GetLinkDialog uses useQuery (not useState) for existing token — server is source of truth; dialog pre-populates without manager needing to click Generate"
  - "PlayerTable updated to pass onGetLink through to buildColumns rather than wiring in RosterPage directly — maintains single columns definition"

patterns-established:
  - "Error code discrimination: PlayerApiError extends Error with code property set to error body field — allows catch handlers to branch on EXPIRED vs other errors"
  - "Dialog pre-population pattern: useQuery enabled by open && id != null, useEffect syncs data into local state with open in deps"

requirements-completed:
  - PLAY-01

# Metrics
duration: 12min
completed: 2026-03-09
---

# Phase 5 Plan 03: Frontend Token Management UI Summary

**shadcn/ui Tabs component, playerViewApi with EXPIRED error handling, TanStack Query hooks, and GetLinkDialog manager UI for generating/copying/regenerating player share links**

## Performance

- **Duration:** 12 min
- **Started:** 2026-03-09T21:30:00Z
- **Completed:** 2026-03-09T21:42:00Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- Tabs component ready for plan 05-04 player view page (shadcn/ui pattern over radix-ui)
- playerViewApi module with dedicated EXPIRED error code handling — client code can branch on `err.code === 'EXPIRED'`
- GetLinkDialog correctly pre-populates URL for players with existing tokens — no "Generate Link" flash
- Regenerate flow has confirmation step with clear warning that old link stops immediately
- Manager roster table now has functional "Get Link" action in every row

## Task Commits

Each task was committed atomically:

1. **Task 1: Tabs component + playerViewApi + usePlayerView hooks** - `47d3fde` (feat)
2. **Task 2: GetLinkDialog + roster column + RosterPage wiring** - `fe303dc` (feat)

**Plan metadata:** (pending — this commit)

## Files Created/Modified

- `frontend/src/components/ui/tabs.tsx` - shadcn/ui Tabs wrapper over radix-ui Tabs primitive
- `frontend/src/api/playerView.ts` - Player-facing API module: getStats, getMatchHistory, generateToken, getExistingToken; EXPIRED error code via code property on thrown Error
- `frontend/src/features/player-view/usePlayerView.ts` - TanStack Query hooks: usePlayerStats, usePlayerMatchHistory (retry: false), useGenerateToken
- `frontend/src/features/roster/GetLinkDialog.tsx` - Manager dialog: query existing token, pre-populate URL, copy to clipboard, regenerate with confirmation
- `frontend/src/features/roster/columns.tsx` - Added onGetLink to ColumnActions interface; replaced disabled Stats button with Get Link
- `frontend/src/features/roster/PlayerTable.tsx` - Added onGetLink prop, passes to buildColumns
- `frontend/src/features/roster/RosterPage.tsx` - getLinkPlayer state, GetLinkDialog rendered alongside PlayerForm

## Decisions Made

- Kept playerViewApi separate from players.ts — player-facing routes carry token auth semantics vs manager endpoints which are sessionless in current design; mixing them would obscure the distinction
- GetLinkDialog drives existence check via useQuery (not local state) — ensures the dialog always reflects server truth when opened for any player
- PlayerTable accepted the new onGetLink prop rather than bypassing it through RosterPage columns override — maintains single source of columns definition

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Updated PlayerTable to accept and forward onGetLink**

- **Found during:** Task 2 (GetLinkDialog + roster column + RosterPage wiring)
- **Issue:** Plan specified adding onGetLink to ColumnActions in columns.tsx and wiring it in RosterPage, but PlayerTable sits between them and passed a fixed actions object to buildColumns — adding onGetLink to ColumnActions without adding it to PlayerTable's props would cause a TypeScript error
- **Fix:** Added onGetLink to PlayerTableProps and forwarded it to buildColumns
- **Files modified:** frontend/src/features/roster/PlayerTable.tsx
- **Verification:** TypeScript compilation clean
- **Committed in:** fe303dc (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 2 - missing prop threading)
**Impact on plan:** Necessary for compilation — PlayerTable is the bridge between RosterPage and buildColumns. No scope creep.

## Issues Encountered

The project uses the `radix-ui` unified package (not individual `@radix-ui/react-*` packages). The plan spec used `@radix-ui/react-tabs` import syntax. Adjusted tabs.tsx to use `import { Tabs as TabsPrimitive } from "radix-ui"` matching the pattern in dialog.tsx. TypeScript clean with the unified import.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Tabs, playerViewApi, and usePlayerView hooks are ready for plan 05-04 player view page
- GetLinkDialog in production — manager can generate and share player links today
- No blockers for 05-04

---
*Phase: 05-player-views*
*Completed: 2026-03-09*
