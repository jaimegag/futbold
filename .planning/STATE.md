---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Production Deployment
status: verifying
stopped_at: Completed 21-docker-containers/21-02-PLAN.md
last_updated: "2026-04-04T21:28:36.449Z"
last_activity: 2026-04-04
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 2
  completed_plans: 2
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 21 — docker-containers

---

## Current Position

Phase: 21 (docker-containers) — EXECUTING
Plan: 2 of 2
Status: Phase complete — ready for verification
Last activity: 2026-04-04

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
- 21-01 complete: `frontend/src/api/config.ts` created, all API files use `VITE_API_URL`, CORS added to SecurityConfig

---

## Session Continuity

Last session: 2026-04-04T21:28:36.446Z
Stopped at: Completed 21-docker-containers/21-02-PLAN.md
Resume file: None
