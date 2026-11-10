---
phase: 18-manager-authentication
plan: 01
subsystem: auth
tags: [spring-security, session-auth, bcrypt, in-memory-auth, java]

# Dependency graph
requires: []
provides:
  - Spring Security filter chain with session-based auth protecting all /api/** endpoints
  - POST /api/auth/login — credentials validated, JSESSIONID cookie set
  - GET /api/auth/me — session check returning current username
  - POST /api/auth/logout — session invalidation
  - Manager credentials bound from MANAGER_USERNAME / MANAGER_PASSWORD env vars
  - /api/player/** and /api/files/** remain publicly accessible (PlayerViewInterceptor preserved)
affects:
  - 18-02 (frontend login page depends on these endpoints)

# Tech tracking
tech-stack:
  added: [spring-boot-starter-security, BCryptPasswordEncoder, InMemoryUserDetailsManager]
  patterns:
    - Session-based auth via HttpSession + SecurityContextHolder
    - AuthenticationManager bean exposed for custom login controller
    - CSRF disabled (single-origin API, no browser form submission)

key-files:
  created:
    - backend/src/main/java/com/futbold/config/SecurityConfig.java
    - backend/src/main/java/com/futbold/auth/AuthController.java
  modified:
    - backend/pom.xml
    - backend/src/main/resources/application.yml

key-decisions:
  - "Session-based auth chosen over JWT — simpler for single-manager use case, no token refresh complexity"
  - "CSRF disabled — all requests same-origin; aligns with D-02"
  - "Credentials via env vars with bcrypt hash — MANAGER_USERNAME / MANAGER_PASSWORD; default admin/admin for local dev"
  - "Session timeout 7 days via server.servlet.session.timeout — practical maximum per D-04"
  - "maximumSessions(1) — prevents concurrent sessions for same manager"

patterns-established:
  - "Auth controller throws ResponseStatusException(401) on bad credentials — follows GlobalExceptionHandler pattern"
  - "LoginRequest as Java record — simple DTO without Lombok for auth package"

requirements-completed: [AUTH-01, AUTH-02, AUTH-03, AUTH-04]

# Metrics
duration: 2min
completed: 2026-03-29
---

# Phase 18 Plan 01: Manager Authentication Summary

**Spring Security session-based auth added: JSESSIONID login/logout/me endpoints, BCrypt credentials from env vars, /api/player/** and /api/files/** preserved as public**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-29T03:00:32Z
- **Completed:** 2026-03-29T03:02:32Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- Added `spring-boot-starter-security` dependency and SecurityFilterChain protecting all `/api/**` endpoints
- Created AuthController with `/api/auth/login` (200 + JSESSIONID), `/api/auth/me` (200/401), `/api/auth/logout` (200)
- Manager credentials read from `MANAGER_USERNAME` / `MANAGER_PASSWORD` env vars with BCrypt validation; local dev defaults to admin/admin

## Task Commits

Each task was committed atomically:

1. **Task 1: Add Spring Security dependency and configure SecurityFilterChain** - `27ea0cf` (feat)
2. **Task 2: Create AuthController with login, me, and logout endpoints** - `106b522` (feat)

## Files Created/Modified
- `backend/pom.xml` - Added spring-boot-starter-security dependency
- `backend/src/main/resources/application.yml` - Added manager credentials binding and 7-day session timeout
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` - SecurityFilterChain: CSRF disabled, player/file endpoints public, all /api/** authenticated, BCrypt + InMemoryUserDetailsManager
- `backend/src/main/java/com/futbold/auth/AuthController.java` - Login/me/logout endpoints using session auth

## Decisions Made
- Session-based auth chosen over JWT — simpler for single-manager use case, no token refresh complexity
- CSRF disabled (aligns with D-02) — single-origin API, not form-based
- Manager credentials stored as bcrypt hash in env var, not plaintext — secure even in config files
- `maximumSessions(1)` — prevents concurrent manager sessions
- `AuthenticationManager` bean exposed in SecurityConfig so AuthController can invoke it directly

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
Two environment variables must be set before deploying:
- `MANAGER_USERNAME` — manager login username (default: `admin` for local dev)
- `MANAGER_PASSWORD` — bcrypt hash of the manager password (default: hash of `admin` for local dev)

Generate a bcrypt hash: `htpasswd -bnBC 10 "" yourpassword | tr -d ':\n'`

## Next Phase Readiness
- All three auth endpoints are live and functional
- Backend auth layer complete — Phase 18 plan 02 (frontend login page) can now connect against these endpoints
- PlayerViewInterceptor token-based access unaffected (permitted via `/api/player/**`)

## Self-Check: PASSED
- SecurityConfig.java: FOUND
- AuthController.java: FOUND
- SUMMARY.md: FOUND
- Commit 27ea0cf: FOUND
- Commit 106b522: FOUND

---
*Phase: 18-manager-authentication*
*Completed: 2026-03-29*
