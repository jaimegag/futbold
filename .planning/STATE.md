---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Production Deployment
status: in_progress
stopped_at: null
last_updated: "2026-04-02T00:00:00.000Z"
last_activity: 2026-04-02
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v2.0 — Production Deployment to Railway

---

## Current Position

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-04-02 — Milestone v2.0 started

---

## Open Blockers

(none)

---

## Accumulated Context

- Docker Desktop IS available on dev machine — Testcontainers tests can run locally; `disabledWithoutDocker=true` to be removed
- Local dev DB via Homebrew postgresql@16
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, InMemoryUserDetailsManager + BCrypt, JSESSIONID, 7-day timeout
- Manager credentials: MANAGER_USERNAME / MANAGER_PASSWORD env vars; local dev default admin/admin
- CSRF disabled globally; /api/player/** and /api/files/** permitted without auth; all other /api/** require session
- `/players/:id` is the unified player detail route — manager via session, external via `?token=uuid`
- `PlayerTradingCard.tsx` added to `player-detail` feature; PALETTE + initials exported from PlayerAvatar
- Target: Railway.com deployment — frontend custom domain, backend custom api.* domain, Railway Postgres
- Frontend calls backend via public api.* domain (browser cannot use railway.internal)

---

## Session Continuity

Last session: 2026-04-02
Stopped at: v2.0 milestone started — defining requirements
Resume file: None
