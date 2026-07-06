---
phase: 60-centralize-frontend-query-keys
plan: 02
subsystem: ui
tags: [react, tanstack-query, query-keys, refactor, frontend]

# Dependency graph
requires:
  - phase: 60-01
    provides: queryKeys factory at frontend/src/lib/queryKeys.ts
provides:
  - Match-feature components/pages derive all query keys from the queryKeys factory
  - No raw string-array query-key literals remain in the six match-feature files
  - No cross-feature imports of MATCHES_KEY / MATCH_STATS_KEY / TOURNAMENTS_KEY in these files
affects: [60-06, 60-07]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "queryKey values resolve exclusively through queryKeys.<ns>.<fn>(...) in match feature"

key-files:
  created: []
  modified:
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchForm.tsx
    - frontend/src/features/match/MatchEventTable.tsx
    - frontend/src/features/match/PlayerStatsTable.tsx
    - frontend/src/features/match/SquadPicker.tsx

key-decisions:
  - "PlayerStatsTable's match-stats key value kept byte-identical (['match-stats', matchId]) via queryKeys.stats.match so Plan 06 D-04 import-flow fix lands on the same cache entry"
  - "MatchForm bracket query typed selectedTournamentId as number for the factory call; enabled guard already gates undefined so runtime key value is unchanged (D-02)"

patterns-established:
  - "Match-feature useQuery/invalidateQueries call sites use factory keys only — no literals, no cross-feature key-constant imports"

requirements-completed: [DX-01]

# Metrics
duration: 12min
completed: 2026-07-02
---

# Phase 60 Plan 02: Migrate Match Feature to queryKeys Factory Summary

**All six match-feature components/pages now derive every query and invalidation key from the centralized queryKeys factory, dropping every raw array literal and the old MATCHES_KEY / MATCH_STATS_KEY / TOURNAMENTS_KEY imports — key values are byte-identical (D-02).**

## Performance

- **Duration:** ~12 min (across a session-limit resume)
- **Completed:** 2026-07-02
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- MatchesPage, MatchDetailPage, MatchForm migrated to factory keys (Task 1)
- MatchEventTable, PlayerStatsTable, SquadPicker migrated to factory keys (Task 2)
- Full CLAUDE.md frontend gate green: lint, 121 unit tests, build (Task 3)
- Removed cross-feature coupling: no file here imports MATCHES_KEY / MATCH_STATS_KEY / TOURNAMENTS_KEY anymore

## Task Commits

Each task was committed atomically:

1. **Task 1: Migrate match pages (MatchesPage, MatchDetailPage, MatchForm)** - `6724b70` (refactor)
2. **Task 2: Migrate match tables/pickers (MatchEventTable, PlayerStatsTable, SquadPicker)** - `bb639a7` (refactor)
3. **Task 3: Frontend gate** - no code change; verification only (lint + test + build green)

## Files Created/Modified
- `frontend/src/features/match/MatchesPage.tsx` - MATCHES_KEY → queryKeys.matches.all (import dropped)
- `frontend/src/features/match/MatchDetailPage.tsx` - match/squad/players queries + both onSuccess invalidations via factory; MATCHES_KEY import dropped
- `frontend/src/features/match/MatchForm.tsx` - TOURNAMENTS_KEY → queryKeys.tournaments.all (import dropped); ['bracket', id] → queryKeys.tournaments.bracket(id)
- `frontend/src/features/match/MatchEventTable.tsx` - ['events', matchId] → queryKeys.matches.events(matchId)
- `frontend/src/features/match/PlayerStatsTable.tsx` - MATCH_STATS_KEY(matchId) → queryKeys.stats.match(matchId) (import dropped)
- `frontend/src/features/match/SquadPicker.tsx` - ['squad', matchId] → queryKeys.matches.squad(matchId); ['players'] → queryKeys.players.all

## Decisions Made
- Kept PlayerStatsTable's match-stats key value exactly ['match-stats', matchId] (via queryKeys.stats.match) so the Plan 06 D-04 dead-invalidation fix targets the same cache entry.
- In MatchForm, the bracket useQuery key uses `queryKeys.tournaments.bracket(selectedTournamentId as number)`. The factory's param is typed `number`; `selectedTournamentId` is `number | undefined`. The existing `enabled: isCup && selectedTournamentId != null` guard means the query only fires when the value is defined, so the runtime key array is unchanged (D-02, no behavior change). Cast keeps the type-check clean without altering the emitted key.

## Deviations from Plan

### Blocking issue resolved

**1. [Rule 3 - Blocking] Installed frontend node_modules in worktree**
- **Found during:** Task 1 verification (npx tsc / gate)
- **Issue:** This git worktree had no `frontend/node_modules`, so `npx tsc` and the gate could not run.
- **Fix:** Ran `npm install` in `frontend/` (restores existing package-lock.json deps; no new packages added).
- **Files modified:** None tracked (node_modules is gitignored).
- **Verification:** tsc, lint, vitest, and build all subsequently ran green.
- **Committed in:** N/A (no tracked file change)

---

**Total deviations:** 1 (1 blocking — environment setup, no source/package change)
**Impact on plan:** None on scope. Purely restored the worktree's build environment.

## Issues Encountered
- Session-limit interruption mid-plan: partial Task 1 edits were preserved uncommitted in the worktree and resumed cleanly. No rework needed.

## Threat Flags
None — internal frontend refactor; cache keys are client-only compile-time constants. No new endpoint, auth, input, or data flow (matches plan threat model: all threats accepted, attack surface unchanged).

## Next Phase Readiness
- Match feature fully on the factory. PlayerStatsTable's ['match-stats', matchId] key value is preserved so Plan 06's import-flow (D-04) invalidation fix will correctly refresh it.
- Other feature slices (roster, tournament, import, player-detail, stats) migrate in sibling/later plans.

## Self-Check: PASSED

All six modified files present; all three commits (6724b70, bb639a7, 24919d3) exist in git history.

---
*Phase: 60-centralize-frontend-query-keys*
*Completed: 2026-07-02*
