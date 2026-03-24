---
gsd_state_version: 1.0
milestone: v1.4
milestone_name: Fixes & Tweaks
status: planning
last_updated: "2026-03-23T00:00:00.000Z"
last_activity: 2026-03-23
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-23)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.4 — Defining requirements

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ✓ Shipped (v0.1) | 6/6 — archived |
| 2 | Tournament & Match Structure | ✓ Shipped (v1.0) | 9/9 — archived |
| 3 | Stats & Standings | ✓ Shipped (v1.0) | 8/8 — archived |
| 4 | CSV Import Pipeline | ✓ Shipped (v1.0) | 3/3 — archived |
| 5 | Player Views | ✓ Shipped (v1.1) | 5/5 — archived |
| 6 | Stats Enhancements | ✓ Shipped (v1.2) | 3/3 — archived |
| 7 | Cup Round UX | ✓ Shipped (v1.2) | 2/2 — archived |
| 8 | Import History | ✓ Shipped (v1.2) | 2/2 — archived |
| 9 | Backend Connection Pool Fix | ✓ Shipped (v1.3) | 1/1 |
| 10 | Frontend Display Fixes | ✓ Shipped (v1.3) | 2/2 — archived |
| 11 | CSV Import Accuracy | ✓ Shipped (v1.3) | 1/1 — archived |

---

## Current Phase: Not started (defining requirements)

Phase: —
Plan: —
Status: Defining requirements
Last activity: 2026-03-23 — Milestone v1.4 started

Progress: [          ] 0%

---

## Accumulated Context

- v1.2 shipped 2026-03-19: stats enhancements, cup round UX, team nav branding, import history log
- Flyway migrations: V1–V9 applied; V9 adds import_log table
- No Docker Desktop on dev machine — Testcontainers skip gracefully
- Team identity env vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) already used in PlayerViewHeader and NavBar
- CUP-01 / STND-01: both consume VITE_TEAM_NAME — same pattern as NAV-01 in Phase 6

## Decisions

- [Phase 08-02]: Plain HTML table for import log — no sorting/filtering needed; TanStack Table overhead unjustified
- [Phase 08-01]: ON DELETE SET NULL on match_id FK — import log persists even if match deleted
- [07-02]: 'none' sentinel for nullable round Select (consistent with homeAway pattern)
- [06-01]: pctMinutes null unless single-tournament filter active AND tournament has gameDuration set
- [Phase 09-backend-connection-pool-fix]: HikariCP pool settings in application.yml (not application-local.yml) — applies uniformly to all environments
- [Phase 10-01]: Remove '(us)' annotation from standings — bg-muted/50 row highlight already identifies our team visually
- [Phase 10-01]: Stats default tab is 'by-tournament' — most relevant view for active team management
- [Phase 11-csv-import-accuracy]: Opponent parsed via first comma (split(',')[0]) — more robust than ' , Time:' literal
- [Phase 11-csv-import-accuracy]: Zero-minute players silently dropped at matchNames() — consistent rule for MATCHED and UNRECOGNIZED players
- [Phase Phase 10-02]: isHome=true for null homeAway — homeTeam slot is always 'Us' when homeAway is null so isOurTeamHome must be true for correct teamName substitution
