---
gsd_state_version: 1.0
milestone: v1.5
milestone_name: UX Polish & Fixes
status: planning
last_updated: "2026-03-26T01:40:09.997Z"
last_activity: 2026-03-26
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 1
  completed_plans: 1
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-25)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 14 — backend-config

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1–13 | Phases 1–13 | ✓ Shipped (v0.1–v1.4) | archived |
| 14 | Backend & Config | Not started | TBD |
| 15 | Frontend UX Polish | Not started | TBD |
| 16 | CSV Import Guest & Skip Fix | Not started | TBD |

---

## Current Phase: Phase 14 — Backend & Config

Phase: 15 of 16 (frontend ux polish)
Plan: Not started
Status: Ready to plan
Last activity: 2026-03-26

Progress: [░░░░░░░░░░] 0%

---

## Accumulated Context

- v1.4 shipped 2026-03-25: CSV starter/sub detection, cup round 3rd Place + capacity enforcement
- Flyway migrations: V1–V10 applied; V11 needed for IMPT-10 (`guest_player_name` on match_events)
- CsvParser is a pure static class (no Spring) — unit testable without application context
- CUP_ROUND_CAPACITY and CUP_ROUND_LABELS exported from match.ts; used in bracket + match form
- BACK-02 is a HikariPool housekeeper warning (idle timeout / clock-leap config) — similar to BACK-01 in v1.3 but a different symptom; review application.yml hikari settings

## Decisions

- [Phase 09]: HikariCP pool settings in application.yml — applies to all environments uniformly
- [Phase 13-01]: CUP_ROUND_CAPACITY and CUP_ROUND_LABELS exported from match.ts
- [Phase 13-03]: Drop and recreate chk_matches_round — Postgres does not support incremental ADD CHECK values
- [Phase 13-04]: Select value={newRound || undefined} so placeholder shows when no round selected
- [Phase 14]: Set HikariCP minimum-idle to 0 — drain pool completely when idle to eliminate housekeeper warnings
- [Phase 14]: Single .claude/ entry in .gitignore — no subdirectory specificity needed
