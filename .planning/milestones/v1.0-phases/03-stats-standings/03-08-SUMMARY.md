---
phase: 03-stats-standings
plan: 08
subsystem: api
tags: [spring-boot, react, match, round, cup-bracket, dto, typescript]

# Dependency graph
requires:
  - phase: 03-stats-standings
    provides: "CupBracketSection that groups OUR_MATCH entries by round label"
provides:
  - "round field wired end-to-end: DB -> DTO -> Service -> API -> TS types -> MatchForm -> MatchDetailPage"
  - "Optional Round input in Add/Edit Match dialog"
  - "Round displayed in Match Detail page Match Info section"
affects:
  - cup-bracket
  - match-form
  - match-detail

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Nullable String field added to all three MatchDto records (MatchResponse, CreateMatchRequest, UpdateMatchRequest)"
    - "Empty string -> null normalization in MatchForm onSubmit for optional text fields"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - frontend/src/types/match.ts
    - frontend/src/features/match/MatchForm.tsx
    - frontend/src/features/match/MatchDetailPage.tsx

key-decisions:
  - "round cleared when UpdateMatchRequest.round is null — allows removing a round assignment via edit"
  - "round field is optional in form (empty string normalized to null before sending to API)"

patterns-established:
  - "Optional text fields: z.string().max(N).optional().or(z.literal('')) in schema; '' -> null in onSubmit"

requirements-completed: [TOUR-03]

# Metrics
duration: 2min
completed: 2026-03-07
---

# Phase 3 Plan 08: Round Field End-to-End Summary

**round field wired from MatchDto records through MatchService, TypeScript types, MatchForm optional input, and MatchDetailPage display — enabling cup bracket grouping by round label**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-07T16:14:41Z
- **Completed:** 2026-03-07T16:16:46Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments
- Added `String round` to all three MatchDto records (MatchResponse, CreateMatchRequest, UpdateMatchRequest)
- Wired round in MatchService create(), update(), and toMatchResponse() — field now persisted and returned by API
- Added `round: string | null` to Match, CreateMatchDto, UpdateMatchDto TypeScript interfaces
- Added optional Round text input to MatchForm with proper schema, defaultValues, reset, and onSubmit handling
- Rendered round in MatchDetailPage Match Info dl when non-null

## Task Commits

Each task was committed atomically:

1. **Task 1: Add round to MatchDto records and wire in MatchService** - `6a95592` (feat)
2. **Task 2: Add round to frontend types, MatchForm, and MatchDetailPage** - `08b30e3` (feat)

**Plan metadata:** (docs commit below)

## Files Created/Modified
- `backend/src/main/java/com/futbold/match/MatchDto.java` - Added String round to MatchResponse, CreateMatchRequest, UpdateMatchRequest
- `backend/src/main/java/com/futbold/match/MatchService.java` - Wired round in create(), update(), toMatchResponse()
- `frontend/src/types/match.ts` - Added round to Match, CreateMatchDto, UpdateMatchDto
- `frontend/src/features/match/MatchForm.tsx` - Added round schema field, defaultValues, reset, onSubmit, FormField UI
- `frontend/src/features/match/MatchDetailPage.tsx` - Added conditional round display in Match Info dl

## Decisions Made
- round cleared when UpdateMatchRequest.round is null — editing a match can remove its round assignment (correct UX)
- Empty string normalized to null before sending to API (consistent with existing venue field pattern)

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
None - backend compiled cleanly, TypeScript passed with no errors on first attempt.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Cup bracket OUR_MATCH entries can now be assigned round labels via the match form
- CupBracketSection grouping by round is now functional (bracket reads round from matches table)
- No blockers — ready for remaining gap closure plans in Phase 3

---
*Phase: 03-stats-standings*
*Completed: 2026-03-07*
