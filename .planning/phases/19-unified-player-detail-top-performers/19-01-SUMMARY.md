---
phase: 19-unified-player-detail-top-performers
plan: "01"
subsystem: player-detail
tags: [player-view, routing, dual-auth, react, spring-boot]
dependency_graph:
  requires: [phase-18-manager-auth]
  provides: [unified-player-detail-page, manager-view-endpoints]
  affects: [frontend-routing, roster-table, get-link-dialog]
tech_stack:
  added: []
  patterns:
    - "PlayerViewService.getPlayerById for service-layer 404 throwing (CLAUDE.md canonical pattern)"
    - "useAuth() auth-loading gate prevents external layout flash for managers"
    - "Dual-query pattern: conditional queryKey/queryFn based on isManager"
key_files:
  created:
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
  modified:
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - frontend/src/api/playerView.ts
    - frontend/src/App.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/GetLinkDialog.tsx
decisions:
  - "PlayerDetailPage uses authLoading spinner before branching manager vs external layout to prevent flash (D-06)"
  - "PlayerForm uses editingPlayer prop (not player) + onClose (not onOpenChange) — adapted from actual component interface"
  - "tabContent extracted as JSX variable shared by both manager and external render branches"
metrics:
  duration: "~15 minutes"
  completed_date: "2026-03-30"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 7
---

# Phase 19 Plan 01: Unified Player Detail + Routing Summary

**One-liner:** Unified /players/:id page with session-auth manager layout (AppNav + Edit + Get Link) and token-auth external layout (standalone header, read-only), replacing /p/:token route.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Backend manager-view endpoints + frontend API | 61825c7 | PlayerViewController.java, PlayerViewService.java, playerView.ts |
| 2 | Unified PlayerDetailPage + routing + roster links + GetLink URL | 18a0f69 | PlayerDetailPage.tsx (new), App.tsx, columns.tsx, GetLinkDialog.tsx |

## What Was Built

### Task 1: Backend + Frontend API

**PlayerViewService.java:** Added `getPlayerById(Long playerId)` helper — performs player lookup and throws `ResponseStatusException(NOT_FOUND)` from service layer per CLAUDE.md canonical pattern. Controller does not contain `orElseThrow`.

**PlayerViewController.java:** Added two session-authenticated manager-facing endpoints under `/api/players/` (falls under Spring Security's authenticated `/api/**` rule):
- `GET /api/players/{playerId}/view/stats` — delegates to `playerViewService.getPlayerById` then `getPlayerStats`
- `GET /api/players/{playerId}/view/matches` — delegates to `playerViewService.getPlayerById` then `getMatchHistory`

**playerView.ts:** Added `getManagerStats(playerId)` and `getManagerMatchHistory(playerId)` functions to `playerViewApi` — returns the same `StatsResponse`/`MatchHistoryResponse` types as token endpoints.

### Task 2: Frontend

**PlayerDetailPage.tsx (new):** Unified page at `/players/:id` with dual-auth branching:
- While `authLoading === true`: neutral spinner (prevents external layout flash when manager opens page)
- `!user && !token`: "You need a valid player link to view this page." access-denied state
- `isManager === true`: AppNav + player header (photo + name + jersey) + Edit button + Get Link button + Tabs
- `isManager === false && token`: standalone `PlayerViewHeader` + read-only Tabs
- Edit button disabled until full `Player` object fetched from `/api/players/{id}`
- Uses `PlayerForm` with `editingPlayer` prop + `onClose` callback (per actual component interface)

**App.tsx:** Replaced `<Route path="/p/:token" element={<PlayerViewPage />} />` with `<Route path="/players/:id" element={<PlayerDetailPage />} />`. Route stays outside `ProtectedRoute` wrapper (dual-auth page handles its own auth branching). Old `PlayerViewPage` import removed.

**columns.tsx:** Name cell changed from `<span>` to `<Link to="/players/${id}">`. Active players get hover underline + focus ring; inactive players get `pointer-events-none` to prevent navigation.

**GetLinkDialog.tsx:** Share URL changed from `${origin}/p/${token}` to `${origin}/players/${player.id}?token=${generatedToken}`. Existing token records remain valid — only the URL format changed.

## Success Criteria

- [x] Manager navigates to /players/:id via session and sees full player detail with AppNav, Edit, and Get Link buttons
- [x] External user opens /players/:id?token=uuid and sees read-only stats and match history with no manager actions
- [x] Get Link generates /players/:id?token=uuid URL format
- [x] Player name in roster table is a clickable link to /players/:id
- [x] Old /p/:token route no longer exists in App.tsx
- [x] Controller does NOT contain orElseThrow — all ResponseStatusException thrown from PlayerViewService per CLAUDE.md
- [x] No flash of external layout when manager loads page (loading spinner shown during auth check)
- [x] No-access state shown when visiting /players/:id without session or token
- [x] Backend compiles without errors
- [x] TypeScript compiles without errors
- [x] Frontend tests pass (6/6)

## Deviations from Plan

### Auto-adapted interface

**1. [Rule 1 - Bug prevention] Adapted PlayerForm props to match actual component interface**
- **Found during:** Task 2 implementation
- **Issue:** Plan specified `<PlayerForm player={playerQuery.data} open={editOpen} onOpenChange={setEditOpen} />` but actual `PlayerForm` uses `editingPlayer` (not `player`) and `onClose` (not `onOpenChange`)
- **Fix:** Used correct props: `editingPlayer={playerQuery.data}` and `onClose={() => setEditOpen(false)}`
- **Files modified:** frontend/src/features/player-detail/PlayerDetailPage.tsx
- **Commit:** 18a0f69

### tabContent refactor

**2. [Rule 3 - Code clarity] Extracted shared tab content into JSX variable**
- **Found during:** Task 2 implementation
- **Issue:** Manager and external layouts share identical Tabs JSX — duplicating it would create drift risk
- **Fix:** Extracted `const tabContent = <Tabs>...</Tabs>` used by both render branches
- **Files modified:** frontend/src/features/player-detail/PlayerDetailPage.tsx
- **Commit:** 18a0f69

## Known Stubs

None. All data is wired: manager stats/matches from `/api/players/{id}/view/*`, external stats/matches from `/api/player/{token}/*`, and full Player object from `/api/players/{id}` for dialogs.

## Self-Check: PASSED
