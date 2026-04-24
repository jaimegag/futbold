---
gsd_state_version: 1.0
milestone: v2.3
milestone_name: Mobile UX & Cards Grid
status: Ready to plan
stopped_at: Roadmap created — Phase 30 ready to plan
last_updated: "2026-04-23"
last_activity: 2026-04-23
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-23)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v2.3 — Mobile UX & Cards Grid (Phase 30)

---

## Current Position

Phase: 30 of 32 (Mobile Navigation)
Plan: —
Status: Ready to plan
Last activity: 2026-04-23 — Roadmap created for v2.3

Progress: [░░░░░░░░░░] 0% (0/3 phases)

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

Last session: 2026-04-23
Stopped at: v2.3 roadmap created — 3 phases (30–32), 11 requirements mapped
Resume with: /gsd-plan-phase 30
