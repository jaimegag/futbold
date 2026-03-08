---
phase: 02-tournament-match-structure
plan: 03
subsystem: api
tags: [spring-boot, jpa, tournament, crud, testcontainers]

# Dependency graph
requires:
  - phase: 02-01
    provides: V2 Flyway migration with tournaments table already in schema

provides:
  - GET /api/tournaments — list all tournaments ordered by created_at DESC
  - GET /api/tournaments/{id} — get tournament by id (404 if missing)
  - POST /api/tournaments — create tournament (201, 400 on missing name or invalid format)
  - PUT /api/tournaments/{id} — update tournament fields
  - DELETE /api/tournaments/{id} — delete tournament (204)
  - com.futbold.tournament package with full CRUD backend

affects: [02-04, 02-05, 02-06, 02-07, 02-08, 02-09]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Canonical CRUD pattern: entity + repository + service + controller + DTO (same as player package)"
    - "TournamentFormat enum with valueOf() in try/catch → 400 on invalid format"
    - "findOrThrow() helper returning ResponseStatusException 404 on missing entity"
    - "TDD: failing integration test committed first (RED), then production code (GREEN)"

key-files:
  created:
    - backend/src/main/java/com/futbold/tournament/TournamentFormat.java
    - backend/src/main/java/com/futbold/tournament/Tournament.java
    - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentDto.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/main/java/com/futbold/tournament/TournamentController.java
    - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
  modified: []

key-decisions:
  - "Format validation via TournamentFormat.valueOf() in try/catch — invalid format returns 400 BAD_REQUEST"
  - "GET /api/tournaments/{id} endpoint added (not in PlayerController) — needed for test verification and future frontend use"

patterns-established:
  - "Enum parsing pattern: TournamentFormat.valueOf(req.format().toUpperCase()) in try/catch → 400"

requirements-completed: [TOUR-01]

# Metrics
duration: 7min
completed: 2026-03-03
---

# Phase 2 Plan 03: Tournament Backend CRUD Summary

**Spring Boot REST backend for tournament CRUD with GET/POST/PUT/DELETE /api/tournaments, format validation (LEAGUE/CUP enum), and Testcontainers integration tests that skip gracefully without Docker**

## Performance

- **Duration:** 7 min
- **Started:** 2026-03-04T00:05:23Z
- **Completed:** 2026-03-04T00:12:00Z
- **Tasks:** 1 (TDD: 2 commits — RED test, GREEN implementation)
- **Files modified:** 7

## Accomplishments

- Tournament backend package `com.futbold.tournament` with full CRUD following canonical player pattern
- All four verification endpoints respond correctly: GET (empty list), POST (201 with body), 404 with JSON error
- Integration test (`TournamentControllerIT`) covers 7 scenarios and skips gracefully without Docker (`disabledWithoutDocker=true`)

## Task Commits

Each task was committed atomically:

1. **Task 1 (RED): TournamentControllerIT — failing test** - `a3689b2` (test)
2. **Task 1 (GREEN): Tournament CRUD backend** - `186764a` (feat)

## Files Created/Modified

- `backend/src/main/java/com/futbold/tournament/TournamentFormat.java` - LEAGUE/CUP enum
- `backend/src/main/java/com/futbold/tournament/Tournament.java` - JPA entity mapping tournaments table
- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` - JpaRepository with findAllByOrderByCreatedAtDesc
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` - TournamentResponse, CreateTournamentRequest, UpdateTournamentRequest records
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` - CRUD + format parsing + findOrThrow
- `backend/src/main/java/com/futbold/tournament/TournamentController.java` - REST endpoints (GET all, GET by id, POST, PUT, DELETE)
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` - 7 integration tests (Testcontainers, disabledWithoutDocker=true)

## Decisions Made

- **GET /api/tournaments/{id} endpoint added** — not present in PlayerController but needed for test verification (deleteTournament test confirms 404 after delete) and useful for future frontend use
- **Format validation via valueOf() try/catch** — straightforward approach consistent with player package's position parsing pattern

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Tournament backend is complete and verified against local Postgres (Flyway V1 schema already had tournaments table)
- Ready for Phase 2 Plan 04 (Tournament frontend) to consume these endpoints
- `GET /api/tournaments`, `POST /api/tournaments`, `PUT /api/tournaments/{id}`, `DELETE /api/tournaments/{id}` all verified working

---
*Phase: 02-tournament-match-structure*
*Completed: 2026-03-03*

## Self-Check: PASSED

- All 7 files present (6 production + 1 integration test)
- Commits verified: a3689b2 (RED), 186764a (GREEN)
- Live API verified: GET returns [], POST returns 201, 404 returns JSON error, 400 on invalid format/missing name
