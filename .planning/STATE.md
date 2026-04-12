---
gsd_state_version: 1.0
milestone: v2.1
milestone_name: Fixes & Polish
status: executing
stopped_at: v2.1 roadmap created — Phase 24 ready to plan
last_updated: "2026-04-12T05:28:53.181Z"
last_activity: 2026-04-12 -- Phase 24 planning complete
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 2
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-12)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 24 — CI & Bracket Quick Fixes

---

## Current Position

Phase: 24 of 26 (CI & Bracket Quick Fixes)
Plan: — of — in current phase
Status: Ready to execute
Last activity: 2026-04-12 -- Phase 24 planning complete

Progress: [░░░░░░░░░░] 0%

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
Stopped at: v2.1 roadmap created — Phase 24 ready to plan
Resume file: None
