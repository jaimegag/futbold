---
gsd_state_version: 1.0
milestone: v1.6
milestone_name: Auth & Stats
status: planning
last_updated: "2026-03-27T00:00:00.000Z"
last_activity: 2026-03-27
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Milestone v1.6 — Auth & Stats (Phase 18: Manager Authentication)

---

## Current Position

Phase: 18 of 20 (Manager Authentication)
Plan: — (not started)
Status: Ready to plan
Last activity: 2026-03-27 — v1.6 roadmap created; 3 phases defined (18–20)

Progress: [░░░░░░░░░░] 0% (v1.6)

---

## Open Blockers

- Spring Security auth strategy (JWT vs session) — must decide before planning Phase 18

---

## Accumulated Context

- Docker Desktop not installed on dev machine — Testcontainers tests skip with `disabledWithoutDocker=true`
- Local dev DB via Homebrew postgresql@16
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Phase 19 touches the existing `/p/:token` HandlerInterceptor — new URL is `/players/:id?token=uuid`
- Phase 19 must ensure old token records remain valid (no data migration needed, just URL change)

---

## Session Continuity

Last session: 2026-03-27
Stopped at: Roadmap created for v1.6; ready to plan Phase 18
Resume file: None
