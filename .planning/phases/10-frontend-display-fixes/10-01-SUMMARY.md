---
phase: 10-frontend-display-fixes
plan: 01
subsystem: ui
tags: [react, vite, env-vars, forms, tabs]

# Dependency graph
requires:
  - phase: 06-stats-enhancements
    provides: VITE_TEAM_NAME env var pattern (NAV-01)
provides:
  - Corrected positions field label in player add/edit form
  - VITE_TEAM_NAME used in cup bracket match display (no hardcoded 'Us')
  - VITE_TEAM_NAME used in league standings our-team row (no '(us)' annotation)
  - Stats tabs reordered to By Tournament > By Season > All Time with Tournament as default
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Module-level teamName constant: const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team' — same as AppNav and PlayerViewHeader"

key-files:
  created: []
  modified:
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/features/tournament/LeagueStandingsTable.tsx
    - frontend/src/features/roster/PlayerForm.tsx
    - frontend/src/features/stats/StatsPage.tsx

key-decisions:
  - "Remove '(us)' annotation from standings — bg-muted/50 row highlight already identifies our team visually"
  - "Stats default tab is 'by-tournament' — most relevant view for active team management"

patterns-established:
  - "VITE_TEAM_NAME pattern: module-level const outside component, ?? 'My Team' fallback — consistent with AppNav.tsx and PlayerViewHeader.tsx"

requirements-completed: [ROST-06, CUP-01, STND-01, STAT-09]

# Metrics
duration: 2min
completed: 2026-03-22
---

# Phase 10 Plan 01: Frontend Display Fixes Summary

**Four UI label/display fixes: VITE_TEAM_NAME replaces hardcoded 'Us' in bracket and standings, positions field relabelled 'Main positions', stats tabs reordered to Tournament > Season > All Time**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-22T02:11:21Z
- **Completed:** 2026-03-22T02:13:00Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- Cup bracket MatchCard now shows team name from VITE_TEAM_NAME env var instead of 'Us'
- League standings our-team row shows team name from env var; removed redundant '(us)' annotation
- Player add/edit form positions field relabelled from 'Positions' to 'Main positions'
- Stats page default tab is now 'By Tournament' and tab order is Tournament > Season > All Time

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix team name display in cup bracket and league standings** - `3d046a2` (fix)
2. **Task 2: Fix positions label and stats tab order** - `ff6cfb1` (fix)

## Files Created/Modified
- `frontend/src/features/tournament/CupBracketSection.tsx` - Added module-level teamName const, replaced 'Us' literals in MatchCard
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` - Added module-level teamName const, replaced teamName+annotation with conditional teamName render
- `frontend/src/features/roster/PlayerForm.tsx` - Changed FormLabel from 'Positions' to 'Main positions'
- `frontend/src/features/stats/StatsPage.tsx` - Changed default tab to 'by-tournament', reordered tabs array

## Decisions Made
- Removed the `(us)` annotation from standings — the `bg-muted/50` row highlight already visually identifies the our-team row; the text annotation was redundant
- Stats default tab set to 'by-tournament' as the most actionable view for a team manager actively playing tournaments

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required. VITE_TEAM_NAME must already be set in the team's `.env` for the env var to resolve (existing requirement, not new).

## Next Phase Readiness
- Phase 10 plan 01 complete; all four display bugs resolved
- Phase 11 (CSV Import Accuracy) can proceed independently

---
*Phase: 10-frontend-display-fixes*
*Completed: 2026-03-22*
