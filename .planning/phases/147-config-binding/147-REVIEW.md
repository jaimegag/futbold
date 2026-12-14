---
phase: 147-config-binding
reviewed: 2026-12-14T00:00:00Z
depth: standard
files_reviewed: 7
files_reviewed_list:
  - frontend/src/lib/queryKeys.ts
  - frontend/src/features/match/useMatchMutations.ts
  - frontend/src/features/match/useMatchMutations.test.ts
  - frontend/src/features/match/useStatsMutations.ts
  - frontend/src/features/import/useImportMutations.ts
  - frontend/src/features/tournament/useTournamentMutations.ts
  - frontend/src/features/roster/usePlayerMutations.ts
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
  necessity: 0
status: issues_found
---

# Phase 147: Code Review Report (round 4, gap-closure plan 147-05)

**Reviewed:** 2026-12-14
**Depth:** standard
**Files Reviewed:** 7
**Status:** issues_found

## Summary

Scope: `git diff e812fd2f HEAD -- frontend/src`, the seven files of gap-closure plan 147-05. Round 3 is kept in git history and in `147-REVIEW-DISPOSITION.md`. This round checked four things.

**1. Are the new roots positional prefixes of their readers?** Yes. I read every key in `queryKeys.ts` and grepped `frontend/src` for raw `queryKey:` literals. There are none: every reader goes through the factory, and nothing calls `setQueryData`, `removeQueries` or `refetchQueries`. Each of the nine roots equals the leading elements of its concrete key and of no other key:
- `['player-view','tournaments-manager']` never reaches the token-side `['player-view','tournaments',token]`.
- `['match']` never reaches `'match-stats'` or `'matches'`, because TanStack compares whole elements, not string prefixes.
- The other seven (`squad`, `events`, `bracket`, `standings`, `match-stats`, `position-breakdown`, `player-stats`) each lead exactly one key function.

**2. Are any invalidations wrong?** None of the added invalidations is keyed to the wrong id:
- `tournaments.detail(id)` takes the mutation's tournament id.
- The import keys use `data.matchId`.
- The tournament and player hooks that changed from expression bodies to block bodies still return the promise `mutateAsync` waits on.

None is over-broad in a way that causes harm. Invalidating a root refetches only the queries currently mounted. Queries that are disabled are left alone, for example `PlayerStatsTable` for a match that is not COMPLETED, or the breakdown dialog while it is closed. No root reaches the deleted match's own keys, which would 404 (N-15 holds).

**3. Does the matrix's claimed coverage match the code?** Partly. Each of the 37 hook-to-root pairs is in the hook it is claimed for. The per-file `invalidateQueries(` counts read 41 / 11 / 15 / 19 / 10, and there are 33 `useMutation(` sites, all as claimed. I spot-checked these N rows against the backend and they hold: N-06, N-07, N-08, N-12, N-13 and N-18. The checks were the status filters, the `goalsFor`/`goalsAgainst` storage (home/away is irrelevant), FK actions on `players`, the `photoUrl` and `playerActive` renderers, and the fact that `UpdateMatchRequest` cannot change `tournamentId`. One reader row is wrong, though, and it hides a gap of exactly the class this plan set out to close: see WR-01.

**4. Is the regression test non-vacuous?** Yes:
- It mounts the five readers on their concrete key functions, never a root, so it runs unchanged against the pre-fix hook.
- It asserts one call each as a precondition, then waits for the mutation to succeed and asserts two calls per reader, each in its own `waitFor`.
- The `matchesApi.delete` mock resolves, so the mutation really succeeds.
- No async step uses a bare `act()`.
- The red-check output recorded in the SUMMARY shows the intended failure.

## Warnings

### WR-01: A match edit or delete leaves the Import History "Match" column stale; matrix row R-21 understates what it renders

**File:** `frontend/src/features/match/useMatchMutations.ts:34-46` (useUpdateMatch), `frontend/src/features/match/useMatchMutations.ts:89-110` (useDeleteMatch); matrix rows R-21, W-02 and W-05 in `.planning/phases/147-config-binding/147-05-CACHE-MATRIX.md:33,41,44`

**Issue:** R-21 (`imports.log()` = `['import-log']`, mounted at `ImportPage.tsx:13`) is described in the matrix as rendering just "import history". It also renders match data:
- `ImportLogController.list()` (`backend/.../csvimport/ImportLogController.java:27-33`) builds each row's `matchLabel` from the linked match: `"vs " + m.getOpponent() + " — " + <matchDate as "MMM d">`.
- `ImportHistoryTable.tsx:50-52` shows that label in the Match column, or `—` when it is null.
- `import_log.match_id` is `REFERENCES matches(id) ON DELETE SET NULL` (`V9__add_import_log.sql:6`), so deleting a match turns its log row's label into `—`.

Two writes therefore change R-21, and neither invalidates `imports.log()`:
- **W-02 `useUpdateMatch`** changes `opponent` and `matchDate`, which is the label's text. Its invalidations are `matches.all`, `matches.detail(id)`, `players.all`, `players.detailAll`, `stats.playerBreakdownAll` and `bracket(tid)`.
- **W-05 `useDeleteMatch`** nulls the log row's `match_id`. Its ten invalidations include no `import-log` key.

Here is a realistic path. The manager imports a CSV onto the wrong match (this invalidates `imports.log()`, so /import shows "vs Rivals — Mar 10"). They then go to /matches and delete or rename that match, and return to /import within 60s. Import History still shows the old "vs Rivals — Mar 10" until the staleTime runs out.

This is the same defect class 147-05 was scoped to close: a mounted reader holds a fresh-for-60s entry that no invalidation reaches. The matrix's "Readers it changes" column for W-02 and W-05 leaves out R-21. The verification paragraph ("No draft row needed correcting") and the SUMMARY's "No draft row needed correcting" are wrong on this point.

**Fix:** Add one exact-key invalidation to each hook beside the existing lines. No new root is needed, because `imports.log()` takes no parameters:
```ts
// useUpdateMatch onSuccess, after the stats.playerBreakdownAll line:
// 147-05 S-10: the import log's Match column shows the linked match's opponent and date.
queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() });

// useDeleteMatch onSuccess, after the tournaments.bracketAll line:
// 147-05 S-10: import_log.match_id is ON DELETE SET NULL, so the deleted match's log row loses its label.
queryClient.invalidateQueries({ queryKey: queryKeys.imports.log() });
```
Then correct the matrix:
- R-21 Renders: "date, file, row count, and the linked match's opponent and date (`matchLabel`, null once the match is deleted)".
- Add R-21 to W-02's and W-05's "Readers it changes" column.
- Add a gap row S-10 (W-02, W-05 → R-21, fix `imports.log()`).
- Amend the "No draft row needed correcting" sentence in the matrix and in the SUMMARY.

Under rule 2(b) the fix includes one regression test. The cheapest form adds an `imports.log()` observer to the existing `147-05` delete test, as a sixth reader with its own `waitFor` for two calls, and red-checks it against the current hook. That is the regression test for this defect, not a new guard round.

---

_Reviewed: 2026-12-14_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
