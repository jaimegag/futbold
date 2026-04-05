---
phase: 22-production-configuration
verified: 2026-04-04T12:00:00Z
status: passed
score: 4/4 must-haves verified
re_verification: false
---

# Phase 22: Production Configuration Verification Report

**Phase Goal:** Both services are fully configured for production via environment variables, and integration tests run when Docker is available
**Verified:** 2026-04-04
**Status:** PASSED
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | Backend started with the prod Spring profile reads `DATABASE_JDBC_URL`, `MANAGER_USERNAME`, `MANAGER_PASSWORD`, and `ALLOWED_ORIGIN` from environment variables — no secrets in committed config files | VERIFIED | `application-prod.yml` contains all four `${VAR}` placeholders with no default fallbacks; no hardcoded credentials in the file |
| 2 | Backend CORS rejects requests from origins not matching `ALLOWED_ORIGIN` in production | VERIFIED | `SecurityConfig.java` injects `@Value("${app.allowed-origin}") private String allowedOrigin` and passes `List.of(allowedOrigin)` to `config.setAllowedOrigins()`; no hardcoded origins remain |
| 3 | Frontend built with `VITE_API_URL` set to an api.* domain sends all API requests to that domain | VERIFIED | `frontend/src/api/config.ts` exports `API_BASE = import.meta.env.VITE_API_URL ?? ''`; all 7 API modules import `API_BASE` from `config.ts` |
| 4 | Testcontainers integration tests run (not skipped) when Docker is available in the environment | VERIFIED | All 4 IT files use bare `@Testcontainers` with no `disabledWithoutDocker` attribute; `grep -r disabledWithoutDocker backend/src/test` returns no matches |

**Score:** 4/4 truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `backend/src/main/resources/application-prod.yml` | Production Spring profile — datasource URL + CORS allowed origin from env vars only | VERIFIED | File exists, contains `${DATABASE_JDBC_URL}`, `${ALLOWED_ORIGIN}`, `${MANAGER_USERNAME}`, `${MANAGER_PASSWORD}` — no fallback defaults, no hardcoded secrets, no `spring.profiles.active` key |
| `backend/src/main/resources/application-local.yml` | Local dev profile — adds `app.allowed-origin` default | VERIFIED | File contains `app:\n  allowed-origin: http://localhost`; original datasource block (`url`, `username`, `password`) untouched |
| `backend/src/main/java/com/futbold/config/SecurityConfig.java` | CORS config reads `allowedOrigin` from `@Value("${app.allowed-origin}")` | VERIFIED | Field `@Value("${app.allowed-origin}") private String allowedOrigin` at line 31; `config.setAllowedOrigins(List.of(allowedOrigin))` at line 39; also carries `@Profile("!it")` added in plan 02 |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` | Testcontainers IT — runs unconditionally when Docker present | VERIFIED | Line 23: bare `@Testcontainers` (no parentheses) |
| `backend/src/test/java/com/futbold/match/MatchControllerIT.java` | Testcontainers IT — runs unconditionally when Docker present | VERIFIED | Line 28: bare `@Testcontainers` (no parentheses) |
| `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` | Testcontainers IT — runs unconditionally when Docker present | VERIFIED | Line 23: bare `@Testcontainers` (no parentheses) |
| `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` | Testcontainers IT — runs unconditionally when Docker present | VERIFIED | Line 29: bare `@Testcontainers` (no parentheses) |
| `backend/src/test/java/com/futbold/TestSecurityConfig.java` | IT-profile permit-all security config (created during plan 02 bug fix) | VERIFIED | `@Profile("it")` permit-all `SecurityFilterChain`; also provides `AuthenticationManager`, `UserDetailsService`, `PasswordEncoder` beans for `AuthController` wiring |
| `backend/src/test/resources/docker-java.properties` | Docker API version override for Docker Engine 29.3.1 compat | VERIFIED | Contains `api.version=1.40` |
| `backend/src/test/resources/application.properties` | Activates `local,it` Spring profiles for IT test context | VERIFIED | Contains `spring.profiles.active=local,it` |
| `frontend/src/api/config.ts` | Exports `API_BASE` from `VITE_API_URL` at build time | VERIFIED | Single line: `export const API_BASE = import.meta.env.VITE_API_URL ?? '';` |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `SecurityConfig.filterChain` | `application-{profile}.yml app.allowed-origin` | `@Value("${app.allowed-origin}")` injection | WIRED | Field declared at line 31; used in `setAllowedOrigins` at line 39 |
| `application-prod.yml spring.datasource.url` | Railway `DATABASE_JDBC_URL` env var | `${DATABASE_JDBC_URL}` placeholder | WIRED | Line 3 of `application-prod.yml`: `url: ${DATABASE_JDBC_URL}` — no default fallback |
| `frontend/src/api/config.ts API_BASE` | All frontend API modules | `import { API_BASE } from './config'` | WIRED | `API_BASE` imported and used as base URL prefix in all 7 API files (`players.ts`, `tournaments.ts`, `matches.ts`, `stats.ts`, `imports.ts`, `auth.ts`, `playerView.ts`) |
| `@Testcontainers` annotations | Docker container lifecycle | Testcontainers JUnit 5 extension (no `disabledWithoutDocker`) | WIRED | Bare `@Testcontainers` in all 4 IT files; `grep -r disabledWithoutDocker backend/src/test` — no matches |
| `SecurityConfig @Profile("!it")` | `TestSecurityConfig @Profile("it")` | Spring profile exclusion | WIRED | Production security excluded from `it` profile; test security provides permit-all chain and required auth beans |

---

### Data-Flow Trace (Level 4)

Not applicable — this phase delivers configuration and test infrastructure, not UI components or data-rendering features.

---

### Behavioral Spot-Checks

| Behavior | Check | Status |
|----------|-------|--------|
| No default fallbacks in prod config | `grep -n ':\s*[^$]' application-prod.yml` — only env-var lines found, grep for `:admin`, `:futbold`, `:localhost` returns no matches | PASS |
| No hardcoded origins in SecurityConfig | `grep 'http://localhost' SecurityConfig.java` — no matches | PASS |
| All 4 IT files use bare `@Testcontainers` | `grep -c '@Testcontainers' *IT.java` — each returns 1 (import + annotation); `grep 'disabledWithoutDocker'` — no matches | PASS |
| `API_BASE` consumed by all API modules | 8 files match `API_BASE` pattern in `frontend/src/api/` | PASS |
| `docker-java.properties` sets API version | File contains `api.version=1.40` | PASS |
| `application.properties` activates `it` profile | `spring.profiles.active=local,it` confirmed | PASS |

Step 7b full test run (`mvn verify -Dtest='*IT'`) reported 37 tests passing (0 failures, 0 skipped) in the SUMMARY — this cannot be re-run without a running Docker environment but all structural prerequisites are in place.

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|---------|
| CONF-01 | 22-01 | Backend production Spring profile reads all sensitive config from environment variables | SATISFIED | `application-prod.yml` uses `${DATABASE_JDBC_URL}`, `${MANAGER_USERNAME}`, `${MANAGER_PASSWORD}`, `${ALLOWED_ORIGIN}` — no committed secrets, no default fallbacks. Note: REQUIREMENTS.md and ROADMAP.md say `DATABASE_URL`; implementation uses `DATABASE_JDBC_URL` per CONTEXT.md D-01 (Railway provides a JDBC-formatted URL). This is an intentional, documented decision — the intent of CONF-01 is fully satisfied. |
| CONF-02 | 22-01 | Backend CORS is restricted to the `ALLOWED_ORIGIN` env var in production (not wildcard) | SATISFIED | `SecurityConfig` uses `List.of(allowedOrigin)` where `allowedOrigin` is `@Value("${app.allowed-origin}")` — CORS is restricted to the single injected value |
| CONF-03 | 22-02 | Frontend resolves backend API base URL from `VITE_API_URL` env var at build time | SATISFIED | `frontend/src/api/config.ts`: `export const API_BASE = import.meta.env.VITE_API_URL ?? '';` — already satisfied pre-phase (D-05); confirmed via SUMMARY bundle build test |
| TEST-01 | 22-02 | `disabledWithoutDocker=true` removed from Testcontainers tests — integration tests run when Docker is available | SATISFIED | All 4 IT files verified to use bare `@Testcontainers`; `grep -r disabledWithoutDocker backend/src/test` returns no matches |

All 4 phase requirements accounted for. No orphaned requirements.

---

### Anti-Patterns Found

| File | Pattern | Severity | Notes |
|------|---------|----------|-------|
| `backend/src/test/resources/application-it.properties` | File is essentially empty (comment only) | Info | This is intentional — the `it` profile activates `TestSecurityConfig`; no property overrides needed. Not a stub. |
| `frontend/src/api/config.ts` | Fallback `?? ''` results in empty-string base URL when `VITE_API_URL` is not set | Info | Intentional for local dev (Vite proxy handles routing when `API_BASE` is empty). Prod builds always receive `VITE_API_URL`. Not a stub. |

No blockers or warnings found. Both entries are intentional, documented design choices.

---

### Human Verification Required

#### 1. Production Spring Profile Startup with Real Env Vars

**Test:** Set `SPRING_PROFILES_ACTIVE=prod`, `DATABASE_JDBC_URL=<real-jdbc-url>`, `MANAGER_USERNAME=<user>`, `MANAGER_PASSWORD=<pass>`, `ALLOWED_ORIGIN=https://app.example.com` and start the backend. Confirm the application starts without error.
**Expected:** Spring Boot starts successfully; datasource connects; no `Could not resolve placeholder` exceptions.
**Why human:** Requires a real (or Railway) Postgres JDBC URL and prod env vars not available in the local dev environment.

#### 2. CORS Rejection at Runtime

**Test:** With backend running in prod profile and `ALLOWED_ORIGIN=https://app.example.com`, send a cross-origin request from `https://other.example.com`.
**Expected:** Browser (or curl with `Origin` header) receives `403` or missing CORS headers, confirming the origin is rejected.
**Why human:** Requires a running server with prod profile active and controlled cross-origin HTTP calls.

#### 3. Frontend Bundle Embeds API URL

**Test:** Run `cd frontend && VITE_API_URL=https://api.yourteam.com VITE_TEAM_NAME=Test npm run build` and inspect `dist/assets/*.js` for the string `api.yourteam.com`.
**Expected:** At least one bundle file contains the literal string `api.yourteam.com`, confirming Vite bakes the env var at build time.
**Why human:** Build requires Node environment; the SUMMARY confirms this was tested during plan execution with a dummy URL, but the user should verify with their actual Railway domain before Phase 23.

---

### Gaps Summary

No gaps. All four observable truths are fully verified against the codebase:

- `application-prod.yml` exists with env-var-only placeholders and no fallback defaults
- `SecurityConfig` is wired to `app.allowed-origin` via `@Value` injection — no hardcoded origins
- `frontend/src/api/config.ts` exports `API_BASE` from `VITE_API_URL` and all API modules consume it
- All 4 Testcontainers IT files use bare `@Testcontainers` — `disabledWithoutDocker` has been eliminated from the test tree

Plan 02 delivered three additional artifacts beyond its original scope to make the IT tests actually run: `TestSecurityConfig`, `docker-java.properties`, and `application.properties`. All three are present and correctly wired.

The only notable documentation inconsistency is `DATABASE_URL` (in ROADMAP.md and REQUIREMENTS.md) vs `DATABASE_JDBC_URL` (in the implementation). This is documented in CONTEXT.md D-01 as an intentional decision for Railway compatibility. The requirement intent is fully satisfied.

---

_Verified: 2026-04-04_
_Verifier: Claude (gsd-verifier)_
