---
phase: 22-production-configuration
plan: 02
subsystem: testing
tags: [testcontainers, spring-security, docker, integration-tests, vite]

# Dependency graph
requires:
  - phase: 22-production-configuration/22-01
    provides: VITE_API_URL config.ts already wired — CONF-03 already satisfied
  - phase: 18-auth
    provides: Spring Security session-based auth config (SecurityConfig)
provides:
  - All 4 @Testcontainers IT files use bare annotation (no disabledWithoutDocker)
  - docker-java.properties with api.version=1.40 for Docker Engine 29.3.1 compat
  - TestSecurityConfig (it profile) — permit-all filter chain for IT context
  - SecurityConfig @Profile('!it') — production security excluded from IT context
  - 37 integration tests execute and pass against Testcontainers PostgreSQL
  - CONF-03 confirmed: VITE_API_URL baked into frontend bundle at build time
affects: [23-cicd-pipeline, CI-github-actions]

# Tech tracking
tech-stack:
  added:
    - Testcontainers BOM 1.21.0 (upgraded from 1.20.4 for Docker Engine 29.3.1 compat)
    - docker-java 3.4.2 (via Testcontainers 1.21.0 BOM)
  patterns:
    - docker-java.properties in src/test/resources/ sets api.version=1.40 for new Docker Engine
    - @Profile("!it") on production SecurityConfig to exclude from IT test context
    - TestSecurityConfig in src/test/java provides permit-all chain for ITs
    - "it" spring profile activated via src/test/resources/application.properties

key-files:
  created:
    - backend/src/test/java/com/futbold/TestSecurityConfig.java
    - backend/src/test/resources/docker-java.properties
    - backend/src/test/resources/application.properties
    - backend/src/test/resources/application-it.properties
  modified:
    - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
    - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
    - backend/src/main/java/com/futbold/config/SecurityConfig.java
    - backend/pom.xml

key-decisions:
  - "docker-java.properties api.version=1.40 — Docker Engine 29.3.1 rejects API < 1.40 with 400"
  - "Testcontainers 1.21.0 upgrade — 1.20.4 bundles docker-java 3.4.0 which hardcodes API 1.24"
  - "@Profile('!it') on SecurityConfig — cleanest way to avoid duplicate filter chain conflict"
  - "TestSecurityConfig provides AuthenticationManager/UserDetailsService for AuthController wiring"

patterns-established:
  - "IT tests activate 'it' spring profile via src/test/resources/application.properties"
  - "docker-java.properties in test classpath sets minimum Docker API version"

requirements-completed: [CONF-03, TEST-01]

# Metrics
duration: 37min
completed: 2026-04-05
---

# Phase 22 Plan 02: Testcontainers + CONF-03 Verification Summary

**37 Testcontainers integration tests pass against Docker Engine 29.3.1 after fixing docker-java API version negotiation and adding IT-profile security bypass**

## Performance

- **Duration:** 37 min
- **Started:** 2026-04-05T02:32:30Z
- **Completed:** 2026-04-05T03:09:00Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments
- Removed `disabledWithoutDocker = true` from all 4 `@Testcontainers` IT files — tests now execute unconditionally when Docker is present
- Fixed Docker Engine 29.3.1 compatibility: added `docker-java.properties` with `api.version=1.40` and upgraded Testcontainers BOM to 1.21.0
- Fixed Spring Security 403 blocking IT tests: `SecurityConfig @Profile("!it")` + `TestSecurityConfig @Profile("it")` with permit-all chain
- All 37 integration tests pass: PlayerControllerIT(7), MatchControllerIT(16), TournamentControllerIT(7), PlayerViewControllerIT(7)
- Confirmed CONF-03: `frontend/src/api/config.ts` reads `VITE_API_URL`, baked into bundle at build time

## Integration Test Results

| IT Class | Tests Run | Failures | Errors | Skipped |
|----------|-----------|----------|--------|---------|
| PlayerControllerIT | 7 | 0 | 0 | 0 |
| MatchControllerIT | 16 | 0 | 0 | 0 |
| TournamentControllerIT | 7 | 0 | 0 | 0 |
| PlayerViewControllerIT | 7 | 0 | 0 | 0 |
| **Total** | **37** | **0** | **0** | **0** |

## CONF-03 Verification

- `frontend/src/api/config.ts` contains `export const API_BASE = import.meta.env.VITE_API_URL ?? '';` — verified via grep
- Frontend build with `VITE_API_URL=https://api.example-test.futbold` embeds URL in `dist/assets/index-DTzEBjRr.js` — confirmed via grep
- No code changes needed (D-05: already satisfied in Phase 21-01)

## Task Commits

1. **Task 1: Remove disabledWithoutDocker from all 4 Testcontainers IT files** - `5746179` (refactor)
2. **Task 2: Run integration tests + confirm CONF-03 frontend wiring** - `c022f0f` (fix)

## Files Created/Modified

- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` — bare `@Testcontainers` (1 line changed)
- `backend/src/test/java/com/futbold/match/MatchControllerIT.java` — bare `@Testcontainers` (1 line changed)
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` — bare `@Testcontainers` (1 line changed)
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — bare `@Testcontainers` (1 line changed)
- `backend/pom.xml` — Testcontainers BOM upgraded 1.20.4 → 1.21.0
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` — added `@Profile("!it")`
- `backend/src/test/java/com/futbold/TestSecurityConfig.java` — new: IT-profile permit-all security + auth beans
- `backend/src/test/resources/docker-java.properties` — new: `api.version=1.40`
- `backend/src/test/resources/application.properties` — new: activates `local,it` profiles for IT tests
- `backend/src/test/resources/application-it.properties` — new: it-profile config placeholder

## Decisions Made

- **docker-java.properties api.version=1.40**: Docker Engine 29.3.1 (Docker Desktop 4.67) rejects API versions < 1.40 with HTTP 400. Testcontainers' shaded docker-java defaults to API 1.24 for the `/info` call. Setting `api.version=1.40` in the test classpath forces Testcontainers to use `/v1.40/info` which returns 200.
- **Testcontainers 1.21.0**: Upgraded from 1.20.4 to get docker-java 3.4.2 (vs 3.4.0) — also needed for the API version fix to work.
- **@Profile("!it") on SecurityConfig**: The cleanest way to avoid Spring Security 6's "duplicate filter chain matching any request" error. Production and local dev still get full security; IT tests get the test config.
- **TestSecurityConfig provides full auth bean set**: `AuthController` requires `AuthenticationManager` (constructor injection), which is provided by `SecurityConfig` in production. The test config must provide equivalent beans so the Spring context loads successfully.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Docker Engine 29.3.1 rejects Testcontainers' default API 1.24 requests**
- **Found during:** Task 2 (Run integration tests)
- **Issue:** Docker Desktop 4.67 ships Engine 29.3.1 which returns HTTP 400 for any Docker API version < 1.40. Testcontainers' embedded docker-java library defaults to `/v1.24/info` for its liveness check, causing all 4 IT classes to error with "Could not find a valid Docker environment".
- **Fix:** Added `backend/src/test/resources/docker-java.properties` with `api.version=1.40`; upgraded Testcontainers BOM to 1.21.0.
- **Files modified:** `backend/pom.xml`, `backend/src/test/resources/docker-java.properties`
- **Verification:** `mvn verify -Dtest='*IT'` runs all containers successfully and exits 0.
- **Committed in:** `c022f0f` (Task 2 commit)

**2. [Rule 1 - Bug] Spring Security blocks all IT test HTTP calls with 403 FORBIDDEN**
- **Found during:** Task 2 (Run integration tests)
- **Issue:** The IT tests were written before Spring Security was added (Phase 18). `TestRestTemplate` calls `POST /api/players` in `@BeforeEach` setup but receives 403 because HTTP Basic is disabled and no session cookie is present.
- **Fix:** Added `@Profile("!it")` to production `SecurityConfig` to exclude it when the `it` profile is active. Created `TestSecurityConfig` with `@Profile("it")` providing a permit-all `SecurityFilterChain` plus `AuthenticationManager`, `UserDetailsService`, and `PasswordEncoder` beans required by `AuthController`. Activated `it` profile in test context via `src/test/resources/application.properties`.
- **Files modified:** `backend/src/main/java/com/futbold/config/SecurityConfig.java`, `backend/src/test/java/com/futbold/TestSecurityConfig.java`, `backend/src/test/resources/application.properties`, `backend/src/test/resources/application-it.properties`
- **Verification:** All 37 IT tests pass; `PlayerViewControllerIT` token-based interceptor tests still pass (interceptor is not Spring Security).
- **Committed in:** `c022f0f` (Task 2 commit)

---

**Total deviations:** 2 auto-fixed (2 Rule 1 bugs)
**Impact on plan:** Both auto-fixes essential to achieve the plan's acceptance criteria (`mvn verify -Dtest='*IT'` exits 0). The Security fix modifies one line in production `SecurityConfig.java` (`@Profile("!it")`) — does not affect production behavior.

## Issues Encountered

- **Docker API version incompatibility**: Docker Desktop 4.67 (Engine 29.3.1) raised the minimum supported API version from 1.12 to 1.40, breaking Testcontainers 1.20.4 which uses docker-java 3.4.0 with hardcoded API 1.24. Resolved via `docker-java.properties` override + Testcontainers BOM upgrade.
- **Spring Security filter chain conflict**: Spring Security 6 throws `IllegalArgumentException` when two `SecurityFilterChain` beans both match "any request". Resolved by using `@Profile("!it")` to ensure only ONE catch-all filter chain exists per profile.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- TEST-01 satisfied: all 4 IT classes execute (not skip) when Docker is available
- CONF-03 confirmed: `VITE_API_URL` is baked into frontend bundle at build time
- Phase 23 CI/CD pipeline can now run `mvn verify -Dtest='*IT'` in GitHub Actions and expect all 37 tests to pass (Docker is available in GitHub Actions via `ubuntu-latest`)
- The `docker-java.properties` fix applies to GitHub Actions CI environment as well

---
*Phase: 22-production-configuration*
*Completed: 2026-04-05*

## Self-Check: PASSED

- `PlayerControllerIT.java` — FOUND, bare `@Testcontainers`
- `TestSecurityConfig.java` — FOUND
- `docker-java.properties` — FOUND
- `22-02-SUMMARY.md` — FOUND
- Commit `5746179` — FOUND (remove disabledWithoutDocker)
- Commit `c022f0f` — FOUND (fix Docker API version + security bypass)
