---
phase: 02-tournament-match-structure
plan: "02"
subsystem: ui
tags: [react-router, navigation, routing, spa]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: RosterPage component — already routed as /roster

provides:
  - BrowserRouter routing shell in App.tsx with five named routes
  - AppNav top navigation bar with Futbold brand and three filled-pill NavLinks
  - Stub TournamentPage, TournamentDetailPage, MatchesPage, MatchDetailPage components

affects:
  - 02-04 (TournamentPage — replaces stub)
  - 02-06 (MatchesPage — replaces stub)
  - 02-07 (MatchDetailPage — replaces stub)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "NavLink className callback for active/inactive pill styling (no external state)"
    - "BrowserRouter inside App.tsx (QueryClientProvider wraps App in main.tsx)"
    - "Stub feature page pattern — TypeScript-safe placeholder until later plan replaces"

key-files:
  created:
    - frontend/src/components/layout/AppNav.tsx
    - frontend/src/features/tournament/TournamentPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchDetailPage.tsx
  modified:
    - frontend/src/App.tsx

key-decisions:
  - "BrowserRouter placed inside App.tsx (not main.tsx) so it sits inside QueryClientProvider"
  - "NavLink with className callback chosen over manual useLocation for active state — idiomatic react-router-dom v7"
  - "Stub pages created as TypeScript-compilable placeholders; will be replaced by Plans 04/06/07"

patterns-established:
  - "NavLink pill pattern: isActive ? filled-pill classes : muted classes — use for all future tab navs"
  - "Stub page pattern: minimal JSX export, TypeScript clean, replaced by later plan"

requirements-completed: [TOUR-01, MTCH-01]

# Metrics
duration: 2min
completed: 2026-03-03
---

# Phase 2 Plan 02: Navigation Shell Summary

**BrowserRouter routing shell with filled-pill AppNav (Roster|Tournaments|Matches) and stub feature pages for TypeScript-clean compilation**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-03T23:57:36Z
- **Completed:** 2026-03-03T23:59:18Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- Created AppNav with Futbold brand and three NavLinks using react-router-dom v7 `className` callback for filled-pill active state — no external state management needed
- Replaced bare `RosterPage` render in App.tsx with BrowserRouter + five routes (/, /roster, /tournaments, /tournaments/:id, /matches, /matches/:id)
- Created TypeScript-clean stub pages for tournament and match features; TypeScript compiles without errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Create AppNav with filled-pill active indicator** - `f488726` (feat)
2. **Task 2: Refactor App.tsx with BrowserRouter and all Phase 2 routes** - `837a327` (feat)

**Plan metadata:** _(docs commit follows)_

## Files Created/Modified
- `frontend/src/components/layout/AppNav.tsx` - Top nav bar with brand + three NavLink pills
- `frontend/src/App.tsx` - Replaced with BrowserRouter routing shell; imports AppNav and all feature pages
- `frontend/src/features/tournament/TournamentPage.tsx` - Stub page for /tournaments
- `frontend/src/features/tournament/TournamentDetailPage.tsx` - Stub page for /tournaments/:id
- `frontend/src/features/match/MatchesPage.tsx` - Stub page for /matches
- `frontend/src/features/match/MatchDetailPage.tsx` - Stub page for /matches/:id

## Decisions Made
- BrowserRouter goes inside App.tsx (inside QueryClientProvider from main.tsx) — avoids needing to restructure main.tsx and keeps router co-located with the App layout
- NavLink className callback (react-router-dom v7 pattern) chosen for active pill — idiomatic, no useLocation boilerplate
- Stub pages kept minimal but TypeScript-clean so later plans can do a clean replacement

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Routing shell is in place; all five routes resolve without 404
- AppNav active-pill navigation works via browser back/forward
- Plans 04, 06, 07 can now replace stub pages with full implementations
- TypeScript compilation is clean — no blockers for downstream plans

---
*Phase: 02-tournament-match-structure*
*Completed: 2026-03-03*
