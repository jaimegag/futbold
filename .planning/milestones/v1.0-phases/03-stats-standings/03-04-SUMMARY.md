---
plan: "03-04"
phase: "03-stats-standings"
status: complete
---

## Summary

Built per-match stats frontend: TypeScript types, API client, mutation hooks, `PlayerStatsTable` component, and integration into `MatchDetailPage`.

## What was built

- `frontend/src/types/stats.ts` — PlayerMatchStat, SaveStatRow, SaveStatsRequest, AggregateStat types
- `frontend/src/api/stats.ts` — statsApi with getMatchStats, saveMatchStats, resetStatToEvents, getAggregateStats, getSeasons, getPlayerStatBreakdown
- `frontend/src/features/match/useStatsMutations.ts` — useSaveMatchStats, useResetStatToEvents hooks with query invalidation
- `frontend/src/features/match/PlayerStatsTable.tsx` — inline editing table with goals/assists pencil-unlock, asterisk for MANUAL source, reset-to-events button, position minutes chips with ad hoc position entry, single Save stats button (disabled when !isDirty), empty state for non-COMPLETED matches
- `frontend/src/features/match/MatchDetailPage.tsx` — Player Stats section added below Match Events

## Self-Check: PASSED

- TypeScript compiles clean
- All valueAsNumber per CLAUDE.md
- Goals/assists read-only by default; pencil unlocks cell
- SCHEDULED/CANCELLED show empty state message
