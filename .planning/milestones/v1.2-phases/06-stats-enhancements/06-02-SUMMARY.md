---
phase: 06-stats-enhancements
plan: 02
subsystem: ui
tags: [react, vite, tanstack-query, tanstack-table, stats, position-breakdown]

# Dependency graph
requires:
  - phase: 06-01
    provides: "minPerGame/pctMinutes in AggregateStatResponse; GET /api/stats/position-breakdown"
provides:
  - "Stats table 'Games' header (not 'Apps') in Stats view"
  - "Player view stat label renamed to 'Games' (not 'Appearances')"
  - "Min/Game column in By Tournament tab only"
  - "% Min column in By Tournament tab only"
  - "PositionBreakdownTable with per-player red gradient"
  - "Wider match breakdown dialog (max-w-5xl)"
affects:
  - "06-stats-enhancements (complete)"

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Conditional column arrays in TanStack Table using spread + boolean prop"
    - "Derived effective selection (effectiveSeason/effectiveTournamentId) avoids useEffect state sync"
    - "Per-player gradient: opacity = 10 + (pct / playerMaxPct) * 60 — relative within each row"

key-files:
  created:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
  modified:
    - frontend/src/types/stats.ts
    - frontend/src/api/stats.ts
    - frontend/src/features/stats/AggregateStatsTable.tsx
    - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx
    - frontend/src/features/stats/StatsPage.tsx
    - frontend/src/features/player-view/StatsTab.tsx

key-decisions:
  - "showMinPerGame and showPctMinutes props both only true for By Tournament tab"
  - "effectiveSeason/effectiveTournamentId derived from state ?? first item — no useEffect needed"
  - "Seasons sorted descending (b.localeCompare(a)) so latest appears first"
  - "Modal widened to max-w-5xl (not 4xl as in plan) + min-w-[11rem] on Positions column"

patterns-established:
  - "Conditional TanStack Table columns via getColumns(flag) + useMemo"
  - "Auto-select first dropdown item via derived value rather than useEffect"

requirements-completed: [STAT-05, STAT-06, STAT-07, STAT-08, UX-01]

# Metrics
duration: 30min
completed: 2026-03-14
---

# Phase 6 Plan 02: Stats UI Enhancements Summary

**Stats table columns updated, PositionBreakdownTable added, "Games" label applied across Stats and Player views, match breakdown dialog widened**

## Performance

- **Duration:** ~30 min (incl. checkpoint review and post-feedback fixes)
- **Started:** 2026-03-14T20:21:00Z
- **Completed:** 2026-03-14T21:00:00Z
- **Tasks:** 3 of 3 (Task 3 human-verify checkpoint approved)
- **Files modified:** 6 + 1 created

## Accomplishments

- `AggregateStat` type extended with `minPerGame` and `pctMinutes`; `PlayerPositionBreakdown` type added
- `statsApi.getPositionBreakdown()` added, wired to GET /api/stats/position-breakdown
- `AggregateStatsTable` column header renamed 'Apps' → 'Games'; Min/Game and % Min columns made conditional via `showMinPerGame`/`showPctMinutes` props
- `PositionBreakdownTable` created: dynamic position columns, per-player red gradient (opacity 10–70 relative to player's own max)
- `StatsPage` wires position breakdown query; By Season and By Tournament auto-select first entry; seasons sorted descending
- `PlayerMatchBreakdownDialog` widened to max-w-5xl with min-w on Positions column
- `StatsTab.tsx` in Player view: label 'Appearances' → 'Games'

## Task Commits

1. **Task 1: Types, API client, AggregateStatsTable, dialog, StatsTab** — `4e9777b`
2. **Task 2: PositionBreakdownTable + StatsPage wiring** — `4bf5dd8`
3. **Task 3: Human-verify checkpoint** — approved by user
4. **Post-checkpoint fixes** — `0eae21c`

## Files Created/Modified

- `frontend/src/types/stats.ts` — AggregateStat + minPerGame/pctMinutes; PlayerPositionBreakdown type
- `frontend/src/api/stats.ts` — getPositionBreakdown method
- `frontend/src/features/stats/AggregateStatsTable.tsx` — showMinPerGame/showPctMinutes props, conditional columns
- `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` — max-w-5xl, min-w-[11rem] on Positions column
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — new component (created)
- `frontend/src/features/stats/StatsPage.tsx` — position breakdown query, auto-select, season sort, showMinPerGame prop
- `frontend/src/features/player-view/StatsTab.tsx` — label 'Appearances' → 'Games'

## Decisions Made

- `showMinPerGame` only true for By Tournament tab — user requested removal from All Time and By Season
- Auto-select implemented via derived values (`effectiveSeason ?? sortedSeasons[0]`) rather than useEffect — avoids render-cycle complexity
- Seasons sorted descending so the most recent season is pre-selected

## Deviations from Plan

- **Modal width:** max-w-5xl instead of planned max-w-4xl (user requested more room for 3 position badges per row)
- **Min/Game visibility:** made conditional (showMinPerGame prop) based on user feedback — plan had it always visible
- **Auto-selection:** By Season and By Tournament now auto-select first entry — not in original plan; added per user feedback

## Issues Encountered

- Agent hit permission denials during post-checkpoint state updates — orchestrator handled directly

## Next Phase Readiness

- All stats UI requirements delivered
- Phase 6 verification can proceed

---
*Phase: 06-stats-enhancements*
*Completed: 2026-03-14*
