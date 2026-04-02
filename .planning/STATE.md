---
gsd_state_version: 1.0
milestone: v1.6
milestone_name: Auth & Stats
status: archived
stopped_at: v1.6 milestone archived 2026-04-02
last_updated: "2026-04-02T12:11:20.202Z"
last_activity: 2026-04-02
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 6
  completed_plans: 6
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-02)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Planning next milestone (v1.7)

---

## Current Position

Phase: —
Plan: —
Status: v1.6 archived — ready for next milestone
Last activity: 2026-04-02

Progress: [██████████] 100% (v1.6 complete)

---

## Open Blockers

(none)

---

## Accumulated Context

- Docker Desktop not installed on dev machine — Testcontainers tests skip with `disabledWithoutDocker=true`
- Local dev DB via Homebrew postgresql@16
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, InMemoryUserDetailsManager + BCrypt, JSESSIONID, 7-day timeout
- Manager credentials: MANAGER_USERNAME / MANAGER_PASSWORD env vars; local dev default admin/admin
- CSRF disabled globally; /api/player/** and /api/files/** permitted without auth; all other /api/** require session
- `/players/:id` is the unified player detail route — manager via session, external via `?token=uuid`
- `PlayerTradingCard.tsx` added to `player-detail` feature; PALETTE + initials exported from PlayerAvatar

---

## Session Continuity

Last session: 2026-04-02
Stopped at: v1.6 milestone archived
Resume file: None
