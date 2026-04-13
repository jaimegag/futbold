---
gsd_state_version: 1.0
milestone: v2.1
milestone_name: Fixes & Polish
status: planning
stopped_at: Phase 25 context gathered
last_updated: "2026-04-13T03:22:25.969Z"
last_activity: 2026-04-12 -- Phase 24 complete (CI actions bumped, bracket invalidation fixed)
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 2
  completed_plans: 2
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-12)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 25 — Top Performers Ties

---

## Current Position

Phase: 25 of 26 (Top Performers Ties) — not yet started
Plan: — of — in current phase
Status: Phase 24 complete — ready to plan Phase 25
Last activity: 2026-04-12 -- Phase 24 complete (CI actions bumped, bracket invalidation fixed)

Progress: [███░░░░░░░] 33%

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

Last session: 2026-04-13T03:22:25.949Z
Stopped at: Phase 25 context gathered
Resume file: .planning/phases/25-top-performers-ties/25-CONTEXT.md
