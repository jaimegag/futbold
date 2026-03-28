---
gsd_state_version: 1.0
milestone: v1.6
milestone_name: Auth & Stats
status: planning
last_updated: "2026-03-27T00:00:00.000Z"
last_activity: 2026-03-27
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Milestone v1.6 — Auth & Stats

---

## Current Position

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-03-27 — Milestone v1.6 started

---

## Open Blockers

- Spring Security auth strategy (JWT vs session) — decide as part of v1.6 manager auth phase

---

## Accumulated Context

- Docker Desktop not installed on dev machine — Testcontainers tests skip with `disabledWithoutDocker=true`
- Local dev DB via Homebrew postgresql@16
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- 11 Flyway migrations applied (V1–V11); next migration is V12
