---
phase: 142-tournament-top-performers
reviewed: 2026-11-24T15:29:27Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/main/java/com/futbold/stats/StatsDto.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
  - frontend/src/api/playerView.ts
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
  - frontend/src/lib/queryKeys.ts
  - frontend/src/types/stats.ts
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
  necessity: 0
status: issues_found
---

# Phase 142: Code Review Report

**Reviewed:** 2026-11-24T15:29:27Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Reviewed the Phase 142 diff (`21e57944..HEAD`): the new token endpoint
`GET /api/player/{token}/tournaments/{id}/top-performers`, `StatsService.getTournamentTopPerformers`,
the `TopPerformerResponse` DTO, the `variant="section"` refactor of `TopPerformersTable`, the
Top Performers query on `TournamentDetailPage`, and the tests for each.

The new code is sound. The token endpoint goes through `PlayerViewInterceptor` (the
`/api/player/{token}/**` pattern covers it), repeats the `resolvedPlayer` defense-in-depth check,
404s on an unknown tournament, and returns only the four fields. Both ITs pin the field set,
zero-row filtering, scoping to one tournament, and the deactivated-player rule. The
`TopPerformersTable` refactor moved the JSX without changing it (`cardsGrid`). The default
`'stats'` variant keeps the `/stats` DOM, and a test pins that. The page query branches on
`isManager` (session wins), is kept out of `isLoading`, and stays hidden while loading or on error.

There are three main concerns:

1. **CR-01, in a reviewed file but not introduced by this diff:** the numeric
   `/api/player/{playerId}/token` handlers in `PlayerViewController.java` accept anonymous
   callers. Anyone can read or mint a share token for any player id, which unlocks that minor's
   full card. The new endpoint now gives every token holder a list of real player ids.
2. **WR-01:** the manager-mode Top Performers data goes stale after event, stats or import edits.
   No mutation in the app invalidates `aggregate-stats`, and the tournament page sits right next to
   the match page where those edits happen.
3. **WR-02:** the new comment saying the manager query shares `/stats`' cache entry is false in
   practice.

No necessity findings. The `resolvedPlayer` null check is deliberate defense in depth. The
server-side zero filter keeps zero-contribution names out of the token response, so it is a
payload choice at a trust boundary, not something the client filter already covers.

## Critical Issues

### CR-01: Anonymous callers can read or mint any player's share token (pre-existing; this phase's new endpoint hands out the player ids)

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewController.java:57-79` (with `backend/src/main/java/com/futbold/config/SecurityConfig.java:64`)
**Issue:** `SecurityConfig` sets `/api/player/**` to `permitAll()` ahead of the
`POST /api/** → MANAGER` rule. `PlayerViewInterceptor` lets a numeric segment through untouched
(`tokenString.matches("\\d+") → return true`). As a result:
- `GET /api/player/{playerId}/token` (`getExistingToken`, line 68) returns any player's live
  token to an unauthenticated caller.
- `POST /api/player/{playerId}/token` (`generateToken`, line 57) mints one for any player.

The existing ITs prove the permitAll path: `PlayerViewControllerIT` POSTs to `playerTokenUrl(...)`
with no session and gets 200. A token gives full access to that player's card, stats, match
history and the tournament surfaces. In other words, an anonymous visitor can enumerate player ids
1..N and read every minor's data.

The only callers are manager-side (`GetLinkDialog.tsx:95,102`, `usePlayerView.ts:24`
`useGenerateToken`). The frontend already treats these URLs as manager calls:
`queryClient.ts`'s `shouldRedirectOn401` deliberately does *not* exempt `/api/player/{id}/token`,
on the assumption that it can 401. The backend never returns that 401.

T-50-03 (Phase 50) accepted the POST as "player share-link generation, not manager data". That
reasoning is wrong, because the token is the credential for the player data. The acceptance also
never mentions the GET, which leaks an existing token rather than minting one.

This phase makes the gap more reachable. The new top-performers response returns real
`playerId`s for every scorer and assister in any tournament (`StatsDto.java:44`), so a token holder
no longer has to guess ids. Per CLAUDE.md rule 2(b), a gap in an authorization rule is a defect
and is not screened by rule 1.
**Fix:** Require a MANAGER session for the numeric token routes, ahead of the `permitAll`:
```java
.requestMatchers(RegexRequestMatcher.regexMatcher("^/api/player/\\d+/token$")).hasRole("MANAGER")
.requestMatchers("/api/player/**").permitAll()
```
Add one IT that shows an unauthenticated `GET` and `POST` to `/api/player/{id}/token` return 401.
Update the existing token ITs to log in as the manager first. If this is to be carried rather than
fixed in Phase 142, record it as a NAMED RESIDUAL with a written reason and correct T-50-03's
rationale.

## Warnings

### WR-01: The manager's Top Performers data stays stale for up to 60s after goal, assist or import edits

**File:** `frontend/src/features/tournament/TournamentDetailPage.tsx:85-94`
**Issue:** The manager branch reads `queryKeys.stats.aggregate('by-tournament', [id], [])` under
the global `staleTime: 60 * 1000` (`frontend/src/lib/queryClient.ts:59`). No mutation anywhere
invalidates an `aggregate-stats` key:
- `useBulkReplaceEvents` and `useUpdateSquad` (`useMatchMutations.ts`), `useStatsMutations.ts:11,24`
  and `useImportMutations.ts:31` invalidate only `queryKeys.stats.match(matchId)`.
- Match delete invalidates only `matches.all` and `tournaments.all`.

A typical flow shows the problem: tournament page, click a match row, record a goal or import a
CSV, press Back. The page remounts with the cached, still-fresh entry, and `refetchOnMount` does
nothing for fresh data. Top Scorers and Top Assisters show the old counts for up to a minute, while
the Matches list on the same page has already refetched. `/stats` had the same latent gap, but
Phase 142 puts the stale view one Back press from where the edit happens.
**Fix:** Add a prefix key and invalidate it wherever event-derived or manual goals/assists change:
```ts
// queryKeys.ts
stats: { aggregateAll: ['aggregate-stats'] as const, /* ... */ }
// useBulkReplaceEvents / useStatsMutations (save + reset) / useImportMutations / useUpdateSquad / delete-match onSuccess
queryClient.invalidateQueries({ queryKey: queryKeys.stats.aggregateAll });
```
Add a regression test that asserts the invalidation in one of those mutation hooks.

### WR-02: The comment saying the manager query shares the `/stats` cache entry is false in practice

**File:** `frontend/src/features/tournament/TournamentDetailPage.tsx:79-81`
**Issue:** The comment says the manager key and request "equal /stats' By Tournament tab for this
one id, so the cache entry is shared". `queryKeys.stats.aggregate` spreads the seasons list into the
key unconditionally (`queryKeys.ts:97-98`, "no tab-gating"). `useStatsFilterDefaults` also always
seeds `selectedSeasons` with the latest season once seasons load (`statsFilterOptions.ts:107-113`).
So `/stats`' By Tournament key for tournament X is
`['aggregate-stats','by-tournament','X','<latestSeason>']`, while this page uses
`['aggregate-stats','by-tournament','X']`. The two match only when the database holds no seasons at
all. The "never conflicting" half is true: no enabled `/stats` key can flatten to this page's key
with a different request. The sharing claim is not.

A future editor who relies on it, for example "invalidating /stats' key also refreshes the
tournament page", will be wrong. This feeds directly into WR-01.
**Fix:** Reword it, for example: "uses the same request as /stats' By Tournament tab, under a key
that cannot collide with a different /stats request (in practice /stats' key also carries the seeded
season, so the two entries are separate)". This is a prose-only fix under rule 2(b), so no test is
needed.

## Info

### IN-01: The StatsDto comment says the token row carries "names, goals and assists only", but it also carries playerId

**File:** `backend/src/main/java/com/futbold/stats/StatsDto.java:41-44`
**Issue:** "a token holder sees minors' names, goals and assists only". The record, and the IT at
`PlayerViewControllerIT` (`Set.of("playerId", "playerName", "goals", "assists")`), also include
`playerId`. Given CR-01, the id is the field that matters.
**Fix:** Say "playerId, name, goals and assists only". This matches the controller comment at
`PlayerViewController.java:179-181`, which already lists all four.

### IN-02: An expired or invalid token also logs "Failed to load top performers"

**File:** `frontend/src/features/tournament/TournamentDetailPage.tsx:99-104`
**Issue:** In token mode the top-performers query fires alongside the identity query. When the
token is EXPIRED or INVALID_TOKEN, the page correctly renders the identity-error copy (step 3). The
top-performers query 401s as well, and the D-05 effect logs it with `console.error`. That is noise
from a failure the page already explains, and the other token queries on the page do not log it.
It is harmless, but it makes the "diagnosable" log less useful.
**Fix:** Skip logging when `!isManager && identityQuery.error` is set. Alternatively, gate the
token-mode query on `identityQuery.isSuccess`, which `TournamentPage`'s identity gate effectively
does for the body anyway.

---

_Reviewed: 2026-11-24T15:29:27Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
