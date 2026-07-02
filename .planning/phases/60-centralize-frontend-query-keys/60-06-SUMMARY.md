---
phase: 60-centralize-frontend-query-keys
plan: 06
subsystem: frontend
tags: [refactor, query-keys, tanstack-query, mutations, bugfix]
requires:
  - "queryKeys factory (60-01) at frontend/src/lib/queryKeys.ts"
  - "all consumer components migrated (60-02, 60-03, 60-04, 60-05)"
provides:
  - "all five mutation hooks invalidate exclusively through the queryKeys factory"
  - "zero raw-literal query keys anywhere in frontend/src (outside the factory)"
  - "D-04 fix: CSV import flow now correctly refreshes match stats"
affects:
  - frontend/src/features/roster/usePlayerMutations.ts
  - frontend/src/features/match/useMatchMutations.ts
  - frontend/src/features/match/useStatsMutations.ts
  - frontend/src/features/tournament/useTournamentMutations.ts
  - frontend/src/features/import/useImportMutations.ts
  - frontend/src/lib/queryKeys.ts
  - frontend/src/lib/queryKeys.test.ts
tech-stack:
  added: []
  patterns:
    - "Factory-derived query keys (queryKeys.*) replace raw string-array literals — centralization complete at the source (mutation hooks)"
key-files:
  created: []
  modified:
    - frontend/src/features/roster/usePlayerMutations.ts
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/useStatsMutations.ts
    - frontend/src/features/tournament/useTournamentMutations.ts
    - frontend/src/features/import/useImportMutations.ts
    - frontend/src/lib/queryKeys.ts
    - frontend/src/lib/queryKeys.test.ts
decisions:
  - "D-02 preserved: migrated keys are byte-identical to the previous raw literals for every invalidation except the one D-04 fix; multi-key/conditional invalidation structure kept verbatim"
  - "D-04 fixed: useImportMutations' dead ['stats', matchId] invalidation is now queryKeys.stats.match(data.matchId), matching PlayerStatsTable's query key — CSV import now actually refreshes match stats"
metrics:
  duration: ~25m
  completed: 2026-07-02
  tasks: 3
  files: 7
requirements: [DX-01]
---

# Phase 60 Plan 06: Mutation Hooks Migration + D-04 Stats Desync Fix Summary

Migrated the five mutation-hook files (the last raw-literal holdouts) to the centralized `queryKeys` factory, deleted the four now-orphaned key constants (`PLAYERS_KEY`, `MATCHES_KEY`, `MATCH_STATS_KEY`, `TOURNAMENTS_KEY`), removed the cross-feature `MATCHES_KEY` import from the import hook, and fixed the confirmed D-04 desync so the CSV import flow actually refreshes match stats after confirm (DX-01).

## What Was Built

- **usePlayerMutations.ts** — deleted `const PLAYERS_KEY = ['players'] as const`; all 6 `invalidateQueries` calls now use `queryKeys.players.all`.
- **useMatchMutations.ts** — deleted `export const MATCHES_KEY`; replaced with `queryKeys.matches.all`, `queryKeys.matches.detail(id)`, `queryKeys.matches.squad(matchId)`, `queryKeys.matches.events(matchId)`, `queryKeys.tournaments.bracket(tournamentId)`. Conditional bracket-invalidation structure (`if (tournamentId)`) preserved verbatim.
- **useStatsMutations.ts** — deleted `export const MATCH_STATS_KEY = (matchId) => [...]`; both call sites now use `queryKeys.stats.match(matchId)`.
- **useTournamentMutations.ts** — deleted `export const TOURNAMENTS_KEY`; all 3 call sites now use `queryKeys.tournaments.all`.
- **useImportMutations.ts** — replaced `import { MATCHES_KEY } from '@/features/match/useMatchMutations'` (cross-feature coupling) with `import { queryKeys } from '@/lib/queryKeys'`. All six `onSuccess` invalidations mapped to factory calls. **D-04 fix**: the dead `['stats', data.matchId]` invalidation (which matched nothing) is now `queryKeys.stats.match(data.matchId)` — the same key `PlayerStatsTable.tsx` queries — so post-import stat refreshes now actually happen. A comment citing D-04 documents the fix.
- **queryKeys.ts / queryKeys.test.ts** (Task 3 sweep) — reworded two documentation strings that referenced the now-removed `MATCH_STATS_KEY` constant by literal name, so the whole-frontend sweep for legacy identifiers passes with zero hits. Comment/test-description text only — no behavior change.

Every mutation hook in the app now invalidates exclusively through the `queryKeys` factory; the four legacy key constants no longer exist anywhere in the codebase.

## Tasks

| Task | Name | Commit |
| ---- | ---- | ------ |
| 1 | Migrate CRUD mutation hooks + delete legacy constants | f804b76 |
| 2 | Migrate useImportMutations + fix the D-04 stats desync | 03799d6 |
| 3 | Full-repo raw-literal sweep + frontend gate | f3393c0 |

## Verification

- Task 1 automated: none of the four hook files declares/references `PLAYERS_KEY`/`MATCHES_KEY`/`MATCH_STATS_KEY`/`TOURNAMENTS_KEY`; no literal `queryKey: [` remains in those files. `tsc -b --noEmit` failed at this point only because `useImportMutations.ts` (Task 2's file) still imported the now-deleted `MATCHES_KEY` — expected sequencing, resolved by Task 2.
- Task 2 automated: `useImportMutations.ts` no longer imports `MATCHES_KEY`; the dead `['stats', matchId]` literal is gone; `grep -n "queryKeys.stats.match"` finds the fix; `tsc -b --noEmit` clean.
- Task 3 automated: whole-frontend sweep — `grep -REn "queryKey:[[:space:]]*\[" src` (excluding `queryKeys.ts`) returns zero matches; `grep -REn "PLAYERS_KEY|MATCHES_KEY|MATCH_STATS_KEY|TOURNAMENTS_KEY|STANDINGS_KEY" src` returns zero matches. Frontend gate (CLAUDE.md): `npm run lint` clean, `npm run test` 121/121 pass (16 files), `npm run build` succeeds (tsc + vite build).

Note: the worktree arrived without `node_modules`; `npm install` was run once at the start of Task 1 verification to enable `tsc`/lint/test/build (Rule 3 — blocking issue, no source impact; no lockfile drift, no untracked files left behind).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking issue] Residual legacy-constant-name mentions in queryKeys.ts/queryKeys.test.ts doc strings**
- **Found during:** Task 3 sweep
- **Issue:** `queryKeys.ts` (created in Plan 01, not modified by this plan's declared file list) carries a doc comment referencing the old `MATCH_STATS_KEY(matchId)` constant name for historical context above `queryKeys.stats.match`; `queryKeys.test.ts` had a matching test-description string. Both are inert (comments/strings, not code references) but matched the plan's exact-string sweep grep, which would otherwise fail the Task 3 verification gate.
- **Fix:** Reworded both strings to describe the removed constant generically ("a now-removed parameterized stats-key constant of the same shape" / "old per-match stats key constant") without using the literal identifier text. No behavior change — comment and test-description text only.
- **Files modified:** frontend/src/lib/queryKeys.ts, frontend/src/lib/queryKeys.test.ts
- **Commit:** f3393c0

## Known Stubs

None.

## Threat Flags

None — this plan is a purely mechanical internal refactor of client-side cache key resolution plus a client-side cache-invalidation bugfix (D-04). No new endpoints, auth paths, file access, or schema changes were introduced.

## Self-Check: PASSED

- FOUND: frontend/src/features/roster/usePlayerMutations.ts (modified, factory keys, PLAYERS_KEY deleted)
- FOUND: frontend/src/features/match/useMatchMutations.ts (modified, factory keys, MATCHES_KEY deleted)
- FOUND: frontend/src/features/match/useStatsMutations.ts (modified, factory keys, MATCH_STATS_KEY deleted)
- FOUND: frontend/src/features/tournament/useTournamentMutations.ts (modified, factory keys, TOURNAMENTS_KEY deleted)
- FOUND: frontend/src/features/import/useImportMutations.ts (modified, factory keys, D-04 fix, cross-feature import removed)
- FOUND: frontend/src/lib/queryKeys.ts (modified, doc-comment cleanup)
- FOUND: frontend/src/lib/queryKeys.test.ts (modified, test-description cleanup)
- FOUND commit: f804b76
- FOUND commit: 03799d6
- FOUND commit: f3393c0
