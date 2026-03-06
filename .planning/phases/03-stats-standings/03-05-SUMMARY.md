---
plan: "03-05"
phase: "03-stats-standings"
status: complete
---

## Summary

Built aggregate stats backend endpoints and complete StatsPage frontend.

## What was built

- `PlayerMatchStatRepository.java` — findAggregateStats, findDistinctSeasons, findByPlayerIdWithMatch JPQL queries
- `StatsDto.java` — AggregateStatResponse, MatchBreakdownRowResponse records
- `StatsService.java` — getAggregateStats, getDistinctSeasons, getPlayerStatBreakdown (@Transactional readOnly)
- `AggregateStatsController.java` — GET /api/stats, GET /api/stats/seasons, GET /api/players/{id}/stats
- `frontend/src/features/stats/StatsPage.tsx` — three-tab filter (All Time / By Season / By Tournament)
- `frontend/src/features/stats/AggregateStatsTable.tsx` — TanStack Table v8 with sortable columns
- `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` — read-only per-match breakdown dialog
- `AppNav.tsx` — Stats nav link added; `App.tsx` — /stats route wired

## Self-Check: PASSED

- Backend and TypeScript both compile clean
- Tabs component was MISSING; implemented with plain state toggle buttons
