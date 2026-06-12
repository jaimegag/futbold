---
gsd_state_version: 1.0
milestone: v2.7
milestone_name: Ops Tooling
status: milestone_complete
stopped_at: Milestone complete (Phase 43 was final phase)
last_updated: 2026-06-12T22:33:26.794Z
last_activity: 2026-06-12 -- Phase 43 execution started
progress:
  total_phases: 2
  completed_phases: 2
  total_plans: 3
  completed_plans: 3
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-12)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v2.7 milestone complete — define v2.8 via /gsd:new-milestone

---

## Current Position

Phase: 43
Plan: Not started
Status: Milestone complete
Last activity: 2026-06-12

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
- Phase 43 complete: `scripts/csv-cleanup.sh` (Bash + awk/sed) strips trailing empty fields + emits blank separator rows — fixes all three CsvParser failure points without modifying the parser

---

## Session Continuity

Last session: 2026-06-12
Stopped at: v2.7 milestone complete (Phase 43 UAT passed, all transitions done)
Resume with: /gsd:new-milestone
