---
gsd_state_version: 1.0
milestone: v1.2
milestone_name: Polish & Enhancements
current_plan: Not started
status: defining requirements
last_updated: "2026-03-12T00:00:00.000Z"
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-12)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.2 Polish & Enhancements — defining requirements

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1 | Foundation | ✓ Shipped (v0.1) | 6/6 — archived |
| 2 | Tournament & Match Structure | ✓ Shipped (v1.0) | 9/9 — archived |
| 3 | Stats & Standings | ✓ Shipped (v1.0) | 8/8 — archived |
| 4 | CSV Import Pipeline | ✓ Shipped (v1.0) | 3/3 — archived |
| 5 | Player Views | ✓ Shipped (v1.1) | 5/5 — archived |

---

## Current Phase: Not started

Phase numbering for v1.2 will continue from Phase 5 (starting at Phase 6).

---

## Accumulated Context

- v1.1 shipped 2026-03-13: token-based read-only player access via UUID link
- Flyway migrations: V1–V5 applied; next will be V6
- No Docker Desktop on dev machine — Testcontainers skip gracefully
- Team identity env vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) already used in player view
- `round` column on matches is nullable; currently free-text if set — v1.2 standardizes it as an enum dropdown
