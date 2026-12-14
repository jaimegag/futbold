---
phase: 147-config-binding
plan: 05
subsystem: frontend-cache
tags: [tanstack-query, cache-invalidation, gap-closure, round-3-review, regression-test, sweep]

requires:
  - phase: 147-config-binding
    provides: "Round-3 review findings WR-01, WR-02, WR-03, IN-01, IN-02 and the unnumbered tournament-edit note (147-REVIEW.md, 147-04-SUMMARY.md)"
provides:
  - "147-05-CACHE-MATRIX.md: 33 writes against 22 reader groups, 15 gap rows each citing its fix commit, 18 deliberate non-invalidations"
  - "Nine documented prefix roots in queryKeys.ts (viewTournamentsManagerAll, matches.detailAll/squadAll/eventsAll, tournaments.bracketAll/standingsAll, stats.matchAll/positionBreakdownAll/playerBreakdownAll)"
  - "37 one-line invalidations across 15 hooks in five files; two comment fixes; one red-checked regression test"
affects: [147-verify, UAT re-test]

actuals:
  tokens: 12100
  tasks: 3
  commits: 6
plan_head_before: ebc7deb49c635c55edc4c879104a26f0897884cf
plan_head_after: 39d00b48780611b87deae98b21cf1568b6a57b16

tech-stack:
  added: []
  patterns:
    - "A write invalidates the prefix root, or the exact key, of every reader whose data it changes; roots are named <reader>All and documented at their queryKeys.ts entry"

key-files:
  created:
    - .planning/phases/147-config-binding/147-05-CACHE-MATRIX.md
  modified:
    - frontend/src/lib/queryKeys.ts
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/useMatchMutations.test.ts
    - frontend/src/features/match/useStatsMutations.ts
    - frontend/src/features/import/useImportMutations.ts
    - frontend/src/features/tournament/useTournamentMutations.ts
    - frontend/src/features/roster/usePlayerMutations.ts
    - .planning/phases/147-config-binding/147-REVIEW-DISPOSITION.md

key-decisions:
  - "Sweep first: the matrix was verified against the code before any fix, so the six named items and the nine further gaps (S-01..S-09) were scoped from one document"
  - "Exactly one regression test (calibration rules 2(b) and 5): only the match-delete path has a behavioural test. The tournament-edit, player-rename, import, score, status, squad, event and stat paths are verified by per-hook presence checks and non-comment invalidateQueries( counts, not by tests"
  - "Existing invalidations kept: roster, /cards, SquadPicker and the 98-03 per-player loop keep their keys; the new roots are added beside them"
  - "The four tournament hooks with an expression-body onSuccess became block bodies that fire the new invalidation first and return the tournaments.all promise, so mutateAsync still waits for that refetch"

requirements-completed: [CONF-04]

status: complete
completed: 2026-12-14
---

# Phase 147 Plan 05: Round-3 Review Findings and the Stale-Reader Sweep Summary

**A write-to-reader matrix of every mutation in `frontend/src` closed the round-3 findings (WR-01, WR-02, WR-03, IN-01, IN-02, R3-X-01) and nine more gaps of the same class (S-01..S-09), through nine documented prefix roots and 37 one-line invalidations.**

## Accomplishments

- Root cause, as in 147-04: TanStack's positional prefix match only reaches keys whose leading elements equal the invalidated key, and `lib/queryClient.ts` sets a 60s `staleTime`. A reader no write prefixes keeps old data for up to 60s on re-mount. Pre-existing, not caused by Phase 147; fixed in the phase under way per rule 2(b).
- **Matrix (Task 1):** `147-05-CACHE-MATRIX.md`. Inventory re-derived at `e812fd2f`: 33 `useMutation(` and 42 `useQuery(` sites, matching the plan. Every hook and the inline component mutations were read, and the cited backend behaviours were spot-checked (squad-membership join, 409 on tournament delete with matches, FK on player delete, the COMPLETED gate in `PlayerStatsTable`, goals-and-assists-only recompute). **No draft row needed correcting at that commit, except R-21, which the round-4 review (`147-REVIEW.md`, WR-01) found understated: it renders the linked match's opponent and date, so W-02 and W-05 also reach it (gap S-10, fixed in `5d8463a6`).**
- **Gaps and fix commits** (`19fbd458` = Task 2 fix, `8648096d` = commit A, `7b977824` = commit B):

| Gap | Fixed in |
|-----|----------|
| WR-01, WR-02, WR-03 | `19fbd458`, `8648096d` |
| IN-01, S-02, S-03 | `8648096d` |
| IN-02, S-01 | `19fbd458` |
| R3-X-01, S-04, S-05, S-06, S-07, S-08, S-09 | `7b977824` |

- **Added invalidations by hook (37):** useDeleteMatch 5; useUpdateMatch 1; useUpdateScore 1; useUpdateStatus 1; useUpdateSquad 2; useBulkReplaceEvents 1 (match file: 11); useSaveMatchStats 2; useResetStatToEvents 1 (stats file: 3); useConfirmImport 5; useCreateTournament 1; useUpdateTournament 9; useDeleteTournament 1; useActivateTournament 1; useDeactivateTournament 1 (tournament file: 13); useUpdatePlayer 5. Non-comment `invalidateQueries(` counts are 41 / 11 / 15 / 19 / 10 in the match, stats, import, tournament and player files, as planned; each new root appears at exactly its planned number of call sites.
- **Comment fixes:** IN-01, the 98-03 comment in `useUpdateSquad` now says per-player scoping applies to the `'player-view'` By Tournament key only, and that `'player-detail'` is invalidated for every player on purpose (G-147-4, T-147-11). IN-02, the `detailAll` JSDoc phrases its trigger as what the root renders, drops match create and names a tournament's season. The `usePlayerMutations` helper comment no longer claims `queryKeys.ts` holds exact keys only, and the `queryKeys.ts` header names the new roots.
- **Deliberate non-invalidations:** see N-01..N-18 in the matrix (token-mode keys, `useCreateMatch`, `useParseCsv`, goals-only recomputes, photo and active-flag writes, player create and delete, login and logout, and others), each with its reason.

## Test coverage boundary

Only the **match-delete** path has a behavioural regression test (`147-05` in `useMatchMutations.test.ts`: five mounted readers under a 60s staleTime, each must refetch). The tournament-edit, player-rename, import, score, status, squad, event and stat-save paths are **not** covered by tests. They are verified by the per-hook presence check (37 hook-to-reader pairs, miss=0), per-root call-site counts and per-file `invalidateQueries(` counts. That is deliberate under CLAUDE.md rules 2(b) and 5 (one regression test as part of the fix, no checker for invalidation lists), the same split 147-03 and 147-04 used.

## TDD red evidence

Test `147-05: useDeleteMatch refetches the By Tournament list, standings, bracket and both stats breakdowns` references only concrete per-reader key functions, so it runs unchanged against the pre-fix hook.

- **RED (commit `e9e3d66a`):** `AssertionError: expected "tournamentsManagerFn" to be called 2 times, but got 1 times`, 1 failed and 9 passed. The precondition (each queryFn called once) held and the mutation succeeded, so it failed for the intended reason only.
- **GREEN (commit `19fbd458`):** `Tests 10 passed (10)`.

Tracer gate (Task 2 verify: nine root literals, five delete-hook roots, 35 invalidation count, three-file diff against `e812fd2f`) was green before expansion.

## Red-check (useMatchMutations.ts put back to its e812fd2f bytes, fixed copy restored byte-for-byte)

```
 ❯ src/features/match/useMatchMutations.test.ts:292:54
    290|     await waitFor(() => expect(result.current.del.isSuccess).toBe(true…
    291|
    292|     await waitFor(() => expect(tournamentsManagerFn).toHaveBeenCalledT…
       |                                                      ^
 Test Files  1 failed (1)
      Tests  1 failed | 9 skipped (10)
rc=1 ok=0
```

`ok=0`: the fixed file was restored identical (`cmp`), the run exited nonzero, and the log carried `to be called 2 times, but got 1 times`. `git status` was clean afterwards. The scratch dir was under the session scratchpad, outside the repo, and removed.

## Task Commits

1. **Task 1: write-to-reader matrix** - `2f9d009d` (docs)
2. **Task 2 RED: failing regression test** - `e9e3d66a` (test)
3. **Task 2 GREEN: nine roots plus useDeleteMatch** - `19fbd458` (fix)
4. **Task 3 commit A: score, status, squad, event, stat, import writes** - `8648096d` (fix)
5. **Task 3 commit B: tournament and player edits** - `7b977824` (fix)
6. **Task 3 commit C: matrix fix commits, disposition `open: 0`** - `39d00b48` (docs)

## Verification

- `npm --prefix frontend run lint`: clean.
- `npm --prefix frontend run test`: `Test Files 53 passed (53)`, `Tests 730 passed (730)` on the default parallel run (729 before plus the new test); no `--no-file-parallelism` re-run needed for the full suite. The match-file run used `--no-file-parallelism` as the plan specifies.
- `npm --prefix frontend run build`: `built in 2.12s` (usual chunk-size warning only).
- `git diff --name-only e812fd2f -- frontend/src` lists exactly the seven planned files; `git diff --quiet e812fd2f -- backend .planning/phases/147-config-binding/147-REVIEW.md` is clean; no package or lockfile change.
- `147-REVIEW-DISPOSITION.md`: `open: 0`, `total: 15`; WR-01, WR-02, WR-03, IN-01, IN-02 and R3-X-01 fixed in frontmatter and table; `147-REVIEW.md` untouched.
- Matrix: 33 W rows, 22 R rows, 15 gap rows each citing a fix commit, 18 N rows.

## Deviations from Plan

None - plan executed exactly as written. Task 1 found no row to correct.

## Threat Surface / Known Stubs

None. Client-side cache invalidation only: no new input, endpoint or dependency. T-147-12 mitigated as planned; T-147-13 accepted (one team, one manager). No stubs.

## Next

Re-test by `/gsd-verify-work`, plus the three manual checks in the plan's verification section. WHERE: http://localhost:5173, logged in as manager, desktop viewport.
1. `/tournaments/{leagueId}`: note the Our Team P and Pts, save a score and set a scheduled match COMPLETED, press Back within 60s: one more played and the new points.
2. `/tournaments/{cupId}`: delete one of our matches from `/matches` (click the native `confirm()` by hand), reopen the cup within 60s: the match is gone from the bracket.
3. `/tournaments`: edit a tournament's season, then within 60s open `/roster` and a player of that tournament: the By Season filter lists the new season.

## Self-Check: PASSED

- FOUND: 147-05-CACHE-MATRIX.md, 147-REVIEW-DISPOSITION.md, and the seven frontend files listed above
- FOUND commits: 2f9d009d, e9e3d66a, 19fbd458, 8648096d, 7b977824, 39d00b48 (all ancestors of HEAD)
