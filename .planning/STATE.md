---
gsd_state_version: 1.0
milestone: v2.7
milestone_name: Ops Tooling
status: planning
stopped_at: Phase 42 context gathered
last_updated: "2026-06-11T22:41:12.529Z"
last_activity: 2026-06-09 — v2.7 roadmap created
progress:
  total_phases: 2
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-09)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v2.7 Ops Tooling — two standalone scripts to remove operational friction

---

## Current Position

Phase: 42 — DB Data Migration
Plan: —
Status: Ready to plan (roadmap defined, no plans created yet)
Last activity: 2026-06-09 — v2.7 roadmap created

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
- v2.7 scripts live in `scripts/` directory alongside existing deploy-related scripts
- Phase 42 uses pg_dump (data-only) from Railway + psql into Cloud SQL via Cloud SQL Proxy — shell scripts
- Phase 43 uses Python — strips trailing empty comma-separated fields from Google Sheets CSV exports

---

## Session Continuity

Last session: 2026-06-11T22:41:12.520Z
Stopped at: Phase 42 context gathered
Resume with: /gsd:plan-phase 42
