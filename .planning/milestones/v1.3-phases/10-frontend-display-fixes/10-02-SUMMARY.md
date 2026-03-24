---
phase: 10-frontend-display-fixes
plan: "02"
subsystem: backend-frontend
tags: [bug-fix, cup-bracket, roster, display]
dependency_graph:
  requires: ["10-01"]
  provides: ["cup-bracket-correct-team-name", "roster-main-positions-header"]
  affects: ["TournamentService", "roster/columns.tsx"]
tech_stack:
  added: []
  patterns: []
key_files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - frontend/src/features/roster/columns.tsx
decisions:
  - "isHome=true for null homeAway — homeTeam slot is always 'Us' when homeAway is null, so isOurTeamHome must be true for frontend to substitute teamName correctly"
metrics:
  duration: "5m"
  completed: "2026-03-23"
  tasks_completed: 2
  tasks_total: 2
  files_modified: 2
---

# Phase 10 Plan 02: Frontend Display Fixes (Gap Closure) Summary

Fixed two UAT gaps: null homeAway in cup bracket now sets isHome=true so frontend substitutes teamName for "Us", and roster column header renamed to "Main Positions" matching the form label.

## Tasks Completed

| Task | Description | Commit | Files |
|------|-------------|--------|-------|
| 1 | Fix cup bracket isHome for null homeAway | ac1b170 | TournamentService.java |
| 2 | Rename roster column header to "Main Positions" | 81c57bc | columns.tsx |

## What Was Built

**Task 1 — Backend (TournamentService.java):**
In the null homeAway branch (line ~234), changed `isHome = false` to `isHome = true`. When homeAway is null, the backend already assigns `homeTeam = "Us"` and `awayTeam = opponent`. The frontend logic `isOurTeamHome && type === 'OUR_MATCH' ? teamName : match.homeTeam` only replaces the home slot when `isOurTeamHome` is true. With the old `false` value, the frontend was replacing the away slot (opponent name) with teamName and leaving "Us" literal in the home slot — exactly backwards.

**Task 2 — Frontend (columns.tsx):**
Changed `header: 'Positions'` to `header: 'Main Positions'` on the positions column in the roster table, aligning it with the form label renamed in plan 10-01.

## Verification

- `mvn compile` passes (no output = success)
- `tsc --noEmit` passes (no output = success)
- `grep "isHome = true"` confirms fix in TournamentService.java
- `grep "Main Positions"` confirms fix in columns.tsx

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED

- [x] `backend/src/main/java/com/futbold/tournament/TournamentService.java` — modified
- [x] `frontend/src/features/roster/columns.tsx` — modified
- [x] Commit ac1b170 exists
- [x] Commit 81c57bc exists
