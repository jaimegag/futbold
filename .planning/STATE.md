---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Production Deployment
status: completed
stopped_at: Completed 23-ci-cd-pipeline/23-01-PLAN.md
last_updated: "2026-04-05T21:59:02.118Z"
last_activity: 2026-04-05
progress:
  total_phases: 3
  completed_phases: 2
  total_plans: 6
  completed_plans: 5
  percent: 83
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 23 — ci-cd-pipeline

---

## Current Position

Phase: 23
Plan: 01 complete — Plan 02 (manual Railway + GitHub setup checkpoint) next
Status: 23-01 complete — .github/workflows/ci.yml and docs/RAILWAY-SETUP.md committed
Last activity: 2026-04-05

Progress: [████████░░] 83% (v2.0 milestone)

---

## Open Blockers

(none)

---

## Accumulated Context

- Docker Desktop IS available on dev machine — Testcontainers tests can run locally; `disabledWithoutDocker=true` to be removed in Phase 22
- Local dev DB via Homebrew postgresql@16
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, InMemoryUserDetailsManager + BCrypt, JSESSIONID, 7-day timeout
- Manager credentials: MANAGER_USERNAME / MANAGER_PASSWORD env vars; local dev default admin/admin
- CSRF disabled globally; /api/player/** and /api/files/** permitted without auth; all other /api/** require session
- `/players/:id` is the unified player detail route — manager via session, external via `?token=uuid`
- Target: Railway.com deployment — frontend custom domain, backend custom api.* domain, Railway Postgres
- Frontend calls backend via public api.* domain (browser cannot use railway.internal)
- Existing `docker-compose.yml` present in repo root — for CI/prod reference
- 21-01 complete: `frontend/src/api/config.ts` created, all API files use `VITE_API_URL`, CORS added to SecurityConfig
- 22-01 complete: `application-prod.yml` with env-var-only config, CORS `app.allowed-origin` via `@Value`, Spring `prod` profile
- 22-02 complete: Testcontainers ITs run against Docker Engine 29.3.1 — docker-java.properties api.version=1.40 fix, Testcontainers 1.21.0, @Profile("!it") on SecurityConfig, TestSecurityConfig for IT context; 37 IT tests pass; CONF-03 confirmed
- Docker Engine 29.3.1 requires API >= 1.40 — `docker-java.properties` with api.version=1.40 in src/test/resources/ fixes Testcontainers compatibility
- TestSecurityConfig pattern: @Profile("it") permit-all SecurityFilterChain + AuthManager beans; SecurityConfig @Profile("!it") excludes from IT context
- 23-01 complete: .github/workflows/ci.yml with three-job pipeline (test-backend, test-frontend, deploy); docs/RAILWAY-SETUP.md 9-section runbook; PIPE-01 and PIPE-02 satisfied
- GHA pipeline: test-backend (Java 21 + maven cache + mvn verify + SPRING_PROFILES_ACTIVE=it), test-frontend (Node 24 + npm cache + tsc --noEmit + lint + vitest), deploy (Railway CLI via RAILWAY_TOKEN secret, --detach per service)
- Railway autodeploy must be disabled in both service Settings (D-03); deployment triggered exclusively by GHA deploy job

---

## Session Continuity

Last session: 2026-04-05T21:59:02.115Z
Stopped at: Completed 23-ci-cd-pipeline/23-01-PLAN.md
Resume file: None
