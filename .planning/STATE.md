---
gsd_state_version: 1.0
milestone: v2.2
milestone_name: UX & Prod Fixes
status: executing
stopped_at: Phase 29 UI-SPEC approved
last_updated: "2026-04-19T02:13:51.252Z"
last_activity: 2026-04-19 -- Phase 29 execution started
progress:
  total_phases: 3
  completed_phases: 2
  total_plans: 6
  completed_plans: 4
  percent: 67
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-17)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 29 — Player UI Visual Redesign

---

## Current Position

Phase: 29 (Player UI Visual Redesign) — EXECUTING
Plan: 1 of 2
Status: Executing Phase 29
Last activity: 2026-04-19 -- Phase 29 execution started

Progress: [███-------] 33% (1/3 phases)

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
- Player photos stored in Cloudflare R2 (Phase 27); backend activates R2 when all 5 R2_* env vars present; falls back to local filesystem otherwise; partial config fails fast at startup
- Prod bug: Edit/Get Link buttons invisible in /players/{id} behind Railway proxy — session cookie SameSite/HTTPS/CORS issue; Phase 28 fixes this
- `server.forward-headers-strategy=native` already set (fixes HTTPS redirect loop) — related but separate from session cookie visibility issue
- Phase 29 touches both PositionBreakdownTable (replace with progress bars) and TradingCard (CSS gradients/waves)

---

## Session Continuity

Last session: 2026-04-18T13:43:56.181Z
Stopped at: Phase 29 UI-SPEC approved
Resume file: .planning/phases/29-player-ui-visual-redesign/29-UI-SPEC.md
