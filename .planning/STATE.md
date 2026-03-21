---
gsd_state_version: 1.0
milestone: v1.3
milestone_name: Fixes & Improvements
status: planning
last_updated: "2026-03-21T00:00:00.000Z"
last_activity: 2026-03-21 — Milestone v1.3 started
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-12)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v1.3 Fixes & Improvements — defining requirements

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
| 9+ | v1.3 phases | ○ Pending roadmap | — |

---

## Current Phase: Not started

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-03-21 — Milestone v1.3 started

Progress: [░░░░░░░░░░] 0%

---

## Accumulated Context

- v1.1 shipped 2026-03-13: token-based read-only player access via UUID link
- Flyway migrations: V1–V8 applied; V8 adds CHECK constraint on matches.round
- No Docker Desktop on dev machine — Testcontainers skip gracefully
- Team identity env vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) already in use in player view; NAV-01 reuses these
- TOUR-04 done: gameDuration in Tournament entity/DTO/service; required field on create/update (@NotNull, @Min(1), @Max(120))
- STAT-05/06/07 done: AggregateStatResponse has minPerGame + pctMinutes; GET /api/stats/position-breakdown live
- TOUR-05 done: CupRound enum (ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL); Match.round typed as CupRound; Jackson returns 400 for unknown values; V8 migration with chk_matches_round
- Phase 7 and Phase 8 both depend only on Phase 5 — they can be planned/executed independently of each other
- IMPT-04 done: import_log table (V9 migration); GET /api/import-log live; CsvImportService.confirm() writes log row; filename in ConfirmRequest
- Phase 8 complete: ImportHistoryTable on ImportPage shows all past imports; @Transactional(readOnly=true) on controller list() fixes lazy-load; cache invalidated on confirm

## Decisions

- [06-01] gameDuration nullable in V6 migration (no NOT NULL/default) — user clears test data before migration
- [06-01] pctMinutes null unless single-tournament filter active AND tournament has gameDuration set
- [06-01] minPerGame always computed when appearances > 0, independent of tournament filter
- [Phase 06-03]: Nav logo: h-10 w-auto object-contain (40px), env-var-driven same pattern as PlayerViewHeader
- [Phase 06-03]: gameDuration defaults to 90 in tournament form; edit pre-fills from tournament data (null -> 90)
- [07-01] Jackson enum deserialization auto-returns 400 for unknown round values — no manual parse helper in service
- [07-01] MatchResponse keeps String round serialized via .name() — no breaking change to API consumers
- [07-02] 'none' sentinel used for round Select empty state (consistent with homeAway Select pattern)
- [07-02] Round normalization in onSubmit only — no useEffect to clear when tournament changes
- [Phase 08-01]: filename carried in ConfirmRequest JSON body so frontend has it at confirm time
- [Phase 08-01]: ON DELETE SET NULL on match_id FK — import log row persists even if match is deleted
- [Phase 08-02]: Plain HTML table chosen over TanStack Table for read-only import log — no sorting/filtering/actions needed
