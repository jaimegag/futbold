---
phase: 147-config-binding
plan: 04
subsystem: frontend-cache
tags: [tanstack-query, cache-invalidation, gap-closure, G-147-4, IN-02, regression-test]

requires:
  - phase: 147-config-binding
    provides: "UAT test 4 gap G-147-4 and review finding IN-02 (147-UAT.md, 147-REVIEW.md)"
provides:
  - "queryKeys.players.detailAll = ['player-detail']: prefix root of detailStats, detailMatches and cardStats for every player"
  - "Nine mutation hooks invalidate players.detailAll beside their existing keys"
  - "G-147-4 regression test in useStatsMutations.test.ts (red-checked)"
affects: [147-verify, UAT test 4 re-test]

actuals:
  tokens: 1400
  tasks: 2
  commits: 4
plan_head_before: d9f2ac7cc28a6e0ab3e167cf88cef4fecef13675
plan_head_after: 5cfa17f7

tech-stack:
  added: []
  patterns:
    - "Writes that change what /players/:id renders invalidate the 'player-detail' prefix root, the same prefix-root pattern as stats.aggregateAll (142 WR-01)"

key-files:
  created: []
  modified:
    - frontend/src/lib/queryKeys.ts
    - frontend/src/features/match/useStatsMutations.ts
    - frontend/src/features/match/useStatsMutations.test.ts
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/import/useImportMutations.ts
    - .planning/phases/147-config-binding/147-REVIEW-DISPOSITION.md

key-decisions:
  - "detailAll is added beside players.all, never instead of it: roster, /cards and SquadPicker still read players.all (counts stay 2 / 3 / 1)"
  - "queryKeys.ts header now names both deliberate prefix roots, so its Phase 60 'exact keys' sentence is not contradicted by the file it heads"
  - "Exactly one regression test (calibration rule 2(b)); the other eight sites are proven by per-hook grep, as 147-03 did"

requirements-completed: [CONF-04]

coverage:
  - id: D1
    description: "On /players/:id as manager, a match-stat save refetches the mounted detailStats and cardStats queries at once instead of serving old totals for the 60s staleTime"
    requirement: CONF-04
    verification:
      - kind: unit
        ref: "frontend/src/features/match/useStatsMutations.test.ts#G-147-4 (red-checked against the 05302762 hook)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Reset, match edit, score, status, delete, squad, event and import writes also refresh the player page"
    requirement: CONF-04
    verification:
      - kind: other
        ref: "grep: queryKeys.players.detailAll appears in exactly nine hook bodies (non-comment total 9); useCreateMatch and useParseCsv untouched; only the save path has a behavioral test"
        status: pass
    human_judgment: false
  - id: D3
    description: "Manager sees the totals they just saved when opening a player's page, without reload (UAT test 4 re-test)"
    requirement: CONF-04
    verification: []
    human_judgment: true
    rationale: "Re-run by /gsd-verify-work against the local app; jsdom proves the cache path, not the real navigation flow"

duration: 8 min
completed: 2026-12-13
status: complete
---

# Phase 147 Plan 04: Stale Player-Page Totals After Match Writes (G-147-4) Summary

**A new `queryKeys.players.detailAll` prefix root (`['player-detail']`) is invalidated by nine match, stats and import hooks, so `/players/:id` refetches its card totals, Stats view and match history after a save instead of waiting out the 60s staleTime.**

## Accomplishments

- Root cause (147-REVIEW.md IN-02): the hooks refreshed the player side only through `queryKeys.players.all` = `['players']`, which positionally prefix-matches none of `['player-detail','stats',id]`, `['player-detail','matches',id]` or `['player-detail','card-stats',id,...]`. With the global 60s staleTime the old totals stayed. Pre-existing, same class as G-147-1 and Phase 142 WR-01.
- `detailAll` carries a JSDoc in the `stats.aggregateAll` style, and the `queryKeys.ts` header names both deliberate prefix roots.
- Nine hooks now invalidate it: `useSaveMatchStats`, `useResetStatToEvents`, `useUpdateMatch`, `useUpdateScore`, `useUpdateStatus`, `useDeleteMatch`, `useUpdateSquad`, `useBulkReplaceEvents`, `useConfirmImport`.
- Scope reasoning: six of the nine already invalidated `players.all` (the sites the review named). `useBulkReplaceEvents` (recomputed goals and assists), `useUpdateScore` (score and W/L/D shown in each match-history row) and `useUpdateStatus` (the result shows only for a COMPLETED match) did not, and get the same one-line fix because the gap's own truth covers them.
- Left untouched on purpose: `useCreateMatch` (a new match has no squad or stat rows, so no player-page row) and `useParseCsv` (stateless, writes nothing). `usePlayerMutations.ts` keeps 147-03's exact per-player keys: `detail(id)` is not under `'player-detail'`, and a per-player edit needs one player's keys, not every player's.

## TDD red evidence (Task 1, tracer)

Test `G-147-4: useSaveMatchStats refetches the mounted detailStats and cardStats queries` mounts `detailStats(1)` and `cardStats(1, undefined, 'all-time', [], [])` observers under a 60s staleTime beside `useSaveMatchStats(9)`, asserts both queryFns ran exactly once (not vacuous), saves, then waits for both to have run twice. It never references `detailAll`, so it runs unchanged against the pre-fix hook.

- **RED (commit `18628b0e`):** `AssertionError: expected "detailStatsFn" to be called 2 times, but got 1 times`; the two existing spy tests passed. The precondition held and the mutation succeeded, so it failed for the intended reason only.
- **GREEN (commit `0dfc6a6c`):** `Tests 3 passed (3)`.

Tracer gate: Task 1's verify (file tests, grep counts, three-file diff against 05302762) was green before expansion.

## Task 2 red-check (useStatsMutations.ts put back to its 05302762 bytes, fixed copy restored byte-for-byte)

```
11:⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
14:AssertionError: expected "detailStatsFn" to be called 2 times, but got 1 times
37: Test Files  1 failed (1)
38:      Tests  1 failed | 2 skipped (3)
rc=1 ok=0
RED_EXIT=0
```

`ok=0`: the fixed file was restored identical (`cmp`), the run exited nonzero, and the log carried the missing-second-call assertion. `git status` afterwards showed only the intended hook edits.

## Task Commits

1. **Task 1 RED: failing regression test** - `18628b0e` (test)
2. **Task 1 GREEN: detailAll root plus useSaveMatchStats** - `0dfc6a6c` (fix)
3. **Task 2: the other eight hooks** - `c23eed85` (fix)
4. **IN-02 recorded fixed in 147-REVIEW-DISPOSITION.md (`open: 0`)** - `5cfa17f7` (docs)

## Verification

- Per-hook grep: all nine hook bodies contain `queryKeys.players.detailAll` (miss=0); non-comment total across the three files is 9.
- `queryKeys.players.all` non-comment counts unchanged: 2 / 3 / 1 in useStatsMutations / useMatchMutations / useImportMutations.
- `npm --prefix frontend run lint`: clean.
- `npm --prefix frontend run test`: `Test Files 53 passed (53)`, `Tests 729 passed (729)` on the default parallel run (728 before plus the new test); no `--no-file-parallelism` re-run needed for the full suite.
- `npm --prefix frontend run build`: `built in 2.16s` (usual chunk-size warning only).
- `git diff --name-only 05302762 -- frontend/src` lists exactly the five planned files; `git diff --quiet 05302762 -- backend` clean; no package or lockfile change.

## Deviations from Plan

None - plan executed exactly as written.

## Out-of-scope note, for operator routing

`useTournamentMutations.useUpdateTournament` also invalidates `players.all` without the player-page keys, so a season edit leaves the player page's by-season stats stale for up to 60s. It is a different trigger (a season edit, outside this gap's match/stats/import truth) and was not changed here. Reported for routing under CLAUDE.md rule 2(b): `/gsd-quick` or a phase task.

## Threat Surface / Known Stubs

None. Client-side cache invalidation only: no new input, endpoint or dependency. T-147-10 mitigated as planned; T-147-11 accepted (one team, one manager). No stubs.

## Next

UAT test 4 re-test by `/gsd-verify-work`. WHERE: http://localhost:5173, logged in as manager, desktop viewport. Open /players/{id} for a player in a completed match and note the card's goals; go to /matches/{matchId}, change that player's goals and save; within 60s open /players/{id} again through /roster and the player's name link (no reload). The card and Stats view show the new goals.

## Self-Check: PASSED

- FOUND: frontend/src/lib/queryKeys.ts, frontend/src/features/match/useStatsMutations.ts, frontend/src/features/match/useStatsMutations.test.ts, frontend/src/features/match/useMatchMutations.ts, frontend/src/features/import/useImportMutations.ts, .planning/phases/147-config-binding/147-REVIEW-DISPOSITION.md
- FOUND commits: 18628b0e, 0dfc6a6c, c23eed85, 5cfa17f7 (all ancestors of HEAD)
