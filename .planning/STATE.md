---
gsd_state_version: 1.0
milestone: v1.4
milestone_name: Fixes & Tweaks
current_plan: 1
status: verifying
last_updated: "2026-03-25T16:00:01.823Z"
last_activity: 2026-03-25
progress:
  total_phases: 2
  completed_phases: 2
  total_plans: 6
  completed_plans: 6
  percent: 75
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-23)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 13 — cup-round-capacity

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
| 9 | Backend Connection Pool Fix | ✓ Shipped (v1.3) | 1/1 — archived |
| 10 | Frontend Display Fixes | ✓ Shipped (v1.3) | 2/2 — archived |
| 11 | CSV Import Accuracy | ✓ Shipped (v1.3) | 1/1 — archived |
| 12 | CSV Starter/Sub Detection | ✓ Complete | 2/2 |
| 13 | Cup Round Capacity | In progress | 2/3 |

---

## Current Phase: Phase 13 — Cup Round Capacity (In Progress)

Phase: 13 of 13 (cup round capacity)
Current Plan: 1
Status: Plans 13-01 and 13-02 complete (THIRD_PLACE added, capacity enforcement done); Plan 03 pending (UAT/verification)
Last activity: 2026-03-25

Progress: [████████░░] 75%

---

## Accumulated Context

- v1.3 shipped 2026-03-22: HikariCP fix, bracket/standings display fixes, CSV import accuracy
- Flyway migrations: V1–V9 applied; schema complete — no new tables needed for v1.4
- CsvParser is a pure static class (no Spring) — unit testable without application context
- SubTime CSV "Starting Lineup" section identifies starters — parser must detect this section boundary
- Cup round capacity constants: Final=1, 3rd Place=1, Semi-final=2, Quarter-final=4, Round of 16=8
- CupRound enum lives in the backend; frontend dropdown uses 'none' sentinel for nullable round

## Decisions

- [Phase 08-02]: Plain HTML table for import log — no sorting/filtering needed
- [Phase 09]: HikariCP pool settings in application.yml — applies to all environments uniformly
- [Phase 10-01]: Stats default tab is 'by-tournament'; bg-muted/50 highlights our team in standings
- [Phase 11]: Opponent parsed via split(',')[0]; zero-minute players dropped at service boundary
- [Phase 10-02]: isHome=true for null homeAway — homeTeam slot is always 'Us' when homeAway is null
- [Phase 12-01]: Two-pass CSV scan for starter detection; null starterNames sentinel means all-starters fallback
- [Phase 12-02]: ROLE_BADGE keyed by string label ('Starter'/'Sub'); Badge variant='outline' with className color overrides
- [Phase 13-01]: CUP_ROUND_CAPACITY and CUP_ROUND_LABELS exported from match.ts; MatchForm uses CUP_ROUNDS.map() for dropdown; bracket sorted by CUP_ROUNDS index order
- [Phase 13-02]: isAtCapacity uses NOT RENDERED for bracket add button; bracket query in MatchForm gated by isCup; edit-mode adjustment excludes current round from capacity count
- [Phase 13-03]: Drop and recreate chk_matches_round rather than ALTER — Postgres does not support incremental ADD CHECK values
- [Phase 13-04]: Select value={newRound || undefined} so placeholder shows when no round selected (Radix requires undefined not empty string)
