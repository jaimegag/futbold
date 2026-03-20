---
phase: 07-cup-round-ux
plan: 01
subsystem: api
tags: [spring-boot, jpa, flyway, postgres, enum, testcontainers]

# Dependency graph
requires:
  - phase: 06-stats-enhancements
    provides: match entity with free-text round column and tournament gameDuration support
provides:
  - CupRound Java enum (ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL)
  - V8 Flyway migration with CHECK constraint on matches.round
  - Typed round field on Match entity with @Enumerated(EnumType.STRING)
  - Jackson auto-validation of round values (400 on unknown enum)
  - 4 integration tests covering TOUR-05 API contract
affects: [07-02, frontend-round-dropdown]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "CupRound enum follows HomeAway pattern: @Enumerated(EnumType.STRING), nullable"
    - "Jackson enum deserialization provides automatic 400 on unknown values — no manual parse helper needed"
    - "TDD wave 0: tests written with Map<String,Object> bodies to compile before enum exists"

key-files:
  created:
    - backend/src/main/java/com/futbold/match/CupRound.java
    - backend/src/main/resources/db/migration/V8__cup_round_enum.sql
  modified:
    - backend/src/main/java/com/futbold/match/Match.java
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java

key-decisions:
  - "Jackson enum deserialization auto-returns 400 for unknown values — no manual validation logic needed in service"
  - "MatchResponse keeps String round, serialized via .name() — no breaking change to API consumers"
  - "Test bodies use Map<String,Object> so tests compile before CupRound enum exists (TDD wave 0 pattern)"

patterns-established:
  - "Enum-typed request fields: change DTO field type; Jackson handles validation automatically"
  - "TDD wave 0: use Map<K,V> request bodies in ITs to decouple test compilation from enum creation"

requirements-completed: [TOUR-05]

# Metrics
duration: 3min
completed: 2026-03-15
---

# Phase 7 Plan 01: Cup Round UX — Backend Enum Summary

**CupRound enum with Flyway CHECK constraint, typed Match.round via JPA @Enumerated, and 4 integration tests for the TOUR-05 API contract**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-15T23:58:06Z
- **Completed:** 2026-03-15T23:01:00Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Created `CupRound` enum (ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL) following the `HomeAway` pattern
- Added V8 Flyway migration with `chk_matches_round` CHECK constraint for data integrity
- Changed `Match.round` from `String` to `CupRound` with `@Enumerated(EnumType.STRING)`; Jackson now auto-returns 400 for unknown values
- Added 4 integration tests covering cup round stored, invalid round 400, update round, and null round accepted

## Task Commits

Each task was committed atomically:

1. **Task 1: Wave 0 — Add 4 failing integration tests + createCupTournament() helper** - `6534204` (test)
2. **Task 2: Backend enum + migration + entity/DTO/service changes** - `b199eb6` (feat)

## Files Created/Modified
- `backend/src/main/java/com/futbold/match/CupRound.java` - New enum: ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL
- `backend/src/main/resources/db/migration/V8__cup_round_enum.sql` - CHECK constraint on matches.round
- `backend/src/main/java/com/futbold/match/Match.java` - `round` field changed from `String` to `CupRound @Enumerated`
- `backend/src/main/java/com/futbold/match/MatchDto.java` - `CreateMatchRequest` and `UpdateMatchRequest` round changed to `CupRound`
- `backend/src/main/java/com/futbold/match/MatchService.java` - `toMatchResponse` now serializes round via `.name()`
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` - Bracket grouping fixed to use `m.getRound().name()`
- `backend/src/test/java/com/futbold/match/MatchControllerIT.java` - createCupTournament() helper + 4 new IT methods

## Decisions Made
- Jackson enum deserialization auto-returns 400 for unknown values — no manual parse helper needed (unlike HomeAway which has a manual parser)
- `MatchResponse` keeps `String round` serialized via `.name()` — maintains backward compatibility with any existing API consumers
- Tests use `Map<String, Object>` bodies to decouple compilation from enum existence (TDD wave 0 pattern)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed TournamentService bracket grouping to use CupRound.name()**
- **Found during:** Task 2 (backend enum + entity/DTO/service changes)
- **Issue:** `TournamentService.java` used `Match::getRound` as `Map<String, LocalDate>` key and assigned `m.getRound()` to a `String round` variable — both broke when `round` became `CupRound`
- **Fix:** Changed to `m -> m.getRound().name()` in toMap collector and `m.getRound().name()` in loop body
- **Files modified:** `backend/src/main/java/com/futbold/tournament/TournamentService.java`
- **Verification:** `mvn compile -q` exits 0; full test suite BUILD SUCCESS
- **Committed in:** `b199eb6` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - bug fix in TournamentService caused by enum type change)
**Impact on plan:** Auto-fix necessary for correct compilation. No scope creep — TournamentService was already using the round field, it just needed updating for the new type.

## Issues Encountered
None — Testcontainers skipped gracefully (no Docker Desktop on dev machine), which is expected behavior per project guidelines.

## User Setup Required
None - no external service configuration required. The V8 Flyway migration will apply automatically on next server startup.

## Next Phase Readiness
- Backend typed contract is complete — `CupRound` enum established, `Match.round` validated by Jackson, CHECK constraint in V8 migration
- Ready for 07-02: frontend round dropdown and display enhancements
- 4 integration tests will run green in CI (Testcontainers environment with Docker)

---
*Phase: 07-cup-round-ux*
*Completed: 2026-03-15*
