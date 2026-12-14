---
phase: 147-config-binding
reviewed: 2026-12-13T23:59:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - frontend/src/lib/queryKeys.ts
  - frontend/src/features/match/useStatsMutations.ts
  - frontend/src/features/match/useStatsMutations.test.ts
  - frontend/src/features/match/useMatchMutations.ts
  - frontend/src/features/import/useImportMutations.ts
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
  necessity: 0
status: issues_found
---

# Phase 147: Code Review Report (round 3, gap-closure plan 147-04)

**Reviewed:** 2026-12-13T23:59:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Scope: `git diff 05302762 HEAD -- frontend/src`, the G-147-4 / round-2 IN-02 gap closure. The
change adds `queryKeys.players.detailAll = ['player-detail']` and invalidates it from nine hooks,
plus one regression test. The change itself is correct:

- `['player-detail']` is a positional prefix of `detailStats`, `detailMatches` and `cardStats`
  (manager and token forms). The only consumers are `PlayerDetailPage.tsx:57,69`,
  `usePlayerStatsFilter.ts:110` and `PlayerTradingCard.tsx:204`.
- Every pre-existing invalidation is still there. The `players.all` counts stay 2 / 3 / 1.
- `useCreateMatch` and `useParseCsv` are rightly left alone.
- The G-147-4 test is not vacuous. Its precondition asserts one call per queryFn, it uses
  `waitFor` throughout with no bare `act()`, and it never names `detailAll`. I re-ran
  `useStatsMutations.test.ts` and got 3/3 passed.

I found no defect in the added lines. All three warnings are **pre-existing gaps of the same
defect class** (a write whose mounted reader keeps a 60s-fresh cache entry no invalidation reaches).
Each one is in a hook this plan edited, and the plan's scope rule ("every hook ... whose server
write changes something ... renders") stops one step short of it. Under CLAUDE.md rule 2(b) they are
defects to fix, not hardening. WR-01 is the closest: it is on the same `/players/:id` page G-147-4
targets.

Not a numbered finding because the file is outside this review's scope:
`useTournamentMutations.useUpdateTournament` (`frontend/src/features/tournament/useTournamentMutations.ts:19-24`)
still invalidates only `tournaments.all` and `players.all`. A season edit therefore leaves the
player page's By Season `cardStats` stale for up to 60s. 147-04-SUMMARY says this was "reported for
routing", but no todo exists in `.planning/todos/pending/` and no disposition row records it. As
things stand, the routing is not written down anywhere (see IN-02).

## Warnings

### WR-01: Import and match delete leave the player page's By Tournament list stale (same defect 98-03 WR-01 fixed for squad saves only)

**File:** `frontend/src/features/import/useImportMutations.ts:24-44`, `frontend/src/features/match/useMatchMutations.ts:81-95`
**Issue:** `/players/:id` (manager mode) reads `queryKeys.players.viewTournamentsManager(playerId)` =
`['player-view', 'tournaments-manager', id]` (`usePlayerStatsFilter.ts:71`, `PlayerTradingCard.tsx:152`).
The backend builds that list from squad membership: `PlayerViewController.getManagerTournaments` →
`TournamentService.findByPlayerId` → `tournamentRepository.findByPlayerSquadMembership`
(`TournamentService.java:44-49`).

`useConfirmImport` writes squads, as its own comment at lines 36-38 says ("every import writes
squads and stats"). `useDeleteMatch` removes the match's squad rows. Neither invalidates
`viewTournamentsManager`, and `detailAll` does not reach it, because it starts with `'player-view'`,
not `'player-detail'`. The only invalidation of that key in the codebase is `useUpdateSquad`
(`useMatchMutations.ts:139-145`). The project already classified this exact staleness as a defect
there (98-03 WR-01 plus the v5.1 audit's "removed players" fix).

The result: after a create-mode import into a tournament the player had no squad row in, the player
page's By Tournament filter does not offer that tournament for up to 60s. After a delete, it still
offers a tournament the player no longer played in. Meanwhile, after this plan, the card totals
beside the filter *do* refresh, so the page now contradicts itself.
**Fix:** Add a prefix root next to the per-player key and invalidate it from both hooks. A
tournaments-manager-scoped root does not reach the token-side or stats `player-view` keys, which
respects 98-03's "never a broad player-view prefix" constraint:
```ts
// queryKeys.ts, players block
viewTournamentsManagerAll: ['player-view', 'tournaments-manager'] as const,

// useConfirmImport.onSuccess and useDeleteMatch.onSuccess
// imported/deleted squad rows change which tournaments each player "played in" (D-98-02).
queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManagerAll });
```
Alternatively, read the squad from the cache before invalidating, as `useUpdateSquad` does. That
works for delete, but an import has no cached squad for a new match, so the prefix root is the
simpler uniform fix.

### WR-02: Score, status, delete and import never refresh League standings, whose "Our Team" row is computed from completed match scores

**File:** `frontend/src/features/match/useMatchMutations.ts:52-61` (useUpdateScore), `:70-75` (useUpdateStatus), `:81-95` (useDeleteMatch); `frontend/src/features/import/useImportMutations.ts:24-44` (useConfirmImport)
**Issue:** `TournamentService.getStandings` (`TournamentService.java:162-190`) builds the "Our Team"
row (P/W/D/L/GF/GA/GD/Pts) from `matchRepository.findByTournamentIdAndStatus(tournamentId, COMPLETED)`
and each match's `goalsFor`/`goalsAgainst`. `LeagueStandingsTable.tsx:48-50` caches it under
`queryKeys.tournaments.standings(tournamentId)` = `['standings', id]`.

The only invalidations of that key are the three opponent-row mutations inside
`LeagueStandingsTable.tsx:64,69,74`. None of the four hooks above touches it. `useUpdateScore`
already receives `tournamentId` and refreshes `bracket(tournamentId)` but not standings.

The manager's normal flow hits the stale window: tournament page, then a match, then enter the score
or mark COMPLETED, then Back within 60s. The standings show the old record and points. This is the
same 60s-staleTime class as G-147-4 and 142 WR-01, in hooks this plan edited.
**Fix:** Add a `tournaments.standingsAll: ['standings'] as const` prefix root (documented like
`aggregateAll`, and added to the header note's list of deliberate roots). Invalidate it in
`useUpdateScore`, `useUpdateStatus`, `useDeleteMatch` and `useConfirmImport`. `useUpdateStatus` and
`useDeleteMatch` carry no `tournamentId`, so a per-id key is not available to them.
```ts
// a completed match's score feeds the league table's "Our Team" row.
queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standingsAll });
```

### WR-03: Stat writes refresh `/stats` aggregates but not its position breakdown or the per-player breakdown dialog

**File:** `frontend/src/features/match/useStatsMutations.ts:10-20,28-36`; also `useMatchMutations.ts:81-95,108-127,161-168` and `useImportMutations.ts:24-44`
**Issue:** 142 WR-01 added `stats.aggregateAll` so `/stats` refetches after goals or assists change.
The same page also mounts `queryKeys.stats.positionBreakdown(...)` = `['position-breakdown', ...]`
(`StatsPage.tsx:78-79`), built from saved position minutes. Its `PlayerMatchBreakdownDialog` mounts
`queryKeys.stats.playerBreakdown(...)` = `['player-stats', ...]` (`PlayerMatchBreakdownDialog.tsx:34-35`),
which shows per-match goals, assists and position minutes. A grep over `frontend/src` finds **no**
invalidation of either key anywhere.

`useSaveMatchStats` writes exactly the minutes and position minutes these keys render. Its own
comment at lines 14-15 says so for the roster. Delete, squad sync, event replace and import change
them too. So within 60s of a save, `/stats` shows updated goals next to stale position minutes, and
a reopened breakdown dialog shows the old match row.
**Fix:** Add `stats.positionBreakdownAll: ['position-breakdown']` and
`stats.playerBreakdownAll: ['player-stats']` prefix roots. Invalidate them wherever `aggregateAll`
is invalidated today (the six sites across the three files). Alternatively, nest both under one root
by renaming the key heads, but that changes keys pinned in `queryKeys.test.ts:157-172`, so the two
added roots are the smaller change.

## Info

### IN-01: `useUpdateSquad` now pairs an every-player `detailAll` invalidation with a comment arguing for affected-player scoping

**File:** `frontend/src/features/match/useMatchMutations.ts:124-131`
**Issue:** Line 125 invalidates `detailAll`, which covers every player's `['player-detail', ...]`
entries. Lines 127-131 then explain that the block below is "Scoped to the affected players — never a
broad player-view prefix". The 98-03 rationale (do not over-refetch) and the new line pull in
opposite directions inside one `onSuccess`. A later reader may "fix" one to match the other. This is
not a bug: T-147-11 accepts the broad refetch, and at most one player page is mounted.
**Fix:** Either reword the 98-03 comment to say the narrow scoping applies to the `player-view`
keys only, with `player-detail` invalidated broadly per G-147-4 / T-147-11, or move the per-player
`detailStats(id)` / `detailMatches(id)` / `['player-detail','card-stats',id]` invalidations into the
existing `affectedPlayerIds` loop.

### IN-02: `detailAll` JSDoc gives a trigger list that both includes a write that must not use it and omits one that should

**File:** `frontend/src/lib/queryKeys.ts:24-29`
**Issue:** The JSDoc reads "Invalidate this root wherever match stats, matches or imported data
change." Creating a match changes matches, yet the plan deliberately leaves `useCreateMatch` out
(a new match has no squad or stat rows). Meanwhile a tournament season edit, which changes By Season
`cardStats` under this root, is not covered by the wording. Its hook (`useUpdateTournament`) does not
invalidate the root either, and 147-04-SUMMARY says that gap was "reported for routing" with no todo
or disposition row to show it. A cheap prose fix under rule 2(b), plus a written routing record for
the season-edit defect.
**Fix:** Phrase the trigger as what the root renders, not as a list of write kinds. For example:
"Invalidate this root from any write that changes a player's saved stats, squad rows, a match's
date/opponent/score/status, or a tournament's season, so ...". Then record the
`useUpdateTournament` gap as a pending todo or a disposition row, so the "reported for routing"
claim points at something.

---

_Reviewed: 2026-12-13T23:59:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
