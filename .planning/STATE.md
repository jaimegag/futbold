---
gsd_state_version: 1.0
milestone: v1.2
milestone_name: Polish & Enhancements
current_plan: Not started
status: ready to plan
last_updated: "2026-03-12T00:00:00.000Z"
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-12)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.2 Polish & Enhancements — ready to plan Phase 6

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ✓ Shipped (v0.1) | 6/6 — archived |
| 2 | Tournament & Match Structure | ✓ Shipped (v1.0) | 9/9 — archived |
| 3 | Stats & Standings | ✓ Shipped (v1.0) | 8/8 — archived |
| 4 | CSV Import Pipeline | ✓ Shipped (v1.0) | 3/3 — archived |
| 5 | Player Views | ✓ Shipped (v1.1) | 5/5 — archived |
| 6 | Stats Enhancements | Not started | TBD |
| 7 | Cup Round UX | Not started | TBD |
| 8 | Import History | Not started | TBD |

---

## Current Phase: Phase 6 — Stats Enhancements

Phase: 6 of 8 (Stats Enhancements)
Plan: 0 of TBD
Status: Ready to plan
Last activity: 2026-03-12 — Roadmap created for v1.2

Progress: [░░░░░░░░░░] 0%

---

## Accumulated Context

- v1.1 shipped 2026-03-13: token-based read-only player access via UUID link
- Flyway migrations: V1–V5 applied; next will be V6 (needed for IMPT-04 import history table)
- No Docker Desktop on dev machine — Testcontainers skip gracefully
- Team identity env vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) already in use in player view; NAV-01 reuses these
- TOUR-04 (game_duration on tournament) is a prerequisite within Phase 6 for STAT-06 (% Min column)
- `round` column on matches is nullable and currently free-text; Phase 7 standardizes it as an enum dropdown
- Phase 7 and Phase 8 both depend only on Phase 5 — they can be planned/executed independently of each other
