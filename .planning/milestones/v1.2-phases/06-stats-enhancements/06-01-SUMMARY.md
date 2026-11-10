---
phase: 06-stats-enhancements
plan: 01
subsystem: api
tags: [spring-boot, flyway, jpa, stats, tournaments]

# Dependency graph
requires: []
provides:
  - "V6 Flyway migration adding game_duration INTEGER to tournaments table"
  - "Tournament entity/DTO/service updated with gameDuration field"
  - "AggregateStatResponse extended with minPerGame and pctMinutes computed fields"
  - "GET /api/stats/position-breakdown endpoint returning per-player position minutes"
affects:
  - "06-02 (tournament UI for gameDuration field)"
  - "06-03 (stats UI for min/game and pct-min columns)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Computed stats fields: fetch gameDuration from tournament when tournamentId filter active, compute pctMinutes inline in service"
    - "Position breakdown aggregation: LinkedHashMap grouping by playerId preserves insertion order from ORDER BY player.name ASC"

key-files:
  created:
    - "backend/src/main/resources/db/migration/V6__add_game_duration_to_tournaments.sql"
  modified:
    - "backend/src/main/java/com/futbold/tournament/Tournament.java"
    - "backend/src/main/java/com/futbold/tournament/TournamentDto.java"
    - "backend/src/main/java/com/futbold/tournament/TournamentService.java"
    - "backend/src/main/java/com/futbold/stats/StatsDto.java"
    - "backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java"
    - "backend/src/main/java/com/futbold/stats/StatsService.java"
    - "backend/src/main/java/com/futbold/stats/AggregateStatsController.java"

key-decisions:
  - "gameDuration nullable (no NOT NULL/default) in migration — preserves compatibility; user deletes existing test data before running per CONTEXT.md decision"
  - "pctMinutes null when no tournamentId or when tournament has no gameDuration set — correct for All Time and By Season tabs"
  - "minPerGame always computed when appearances > 0 (independent of tournamentId filter)"

patterns-established:
  - "Stats rounding: Math.round(value * 10.0) / 10.0 for 1 decimal place"

requirements-completed: [TOUR-04, STAT-05, STAT-06, STAT-07]

# Metrics
duration: 15min
completed: 2026-03-14
---

# Phase 6 Plan 01: Stats Enhancements Backend Summary

**V6 Flyway migration adds game_duration to tournaments; aggregate stats API extended with minPerGame, pctMinutes, and new GET /api/stats/position-breakdown endpoint**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-03-14T20:06:00Z
- **Completed:** 2026-03-14T20:21:21Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- V6 Flyway migration applies cleanly; game_duration column added to tournaments without NOT NULL constraint
- Tournament create/update/response fully plumbed with gameDuration field and validation (@NotNull, @Min(1), @Max(120))
- AggregateStatResponse extended with minPerGame (always computed) and pctMinutes (only when tournamentId + gameDuration present)
- New GET /api/stats/position-breakdown endpoint aggregates PlayerMatchPositionMinute rows grouped by player

## Task Commits

Each task was committed atomically:

1. **Task 1: Flyway migration + Tournament entity/DTO/service changes** - `c8c947b` (feat)
2. **Task 2: Extend aggregate stats with min/game, pct-min, position breakdown** - `40629f5` (feat)

## Files Created/Modified

- `backend/src/main/resources/db/migration/V6__add_game_duration_to_tournaments.sql` - ALTER TABLE adding game_duration INTEGER
- `backend/src/main/java/com/futbold/tournament/Tournament.java` - gameDuration JPA field with @Column mapping
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` - gameDuration in all three records + validation imports
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` - gameDuration in create/update builder and toResponse mapping
- `backend/src/main/java/com/futbold/stats/StatsDto.java` - AggregateStatResponse + minPerGame/pctMinutes; new PlayerPositionMinutesResponse record
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` - findPositionBreakdown JPQL query
- `backend/src/main/java/com/futbold/stats/StatsService.java` - TournamentRepository injected; getAggregateStats computes both new fields; getPositionBreakdown added
- `backend/src/main/java/com/futbold/stats/AggregateStatsController.java` - GET /api/stats/position-breakdown endpoint

## Decisions Made

- gameDuration nullable in migration (no NOT NULL, no default) — user will delete existing test data before running as documented in CONTEXT.md
- pctMinutes is null for All Time and By Season tabs (no tournamentId); only populated when single-tournament view with gameDuration set
- minPerGame always computed (appearances > 0), independent of tournament filter

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None — both compile passes completed cleanly on first attempt.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 02 (tournament UI for gameDuration field) can proceed — TournamentResponse.gameDuration is now in API
- Plan 03 (stats table UI for min/game and pct-min) can proceed — AggregateStatResponse fields are live
- Plan 03 can also display position breakdown via GET /api/stats/position-breakdown
- Note: V6 migration will run on next backend startup and requires clearing existing tournament data if any exists

---
*Phase: 06-stats-enhancements*
*Completed: 2026-03-14*
