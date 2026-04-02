---
phase: 20-trading-card-view
plan: 01
subsystem: api
tags: [spring-boot, jpa, jpql, player-view, stats]

# Dependency graph
requires:
  - phase: 19
    provides: PlayerViewController, PlayerViewService, PlayerMatchStatRepository with findByPlayerIdWithMatch
provides:
  - GET /api/players/{id}/view/stats?tournamentId=X&season=Y filtered stats endpoint
  - findByPlayerIdWithMatchFiltered JPQL query for per-tournament/per-season single-player stat lookups
affects: [20-trading-card-view plan 02 (frontend card UI will call this endpoint with filter params)]

# Tech tracking
tech-stack:
  added: []
  patterns: [JPQL IS NULL OR filter pattern for optional params, service method overload via param addition]

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java

key-decisions:
  - "Reuse existing findByPlayerIdWithMatch for all-time case (null params) to preserve query path and avoid regressions"
  - "(:param IS NULL OR ...) JPQL pattern mirrors existing findAggregateStats filter — consistent approach"

patterns-established:
  - "Optional filter params: service branches on null check, delegates to filtered or unfiltered query"

requirements-completed: [CARD-06]

# Metrics
duration: 5min
completed: 2026-04-01
---

# Phase 20 Plan 01: Stats Endpoint Filter Extension Summary

**Extended GET /api/players/{id}/view/stats with optional tournamentId and season query params using JPQL IS NULL OR filter pattern**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-04-01T04:00:00Z
- **Completed:** 2026-04-01T04:04:04Z
- **Tasks:** 1
- **Files modified:** 3

## Accomplishments

- Added `findByPlayerIdWithMatchFiltered` JPQL query with `:tournamentId IS NULL OR` and `:season IS NULL OR` guards
- Updated `PlayerViewService.getPlayerStats` signature to accept `Long tournamentId, String season`; branches to filtered or unfiltered query based on null check
- Extended manager stats endpoint `GET /api/players/{playerId}/view/stats` with `@RequestParam(required = false)` for both params
- Token-based `getStats` endpoint updated to pass `null, null` — behavior unchanged

## Task Commits

1. **Task 1: Add filtered repository query and extend service + controller** - `c54c816` (feat)

## Files Created/Modified

- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` - Added `findByPlayerIdWithMatchFiltered` JPQL query
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` - Extended `getPlayerStats` signature with tournamentId + season params
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` - Added `@RequestParam(required = false)` to manager endpoint; token endpoint passes `null, null`

## Decisions Made

- Reuse the unfiltered `findByPlayerIdWithMatch` query when both params are null — avoids touching a working query path and reduces regression risk.
- Mirror the `(:param IS NULL OR ...)` JPQL pattern already used in `findAggregateStats` — consistency makes the codebase easier to follow.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Backend endpoint ready; plan 02 frontend card UI can call `?tournamentId=X` or `?season=Y` to get filtered stats.
- No blockers.

---
*Phase: 20-trading-card-view*
*Completed: 2026-04-01*
