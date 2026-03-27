---
phase: 15-frontend-ux-polish
plan: 01
subsystem: frontend
tags: [ux, numeric-inputs, cup-bracket, navigation, react, tailwind]

requires:
  - 15-00  # vitest config + test stubs

provides:
  - onFocusSelectAll helper exported from utils.ts
  - Select-all on focus across all 8 numeric inputs app-wide
  - Cup bracket winner/loser conditional styling in MatchCard
  - Header logo+name as Link to /

affects:
  - frontend/src/lib/utils.ts
  - frontend/src/features/roster/PlayerForm.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchEventTable.tsx
  - frontend/src/features/match/PlayerStatsTable.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.tsx
  - frontend/src/features/tournament/TournamentForm.tsx
  - frontend/src/features/tournament/CupBracketSection.tsx
  - frontend/src/components/layout/AppNav.tsx

tech-stack:
  added: []
  patterns:
    - "onFocusSelectAll helper in utils.ts — single source of truth for select-all behavior"
    - "onFocus placed after spread ({...field}/{...register()}) to take precedence over RHF internal handler"
    - "Cup bracket winner detection from raw homeScore/awayScore (not string parsing)"
    - "Link (not NavLink) for brand navigation elements"

key-files:
  created: []
  modified:
    - frontend/src/lib/utils.ts
    - frontend/src/features/roster/PlayerForm.tsx
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchEventTable.tsx
    - frontend/src/features/match/PlayerStatsTable.tsx
    - frontend/src/features/tournament/LeagueStandingsTable.tsx
    - frontend/src/features/tournament/TournamentForm.tsx
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/components/layout/AppNav.tsx

key-decisions:
  - "onFocus placed after RHF spread so handler wins over RHF isTouched tracking"
  - "Cup winner detection uses raw score values not parsed score string — removes fragile string split"
  - "Use Link not NavLink for logo — brand element, not a route tab (no active-state needed)"

requirements-completed: [UX-02, UX-03, CUP-05]

duration: 3min
completed: 2026-03-26
---

# Phase 15 Plan 01: Frontend UX Polish — Implementation Summary

**Three UX improvements: select-all on numeric input focus (8 inputs across 7 files), cup bracket bold/muted winner-loser styling, and header logo+name as home navigation link**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-26T03:16:23Z
- **Completed:** 2026-03-26T03:20:01Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments

### Task 1: onFocusSelectAll helper wired to all numeric inputs (UX-02)

- Added `onFocusSelectAll` export to `utils.ts` using `e.currentTarget.select()`; added `import type React from 'react'` for the type annotation
- Wired `onFocus={onFocusSelectAll}` to all 8 numeric inputs across 7 files
- Files covered: PlayerForm.tsx (jersey number), MatchDetailPage.tsx (goals for, goals against), MatchEventTable.tsx (minute), PlayerStatsTable.tsx (goals, assists, minutes, position minutes), LeagueStandingsTable.tsx (edit row, add form), TournamentForm.tsx (game duration), CupBracketSection.tsx (home score, away score)
- `utils.test.ts` turned GREEN as expected (was RED stub from plan 15-00)

### Task 2: Cup bracket winner/loser styling (CUP-05)

- Added `scoresComplete`, `homeWins`, `awayWins` derived booleans in MatchCard
- Winner team name and score: `font-bold text-foreground`
- Loser team name and score: `text-muted-foreground`
- Draw/incomplete: `font-medium` names, neutral score display (`? : ?`)
- Replaced single score string variable with direct `match.homeScore` / `match.awayScore` reads — eliminates fragile string construction

### Task 3: Header logo as home link (UX-03)

- Added `Link` to the `react-router-dom` import alongside existing `NavLink`
- Replaced `<div className="flex items-center gap-2 mr-4">` wrapper with `<Link to="/" className="flex items-center gap-2 mr-4 no-underline cursor-pointer">`
- Inner `img` and `span` content unchanged
- Used `Link` not `NavLink` — brand element needs no active-state styling

## Task Commits

Each task was committed atomically:

1. **Task 1: onFocusSelectAll helper and all numeric inputs** — `bbaea98` (feat)
2. **Task 2: Cup bracket winner/loser styling** — `e3d08d6` (feat)
3. **Task 3: Header logo as home link** — `05b297b` (feat)

## Verification Results

- `npx tsc --noEmit` — passes (no TypeScript errors)
- `npm test` — 6/6 tests pass (2 test files: utils.test.ts GREEN, CupBracketSection.test.ts GREEN)
- `npm run build` — exits 0 (chunk size warning is pre-existing, not caused by this plan)

## Decisions Made

- `onFocus` placed after `{...field}` and `{...register(...)}` spreads — RHF spreads include an internal `onFocus` for tracking `isTouched`; placing ours after ensures it wins (last prop wins in JSX)
- Cup bracket winner detection reads `match.homeScore` and `match.awayScore` directly from the `BracketMatch` interface — removed the old `score` string variable which was a computed display value not suitable for comparison
- Used `Link` (not `NavLink`) for the brand navigation wrapper — `NavLink` adds active-class logic only appropriate for route tabs, not a home logo

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — all behaviors are fully wired with real data.

---

## Self-Check: PASSED

Files verified:
- `/Users/jaime/workspace/futbold/frontend/src/lib/utils.ts` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/roster/PlayerForm.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/match/MatchDetailPage.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/match/MatchEventTable.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/match/PlayerStatsTable.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/tournament/LeagueStandingsTable.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/tournament/TournamentForm.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/features/tournament/CupBracketSection.tsx` — FOUND
- `/Users/jaime/workspace/futbold/frontend/src/components/layout/AppNav.tsx` — FOUND

Commits verified: bbaea98, e3d08d6, 05b297b (all present in git log)

*Phase: 15-frontend-ux-polish*
*Completed: 2026-03-26*
