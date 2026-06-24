---
phase: 50-viewer-role
plan: "01"
subsystem: backend-auth
tags: [spring-security, viewer-role, authorization, tdd]
dependency_graph:
  requires: []
  provides: [ROLE_VIEWER-user, method-role-matchers, /me-role-field]
  affects: [SecurityConfig, AuthController, application.yml]
tech_stack:
  added: [spring-security-test]
  patterns: [InMemoryUserDetailsManager-optional-user, HttpMethod-role-matchers, extractRole-helper]
key_files:
  created:
    - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  modified:
    - backend/src/main/java/com/futbold/config/SecurityConfig.java
    - backend/src/main/java/com/futbold/auth/AuthController.java
    - backend/src/main/resources/application.yml
    - backend/pom.xml
decisions:
  - "WebMvcTest slice with @Import(SecurityConfig) and @ActiveProfiles(authz-test) excludes it profile so real SecurityConfig is active"
  - "MockBean AuthenticationManager to break AuthController constructor dependency in the slice"
  - "MockBean PlayerAccessTokenRepository to satisfy WebConfig/PlayerViewInterceptor in the slice"
  - "Fall-safe extractRole orElse VIEWER (least privilege) per T-50-04"
metrics:
  duration_minutes: 6
  completed_date: "2026-06-22"
  tasks_completed: 2
  files_changed: 5
---

# Phase 50 Plan 01: Viewer Role Backend (SecurityConfig + AuthController) Summary

Backend security core for the viewer role: optional ROLE_VIEWER account registered via env vars, method/role matchers blocking writes for viewers at the Spring Security layer, and role exposure on `/api/auth/me` + `/api/auth/login`.

## What Was Built

### Task 1: SecurityConfig — optional viewer + method/role matchers (GREEN: `2b2cf23`)

- Added `@Value("${viewer.username:}")` / `@Value("${viewer.password:}")` with empty defaults (D-06)
- `userDetailsService` adds ROLE_VIEWER user only when both creds are non-blank — unset = no viewer account, app starts fine
- `filterChain` now enforces: `/api/import/**` → MANAGER-only (D-02); `POST/PUT/PATCH/DELETE /api/**` → MANAGER (D-03); `GET /api/**` → authenticated (MANAGER or VIEWER)
- `/api/player/**` permitAll remains above all method matchers — public share-link POST (`/api/player/{id}/token`) stays accessible (T-50-03)
- Added `viewer:` block to `application.yml` with `${VIEWER_USERNAME:}` / `${VIEWER_PASSWORD:}` empty defaults

### Task 2: AuthController role + ViewerAuthorizationTest (GREEN: `a0dbf3f`)

- `extractRole(Authentication)` helper: streams authorities, filters `ROLE_*`, strips prefix, `orElse("VIEWER")` fail-safe (T-50-04)
- `/me` and `/login` responses now return `{username, role}` instead of `{username}`
- `ViewerAuthorizationTest` (10 tests) exercises the real SecurityConfig via `@WebMvcTest` + `@Import(SecurityConfig)` + `@ActiveProfiles("authz-test")` (excludes `it` profile so `TestSecurityConfig` is inactive); proves:
  - VIEWER POST/PATCH/DELETE on `/api/players*` → 403
  - VIEWER POST `/api/import/parse` → 403
  - MANAGER POST `/api/players` → not 403
  - MANAGER POST `/api/import/parse` → not 403
  - VIEWER GET `/api/players` → not 403
  - `/api/auth/me` returns `role: MANAGER` for manager principal
  - `/api/auth/me` returns `role: VIEWER` for viewer principal
  - Unauthenticated `/api/auth/me` → 401

## ViewerAuthorizationTest Wiring (for Wave 2 reference)

**Chosen approach:** `@WebMvcTest(AuthController.class)` slice (no Postgres/Testcontainers needed — fast, deterministic)

**Profile handling:** `@ActiveProfiles("authz-test")` overrides the default `spring.profiles.active=local,it` from `src/test/resources/application.properties`. With `it` absent, `SecurityConfig` (`@Profile("!it")`) is active and `TestSecurityConfig` (`@Profile("it")`) is inactive.

**Required `@MockBean` entries:**
- `AuthenticationManager` — `AuthController` constructor depends on it; not auto-wired in the slice when the `authenticationManager` bean in `SecurityConfig` itself depends on `AuthenticationConfiguration`
- `PlayerAccessTokenRepository` — `WebConfig` autowires `PlayerViewInterceptor` which requires this JPA repository; mocking satisfies the web-layer config

**Test properties** (`@TestPropertySource`): `manager.username=admin`, `manager.password=admin`, `viewer.username=viewer`, `viewer.password=viewer`, `app.allowed-origin=http://localhost:5173`

**New dependency added:** `spring-security-test` (test scope) in `pom.xml` — provides `@WithMockUser`. It was NOT present despite being noted as "available transitively via spring-boot-starter-test" in the plan interfaces; adding it explicitly resolved the missing dependency.

## TDD Gate Compliance

| Gate | Commit | Status |
|------|--------|--------|
| RED (test) | `c9dd6a4` | test(50-01): all 10 assertions failing before implementation |
| GREEN (feat) | `2b2cf23`, `a0dbf3f` | feat(50-01): all 10 assertions passing |
| REFACTOR | — | No structural cleanup needed |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical dependency] spring-security-test not in pom.xml**
- **Found during:** RED phase, `@WithMockUser` import resolution
- **Issue:** Plan stated `spring-security-test` was "available transitively via spring-boot-starter-test" but it was absent from `mvn dependency:list` output. Without it, `@WithMockUser` annotations cannot compile.
- **Fix:** Added explicit `spring-security-test` test-scoped dependency to `pom.xml`.
- **Files modified:** `backend/pom.xml`
- **Commit:** `c9dd6a4`

**2. [Rule 3 - Blocking issue] @WebMvcTest slice missing AuthenticationManager bean**
- **Found during:** Initial RED test run
- **Issue:** `AuthController` requires `AuthenticationManager` in its constructor; the SecurityConfig-provided bean depends on `AuthenticationConfiguration` which isn't wired in the slice.
- **Fix:** Added `@MockBean AuthenticationManager` to the test class; authorization tests use `@WithMockUser` (not `/login`).
- **Files modified:** `ViewerAuthorizationTest.java`
- **Commit:** `c9dd6a4`

**3. [Rule 3 - Blocking issue] @WebMvcTest slice missing PlayerAccessTokenRepository bean**
- **Found during:** Initial RED test run (second error batch)
- **Issue:** `WebConfig` (a `WebMvcConfigurer` loaded by the slice) autowires `PlayerViewInterceptor`, which needs `PlayerAccessTokenRepository` — a JPA repo not available in the web slice.
- **Fix:** Added `@MockBean PlayerAccessTokenRepository` to the test class.
- **Files modified:** `ViewerAuthorizationTest.java`
- **Commit:** `c9dd6a4`

**4. [Rule 3 - Blocking issue] it profile active by default in @WebMvcTest, defeating @Profile("!it") guard**
- **Found during:** First RED test run — MANAGER was getting 403 on POST despite current SecurityConfig having only `.authenticated()` (because SecurityConfig was not loaded at all)
- **Issue:** `src/test/resources/application.properties` sets `spring.profiles.active=local,it`. The `it` profile activates `TestSecurityConfig` (permit-all) and deactivates `SecurityConfig` (`@Profile("!it")`). `@Import(SecurityConfig.class)` does not bypass the `@Profile` condition — the bean is still skipped when `it` is active. Result: default Spring Security (block all) was enforced instead of the real rules.
- **Fix:** Added `@ActiveProfiles("authz-test")` to the test class to replace the default profiles and ensure `SecurityConfig` (`@Profile("!it")`) is active.
- **Files modified:** `ViewerAuthorizationTest.java`
- **Commit:** `c9dd6a4`

## Threat Mitigations Applied

| Threat | Status |
|--------|--------|
| T-50-01: Elevation of Privilege (write endpoints) | Mitigated — POST/PUT/PATCH/DELETE → `hasRole("MANAGER")`; proven by ViewerAuthorizationTest |
| T-50-02: Elevation of Privilege (/api/import/**) | Mitigated — `/api/import/**` → `hasRole("MANAGER")`; viewer POST /parse → 403 proven |
| T-50-03: Public write POST /api/player/{id}/token | Accepted — `/api/player/**` permitAll placed above method matchers; ordering verified |
| T-50-04: Role field spoofing/disclosure | Mitigated — `extractRole` server-side, `orElse("VIEWER")` fail-safe |
| T-50-05: Viewer account with unset creds | Mitigated — viewer user registered only when both creds non-blank |

## Known Stubs

None — all behaviors implemented end-to-end.

## Self-Check: PASSED

Files verified:
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` — FOUND
- `backend/src/main/java/com/futbold/auth/AuthController.java` — FOUND
- `backend/src/main/resources/application.yml` — FOUND (contains `viewer:` block)
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` — FOUND

Commits verified: `c9dd6a4`, `2b2cf23`, `a0dbf3f` — all in `git log`

Backend test suite: 35/35 PASS (`mvn -B test`)
