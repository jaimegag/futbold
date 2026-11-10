---
phase: 05-player-views
plan: "02"
subsystem: api
tags: [spring-boot, jpa, flyway, interceptor, token-auth, player-views]

# Dependency graph
requires:
  - phase: 05-01
    provides: PlayerViewInterceptorTest and PlayerViewControllerIT @Disabled stubs
provides:
  - PlayerAccessToken JPA entity + repository (token lifecycle, one-per-player constraint)
  - PlayerViewInterceptor: UUID token validation from path, EXPIRED vs INVALID_TOKEN 401s
  - PlayerViewService: generateToken, getExistingToken, getPlayerStats, getMatchHistory
  - PlayerViewController: POST/GET /api/player/{playerId}/token + stats/matches endpoints
  - WebConfig interceptor registration for /api/player/**
  - 4 passing PlayerViewInterceptorTest unit tests
  - 7 PlayerViewControllerIT integration tests (skip without Docker)
affects: [05-03, 05-04, 05-05]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "HandlerInterceptor writes 401 directly (not via ResponseStatusException) — GlobalExceptionHandler does not cover interceptors"
    - "AntPathMatcher.extractUriTemplateVariables for token extraction from /api/player/{token}/** (avoids index fragility)"
    - "Numeric playerId pass-through: token.matches('\\d+') check before UUID.fromString() to allow manager endpoints"
    - "deleteByPlayerId + flush before save ensures single token per player (leverages V5 UNIQUE constraint)"

key-files:
  created:
    - backend/src/main/resources/db/migration/V5__unique_token_per_player.sql
    - backend/src/main/java/com/futbold/playerview/PlayerAccessToken.java
    - backend/src/main/java/com/futbold/playerview/PlayerAccessTokenRepository.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewDto.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  modified:
    - backend/src/main/java/com/futbold/config/WebConfig.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java

key-decisions:
  - "V5 migration (not V2) because V2-V4 already exist in codebase from earlier phases"
  - "PlayerViewService uses existing statRepository.findByPlayerIdWithMatch() to avoid duplicating StatsService logic"
  - "Match history reuses PlayerMatchStat data (already ordered by matchDate DESC) — no separate MatchSquad query needed"
  - "getExistingToken returns Optional<PlayerAccessToken>; controller maps to 200 or 404 without throwing"

patterns-established:
  - "Token pass-through: numeric {playerId} segments bypass UUID validation in interceptor"
  - "Interceptor error pattern: writeError() private method with status + contentType + JSON body"

requirements-completed: [PLAY-01, PLAY-02, PLAY-03]

# Metrics
duration: 4min
completed: 2026-03-09
---

# Phase 5 Plan 02: Backend Core (Interceptor + Controller) Summary

**UUID-scoped player view API with HandlerInterceptor token validation, token lifecycle management, and stats/match-history aggregation endpoints**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-03-09T21:12:51Z
- **Completed:** 2026-03-09T21:16:54Z
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments
- V5 Flyway migration adds UNIQUE(player_id) constraint ensuring one active token per player
- PlayerViewInterceptor validates UUID tokens from path via AntPathMatcher, writes 401 directly (bypasses GlobalExceptionHandler), passes through numeric manager endpoint segments
- Full token lifecycle: POST creates/regenerates token, GET returns existing or 404, stats/matches endpoints serve player-scoped data
- All 4 interceptor unit tests pass; 7 IT integration tests in place (skip without Docker)

## Task Commits

Each task was committed atomically:

1. **Task 1: V5 migration + entity + repository** - `f2154d7` (feat)
2. **Task 2: Interceptor + service + DTO** - `36a010f` (feat)
3. **Task 3: Controller + WebConfig + fill in tests** - `c2c96e7` (feat)

## Files Created/Modified
- `backend/src/main/resources/db/migration/V5__unique_token_per_player.sql` - ALTER TABLE adds UNIQUE(player_id) constraint
- `backend/src/main/java/com/futbold/playerview/PlayerAccessToken.java` - JPA entity with @PrePersist token/createdAt defaults
- `backend/src/main/java/com/futbold/playerview/PlayerAccessTokenRepository.java` - findByToken, findByPlayerId, deleteByPlayerId
- `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` - StatsResponse, MatchHistoryResponse, TokenResponse records
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` - HandlerInterceptor with UUID validation and numeric pass-through
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` - Token lifecycle + stats/matches aggregation
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` - 4 endpoints: POST/GET token + stats + matches
- `backend/src/main/java/com/futbold/config/WebConfig.java` - addInterceptors() registers PlayerViewInterceptor for /api/player/**
- `backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java` - 4 passing unit tests (valid/expired/unknown/malformed)
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` - 7 IT tests with Testcontainers (skip without Docker)

## Decisions Made
- V5 migration instead of V2 — existing V2-V4 migrations already in the codebase from earlier phases
- Reuse `statRepository.findByPlayerIdWithMatch()` for both stats aggregation and match history (already fetches positionMinutes, ordered by date DESC) — avoids duplicating StatsService logic
- `deleteByPlayerId + flush` pattern for token regeneration — ensures the old token row is deleted before inserting the new one (respects UNIQUE(player_id) constraint)
- `getExistingToken` returns `Optional<PlayerAccessToken>` from service layer; controller handles 200 vs 404 mapping cleanly

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] V5 instead of V2 migration filename**
- **Found during:** Task 1 (V2 migration + entity + repository)
- **Issue:** Plan specified V2__unique_token_per_player.sql but V2-V4 already exist
- **Fix:** Created V5__unique_token_per_player.sql with identical SQL content
- **Files modified:** backend/src/main/resources/db/migration/V5__unique_token_per_player.sql
- **Verification:** mvn verify -DskipTests succeeds (Flyway migration would apply in order)
- **Committed in:** f2154d7 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking — migration filename)
**Impact on plan:** Trivial rename, identical SQL content. No scope change.

## Issues Encountered
None beyond the migration filename adjustment above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Backend API is complete and ready for frontend consumption
- Token endpoints: POST/GET /api/player/{playerId}/token
- Player view endpoints: GET /api/player/{token}/stats and /matches
- Interceptor correctly handles expired (EXPIRED) vs invalid (INVALID_TOKEN) cases
- Frontend plan 05-03 can now implement the token management UI (GetLinkDialog)

---
*Phase: 05-player-views*
*Completed: 2026-03-09*
