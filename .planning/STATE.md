---
gsd_state_version: 1.0
milestone: v1.6
milestone_name: Auth & Stats
status: executing
stopped_at: Phase 18 Plan 01 complete — resume at 18-02-PLAN.md
last_updated: "2026-03-29T03:02:32Z"
last_activity: 2026-03-29 -- Phase 18 Plan 01 complete
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 2
  completed_plans: 1
  percent: 50
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 18 — manager-authentication

---

## Current Position

Phase: 18 (manager-authentication) — EXECUTING
Plan: 2 of 2
Status: Executing Phase 18
Last activity: 2026-03-29 -- Phase 18 Plan 01 complete

Progress: [█████░░░░░] 50% (v1.6)

---

## Open Blockers

- ~~Spring Security auth strategy (JWT vs session) — must decide before planning Phase 18~~ (resolved: session-based auth chosen)

---

## Accumulated Context

- Docker Desktop not installed on dev machine — Testcontainers tests skip with `disabledWithoutDocker=true`
- Local dev DB via Homebrew postgresql@16
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Phase 19 touches the existing `/p/:token` HandlerInterceptor — new URL is `/players/:id?token=uuid`
- Phase 19 must ensure old token records remain valid (no data migration needed, just URL change)
- Spring Security auth strategy decided: session-based (not JWT) — InMemoryUserDetailsManager + BCrypt + JSESSIONID cookie
- Manager credentials: MANAGER_USERNAME / MANAGER_PASSWORD env vars; local dev default admin/admin
- CSRF disabled globally; /api/player/** and /api/files/** permitted without auth; all other /api/** require session
- Session timeout: 7 days (server.servlet.session.timeout=604800s); maximumSessions(1)

---

## Session Continuity

Last session: 2026-03-29T03:02:32Z
Stopped at: Phase 18 Plan 01 complete — resume at 18-02-PLAN.md
Resume file: .planning/phases/18-manager-authentication/18-02-PLAN.md
