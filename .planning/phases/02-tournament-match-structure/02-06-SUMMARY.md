---
phase: 02-tournament-match-structure
plan: 06
subsystem: ui
tags: [react, tanstack-query, tanstack-table, react-hook-form, zod, shadcn, date-fns]

# Dependency graph
requires:
  - phase: 02-tournament-match-structure
    plan: 02
    provides: "React Router routes for /matches and /matches/:id, MatchesPage and MatchDetailPage stubs"
  - phase: 02-tournament-match-structure
    plan: 04
    provides: "tournamentsApi.getAll, TOURNAMENTS_KEY — used in MatchForm tournament selector"
  - phase: 02-tournament-match-structure
    plan: 05
    provides: "Match backend API (GET /api/matches, POST, PUT, PATCH score/status, DELETE, squad, events)"

provides:
  - TypeScript types for Match, MatchEvent, SquadEntry, CreateMatchDto, UpdateMatchDto, UpdateScoreDto, UpdateStatusDto, MatchEventRequest
  - matchesApi covering all match endpoints (CRUD, score, status, squad, events)
  - MATCHES_KEY and full mutations hook (useCreateMatch, useUpdateMatch, useUpdateScore, useUpdateStatus, useDeleteMatch, useUpdateSquad, useBulkReplaceEvents)
  - MatchForm dialog for creating and editing matches (tournament selector, date, opponent, venue, home/away)
  - MatchTable with TanStack Table, result color-coding rows (green=W, amber=D, red=L), row-click navigation to /matches/:id
  - MatchesPage replacing stub at /matches with full match list UI

affects: [02-07, 02-08, 02-09]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "resultClass() helper function for row color-coding based on match result"
    - "stopPropagation on action button container to prevent row-click navigation triggering on delete/edit"
    - "Tournament selector in MatchForm uses numeric string conversion: onValueChange=(val)=>field.onChange(Number(val))"
    - "Default sort by matchDate desc in MatchTable (most recent first)"

key-files:
  created:
    - frontend/src/types/match.ts
    - frontend/src/api/matches.ts
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/MatchForm.tsx
    - frontend/src/features/match/MatchTable.tsx
  modified:
    - frontend/src/features/match/MatchesPage.tsx

key-decisions:
  - "Tournament selector disabled when editing a match (tournament is immutable after creation)"
  - "Score displayed as 'gf : ga' with em-dashes when null (e.g., '– : –' for unplayed matches)"
  - "MatchTable default sort is matchDate descending — most recent matches shown first"
  - "useUpdateSquad and useBulkReplaceEvents exported from useMatchMutations for Plan 07 (match detail) use"

patterns-established:
  - "resultClass(): string — pure function pattern for conditional row class based on entity state"
  - "Numeric Select value: convert string→number with Number(val) in onValueChange, convert number→string with String(field.value) for value prop"

requirements-completed: [MTCH-01, MTCH-02]

# Metrics
duration: 3min
completed: 2026-03-04
---

# Phase 2 Plan 06: Match List Frontend Summary

**Color-coded match list at /matches with TanStack Table, result badges (W/D/L), MatchForm dialog using tournament selector, and full matchesApi + mutations hook for all match endpoints**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-03-04T00:30:24Z
- **Completed:** 2026-03-04T00:33:00Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments

- Match types, API client, and full mutations hook ready for use by Plan 07 (match detail)
- MatchesPage replaces "Coming soon..." stub with live TanStack Query data and color-coded table
- MatchTable rows click to /matches/:id; action buttons stop propagation to avoid double-navigation

## Task Commits

Each task was committed atomically:

1. **Task 1: Match types, API client, and mutations hook** - `67273ee` (feat)
2. **Task 2: MatchForm, MatchTable, and MatchesPage** - `5a1ba50` (feat)

## Files Created/Modified

- `frontend/src/types/match.ts` - TypeScript interfaces: Match, MatchEvent, SquadEntry, CreateMatchDto, UpdateMatchDto, UpdateScoreDto, UpdateStatusDto, MatchEventRequest
- `frontend/src/api/matches.ts` - matchesApi: all match REST endpoints (getAll, getById, create, update, updateScore, updateStatus, delete, getSquad, updateSquad, getEvents, bulkReplaceEvents)
- `frontend/src/features/match/useMatchMutations.ts` - MATCHES_KEY + 7 mutation hooks, invalidating appropriate query keys
- `frontend/src/features/match/MatchForm.tsx` - Dialog with tournament selector (from tournamentsApi), date, opponent, venue, home/away; open-in-deps reset (CLAUDE.md); empty strings normalized to null before submit
- `frontend/src/features/match/MatchTable.tsx` - TanStack Table with resultClass() row color-coding; result badges; row-click navigation; stopPropagation on action buttons
- `frontend/src/features/match/MatchesPage.tsx` - Replaces stub; useQuery(MATCHES_KEY) with isLoading/error states; Add match button; match count subtitle

## Decisions Made

- **Tournament selector disabled in edit mode:** Tournament is immutable after match creation. The backend PUT endpoint only accepts matchDate/opponent/venue/homeAway — tournamentId change would require a separate backend endpoint.
- **Default sort descending by date:** Most recent matches shown first, which is the natural reading order for match history.
- **useUpdateSquad and useBulkReplaceEvents exported:** These mutations are implemented in this plan (data layer) even though they are consumed in Plan 07 (match detail UI). Avoids splitting the mutations file.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Match list UI complete; match detail page (Plan 07) can import matchesApi, MATCHES_KEY, useUpdateScore, useUpdateStatus, useUpdateSquad, useBulkReplaceEvents directly
- MatchDetailPage stub at /matches/:id is ready to be replaced by Plan 07
- TypeScript compiles without errors

---
*Phase: 02-tournament-match-structure*
*Completed: 2026-03-04*
