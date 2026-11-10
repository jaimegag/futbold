---
phase: 60-centralize-frontend-query-keys
plan: 01
subsystem: frontend
tags: [react, tanstack-query, refactor, dx]

# Dependency graph
requires: []
provides:
  - "frontend/src/lib/queryKeys.ts — hierarchical (TkDodo-style) queryKeys factory, single source of truth for every TanStack Query cache key"
  - "frontend/src/lib/queryKeys.test.ts — parity tests proving 1:1 fidelity with today's raw key arrays"
affects: [60-02, 60-03, 60-04, 60-05, 60-06, 60-07]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Hierarchical queryKeys factory (queryKeys.<namespace>.<fn>(...)) — every later plan in this phase migrates call sites to consume this module instead of raw array literals"

key-files:
  created:
    - frontend/src/lib/queryKeys.ts
    - frontend/src/lib/queryKeys.test.ts
  modified: []

key-decisions:
  - "cardStats/aggregate/positionBreakdown/playerBreakdown param types are readonly string[] (matching every real call site's state type), not number[] — the plan's <behavior> block used bare number literals for brevity, but the actual PlayerTradingCard.tsx/StatsPage.tsx selection state is string[]"
  - "Preserved the D-02 asymmetry exactly: cardStats gates its tournament/season spread on activeTab; stats.aggregate/positionBreakdown/playerBreakdown spread both lists unconditionally"

patterns-established:
  - "queryKeys factory as single source of truth for cache keys — block comments cite decision IDs (D-01/D-02/D-04) above non-obvious entries, mirroring queryClient.ts's comment style"

requirements-completed: [DX-01]

# Metrics
duration: 25min
completed: 2026-07-02
---

# Phase 60 Plan 01: Centralize Frontend Query Keys — Factory Module Summary

**Created the hierarchical `queryKeys` factory module (22 key access paths across players/matches/tournaments/stats/imports namespaces) with 28 parity unit tests proving exact 1:1 fidelity with every existing raw TanStack Query key array — the foundational artifact all later Phase 60 migration plans depend on.**

## Performance

- **Duration:** ~25 min
- **Completed:** 2026-07-02T05:19:23Z
- **Tasks:** 2/2 completed
- **Files modified:** 2 (both new)

## Accomplishments
- `frontend/src/lib/queryKeys.ts` — hierarchical, TkDodo-style `as const` factory covering all 22 key shapes from the PATTERNS.md inventory (players, matches, tournaments, stats, imports namespaces)
- `frontend/src/lib/queryKeys.test.ts` — 28 parity tests, one per inventory row plus dedicated cardStats/aggregate/positionBreakdown/playerBreakdown edge cases (by-tournament, by-season, all-time, sorted-vs-unsorted input)
- Preserved the deliberate D-02 asymmetry: `cardStats` gates its tournament/season spread on `activeTab`; `stats.aggregate`/`stats.positionBreakdown`/`stats.playerBreakdown` spread both lists unconditionally
- `players.cardStats`'s `activeTab` param typed to the real `Tab` union (`'all-time' | 'by-season' | 'by-tournament'`) — no `'overall'` literal anywhere
- Block comments cite D-01/D-02/D-04 above non-obvious entries (module header, `stats.match`, `players.cardStats`), mirroring `queryClient.ts`'s documentation convention

## Task Commits

Each task was committed atomically:

1. **Task 1: Create the hierarchical queryKeys factory module** - `cdf0059` (feat)
2. **Task 2: Add parity unit tests for the factory** - `f73d4d5` (test)

**Plan metadata:** (this commit, pending)

## Files Created/Modified
- `frontend/src/lib/queryKeys.ts` - hierarchical queryKeys factory, all 22 key access paths, `as const` throughout
- `frontend/src/lib/queryKeys.test.ts` - parity tests asserting factory output equals current raw key arrays

## Decisions Made
- Typed `tournamentIds`/`seasons` params as `readonly string[]` (not `number[]`) across `cardStats`/`aggregate`/`positionBreakdown`/`playerBreakdown` — this matches the actual runtime type at every real call site (`PlayerTradingCard.tsx`'s `effectiveTournamentIds`/`effectiveSeasons`, `StatsPage.tsx`'s `selectedTournamentIds`/`selectedSeasons` are all `string[]` state). The plan's `<behavior>` block used bare number literals (e.g. `[2,1]`) as shorthand for "sorted ascending" — reproduced the same sort-order assertions using string equivalents (`['2','1']` → `['1','2']`) since `'1' < '2'` sorts identically to `1 < 2` for these single-digit examples.
- `stats.playerBreakdown`'s `tournamentIds`/`seasons` params are `readonly string[] | undefined` (not required arrays) to match `PlayerMatchBreakdownDialog.tsx`'s actual optional props — when both are `undefined`, the key correctly collapses to just `['player-stats', playerId]` with neither spread appended.

## Deviations from Plan

None - plan executed exactly as written. Task 1 built the factory per the PATTERNS.md inventory table; Task 2 added parity tests. Both `<verify>` blocks (tsc, targeted vitest run) passed, and the mandatory CLAUDE.md frontend gate (`lint && test && build`) is green.

## Issues Encountered
- `frontend/node_modules` was not present in this worktree (fresh worktree checkout never had `npm install` run). Ran `npm install` before typecheck/test/lint/build — this is a standard worktree-setup step, not a deviation from the plan's scope; no `package.json`/`package-lock.json` changes resulted (dependencies were already pinned and unchanged).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- `queryKeys` factory and parity tests are ready for the later Phase 60 waves to migrate the 24 call-site files (mutation hooks, page components) to consume `queryKeys.*` instead of raw literals, per the PATTERNS.md "Full target key inventory" table.
- The D-04 dead-invalidation fix (`useImportMutations.ts`'s `['stats', matchId]` → `queryKeys.stats.match(matchId)`) is NOT part of this plan — it is scoped to whichever later wave migrates `useImportMutations.ts`.
- The D-03 ESLint `no-restricted-syntax` guardrail (banning raw array-literal `queryKey` values) is also NOT part of this plan — scoped to a later wave per the phase's plan breakdown.
- No blockers.

---
*Phase: 60-centralize-frontend-query-keys*
*Plan: 01*
*Completed: 2026-07-02*

## Self-Check: PASSED

- FOUND: frontend/src/lib/queryKeys.ts
- FOUND: frontend/src/lib/queryKeys.test.ts
- FOUND: commit cdf0059
- FOUND: commit f73d4d5
