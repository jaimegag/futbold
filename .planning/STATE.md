---
gsd_state_version: 1.0
milestone: v2.3
milestone_name: Mobile UX & Cards Grid
status: executing
stopped_at: Completed 30-01-PLAN.md (Sheet primitive install)
last_updated: "2026-04-25T03:10:07.339Z"
last_activity: 2026-04-25
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 2
  completed_plans: 1
  percent: 50
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-23)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 30 — mobile-navigation

---

## Current Position

Phase: 30 (mobile-navigation) — EXECUTING
Plan: 2 of 2
Status: Ready to execute
Last activity: 2026-04-25

Progress: [█████░░░░░] 50%

---

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway: frontend at custom domain, backend at api.* domain, Postgres 16 plugin
- GitHub Actions CI/CD: 3-job workflow (test-backend ‖ test-frontend → deploy); Railway auto-deploy disabled
- 37 Testcontainers ITs pass; docker-java api.version=1.40 in docker-java.properties
- TestSecurityConfig @Profile("it") + SecurityConfig @Profile("!it") pattern for IT isolation
- Local dev DB via Homebrew postgresql@16; credentials match docker-compose.yml; also docker-compose.yml for CI/prod
- `app.allowed-origin` accepts comma-separated values for multi-origin CORS (local: localhost:5173,localhost)
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, JSESSIONID, 7-day timeout, BCrypt credentials from env vars
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- `application-prod.yml` reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars
- Player photos stored in Cloudflare R2 (Phase 27); falls back to local filesystem; partial config fails fast at startup
- Edit/Get Link buttons fixed in prod (Phase 28): SameSite=None; Secure on JSESSIONID in application-prod.yml
- `server.forward-headers-strategy=native` set — fixes HTTPS redirect loop behind Railway edge
- Position breakdown: horizontal progress bars with red-scale opacity gradient (Phase 29)
- Trading card: textured red gradient, tier-based position badges, SVG wave divider, gold-bordered stat boxes (Phase 29)

---

## Session Continuity

Last session: 2026-04-25T03:10:07.315Z
Stopped at: Completed 30-01-PLAN.md (Sheet primitive install)
Resume with: /gsd-plan-phase 30

**Planned Phase:** 30 (Mobile Navigation) — 2 plans — 2026-04-25T02:59:13.472Z
