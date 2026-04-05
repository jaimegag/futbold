---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Production Deployment
status: executing
stopped_at: Completed 22-production-configuration/22-02-PLAN.md
last_updated: "2026-04-05T03:10:00.000Z"
last_activity: 2026-04-05
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 4
  completed_plans: 2
  percent: 50
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 22 — production-configuration

---

## Current Position

Phase: 22 (production-configuration) — COMPLETE
Plan: 2 of 2 (both plans complete)
Status: Phase 22 complete — Phase 23 (CI/CD pipeline) ready to start
Last activity: 2026-04-05

Progress: [█████░░░░░] 50% (v2.0 milestone)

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

---

## Session Continuity

Last session: 2026-04-05T03:10:00.000Z
Stopped at: Completed 22-production-configuration/22-02-PLAN.md
Resume file: None
