---
gsd_state_version: 1.0
milestone: v1.6
milestone_name: Auth & Stats
status: executing
stopped_at: Phase 19 UI-SPEC approved
last_updated: "2026-03-31T01:32:37.072Z"
last_activity: 2026-03-31 -- Phase 19 execution started
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 4
  completed_plans: 2
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 19 — unified-player-detail-top-performers

---

## Current Position

Phase: 19 (unified-player-detail-top-performers) — EXECUTING
Plan: 1 of 2
Status: Executing Phase 19
Last activity: 2026-03-31 -- Phase 19 execution started

Progress: [██████████] 100% (v1.6 Phase 18)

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
- Phase 18 complete: frontend auth layer shipped — LoginPage, AuthContext, ProtectedRoute, AppNav user menu
- ProtectedRoute returns null during session check (blank screen, no flash); AuthProvider inside BrowserRouter
- Pre-hashed bcrypt in application.yml caused login failures — fixed to plaintext + runtime encoding in SecurityConfig
- /p/:token player view route untouched; Phase 19 will migrate to /players/:id?token=uuid

---

## Session Continuity

Last session: 2026-03-30T03:29:10.394Z
Stopped at: Phase 19 UI-SPEC approved
Resume file: .planning/phases/19-unified-player-detail-top-performers/19-UI-SPEC.md
