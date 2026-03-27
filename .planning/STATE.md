---
gsd_state_version: 1.0
milestone: v1.5
milestone_name: UX Polish & Fixes
status: executing
last_updated: "2026-03-27T03:26:06.101Z"
last_activity: 2026-03-27
progress:
  total_phases: 5
  completed_phases: 5
  total_plans: 7
  completed_plans: 7
  percent: 67
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-25)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 999.1 — cup-bracket-additional-matches-score-input-ui

---

## Phase Status

| Phase | Name | Status | Plans |
|-------|------|--------|-------|
| 1–13 | Phases 1–13 | ✓ Shipped (v0.1–v1.4) | archived |
| 14 | Backend & Config | Not started | TBD |
| 15 | Frontend UX Polish | Not started | TBD |
| 16 | CSV Import Guest & Skip Fix | Not started | TBD |

---

## Current Phase: Phase 15 — Frontend UX Polish

Phase: 999.1 of 16 (cup bracket additional matches score input ui)
Plan: Not started
Status: In progress
Last activity: 2026-03-27

Progress: [███████░░░] 67%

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
- [Phase 15-00]: Use vitest/config import for proper Vitest typing in vitest.config.ts
- [Phase 15-00]: Install jsdom separately — not bundled with vitest; required for jsdom environment
- [Phase 15-01]: onFocus placed after RHF spread so handler wins over RHF isTouched tracking
- [Phase 15-01]: Cup winner detection uses raw score values not parsed score string
- [Phase 15-01]: Use Link not NavLink for logo brand element — no active-state needed
- [Phase 16-01]: Guest player names stored as raw strings on MatchEvent — guest-mapped players have no Player record so FK is wrong; denormalized string is correct
- [Phase 16]: Guest sentinel 'guest' added to resolvedOverrides type alongside null (skip) and number (roster player ID)
- [Phase 16]: isOpponentGoal detection updated to exclude guest scorers (playerId=null + guestPlayerName set)
- [Phase 17]: MatchEventRequest inline type in useMatchMutations replaced with shared MatchEventRequest import to eliminate drift vector
- [Phase 999.1-01]: UpdateExternalMatchRequest mirrors CreateExternalMatchRequest — same shape, separate type for clarity
- [Phase 999.1-01]: MatchCard receives roundName prop from call site (CupBracketSection knows round context)
