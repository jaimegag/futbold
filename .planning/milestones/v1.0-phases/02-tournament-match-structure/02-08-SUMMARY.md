---
phase: 02-tournament-match-structure
plan: 08
subsystem: ui
tags: [react, tanstack-query, shadcn-ui, match-events, bulk-replace]

# Dependency graph
requires:
  - phase: 02-tournament-match-structure
    plan: 06
    provides: "matchesApi.getEvents, matchesApi.bulkReplaceEvents, useBulkReplaceEvents, MatchEvent and MatchEventRequest types"
  - phase: 02-tournament-match-structure
    plan: 07
    provides: "MatchDetailPage with squad section, SquadPicker component"
provides:
  - "MatchEventTable bulk event entry component with conditional fields per event type"
  - "Match Events section wired into MatchDetailPage below squad"
affects: [phase-03-stats-standings]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Inline event table with per-row conditional columns (not a Dialog)"
    - "valueAsNumber for minute input per project conventions"
    - "Squad players shown first in player selectors, all players as fallback"
    - "Client-side validation before bulk-replace mutation"

key-files:
  created:
    - frontend/src/features/match/MatchEventTable.tsx
  modified:
    - frontend/src/features/match/MatchDetailPage.tsx

key-decisions:
  - "MatchEventTable is an inline table (not a Dialog) — manager fills multiple rows before hitting Save"
  - "Events can be logged on both SCHEDULED and COMPLETED matches — no lock check in events section"
  - "Squad players grouped first in selectors, all-players shown as fallback for matches with no squad yet"
  - "Client-side validation gates Save: SUBSTITUTION requires both playerId and playerOutId; GOAL without isOwnGoal requires playerId"
  - "Own goal path: isOwnGoal=true clears playerId and shows 'Own Goal' label instead of player selector"

patterns-established:
  - "Inline table pattern: useState rows + addRow/removeRow/updateRow helpers + validation before mutation"
  - "Player selector reuse: PlayerSelect sub-component renders squad group + all-players group in single Select"

requirements-completed: [MTCH-04]

# Metrics
duration: 1min
completed: 2026-03-04
---

# Phase 2 Plan 08: Match Event Bulk Entry Table Summary

**Inline bulk event entry table with conditional GOAL/CARD/SUBSTITUTION fields wired into MatchDetailPage as the Events section**

## Performance

- **Duration:** 1 min
- **Started:** 2026-03-04T00:39:28Z
- **Completed:** 2026-03-04T00:40:37Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Created MatchEventTable: loads existing events on mount, adds/removes rows locally, validates before bulk-replace save
- GOAL rows: player selector + minute + optional assist selector + own-goal checkbox (disables player selector when checked)
- SUBSTITUTION rows: "On:" player selector + "Off:" player selector + minute
- YELLOW_CARD / RED_CARD rows: player selector + minute only
- Wired Events section into MatchDetailPage below Squad, passing squad players and all players for selectors

## Task Commits

Each task was committed atomically:

1. **Task 1: MatchEventTable bulk entry component** - `d8da33b` (feat)
2. **Task 2: Wire MatchEventTable into MatchDetailPage** - `4315ab0` (feat)

**Plan metadata:** (docs commit follows)

## Files Created/Modified
- `frontend/src/features/match/MatchEventTable.tsx` - Bulk event entry table component with per-type conditional fields
- `frontend/src/features/match/MatchDetailPage.tsx` - Updated with squad/allPlayers queries and Events section

## Decisions Made
- MatchEventTable is an inline table (not a Dialog) — bulk-fill before save matches the plan spec
- Events can be logged on both SCHEDULED and COMPLETED matches — no lock check applied
- Squad players appear first in all player selectors as a group; non-squad players appear in an "All Players" group below
- Client-side validation runs before the mutation: substitution requires both player IDs, non-own-goal requires a player
- Own-goal path sets playerId to null in the request per the API spec

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- MTCH-04 complete: match event logging fully functional
- Phase 2 (all 9 plans) now complete — ready for Phase 3 Stats & Standings
- Events are returned sorted ascending by minute from the backend; frontend displays them in load order

## Self-Check: PASSED

- FOUND: frontend/src/features/match/MatchEventTable.tsx
- FOUND: frontend/src/features/match/MatchDetailPage.tsx
- FOUND: .planning/phases/02-tournament-match-structure/02-08-SUMMARY.md
- FOUND commit: d8da33b (Task 1)
- FOUND commit: 4315ab0 (Task 2)
- FOUND commit: 4b2c969 (docs)

---
*Phase: 02-tournament-match-structure*
*Completed: 2026-03-04*
