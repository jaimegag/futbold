---
gsd_state_version: 1.0
milestone: v2.8
milestone_name: Filters & Cloud Ops Cleanup
status: "Roadmap created — ready for /gsd:plan-phase 44"
stopped_at: Phase 44 context gathered
last_updated: "2026-06-13T21:09:47.241Z"
last_activity: "2026-06-13 — v2.8 roadmap created (3 phases: 44, 45, 46)"
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-13)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v2.8 — Roadmap created, ready to plan Phase 44

---

## Current Position

Phase: 44 (not started)
Plan: —
Status: Roadmap created — ready for /gsd:plan-phase 44
Last activity: 2026-06-13 — v2.8 roadmap created (3 phases: 44, 45, 46)

Progress: [░░░░░░░░░░] 0% (0/3 phases complete)

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- Cloud Run: backend at api.riverbendfc.futbold.example-project-000000.co, frontend at riverbendfc.futbold.example-project-000000.co
- ci-cloudrun.yml: workflow_dispatch only (not push-triggered — independent of Railway ci.yml)
- 11 Flyway migrations applied (V1–V11); next migration is V12
- PlayerTradingCard: photo 176px, stats icons 20px, numbers text-2xl, badge 18/15px; token in queryKey; enabled guard; isFetching dim
- CardsPage: 1/2/3-col grid, sticky filter bar top-16 z-10, max-w-[357px] card cap
- Phase 44 technical note: backend stat queries currently use JPQL `(:param IS NULL OR ...)` for single optional filter param — multi-select requires IN-clause list approach; derived metrics (Min/Game, %Min) must recompute against combined totals, not be averaged
- Phase 43 complete: scripts/csv-cleanup.sh (Bash + awk/sed) strips trailing empty fields + emits blank separator rows
- Phase 42 complete: scripts/db-export.sh + scripts/db-import.sh for Railway → Cloud SQL migration

---

## Session Continuity

Last session: 2026-06-13T21:09:47.231Z
Stopped at: Phase 44 context gathered
Resume with: /gsd:plan-phase 44
