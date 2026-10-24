---
phase: 128-address-tech-debt-v6-0-review-residuals
plan: 01
subsystem: frontend-cache
tags: [react-query, invalidation, vitest, tournaments, roster]

requires:
  - phase: 126-residuals-paydown
    provides: "126 WR-01 review finding (stale hasMatches after the last match is deleted)"
provides:
  - "tournaments.all invalidated on match create, match delete and import confirm"
  - "players.all invalidated on match delete/update, squad update, import confirm, stats save/reset and tournament update"
  - "one red-checked spy-test block per hook file (match, import, stats, tournament)"
affects: [128-04 disposition files (greps commit subjects for 126 WR-01)]

actuals:
  tokens: 4234
  tasks: 3
  commits: 3
plan_head_before: ae227b9fa2352afbb2b49f2300e4324fba8f1713
plan_head_after: 3f4a9a1b25d2a35fe91d191dd63ad4717eebfe6a
commits: 3

tech-stack:
  added: []
  patterns:
    - "One explicit queryClient.invalidateQueries call per key through queryKeys; no shared helper or all-mutations guard (calibration rule 5)"
    - "Per-hook spy test: vi.mock the api module, vi.spyOn(queryClient, 'invalidateQueries'), assert toHaveBeenCalledWith({ queryKey }) after waitFor(isSuccess)"

key-files:
  created:
    - frontend/src/features/import/useImportMutations.test.ts
    - frontend/src/features/match/useStatsMutations.test.ts
    - frontend/src/features/tournament/useTournamentMutations.test.ts
  modified:
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/useMatchMutations.test.ts
    - frontend/src/features/import/useImportMutations.ts
    - frontend/src/features/match/useStatsMutations.ts
    - frontend/src/features/tournament/useTournamentMutations.ts

key-decisions:
  - "useCreateMatch invalidates tournaments.all unconditionally, outside the tournamentId guard, because a first match flips hasMatches whatever the caller passed (D-128-01)"
  - "useCreateMatch, useUpdateScore, useUpdateStatus and useBulkReplaceEvents get no players.all call, per the plan's source-read exclusions (D-128-02)"
  - "useUpdateTournament added to the players.all list: the season feeds joinedSeason and the last-season grouping (D-128-02 planner-confirmed addition)"

requirements-completed: []

coverage:
  - id: D1
    description: "Deleting, creating or importing a match refreshes the tournaments list, so the Squad Size lock follows hasMatches without a 60s wait (126 WR-01, D-128-01)"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/useMatchMutations.test.ts#useDeleteMatch invalidates matches.all, tournaments.all and players.all"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/useMatchMutations.test.ts#useCreateMatch invalidates tournaments.all even without a tournamentId"
        status: pass
      - kind: unit
        ref: "frontend/src/features/import/useImportMutations.test.ts#invalidates tournaments.all and players.all, and keeps the existing keys"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every mutation whose writes reach the roster activity fields refreshes the players list (D-128-02)"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/useMatchMutations.test.ts#useUpdateMatch / useUpdateSquad invalidate players.all"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/useStatsMutations.test.ts"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/useTournamentMutations.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Frontend gate green: lint, build (tsc -b) and the full unit suite with --no-file-parallelism"
    verification:
      - kind: other
        ref: "npm --prefix frontend run lint && npm --prefix frontend run build && npm --prefix frontend run test -- --no-file-parallelism (FRONTEND_GATE_OK, 53 files, 668 tests)"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-10-23
status: complete
---

# Phase 128 Plan 01: Match, squad, stats and import writes refresh the tournaments and players lists

**Seven mutation hooks now invalidate `queryKeys.tournaments.all` / `queryKeys.players.all` on success, closing 126 WR-01 (stale Squad Size lock after deleting the last match) and the roster's 60s activity lag, each pinned by a red-checked spy test.**

## Performance

- **Duration:** about 5 min
- **Started:** 2026-10-23T13:14Z (approx.)
- **Completed:** 2026-10-23T13:19Z
- **Tasks:** 3
- **Files modified:** 8 (3 new test files, 5 existing)

## Accomplishments

- `useDeleteMatch`, `useCreateMatch` and `useConfirmImport` invalidate `tournaments.all`, so `TournamentForm`'s `squadSizeLocked` (driven by the cached `hasMatches`) follows the data straight away.
- `useDeleteMatch`, `useUpdateMatch`, `useUpdateSquad`, `useConfirmImport`, `useSaveMatchStats`, `useResetStatToEvents` and `useUpdateTournament` invalidate `players.all`, so the roster's Last appeared, Joined and Actual Positions columns refresh on the next visit.
- `useUpdateScore`, `useUpdateStatus`, `useBulkReplaceEvents` and `useCreateMatch` (for players) are unchanged, as the plan's source read required. No helper, no cross-mutation guard.

## Task Commits

1. **Task 1 (tracer): delete match refreshes tournaments and players** - `2943968c` (fix, subject carries `126 WR-01`)
2. **Task 2: create/update/squad/import** - `d9e31bf8` (fix, subject carries `126 WR-01`)
3. **Task 3: stats save/reset and tournament update** - `3f4a9a1b` (fix, `D-128-02`)

Commits whose subjects carry `126 WR-01`: `2943968c`, `d9e31bf8`.

## RED evidence (production change absent, tests written first)

| File | New cases | RED result |
|---|---|---|
| `useMatchMutations.test.ts` (Task 1) | useDeleteMatch | failed at `useMatchMutations.test.ts:124`: expected `invalidateQueries` called with `{ queryKey: ['tournaments'] }`; only call was `['matches']` |
| `useMatchMutations.test.ts` (Task 2) | useCreateMatch (tournaments.all), useUpdateMatch (players.all), useUpdateSquad (players.all) | all 3 failed ("expected invalidateQueries to be called with arguments ... ['tournaments'] / ['players']") |
| `useImportMutations.test.ts` | useConfirmImport | failed: expected call with `['tournaments']` |
| `useStatsMutations.test.ts` | useSaveMatchStats, useResetStatToEvents | both failed |
| `useTournamentMutations.test.ts` | useUpdateTournament | failed |

Each file was run before its production change and the new cases were seen failing (the pre-existing `useUpdateSquad` cases stayed green throughout). The GREEN runs follow in the same order; the pre-change state was the unmodified hook in each case, so reverting by hand was not needed.

## Green gate

`npm --prefix frontend run lint && npm --prefix frontend run build && npm --prefix frontend run test -- --no-file-parallelism && echo FRONTEND_GATE_OK` exited 0: `FRONTEND_GATE_OK`, 0 `error TS` lines, `Test Files 53 passed (53)`, `Tests 668 passed (668)`.

## Acceptance criteria (re-run)

- Task 1: tournaments.all count in `useDeleteMatch` = 1, players.all = 1; `126 WR-01` in the test file; last commit subject touching `useMatchMutations.ts` carries `126 WR-01`.
- Task 2: `useCreateMatch` tournaments=1 / players=0; `useUpdateMatch` players=1; `useUpdateSquad` players=1; `useUpdateScore`, `useUpdateStatus`, `useBulkReplaceEvents` = 0 for both keys; `useConfirmImport` matches = 2; `126 WR-01` in `useImportMutations.test.ts`.
- Task 3: `useStatsMutations.ts` players.all = 2; `useUpdateTournament` players.all = 1 and the file total = 1; `git diff --quiet 9b0677e9 -- frontend/src/lib frontend/src/api` exits 0.

## Decisions Made

See `key-decisions` in the frontmatter; all follow the plan as written.

## Deviations from Plan

None - plan executed exactly as written. No page-level test counted invalidations, so none needed a new expectation.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. T-128-01 (stale caches) is mitigated by the invalidations above; T-128-02 and T-128-SC accepted as planned. No new network surface.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for plan 128-02. Plan 128-04 can find the fixing commits for 126 WR-01 by grepping `126 WR-01` (`2943968c`, `d9e31bf8`).

## Self-Check: PASSED

All three new test files exist; commits `2943968c`, `d9e31bf8`, `3f4a9a1b` are ancestors of HEAD; the frontend gate was green.

---
*Phase: 128-address-tech-debt-v6-0-review-residuals*
*Completed: 2026-10-23*
