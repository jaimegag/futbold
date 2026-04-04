---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Production Deployment
status: planning
stopped_at: Completed 21-01-PLAN.md
last_updated: "2026-04-04T12:45:52.520Z"
last_activity: 2026-04-02 — v2.0 roadmap created; phases 21–23 defined
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 2
  completed_plans: 1
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 21 — Docker Containers

---

## Current Position

Phase: 21 of 23 (Docker Containers)
Plan: 0 of TBD in current phase
Status: Ready to plan
Last activity: 2026-04-02 — v2.0 roadmap created; phases 21–23 defined

Progress: [░░░░░░░░░░] 0% (v2.0 milestone)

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

---

## Session Continuity

Last session: 2026-04-04T12:45:52.508Z
Stopped at: Completed 21-01-PLAN.md
Resume file: None
