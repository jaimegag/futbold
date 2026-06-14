---
gsd_state_version: 1.0
milestone: v2.8
milestone_name: Filters & Cloud Ops Cleanup
status: executing
stopped_at: Plan 44-01 complete — backend list-param endpoints + per-player weighted %Min + Testcontainers IT
last_updated: "2026-06-14T20:58:40.839Z"
last_activity: 2026-06-14
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 4
  completed_plans: 3
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-13)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 44 — Multi-Select Filters

---

## Current Position

Phase: 44 (Multi-Select Filters) — EXECUTING
Plan: 4 of 4
Status: Ready to execute
Last activity: 2026-06-14

Progress: [████████░░] 75%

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
- Phase 44 plan 01 complete: backend list-param endpoints (/api/stats, /api/stats/position-breakdown now accept repeated tournamentIds/seasons params); per-player weighted %Min (denominatorByPlayer map); Testcontainers IT (4 tests green)
- JPQL list null-guard: ':param IS NULL OR ... IN :param' — service converts empty list to null before calling repository (IS EMPTY fails on @Param-bound List params)
- AggregateStatResponse constructor order: (playerId, playerName, appearances, goals, assists, minutesPlayed, minPerGame, pctMinutes)
- findPlayerTournamentApps returns [playerId, tournamentId, gameDuration, appsCount] for per-player weighted %Min denominator computation
- Phase 43 complete: scripts/csv-cleanup.sh (Bash + awk/sed) strips trailing empty fields + emits blank separator rows
- Phase 42 complete: scripts/db-export.sh + scripts/db-import.sh for Railway → Cloud SQL migration

---

## Session Continuity

Last session: 2026-06-14T20:58:40.831Z
Stopped at: Plan 44-01 complete — backend list-param endpoints + per-player weighted %Min + Testcontainers IT
Resume with: /gsd:execute-phase 44 (Plan 02 — MultiSelectDropdown component + frontend wiring)
