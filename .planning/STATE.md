---
gsd_state_version: 1.0
milestone: v1.3
milestone_name: Fixes & Improvements
status: ready_to_plan
last_updated: "2026-03-21T00:00:00.000Z"
last_activity: 2026-03-21 — v1.3 roadmap created (3 phases, 8 requirements)
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-21)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.3 Fixes & Improvements — Phase 9 ready to plan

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
| 9 | Backend Connection Pool Fix | ○ Ready to plan | TBD |
| 10 | Frontend Display Fixes | ○ Pending | TBD |
| 11 | CSV Import Accuracy | ○ Pending | TBD |

---

## Current Phase: Phase 9

Phase: 9 of 11 (Backend Connection Pool Fix)
Plan: —
Status: Ready to plan
Last activity: 2026-03-21 — v1.3 roadmap created

Progress: [░░░░░░░░░░] 0%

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
