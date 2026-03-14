---
gsd_state_version: 1.0
milestone: v1.2
milestone_name: Polish & Enhancements
status: executing
last_updated: "2026-03-14T20:25:55.350Z"
last_activity: 2026-03-14 — 06-01 completed
progress:
  total_phases: 3
  completed_phases: 0
  total_plans: 3
  completed_plans: 2
  percent: 10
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
| 6 | Stats Enhancements | In progress | 1/3 |
| 7 | Cup Round UX | Not started | TBD |
| 8 | Import History | Not started | TBD |

---

## Current Phase: Phase 6 — Stats Enhancements

Phase: 6 of 8 (Stats Enhancements)
Plan: 1 of 3
Status: In progress
Last activity: 2026-03-14 — 06-01 completed

Progress: [█░░░░░░░░░] 10%

---

## Accumulated Context

- v1.1 shipped 2026-03-13: token-based read-only player access via UUID link
- Flyway migrations: V1–V6 applied; V6 adds game_duration INTEGER to tournaments (nullable, no default)
- No Docker Desktop on dev machine — Testcontainers skip gracefully
- Team identity env vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) already in use in player view; NAV-01 reuses these
- TOUR-04 done: gameDuration in Tournament entity/DTO/service; required field on create/update (@NotNull, @Min(1), @Max(120))
- STAT-05/06/07 done: AggregateStatResponse has minPerGame + pctMinutes; GET /api/stats/position-breakdown live
- `round` column on matches is nullable and currently free-text; Phase 7 standardizes it as an enum dropdown
- Phase 7 and Phase 8 both depend only on Phase 5 — they can be planned/executed independently of each other

## Decisions

- [06-01] gameDuration nullable in V6 migration (no NOT NULL/default) — user clears test data before migration
- [06-01] pctMinutes null unless single-tournament filter active AND tournament has gameDuration set
- [06-01] minPerGame always computed when appearances > 0, independent of tournament filter
- [Phase 06-03]: Nav logo: h-10 w-auto object-contain (40px), env-var-driven same pattern as PlayerViewHeader
- [Phase 06-03]: gameDuration defaults to 90 in tournament form; edit pre-fills from tournament data (null -> 90)
