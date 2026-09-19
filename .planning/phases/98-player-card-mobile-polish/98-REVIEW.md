---
phase: 98-player-card-mobile-polish
reviewed: 2026-09-18T00:00:00Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - frontend/src/api/playerView.ts
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/lib/queryKeys.ts
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
status: issues_found
---

# Phase 98: Code Review Report

**Reviewed:** 2026-09-18T00:00:00Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found

## Summary

Reviewed the phase-98 diff (`2f8c8ef^..HEAD`) across the backend `PlayerViewController`
manager-tournaments mirror (CARD-20 / D-98-01/D-98-02), its two test files, the frontend
`playerViewApi.getManagerTournaments` client, `PlayerTradingCard.tsx`'s switch to it,
the roster `Actions` header right-alignment fix (ROST-10), and the phone-viewport-gated
pitch-dot sizing in `PositionBreakdownTable.tsx` (STAT-17), plus `queryKeys.ts`.

Two things already flagged by the orchestrator were confirmed present and NOT re-reported:
the phone-branch label-size floor (5.11px at 390px viewport) and the roster table's
`hidden md:block` gating of the Actions header below 768px.

The backend authorization work is solid: the new `/api/players/{playerId}/view/tournaments`
route is correctly proven `.authenticated()` (401 unauthenticated) via a real-`SecurityConfig`
`@WebMvcTest` slice — the one test type that can actually prove it, since the Testcontainers
IT runs under the permit-all `TestSecurityConfig`. The convergence claim (manager and token
arms return byte-identical id lists) is pinned by an explicit IT. The roster `Actions` header
fix (`columns.tsx`) correctly avoids the button/flex-truncation trap this codebase has hit
twice before — it uses a plain block `<div>` inside a `<th>` (verified against `SortableHeader`
and shadcn's `TableHead`, both plain non-flex elements), and the new test asserts the negative
(alignment class is not on the header cell itself) per this project's own convention.

The findings below are all in the frontend: a genuine cache-invalidation regression introduced
by switching `PlayerTradingCard`'s manager-mode tournament list from an always-invalidated
global key to a new squad-scoped key nothing invalidates; a companion test-coverage gap in the
query-key drift guard; and a dead defensive floor in the new phone-sizing formula. No Critical
issues were found.

## Warnings

### WR-01: `viewTournamentsManager` query key is never invalidated — manager trading-card tournament filter can go stale after a squad change

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:155-161`, `frontend/src/lib/queryKeys.ts:33`
**Issue:**

CARD-20 (D-98-01/D-98-02) intentionally converges the manager-mode "By Tournament" source onto
the same squad-membership-scoped semantics the token side already uses
(`tournamentService.findByPlayerId` — "tournaments this player has a `match_squads` row in").
Before this phase, manager mode queried `queryKeys.tournaments.all` (`['tournaments']`), the
*global*, unfiltered tournament list, which is correctly invalidated on every tournament
create/update/delete by `useTournamentMutations.ts`. Because that old list didn't depend on
squad membership at all, that invalidation was complete for its own semantics.

The new list is squad-scoped but keeps none of the invalidation that scoping now requires:
`frontend/src/lib/queryKeys.ts:33` defines `viewTournamentsManager(playerId)` as
`['player-view', 'tournaments-manager', playerId]`, and a repo-wide search confirms this key is
never passed to `invalidateQueries` anywhere. In particular, `useUpdateSquad` in
`frontend/src/features/match/useMatchMutations.ts:76-92` — the mutation that actually changes
squad membership and therefore the "played in" tournament set — only invalidates
`queryKeys.matches.squad(matchId)`. No mutation, including tournament CRUD, ever invalidates
`viewTournamentsManager`.

With the app's global `staleTime: 60 * 1000` (`frontend/src/lib/queryClient.ts:59`), a manager
who adds a player to a match squad in a tournament the player hasn't played in before, then
opens (or is already viewing) that player's trading card within the same 60-second window (or
without the component remounting), will see a "By Tournament" dropdown that omits the tournament
they just assigned the player to — the exact scenario the CARD-20 convergence was meant to make
correct. This is a regression specific to this phase's diff, not a pre-existing gap: the key it
replaced was correctly invalidated for what it represented.

(The token-side `viewTournaments(token)` key has had the same theoretical gap since Phase 93 and
is out of this diff's scope — but it means the underlying fix, if applied, should cover both
keys.)

**Fix:** Have `useUpdateSquad`'s `onSuccess` (and/or the tournament CRUD mutations) also invalidate
the player-scoped tournament lists for any player affected, e.g.:
```ts
onSuccess: (_, { matchId, squad }) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.matches.squad(matchId) });
  // Squad membership determines "played in" tournament scoping for the manager AND
  // token trading-card views (D-98-01/93-01) — invalidate both per affected player.
  for (const { playerId } of squad) {
    queryClient.invalidateQueries({
      queryKey: ['player-view', 'tournaments-manager', playerId],
    });
  }
}
```
or, more conservatively, invalidate the shared `['player-view']` prefix broadly if precise
per-player targeting is impractical from the mutation's inputs.

### WR-02: New `viewTournamentsManager` key has no pinned drift-guard test

**File:** `frontend/src/lib/queryKeys.ts:33`, `frontend/src/lib/queryKeys.test.ts`
**Issue:** `queryKeys.ts`'s own header comment states its purpose is to eliminate query-key
drift, and its sibling simple key `viewTournaments(token)` has an explicit pinned shape test
(`queryKeys.test.ts:33-38`, `'viewTournaments(token) matches ["player-view", "tournaments",
token]'`). The new `viewTournamentsManager(playerId)` — added by this same phase, for the exact
manager/token cache-isolation property the module exists to protect (per its own doc comment at
`queryKeys.ts:27-32`) — has no equivalent test in `queryKeys.test.ts`. A future accidental
reorder or re-shape of this key's array would not be caught by this file the way it would for
`viewTournaments`.
**Fix:** Add a test alongside the existing `viewTournaments` one:
```ts
it('viewTournamentsManager(playerId) matches ["player-view", "tournaments-manager", playerId]', () => {
  expect(queryKeys.players.viewTournamentsManager(7)).toEqual([
    'player-view', 'tournaments-manager', 7,
  ]);
});
```

### WR-03: Dead defensive floor in the phone pitch-dot label size formula

**File:** `frontend/src/features/stats/PositionBreakdownTable.tsx:187-188`
**Issue:**
```ts
const dotSizeCqw = 12 + (entry.pct / denom) * 15;
const labelSizeCqw = Math.max(3.4, dotSizeCqw * 0.3);
```
`entry.pct / denom` is always in `[0, 1]` (it's a share of the row maximum, clamped by
`denom`'s own `rowMaxPct > 0 ? rowMaxPct : 1` guard), so `dotSizeCqw` is always in `[12, 27]`.
That means `dotSizeCqw * 0.3` is always in `[3.6, 8.1]` — strictly greater than `3.4` for every
reachable input. The `Math.max(3.4, …)` floor can never bind; it is dead code that reads as a
readability safety-net but provides none. The label's true minimum size is determined entirely
by the `12` base constant in `dotSizeCqw`, not by this `Math.max`. This is directly upstream of
the already-known 5.11px-label gap: the floor gives the false impression there's a lower bound
guarding against that outcome, when in fact `dotSizeCqw`'s base is the only thing that does (or
in the known case, doesn't). Anyone tuning that base constant down in a future change would
silently lose the assumed protection, because the `Math.max` was never really providing it.
**Fix:** Either remove the dead `Math.max(3.4, …)` (it changes nothing today) and document that
the floor is actually `12 * 0.3 = 3.6cqw`, or — if a true minimum is wanted — raise the
`dotSizeCqw` base so the stated `3.4` (or whatever the real target is) is reachable and
meaningful, and add a unit test pinning the boundary the way `PositionBreakdownTable.test.tsx`
already does for other formula properties (e.g. Test F2/D-15).

## Info

### IN-01: No VIEWER-role coverage for the new manager-tournaments route

**File:** `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java`
**Issue:** The new test (`unauthenticatedGetManagerTournaments_returns401`) only proves the route
is `.authenticated()`. There is no test proving an authenticated `VIEWER` (as opposed to
`MANAGER`) is not blocked from reading `/api/players/{playerId}/view/tournaments` — unlike the
broad-brush `viewerGetPlayers_notForbidden` test that covers `/api/players` generically but does
not exercise this specific nested path. This is consistent with the file's existing minimal
per-route coverage for the two sibling mirrors (`/view/stats`, `/view/matches`), so it isn't a
new gap relative to the file's established pattern — noted for completeness, not requiring
action given this project's calibration toward guarding accidents rather than exhaustive
per-route matrices.
**Fix:** Optional — add one `@WithMockUser(roles = "VIEWER")` test asserting `is(not(403))` on
this route if per-route parity with the write-blocking tests is ever desired.

---

_Reviewed: 2026-09-18T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
