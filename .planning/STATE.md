---
gsd_state_version: 1.0
milestone: v1.4
milestone_name: Fixes & Tweaks
status: planning
last_updated: "2026-03-23T00:00:00.000Z"
last_activity: 2026-03-23
progress:
  total_phases: 2
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-23)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.4 — Roadmap defined, ready to plan Phase 12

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
| 9 | Backend Connection Pool Fix | ✓ Shipped (v1.3) | 1/1 — archived |
| 10 | Frontend Display Fixes | ✓ Shipped (v1.3) | 2/2 — archived |
| 11 | CSV Import Accuracy | ✓ Shipped (v1.3) | 1/1 — archived |
| 12 | CSV Starter/Sub Detection | Not started | TBD |
| 13 | Cup Round Capacity | Not started | TBD |

---

## Current Phase: Ready to plan Phase 12

Phase: 12 of 13 (CSV Starter/Sub Detection)
Plan: —
Status: Ready to plan
Last activity: 2026-03-23 — Roadmap created for v1.4

Progress: [          ] 0%

---

## Accumulated Context

- v1.3 shipped 2026-03-22: HikariCP fix, bracket/standings display fixes, CSV import accuracy
- Flyway migrations: V1–V9 applied; schema complete — no new tables needed for v1.4
- CsvParser is a pure static class (no Spring) — unit testable without application context
- SubTime CSV "Starting Lineup" section identifies starters — parser must detect this section boundary
- Cup round capacity constants: Final=1, 3rd Place=1, Semi-final=2, Quarter-final=4, Round of 16=8
- CupRound enum lives in the backend; frontend dropdown uses 'none' sentinel for nullable round

## Decisions

- [Phase 08-02]: Plain HTML table for import log — no sorting/filtering needed
- [Phase 09]: HikariCP pool settings in application.yml — applies to all environments uniformly
- [Phase 10-01]: Stats default tab is 'by-tournament'; bg-muted/50 highlights our team in standings
- [Phase 11]: Opponent parsed via split(',')[0]; zero-minute players dropped at service boundary
- [Phase 10-02]: isHome=true for null homeAway — homeTeam slot is always 'Us' when homeAway is null
