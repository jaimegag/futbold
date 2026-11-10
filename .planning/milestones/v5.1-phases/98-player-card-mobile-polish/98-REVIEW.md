---
phase: 98-player-card-mobile-polish
reviewed: 2026-09-19T01:20:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - frontend/src/features/match/useMatchMutations.ts
  - frontend/src/features/match/useMatchMutations.test.ts
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/lib/queryKeys.test.ts
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 98: Code Review Report

**Reviewed:** 2026-09-19T01:20:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Incremental review of the 98-03 gap-closure diff (base `bf01f18e`), covering two independent
changes: (1) `useUpdateSquad`'s `onSuccess` now also invalidates each saved-squad player's
manager-mode `viewTournamentsManager` cache key (WR-01/WR-02 from the prior round), and (2) the
phone pitch-dot sizing arithmetic in `PositionBreakdownTable.tsx` was re-derived into an exported
pure function (`phonePitchSizing`) and constant set (`PHONE_PITCH_SIZING`), raising the dot base
12→17cqw and dropping the span 15→10cqw to clear a 7px label floor at the narrowest reachable
pitch card, while holding the max dot at 27cqw and moving the value-print threshold 19.6→22.1cqw.
All 47 tests across the three touched/added test files pass (`npx vitest run` verified directly).
`queryKeys.ts` itself is unchanged in this diff; its two new tests correctly pin the pre-existing
`viewTournamentsManager` shape.

The sizing-function refactor is a straight, verifiable arithmetic substitution — traced every
constant against its test and found no drift. The cache-invalidation change is directionally
correct and test-proven for the case it targets (players present in the saved squad), but the
invalidation is scoped to the *new* squad array only, missing players who were removed from the
squad in the same save — see WR-01 below.

## Warnings

### WR-01: `useUpdateSquad` never invalidates the manager-tournaments cache for a player removed from the squad

**File:** `frontend/src/features/match/useMatchMutations.ts:94-98`
**Issue:** The `onSuccess` loop iterates `squad` — the array of players in the *new*, saved
squad — and invalidates `queryKeys.players.viewTournamentsManager(playerId)` for each. It never
looks at who was in the squad *before* the save. `matchesApi.updateSquad` is a full-replace PUT
(`frontend/src/api/matches.ts:62-72`, body `{ squad }`), and `SquadPicker.tsx`'s `togglePlayer`
(`SquadPicker.tsx:47-55`) lets a manager uncheck a player before hitting Save — that player is
simply absent from `localSquad` and therefore absent from the array the mutation reads in
`onSuccess`.

`viewTournamentsManager`'s backing query (`PlayerViewController.getManagerTournaments`, read by
`PlayerTradingCard.tsx:155-161` for the "By Tournament" filter's own option list) is derived from
squad membership — the same fact the WR-01 comment cites as the reason to invalidate in the first
place ("squad membership is what defines 'played in' (D-98-02)"). A player dropped from a squad
therefore keeps a stale tournament in their manager-mode filter options (or, if that match was
their only appearance in a tournament, an option that no longer has any backing matches) for up to
the global 60s `staleTime` (`frontend/src/lib/queryClient.ts:59`) after the save — not until the
next unrelated refetch.

This is stale-cache UX, not data loss or corruption, and self-heals within 60 seconds, so it does
not rise to Critical under this project's calibration (CLAUDE.md "guard against accidents, not
sabotage") — but it is a real, provable gap in the very invalidation this round of work added, for
exactly the scenario ("squad membership changed") the fix exists to handle.

**Fix:** Capture the previous squad membership before the mutation resolves (e.g. via `onMutate`
snapshotting `queryClient.getQueryData(queryKeys.matches.squad(matchId))`, or by reading it in the
calling component) and invalidate the union of previous ∪ new player IDs, not just the new array:

```ts
mutationFn: ({ matchId, squad, unlock }) => matchesApi.updateSquad(matchId, squad, unlock),
onMutate: async ({ matchId }) => {
  const previous = queryClient.getQueryData<SquadEntry[]>(queryKeys.matches.squad(matchId));
  return { previousPlayerIds: previous?.map(e => e.playerId) ?? [] };
},
onSuccess: (_, { matchId, squad }, context) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(matchId) });
  const affected = new Set([
    ...squad.map(e => e.playerId),
    ...(context?.previousPlayerIds ?? []),
  ]);
  for (const playerId of affected) {
    queryClient.invalidateQueries({ queryKey: queryKeys.players.viewTournamentsManager(playerId) });
  }
},
```

## Info

### IN-01: Adjacent pre-existing test comment now describes the wrong sizing formula

**File:** `frontend/src/features/stats/PositionBreakdownTable.test.tsx:275-278`
**Issue:** This test block (`'shows the phone value label...'`, out of scope for this diff —
unchanged since before `diff_base`) still comments the *retired* arithmetic: `dotSizeCqw = 12 +
(90/90)*15 = 27 >= 19.6` and `≈ 13.7 < 19.6`. After this diff, the live constants are
`dotBaseCqw: 17, dotSpanCqw: 10, valueThresholdCqw: 22.1` (`PositionBreakdownTable.tsx:133-139`),
so the real computation for this same fixture is `17 + 1*10 = 27 >= 22.1` and `17 + (10/90)*10 ≈
18.11 < 22.1`. The test still passes only because both the old and new formulas happen to produce
the same show/hide answer for this particular 90/10 fixture — the comment is no longer an accurate
derivation and will mislead the next person who touches these constants (exactly the class of
magic-number drift `PHONE_PITCH_SIZING`/`phonePitchSizing` were introduced to prevent).
**Fix:** Update the two inline comments to read `dotSizeCqw = 17 + (90/90)*10 = 27 >= 22.1` and
`dotSizeCqw ≈ 17 + (10/90)*10 ≈ 18.1 < 22.1`, or replace the hand-derived numbers with a reference
to `phonePitchSizing()` directly so a future constant change can't silently strand the comment
again.

---

_Reviewed: 2026-09-19T01:20:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
