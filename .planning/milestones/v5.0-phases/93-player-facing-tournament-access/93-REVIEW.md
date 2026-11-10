---
phase: 93-player-facing-tournament-access
reviewed: 2026-09-12T14:47:00Z
depth: standard
files_reviewed: 21
files_reviewed_list:
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - frontend/src/api/playerView.ts
  - frontend/src/App.tsx
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-view/PlayerViewHeader.tsx
  - frontend/src/features/tournament/CupBracketSection.test.tsx
  - frontend/src/features/tournament/CupBracketSection.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
  - frontend/src/features/tournament/TournamentPage.test.tsx
  - frontend/src/features/tournament/TournamentPage.tsx
  - frontend/src/features/tournament/TournamentTable.tsx
  - frontend/src/lib/playerViewLinks.ts
  - frontend/src/lib/queryKeys.ts
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 93: Code Review Report

**Reviewed:** 2026-09-12T14:47:00Z
**Depth:** standard
**Files Reviewed:** 21
**Status:** issues_found

## Summary

Backend authorization is sound: all five new/changed token GETs on `PlayerViewController` repeat
the `resolvedPlayer == null → 404` defense-in-depth check, `/api/player/**` stays `permitAll` ahead
of any write matcher, and the deliberately-unscoped detail/standings/bracket/matches reads (D-08,
D-09) are exactly the decided behavior, not an accidental authorization gap — confirmed against
`93-CONTEXT.md` and not reported as findings. `TournamentRepository.findByPlayerSquadMembership`
correctly dedupes a player with squad rows in multiple matches of one tournament (`DISTINCT`,
verified by `getTournaments_validToken_multipleSquadRowsSameTournament_returnsOneRow`) and orders
`createdAt DESC`, matching `findAllByOrderByCreatedAtDesc()`. `App.tsx`'s route split moves exactly
`/tournaments` and `/tournaments/:id` out of `ProtectedRoute`; `/matches/:id` stays inside it as
VIEW-09's fourth line of defense. `D-12`'s token-in-URL rule holds — no `sessionStorage`/
`localStorage` reference exists in any touched file, and `buildTokenHref` is the sole construction
site. VIEW-09's vitest coverage (`MatchTable.test.tsx`, `CupBracketSection.test.tsx`,
`TournamentDetailPage.test.tsx`'s cross-site case) consistently pairs every negative assertion with
a positive mirror on the same fixture, so none of it would stay green through the class of defect
CLAUDE.md's "assert the negative" rule exists to catch.

One real defect was found: `TournamentPage` and `TournamentDetailPage` correctly gate their own
top-level data queries on `isManager` first (token is only consulted when `!isManager`), but three
child components they render unconditionally — `TournamentTable`, `LeagueStandingsTable`,
`CupBracketSection` — receive the raw `token` search-param value regardless of `isManager` and
branch their *own* internal queries purely on that token's presence. This diverges from
`PlayerDetailPage`'s precedent, which the phase's own decisions (D-11/D-14) claim to "copy
wholesale": `PlayerDetailPage` renders two fully separate JSX return blocks (manager branch never
even references `token`), so a stray token in the URL cannot reach a manager-mode subtree at all.
`TournamentPage`/`TournamentDetailPage` instead render one unified JSX tree with only the header
branching on `isManager`, so the token leaks into the body for both worlds. See WR-01.

## Warnings

### WR-01: A manager session with a stray `?token=` in the URL causes read queries on three child components to silently switch to the public token endpoint instead of the session endpoint

**Files:**
- `frontend/src/features/tournament/TournamentPage.tsx:213`
- `frontend/src/features/tournament/TournamentDetailPage.tsx:207` and `:245`
- `frontend/src/features/tournament/TournamentTable.tsx:52`, `:162` (propagates the leaked token forward into the next page's URL)
- `frontend/src/features/tournament/LeagueStandingsTable.tsx:47-55`
- `frontend/src/features/tournament/CupBracketSection.tsx:223-231`

**Issue:** `TournamentPage` and `TournamentDetailPage` compute `token = searchParams.get('token')`
and `isManager = !!user`, and correctly gate their *own* `useQuery` calls with
`isManager ? sessionQuery : tokenQuery` (e.g. `TournamentDetailPage.tsx:41-50`,
`:58-67`). But the same `token` variable is then passed straight through, unconditionally, to
`TournamentTable`, `LeagueStandingsTable` and `CupBracketSection` — three components whose *own*
internal `useQuery` branches purely on `token ? tokenPath : sessionPath`, with no knowledge of
`isManager`:

```tsx
// TournamentDetailPage.tsx:207
<LeagueStandingsTable tournamentId={tournamentId} canWrite={canWrite} token={token} />
// TournamentDetailPage.tsx:245
<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} token={token} disableNavigation={!isManager} />
// TournamentPage.tsx:213 (inside the single shared JSX body, not the token-only branch)
<TournamentTable ... token={token} />
```

```tsx
// LeagueStandingsTable.tsx:47-55 — branches on token presence alone
const { data, isLoading, isError } = useQuery({
  queryKey: token ? queryKeys.tournaments.viewStandings(tournamentId, token) : queryKeys.tournaments.standings(tournamentId),
  queryFn: () => (token ? playerViewApi.getTournamentStandings(token, tournamentId) : tournamentsApi.getStandings(tournamentId)),
});
```

If a manager who is logged in (valid `JSESSIONID`) ever ends up on `/tournaments` or
`/tournaments/:id` with a `?token=<uuid>` query string still attached to the URL — a realistic
accident, not sabotage: e.g. a manager opens their own player's "Get Link" URL in the same
already-logged-in browser tab to preview it (rather than an incognito window), or simply
copy-pastes a shared player link while still signed in — `isManager` correctly stays `true` at the
page level (so the manager keeps `AppNav`, write controls, and the session-backed main
tournament/matches queries), but `LeagueStandingsTable`/`CupBracketSection`/`TournamentTable`
silently re-route their reads through the *public, unauthenticated* `/api/player/{token}/...`
endpoints instead of the session endpoints — using whatever token happens to be sitting in the URL,
which may belong to a different player, or be expired/invalid.

Two concrete, observable consequences:
1. If that token is expired or invalid, the manager — who has full valid session access — sees
   "Couldn't load standings. Please try again later." / "Couldn't load the bracket. Please try
   again later." for a tournament they can normally view without any issue.
2. Because `LeagueStandingsTable`'s add/edit/delete mutations always invalidate the *session* query
   key (`queryKeys.tournaments.standings(tournamentId)`, e.g. `LeagueStandingsTable.tsx:64,69,74`)
   while the data may have been fetched under the *token* key (`viewStandings(...)`), a manager who
   edits a standings row in this state gets a successful mutation whose UI never refreshes — the
   invalidation targets a cache entry the visible table isn't reading from.

`TournamentTable`'s row-click href-building (`buildTokenHref(...)`, `:52`/`:162`) then carries that
same stray token forward into the next URL when the manager clicks a tournament, so the same
mis-routing recurs on `TournamentDetailPage`.

No privilege escalation occurs — `canWrite` is derived solely from the session (`useCanWrite()`),
never from token presence, so a manager never loses write UI and a genuine token-only viewer can
never gain it. This is a correctness/robustness defect (query mis-routing, stale UI after a
successful mutation), not a security bypass.

**Fix:** Don't let a raw search-param token reach a manager-mode subtree at all — compute a single
`effectiveToken` and pass that everywhere a `token` prop is threaded, mirroring how
`disableNavigation={!isManager}` is already computed correctly at the same call sites:

```tsx
const effectiveToken = isManager ? null : token;
...
<TournamentTable ... token={effectiveToken} />
<LeagueStandingsTable tournamentId={tournamentId} canWrite={canWrite} token={effectiveToken} />
<CupBracketSection tournamentId={tournamentId} canWrite={canWrite} token={effectiveToken} disableNavigation={!isManager} />
```

Add one test per page mirroring the existing "manager mode" cases but with `mockSearch = new
URLSearchParams('token=abc123')` *and* `mockUser = { username: 'manager' }` set simultaneously,
asserting the session API (`tournamentsApi.getStandings`/`getBracket`) is called and the token API
(`playerViewApi.getTournamentStandings`/`getTournamentBracket`) is not — this exact combination is
untested today in both `TournamentPage.test.tsx` and `TournamentDetailPage.test.tsx`.

## Info

### IN-01: `GET /api/player/{token}/tournaments/{id}/matches` doesn't 404 for a nonexistent tournament id, unlike its three sibling endpoints

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewController.java:158-166`,
`backend/src/main/java/com/futbold/match/MatchService.java:40-45`

**Issue:** `getTournamentDetail`, `getTournamentStandings` and `getTournamentBracket` all route
through `TournamentService` methods that call `findOrThrow(tournamentId)` and 404 for a nonexistent
tournament. `getTournamentMatches` routes through `MatchService.findByTournamentId`, which is a
plain repository query with no existence check — a nonexistent `tournamentId` returns `200 OK`
with an empty list rather than `404`. This is a minor inconsistency across four endpoints that are
otherwise deliberately parallel (D-06), though it has no visible effect on the shipped frontend
flow, since `TournamentDetailPage` gates the matches section behind the tournament-detail query's
own 404 first.

**Fix:** If the four endpoints are meant to behave identically on a bad id, have
`MatchService.findByTournamentId` verify the tournament exists first (or accept this as an
intentional, documented asymmetry — D-09 doesn't require it either way, so a one-line code comment
noting the choice would be enough to stop a future reader from treating it as an oversight).

---

_Reviewed: 2026-09-12T14:47:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_

---

## Resolution (appended by the phase-93 execute run, 2026-09-12)

Findings were addressed manually in this session, not via `--fix`. The frontmatter `status:`
deliberately still reads `issues_found` — it records what the review found, and this project already
tracks "REVIEW.md frontmatter misreports a milestone after fixes" as a monitored gsd-core behaviour
(see `.planning/STATE.md` → Open Gaps Carried Forward). This section is the reconciliation.

| ID | Severity | Disposition | Evidence |
|----|----------|-------------|----------|
| WR-01 | Warning | **FIXED** — `488b2be` | `TournamentPage.tsx` and `TournamentDetailPage.tsx` now compute `effectiveToken = isManager ? null : token` and thread that into `TournamentTable` / `LeagueStandingsTable` / `CupBracketSection`, mirroring the `disableNavigation={!isManager}` pattern already at those call sites. Regression test added in `TournamentDetailPage.test.tsx` (`session-wins token precedence (WR-01)`), asserted as a negative via a token-recording stub with a no-session mirror, and **verified RED against the unfixed source** before landing (`AssertionError: expected 'stray-token-abc' to be ''`). Frontend gate green at 390/390. |
| IN-01 | Info | **FIXED** — `58a3487` (was initially accepted as a named residual; reversed on the operator's explicit instruction to fix as much as possible within the phase, which is the approval CLAUDE.md calibration rule 2 requires for a second gap-closure round) | `MatchService.findByTournamentId` now 404s on an unknown tournament via `tournamentRepository.existsById`, matching its three sibling token endpoints. Single caller (the token endpoint), and `MatchService` already used this exact idiom in `create()`. Five new ITs in `PlayerViewControllerIT` pin the 404 on all four endpoints plus the paired 200 + `[]` case for a real tournament with no matches, so the 404 cannot pass by rejecting everything. Verified RED against the unfixed source (1 error, BUILD FAILURE). |

A second gap-closure round WAS run, on the operator's explicit approval (CLAUDE.md calibration rule 2
permits this with "a specific reason the user approves"). It closed IN-01 and, separately, the
VIEW-08 verification item — which turned out to be an `E8` → `VIEW-08` transcription error in
`93-02-PLAN.md` rather than an unknown edge (full evidence in `93-UAT.md`'s Resolution section).

**No residuals remain for this phase.**
