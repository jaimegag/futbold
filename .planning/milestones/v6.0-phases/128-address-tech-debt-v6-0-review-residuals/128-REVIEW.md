---
phase: 128-address-tech-debt-v6-0-review-residuals
reviewed: 2026-10-23T15:54:27Z
depth: standard
files_reviewed: 19
files_reviewed_list:
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - frontend/src/features/import/useImportMutations.test.ts
  - frontend/src/features/import/useImportMutations.ts
  - frontend/src/features/match/useMatchMutations.test.ts
  - frontend/src/features/match/useMatchMutations.ts
  - frontend/src/features/match/useStatsMutations.test.ts
  - frontend/src/features/match/useStatsMutations.ts
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/roster/PlayerRowActions.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/RosterPage.test.tsx
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/tournament/TournamentForm.test.tsx
  - frontend/src/features/tournament/TournamentForm.tsx
  - frontend/src/features/tournament/useTournamentMutations.test.ts
  - frontend/src/features/tournament/useTournamentMutations.ts
findings:
  critical: 0
  warning: 1
  info: 5
  total: 6
status: issues_found
---

# Phase 128: Code Review Report

**Reviewed:** 2026-10-23T15:54:27Z
**Depth:** standard
**Files Reviewed:** 19
**Status:** issues_found

## Summary

Scope: `git diff c7d49e92 HEAD` over the 19 listed files. I read each changed hunk in the context of
its full file. I traced callers and consumers across modules: the `players.all` and `tournaments.all`
observers, `PlayerService`'s activity queries, `MatchService.updateSquad` / `bulkReplaceEvents` /
`StatsService.syncStatRowsToSquad` / `saveStats`, and TanStack table-core 8.21.3's
`getSortedRowModel`.

The phase's own changes hold up:

- **Sorting (D-128-04).** `nullsLastSortingFn` is antisymmetric. It returns 0 for a missing pair,
  and its sign pre-flip matches table-core's `if (isDesc) sortInt *= -1`. The comparator reads
  `desc` through a closure, and `buildColumns` runs on every render with the stored sorting, so
  the closure always matches the sorting the row model sorts by. The tiebreak filter in
  `handleSortingChange` keeps TanStack's `existingIndex === old.length - 1` toggle and remove path
  working. S5 proves the third click clears the sort.
- **Cache refresh (D-128-01/02).** The invalidation set matches every write that feeds
  `findLastAppearedDates` / `findJoinedSeasons` / `findSeasonPositionMinutes`. None of those
  queries filters on match status, so `useUpdateStatus` correctly gets nothing. Tournament delete is
  409-blocked while matches exist, so it needs no invalidation either.
- **Backend (D-128-05).** `NO_ACTIVITY` is safe. `Player` uses `IDENTITY`, so the
  jersey-uniqueness violation still raises at `save` inside the `try`, and the 409 survives the
  removal of `loadActivity()`'s implicit flush.
- **IT seeds (D-128-06).** Both seed blocks use captured ids, and no literal id remains.
- **Lock message (D-128-10).** The two copies are byte-identical, and the JSX comment renders
  nothing.

Verified locally: the 17 affected vitest files (`--no-file-parallelism`) pass 197/197, and eslint
is clean on the changed frontend files.

The one Warning is pre-existing. It was not introduced by this phase, but it sits in a hook this
phase edited and belongs to the same defect class the phase set out to close (a missing
invalidation). Through `saveStats`'s `orElseGet`, it lets a stale stats table re-create a stat row
for a player who was just removed from the squad. The rest are prose and robustness notes.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: Squad save leaves the match stats table stale, and the next stats save re-creates a removed player's stat row

**File:** `frontend/src/features/match/useMatchMutations.ts:100-107` (`useUpdateSquad.onSuccess`). The same omission is in `useBulkReplaceEvents.onSuccess`, `:142-144`.

**Issue:** `MatchService.updateSquad` calls `statsService.syncStatRowsToSquad(matchId)`, which
creates stat rows for new squad members and deletes the stat rows of removed players
(`StatsService.java:173-190`). `useUpdateSquad` invalidates `matches.squad`, `players.all` and the
per-player view keys, but not `queryKeys.stats.match(matchId)`. On `MatchDetailPage`,
`SquadPicker` (line 435) and `PlayerStatsTable` (line 456) are mounted together. The stats query is
not refetched (global `staleTime` 60s, no remount), so `PlayerStatsTable`'s `rows` state still lists
the removed player with his old minutes and position minutes, and it lacks the new member.

`PlayerStatsTable.handleSave` (`:79-91`) sends every row. `StatsService.saveStats` resolves a
missing stat row with `orElseGet(... PlayerMatchStat.builder()...)` (`StatsService.java:73-82`), so
the removed player's stat row is re-created with his old minutes. He then counts again in the
roster's Last appeared and Actual Positions, and in aggregate stats, for a match he is no longer in
the squad of.

Path: the manager unlocks a COMPLETED match's squad, removes a player, saves, and then saves stats
on the same page. That is an accident-class sequence for one manager, not sabotage.

`useBulkReplaceEvents` has the display-only variant. `bulkReplaceEvents` runs
`recomputeGoalsAssistsFromEvents`, but the stats table keeps the old goals and assists until a
refetch. A later EVENT_DERIVED save does not overwrite goals, so nothing is corrupted.

Pre-existing (not in the c7d49e92 diff). Record it as a named residual or fix it now; the fix is
two lines.

**Fix:**
```ts
// useUpdateSquad.onSuccess
queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(matchId) });
// syncStatRowsToSquad adds/deletes this match's stat rows server-side.
queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
queryClient.invalidateQueries({ queryKey: queryKeys.players.all });

// useBulkReplaceEvents.onSuccess
queryClient.invalidateQueries({ queryKey: queryKeys.matches.events(matchId) });
// bulkReplaceEvents recomputes event-derived goals/assists on the stat rows.
queryClient.invalidateQueries({ queryKey: queryKeys.stats.match(matchId) });
```
A matching spy case in `useMatchMutations.test.ts` (`toHaveBeenCalledWith({ queryKey: queryKeys.stats.match(12) })`) follows the D-128-03 shape. Red-check it.

## Info

### IN-01: `nullsLastSortingFn` doc claims an undefined value "would never reach this comparator", which is wrong for a pair

**File:** `frontend/src/features/roster/columns.tsx:26-28`

**Issue:** In table-core 8.21.3 the default `sortUndefined: 1` only short-circuits when exactly one
side is undefined. When both are undefined it sets `sortInt = 0` and then calls the sortingFn. The
function also handles `undefined` explicitly, and S6 tests undefined pairs. The comment contradicts
both. The code is correct, because the accessors map to `null`.

**Fix:** Reword the comment: "a single undefined value would be placed by TanStack's default
undefined handling before this comparator runs, which puts it first in a descending sort. That is
why the accessors map a missing value to null."

### IN-02: Tiebreak comments say it orders only "two missing values"; it also orders every tie on equal present values

**File:** `frontend/src/features/roster/PlayerTable.tsx:36-38`, `frontend/src/features/roster/columns.tsx:66-68`

**Issue:** `JERSEY_TIEBREAK_SORT` is the last key for any pair that ties on the sorted column. That
includes every player whose last appearance is the same match date, which is the common case. The
result equals the old row-index fallback, because the API returns players in jersey order. The
comments still understate what the key decides.

**Fix:** "orders rows that tie on Last appeared or Joined (equal dates or seasons, or two missing
values) by jersey number ascending."

### IN-03: `buildColumns`'s `sorting = []` default silently puts missing rows first when a sort is descending

**File:** `frontend/src/features/roster/columns.tsx:53`

**Issue:** The comparator's direction comes from the `sorting` argument, not from the sort entry
TanStack holds. A future caller that omits the fourth argument, such as a test rendering
`buildColumns` directly or a second table, gets `isDesc() === false` for every column, so a
descending Last appeared puts never-played rows first with no error. Today the only caller
passes `sorting`.

**Fix:** Make the parameter required (`sorting: SortingState`), or move it ahead of the defaulted
`actualRoleByPlayerId`, so omitting it is a type error.

### IN-04: `useUpdateSquad` comment names only Joined, but a squad save also changes Last appeared and Actual Positions

**File:** `frontend/src/features/match/useMatchMutations.ts:106`

**Issue:** "squad rows feed the roster's Joined column (joinedSeason)" is incomplete.
`syncStatRowsToSquad` also deletes the stat rows of removed players, which feed `lastAppeared` and
`lastSeasonPositionMinutes`. The invalidation itself is correct.

**Fix:** "D-128-02: squad rows feed Joined, and the server-side stat-row sync on a squad save
changes Last appeared and Actual Positions."

### IN-05: Sibling of 124 IN-01 left in `TournamentTable` (outside this phase's file list)

**File:** `frontend/src/features/tournament/TournamentTable.tsx:79-86` (out of the reviewed scope; noted for residual tracking)

**Issue:** `startDate` is `string | null` (`types/tournament.ts:6`). It maps to `undefined` with
`sortUndefined: 'last'`, which returns 1 for a pair of missing values whichever comes first. This
is the same non-antisymmetric comparator that D-128-04 fixed on the roster, so two tournaments
without a start date have no defined relative order. `MatchTable.tsx:86` uses the same pattern,
but `matchDate` is `@NotNull` in the DTO, so it is unreachable there.

**Fix:** Reuse `nullsLastSortingFn` (move it to a shared module) with a null-mapping accessor, or
record this as a named residual under calibration rule 2.

---

_Reviewed: 2026-10-23T15:54:27Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
