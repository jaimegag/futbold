---
phase: 05-player-views
plan: "04"
subsystem: ui
tags: [react, tanstack-query, react-router, tailwind, shadcn, vite]

# Dependency graph
requires:
  - phase: 05-03
    provides: usePlayerStats, usePlayerMatchHistory hooks, playerViewApi, Tabs component
  - phase: 05-02
    provides: /api/player/:token/stats and /api/player/:token/matches endpoints with EXPIRED error code
provides:
  - PlayerViewPage: standalone route /p/:token rendering player stats and match history
  - PlayerViewHeader: minimal header with configurable team identity via Vite env vars
  - StatsTab: 4 stat cards + position breakdown list
  - MatchHistoryTab: match list with date/opponent/result/stat line/events
  - ManagerLayout: layout route component keeping AppNav for manager routes
affects: [05-05]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Layout route pattern (ManagerLayout with Outlet) for separating manager vs public routes
    - Vite env vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) for configurable team identity without backend endpoint

key-files:
  created:
    - frontend/src/features/player-view/PlayerViewPage.tsx
    - frontend/src/features/player-view/PlayerViewHeader.tsx
    - frontend/src/features/player-view/StatsTab.tsx
    - frontend/src/features/player-view/MatchHistoryTab.tsx
    - frontend/.env.local
  modified:
    - frontend/src/App.tsx
    - backend/src/main/resources/application.yml

key-decisions:
  - "ManagerLayout layout route (not wrapper component) keeps AppNav for all manager routes while /p/:token renders standalone"
  - "Vite env vars (VITE_TEAM_NAME/VITE_TEAM_LOGO_URL) for team identity — avoids backend config endpoint for v1"
  - "Error code check: (error as Error & { code?: string }).code === 'EXPIRED' — PlayerApiError not exported from api module"

patterns-established:
  - "Layout route pattern: <Route element={<ManagerLayout />}> with nested routes for nav-wrapped pages"
  - "Public standalone routes placed before layout route in Routes so React Router matches them first"

requirements-completed: [PLAY-02, PLAY-03]

# Metrics
duration: 2min
completed: 2026-03-09
---

# Phase 5 Plan 04: Frontend Player View Pages Summary

**Standalone /p/:token player view with tabbed Stats + Match History, configurable team header, and EXPIRED/invalid error states — no AppNav on player route**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-09T21:24:49Z
- **Completed:** 2026-03-09T21:26:41Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Refactored App.tsx to ManagerLayout pattern so /p/:token renders without AppNav
- Created PlayerViewHeader reading VITE_TEAM_NAME/VITE_TEAM_LOGO_URL from Vite env vars
- Created StatsTab with 4 stat cards (appearances/goals/assists/minutes) and position breakdown list
- Created MatchHistoryTab with match entries showing date/opponent/result/stat line/events
- Created PlayerViewPage with error states (EXPIRED vs generic "Link not found.") and loading spinner

## Task Commits

Each task was committed atomically:

1. **Task 1: App.tsx route + application.yml config + PlayerViewHeader** - `f7a2074` (feat)
2. **Task 2: StatsTab + MatchHistoryTab + PlayerViewPage** - `76360dc` (feat)

## Files Created/Modified
- `frontend/src/App.tsx` - Refactored to ManagerLayout layout route; /p/:token placed outside manager shell
- `frontend/src/features/player-view/PlayerViewPage.tsx` - Standalone page with error/loading/success states and Tabs
- `frontend/src/features/player-view/PlayerViewHeader.tsx` - Minimal header: team logo + team name + player name/jersey
- `frontend/src/features/player-view/StatsTab.tsx` - 4 stat cards in 2x2/4-col grid + position breakdown list
- `frontend/src/features/player-view/MatchHistoryTab.tsx` - Match list newest-first with result color coding and event badges
- `backend/src/main/resources/application.yml` - Added app.team.name / app.team.logo-url config entries with comments
- `frontend/.env.local` - Placeholder VITE_TEAM_NAME and VITE_TEAM_LOGO_URL values

## Decisions Made
- Used layout route pattern (ManagerLayout with Outlet) rather than restructuring to two BrowserRouter instances — cleaner React Router 7 idiom
- Vite env vars for team identity to avoid adding a backend config endpoint for v1
- `PlayerApiError` not exported from api module; used inline intersection type `Error & { code?: string }` for the error code check

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None — TypeScript was clean on first check.

## User Setup Required
Frontend `.env.local` created with placeholder values. To customize team identity:
1. Set `VITE_TEAM_NAME` to the team name in `frontend/.env.local`
2. Set `VITE_TEAM_LOGO_URL` to the team logo URL (optional; empty = no logo shown)
3. Restart `npm run dev` after changes

## Next Phase Readiness
- All player view UI components complete
- /p/:token route live and standalone (no AppNav)
- Ready for Plan 05-05: End-to-End Verification

## Self-Check: PASSED
- All 5 files created and present on disk
- Both task commits (f7a2074, 76360dc) verified in git log

---
*Phase: 05-player-views*
*Completed: 2026-03-09*
