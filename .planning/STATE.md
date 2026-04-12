---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Production Deployment
status: complete
stopped_at: v2.0 milestone complete — archived 2026-04-11
last_updated: "2026-04-12T00:00:00.000Z"
last_activity: 2026-04-12
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 6
  completed_plans: 6
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-11)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Planning next milestone

---

## Current Position

Status: v2.0 milestone complete — app live in production on Railway
Last activity: 2026-04-12

All 23 phases complete across v0.1–v2.0. Ready for next milestone planning.

---

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway: frontend at custom domain, backend at api.* domain, Postgres 16 plugin
- GitHub Actions CI/CD: 3-job workflow (test-backend ‖ test-frontend → deploy); Railway auto-deploy disabled
- 37 Testcontainers ITs pass; docker-java api.version=1.40 in docker-java.properties
- TestSecurityConfig @Profile("it") + SecurityConfig @Profile("!it") pattern for IT isolation
- Local dev DB via Homebrew postgresql@16; credentials match docker-compose.yml
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, JSESSIONID, 7-day timeout, BCrypt credentials from env vars
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- `application-prod.yml` reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars

---

## Session Continuity

Last session: 2026-04-12
Stopped at: v2.0 milestone cleanup complete
Resume file: None
