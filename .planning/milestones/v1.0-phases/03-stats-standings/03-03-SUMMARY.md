---
phase: 03-stats-standings
plan: "03"
subsystem: api
tags: [spring-boot, jpa, standings, bracket, tournament, rest]

# Dependency graph
requires:
  - phase: 03-01
    provides: V3 Flyway migration adding team_standings, external_matches, round column on matches

provides:
  - TeamStanding JPA entity and repository for team_standings table
  - ExternalMatch JPA entity and repository for external_matches table
  - round field on Match entity mapping V3 migration column
  - GET /api/tournaments/{id}/standings — computed our-team row plus opponent rows sorted by pts/gd/gf
  - POST/PUT/DELETE /api/tournaments/{id}/standings/{standingId} — opponent row CRUD
  - GET /api/tournaments/{id}/bracket — rounds grouped by label, OUR_MATCH + EXTERNAL types
  - POST/PUT/DELETE /api/tournaments/{id}/bracket/external — external match CRUD
  - 400 response if standings called on CUP tournament or bracket called on LEAGUE tournament

affects:
  - "03-06 (frontend standings and bracket UI depends on these endpoints)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Computed aggregate row at read time from completed matches (our-team standings row) rather than storing redundant data"
    - "DataIntegrityViolationException caught at service level for unique constraint violations -> 409 Conflict"
    - "Format guard at service layer: throw 400 if tournament.format != expected format"

key-files:
  created:
    - backend/src/main/java/com/futbold/tournament/TeamStanding.java
    - backend/src/main/java/com/futbold/tournament/TeamStandingRepository.java
    - backend/src/main/java/com/futbold/tournament/ExternalMatch.java
    - backend/src/main/java/com/futbold/tournament/ExternalMatchRepository.java
  modified:
    - backend/src/main/java/com/futbold/match/Match.java
    - backend/src/main/java/com/futbold/match/MatchRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentDto.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/main/java/com/futbold/tournament/TournamentController.java

key-decisions:
  - "Our team standing row is computed at read time from completed matches (W/D/L/GF/GA) — not stored in team_standings to avoid data duplication"
  - "team_standings holds opponent rows only; standingId is null for the computed our-team row to signal it is not editable"
  - "Bracket rounds sorted by earliest match date from our matches; rounds with no our-team match sort by earliest available date (LocalDate.MAX fallback) then alphabetically"
  - "OUR_MATCH entries use homeAway=null default of homeTeam=Us, awayTeam=opponent, isOurTeamHome=false"

patterns-established:
  - "Format guard pattern: check tournament.format at service entry, throw 400 if wrong type"
  - "Computed aggregate row: derive stats from child entities at read time, include alongside stored rows in sorted list"

requirements-completed:
  - TOUR-02
  - TOUR-03

# Metrics
duration: 6min
completed: 2026-03-06
---

# Phase 3 Plan 03: Standings and Bracket Backend Summary

**Standings and bracket REST API for LEAGUE/CUP tournaments with computed our-team row, opponent row CRUD, and round-grouped bracket assembly from OUR_MATCH + EXTERNAL entries**

## Performance

- **Duration:** 6 min
- **Started:** 2026-03-06T03:59:56Z
- **Completed:** 2026-03-06T04:05:46Z
- **Tasks:** 2
- **Files modified:** 9

## Accomplishments
- Added TeamStanding and ExternalMatch JPA entities with repositories, and round field to Match entity
- Built complete standings service logic: computed our-team row from COMPLETED matches (P/W/D/L/GF/GA/GD/Pts), plus manual opponent rows from team_standings, sorted pts desc then gd desc then gf desc
- Built complete bracket service logic: groups OUR_MATCH and EXTERNAL entries by round, sorts rounds by earliest match date, assembles BracketRoundResponse list

## Task Commits

Each task was committed atomically:

1. **Task 1: Add entities, repositories, and round field on Match** - `e058632` (feat)
2. **Task 2: Add standings + bracket DTOs, service methods, and controller endpoints** - `d619c35` (feat)

**Plan metadata:** `8ffe38c` (docs: complete plan)

## Files Created/Modified
- `backend/src/main/java/com/futbold/tournament/TeamStanding.java` - JPA entity for team_standings table with unique constraint on (tournament_id, team_name)
- `backend/src/main/java/com/futbold/tournament/TeamStandingRepository.java` - findByTournamentId and deleteByTournamentIdAndTeamName
- `backend/src/main/java/com/futbold/tournament/ExternalMatch.java` - JPA entity for external_matches table (round, homeTeam, awayTeam, homeScore, awayScore)
- `backend/src/main/java/com/futbold/tournament/ExternalMatchRepository.java` - findByTournamentId
- `backend/src/main/java/com/futbold/match/Match.java` - Added round field mapping V3 migration column
- `backend/src/main/java/com/futbold/match/MatchRepository.java` - Added findByTournamentIdAndStatus and findByTournamentIdAndRoundIsNotNull
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` - Added 9 new DTO records for standings and bracket
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` - Added getStandings, addStanding, updateStanding, deleteStanding, getBracket, createExternalMatch, updateExternalMatch, deleteExternalMatch
- `backend/src/main/java/com/futbold/tournament/TournamentController.java` - Added 8 new endpoints for standings and bracket CRUD

## Decisions Made
- Our team standing row is computed at read time from COMPLETED matches; standingId=null marks it as non-editable by the frontend
- team_standings stores only opponent rows; duplication of our stats avoided
- Bracket rounds sorted by earliest matchDate from our-team matches; rounds containing only external matches (no date) sort after dated rounds, then alphabetically

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- mvnw wrapper not present in project root; used `mvn compile -f backend/pom.xml` directly — no impact on output.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All standings and bracket endpoints are live and compiling
- Plan 03-06 (frontend standings and bracket UI) can now be executed — endpoints provide all required shapes
- MatchRepository has findByTournamentIdAndStatus and findByTournamentIdAndRoundIsNotNull for Plan 03-02 (per-match stats backend) to reuse if needed

## Self-Check: PASSED

All files verified present. Task commits e058632 and d619c35 confirmed in git log.

---
*Phase: 03-stats-standings*
*Completed: 2026-03-06*
