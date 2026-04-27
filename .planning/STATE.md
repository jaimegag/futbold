---
gsd_state_version: 1.0
milestone: v2.3
milestone_name: Mobile UX & Cards Grid
status: milestone_complete
stopped_at: Phase 32 UI-SPEC approved
last_updated: "2026-04-26T13:40:22.458Z"
last_activity: 2026-04-26 -- Phase 32 execution started
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 5
  completed_plans: 3
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-23)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 32 — cards-grid-page

---

## Current Position

Phase: 32
Plan: Not started
Status: Milestone complete
Last activity: 2026-04-27

Progress: [██████████] 100%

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

Last session: --stopped-at
Stopped at: Phase 32 UI-SPEC approved
Resume with: /gsd-plan-phase 30

**Planned Phase:** 32 (Cards Grid Page) — 2 plans — 2026-04-26T13:38:53.299Z
