---
phase: 03-stats-standings
plan: "02"
subsystem: api
tags: [spring-boot, jpa, stats, events, match]

# Dependency graph
requires:
  - phase: 03-01
    provides: V3 Flyway migration adding EVENT_DERIVED source value and stats tables
  - phase: 02-stats-standings
    provides: MatchService, MatchEvent, MatchSquad entities and repositories
provides:
  - PlayerMatchStat JPA entity (BIGSERIAL PK, not composite)
  - PlayerMatchPositionMinute JPA entity (composite PK via @IdClass)
  - StatsService with getStats, saveStats, recomputeGoalsAssistsFromEvents, syncStatRowsToSquad, resetStatToEventDerived
  - StatsController exposing GET/PUT /api/matches/{id}/stats and POST /api/matches/{id}/stats/{statId}/reset
  - MatchService extended to trigger stats recomputation on event save and squad sync on squad update
affects:
  - 03-04 (frontend PlayerStatsTable consumes these endpoints)
  - 03-05 (aggregate standings reads per-match stats)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "@IdClass for composite PK on position_minutes table (stat_id + position)"
    - "CascadeType.ALL + orphanRemoval=true on positionMinutes for cascade save/delete"
    - "One-directional service call: MatchService -> StatsService (no circular bean dependency)"
    - "Event-driven recomputation via JPQL aggregate queries in same @Transactional"

key-files:
  created:
    - backend/src/main/java/com/futbold/stats/PlayerMatchStat.java
    - backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinute.java
    - backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinuteId.java
    - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
    - backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinuteRepository.java
    - backend/src/main/java/com/futbold/stats/StatsDto.java
    - backend/src/main/java/com/futbold/stats/StatsService.java
    - backend/src/main/java/com/futbold/stats/StatsController.java
  modified:
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/main/java/com/futbold/match/MatchEventRepository.java

key-decisions:
  - "MANUAL source rows are never overwritten by recomputeGoalsAssistsFromEvents — only EVENT_DERIVED rows are updated"
  - "getStats and saveStats return 400 for non-COMPLETED matches — stats only available once match is completed"
  - "syncStatRowsToSquad creates blank rows (all zeros, EVENT_DERIVED) for new squad members; deletes rows for removed players"
  - "positionMinutes replaced wholesale on save via List.clear() + cascade — no manual delete query needed"
  - "JPQL string literal 'GOAL' used in eventType comparison — valid for @Enumerated(STRING) fields"

patterns-established:
  - "StatsService is a pure service — no @RestController dependency, called by MatchService and StatsController"
  - "MatchEventRepository JPQL aggregate queries return List<Object[]> for goal/assist counts"

requirements-completed:
  - STAT-01
  - STAT-02
  - STAT-04

# Metrics
duration: 6min
completed: 2026-03-06
---

# Phase 3 Plan 02: Per-Match Stats Backend Summary

**Per-match stats REST API with event-driven goal/assist recomputation, MANUAL source override protection, and squad-sync row lifecycle management**

## Performance

- **Duration:** 6 min
- **Started:** 2026-03-06T04:00:14Z
- **Completed:** 2026-03-06T04:06:07Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments

- Full `com.futbold.stats` package with 8 files: 2 entities, 1 id class, 2 repositories, 1 DTO class, 1 service, 1 controller
- Event-driven recomputation: saving match events now atomically recomputes goals/assists for all EVENT_DERIVED stat rows via `recomputeGoalsAssistsFromEvents()` in same `@Transactional`
- MANUAL source rows are immutable to recomputation — only explicitly reset via `POST /api/matches/{id}/stats/{statId}/reset`
- Squad changes automatically create/delete stat rows via `syncStatRowsToSquad()` triggered from `MatchService.updateSquad()`

## Task Commits

Each task was committed atomically:

1. **Task 1: Create stats entities, repositories, and DTOs** - `bf91bf7` (feat)
2. **Task 2: Create StatsService, StatsController, extend MatchService** - `3d20fe3` (feat)

**Plan metadata:** (docs commit — see below)

## Files Created/Modified

- `backend/src/main/java/com/futbold/stats/PlayerMatchStat.java` - JPA entity for player_match_stats with BIGSERIAL PK, @OneToMany positionMinutes with CascadeType.ALL
- `backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinute.java` - JPA entity for player_match_position_minutes with @IdClass composite PK (stat_id + position)
- `backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinuteId.java` - Serializable id class for @IdClass with Long stat + String position fields
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` - JPA repository with findByMatchId, findByMatchIdAndPlayerId, deleteByMatchIdAndPlayerId
- `backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinuteRepository.java` - JPA repository with findByStatId, deleteByStatId
- `backend/src/main/java/com/futbold/stats/StatsDto.java` - DTO records: StatRowResponse, SaveStatsRequest, StatRowRequest, PositionMinuteResponse/Request
- `backend/src/main/java/com/futbold/stats/StatsService.java` - Core stats service with CRUD + event recomputation + squad sync + reset
- `backend/src/main/java/com/futbold/stats/StatsController.java` - REST controller at /api/matches/{matchId}/stats
- `backend/src/main/java/com/futbold/match/MatchService.java` - Added StatsService injection; bulkReplaceEvents calls recompute, updateSquad calls sync
- `backend/src/main/java/com/futbold/match/MatchEventRepository.java` - Added countGoalsByPlayer and countAssistsByPlayer JPQL aggregate queries

## Decisions Made

- MANUAL source rows are never overwritten by recomputeGoalsAssistsFromEvents — only EVENT_DERIVED rows update on event save
- getStats/saveStats return 400 for non-COMPLETED matches per locked plan decision
- positionMinutes replaced wholesale on save using List.clear() + CascadeType.ALL orphanRemoval — no explicit delete query
- JPQL string literal 'GOAL' used in eventType comparison (valid for @Enumerated(STRING))
- MatchService -> StatsService is one-directional — no circular Spring bean dependency

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Per-match stats backend fully operational — Plan 03-04 (frontend PlayerStatsTable) can consume GET/PUT /api/matches/{id}/stats
- Plan 03-05 (aggregate standings) can query PlayerMatchStatRepository.findByMatchId() for per-player stats
- Backend compile passes with zero errors, all 8 new files in com.futbold.stats package

---
*Phase: 03-stats-standings*
*Completed: 2026-03-06*
