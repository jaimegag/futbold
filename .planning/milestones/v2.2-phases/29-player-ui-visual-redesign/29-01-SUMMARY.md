---
phase: 29
plan: "01"
subsystem: frontend
tags: [ui, player-view, progress-bars, tdd]
dependency_graph:
  requires: []
  provides: [PositionBars component, StatsTab refactor]
  affects: [frontend/src/features/player-view/StatsTab.tsx]
tech_stack:
  added: []
  patterns: [inline rgba opacity scaling, horizontal progress bars, TDD red-green]
key_files:
  created:
    - frontend/src/features/player-view/PositionBars.tsx
    - frontend/src/features/player-view/PositionBars.test.tsx
  modified:
    - frontend/src/features/player-view/StatsTab.tsx
decisions:
  - "PositionBars extracted to its own file (not inlined in StatsTab) for testability — required by plan"
  - "data-testid added to fill div for opacity assertions in tests"
metrics:
  duration: "~8 minutes"
  completed: "2026-04-18"
  tasks_completed: 2
  files_changed: 3
---

# Phase 29 Plan 01: PositionBars Component Summary

**One-liner:** Replaced flat `<ul>` position breakdown in StatsTab with horizontal progress bars using inline `rgba(239,68,68,opacity)` scaling from 0.10–0.90 relative to player's max-position minutes.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 (RED) | Add failing PositionBars tests | 7a606d2 | PositionBars.test.tsx |
| 1 (GREEN) | Implement PositionBars component | 28fbe56 | PositionBars.tsx |
| 2 | Integrate PositionBars into StatsTab | a98abfd | StatsTab.tsx |

## What Was Built

`PositionBars.tsx` — new component that renders horizontal progress bars for position breakdown:
- Bars sorted by minutes descending
- Bar width: `style={{ width: \`${pct}%\` }}` (inline, computed from position's % of total minutes)
- Bar fill: `style={{ backgroundColor: \`rgba(239, 68, 68, ${opacity})\` }}` where opacity = `0.10 + (minutes / maxMinutes) * 0.80`
- Layout per row: position label (w-12) | bar track (flex-1 h-3 bg-muted rounded-full) | pct (w-10) | minutes muted (w-16)
- Empty state: `<p className="text-sm text-muted-foreground">No position data recorded.</p>`

`StatsTab.tsx` — replaced the `<ul>/<li>` conditional block with `<PositionBars positionBreakdown={data.positionBreakdown} />`. Single change covers both `/players/{id}` manager path and `/p/{token}` external token path.

## TDD Gate Compliance

- RED gate commit: `7a606d2` — `test(29-01): add failing tests for PositionBars component`
- GREEN gate commit: `28fbe56` — `feat(29-01): implement PositionBars component`
- REFACTOR: not needed — implementation was clean on first pass

## Test Results

- 6 new PositionBars tests: all pass
- Full suite: 20/20 tests pass (4 test files)
- Build: `tsc -b && vite build` exits 0

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — `positionBreakdown` is wired directly from `StatsResponse` (live API data, not mocked).

## Threat Flags

No new network endpoints, auth paths, file access patterns, or schema changes introduced. PositionBars is a pure presentational component receiving server-validated data via existing `StatsResponse` shape. T-29-01 through T-29-04 mitigations confirmed:
- React escapes `{position}` by default (no `dangerouslySetInnerHTML`)
- Opacity computed from typed `number` (no untrusted string interpolation into style)
- Position count bounded by backend (9 position codes max)
- `totalMinutes > 0` and `maxMinutes > 0` guards present before division

## Self-Check: PASSED

Files confirmed:
- `frontend/src/features/player-view/PositionBars.tsx` — exists
- `frontend/src/features/player-view/PositionBars.test.tsx` — exists, 6 `it(` blocks
- `frontend/src/features/player-view/StatsTab.tsx` — contains `<PositionBars`, no `<ul`, no `<li`

Commits confirmed in git log: 7a606d2, 28fbe56, a98abfd
