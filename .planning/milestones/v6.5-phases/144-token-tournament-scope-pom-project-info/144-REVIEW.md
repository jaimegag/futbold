---
phase: 144-token-tournament-scope-pom-project-info
reviewed: 2026-11-28T14:40:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - backend/pom.xml
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
  necessity: 0
status: issues_found
---

# Phase 144: Code Review Report

**Reviewed:** 2026-11-28T14:40:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Reviewed `git diff c3ffa511 HEAD` over the five scoped files, and traced the called code
(`MatchService.findByTournamentId`, `StatsService.getTournamentTopPerformers`,
`TournamentService.getStandings/getBracket/findOrThrow`, `PlayerViewInterceptor`, and the
frontend's token-side tournament links).

**VIEW-21 behaves as specified.**
- `requirePlayerInTournament` runs in all five token handlers (`PlayerViewController.java:146,157,168,182,196`).
  It runs after the `resolvedPlayer` defense-in-depth check and before any service call, so the
  LEAGUE/CUP format 400s in `TournamentService.java:165,285` cannot reveal that an out-of-scope
  tournament exists.
- `existsPlayerSquadMembership` uses the same Tournament → Match → MatchSquad join and the same
  `ms.player.id` predicate as `findByPlayerSquadMembership`, so the list and the detail reads agree (D-02).
- Because the membership query joins `Tournament`, a missing id and an out-of-scope id take the
  same branch and get the same `"Tournament not found"` body (D-01).
- Manager routes are untouched.
- The only frontend entry point into the token detail page is `TournamentTable.tsx:77,187`. It is
  fed by the already-scoped list, so no in-app link leads to the new 404.
- A non-numeric `{tournamentId}` fails `Long` binding with a 400 before the handler runs, whether or
  not the tournament exists, so it reveals nothing.

**LIC-4 is verified.** `mvn help:effective-pom` shows `<url>`, `<developers>` and `<scm>` exactly
as declared, with no `/futbold` path appended and no Spring/VMware entry. `<issueManagement />`
comes out empty, so no Spring issue tracker URL is inherited either.

**Tests:**
`mvn -B verify -Dtest=none -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=PlayerViewControllerIT`
ran 44 tests: 0 failures, 0 errors, BUILD SUCCESS. The new out-of-scope tests fail without the
change by construction: they seed an existing tournament with a stat row and a teammate's squad
row, and before this phase that tournament answered 200. The LEAGUE and CUP fixtures also catch the
check being moved after the service's format check.

No BLOCKER or WARNING findings. The three Info items are stale or misleading prose, plus five
redundant tests, left behind by the behavior reversal. Under CLAUDE.md rule 2(b) these are cheap
prose fixes to make in this phase, not residuals.

## Narrative Findings (AI reviewer)

## Info

### IN-01: The comments on the downstream `existsById` guards now give the wrong reason for the token-route 404

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:41-44`, `backend/src/main/java/com/futbold/stats/StatsService.java:264`
(neither file is in scope, but this phase's change made both comments wrong)
**Issue:** The only callers of `MatchService.findByTournamentId` and `StatsService.getTournamentTopPerformers`
are the token handlers at `PlayerViewController.java:183` and `:197`. Both handlers now call
`requirePlayerInTournament` first, and that call already 404s any unknown id.
- `MatchService.java:43-44` says: "Without this, 'tournament has no matches' and 'tournament does
  not exist' are the same response on this endpoint alone." That is no longer true. Without the
  guard, the token route still 404s.
- `StatsService.java:264` presents its guard as the 404 source in the same way.

The guards themselves are still worth keeping, which is why this is not a necessity finding. The
membership check and the service read are two separate non-transactional reads. If the manager
deletes the tournament between them, the guard turns what would be `200 []` into the D-01 404.
**Fix:** Reword the comments to describe what the guards do now, for example in `MatchService`:
```java
// IN-01 (93 code review), narrowed by VIEW-21 (Phase 144): the token route's 404 now comes from
// TournamentService.requirePlayerInTournament, which runs first. This guard only covers a
// tournament deleted between that check and this read, so the answer is the D-01 404, not 200 [].
```

### IN-02: Five per-endpoint unknown-id tests are now subsumed, and their section comment is stale

**File:** `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java:838-844, 882-910, 1087-1092` (also `:570`)
**Issue:**
- `getTournament{Detail,Standings,Bracket,Matches}_validTokenUnknownTournament_returns404` and
  `getTournamentTopPerformers_validTokenUnknownTournament_returns404` each assert only the status
  code. `assertAllFiveTokenReadsNotFound(token, MISSING_TOURNAMENT_ID)` at `:935` already asserts
  status *and* the exact body on all five endpoints, so these five tests add no coverage.
- The section comment at `:838-844` still describes "the four token endpoints". It also calls
  pinning them "what makes the IN-01 consistency fix a property". The token-route 404 now comes
  from the membership check, not from the IN-01 `existsById` guards (see IN-01).
- The header at `:570` still reads "the four nested tournament-detail token GETs". It has been
  stale since Phase 142 added a fifth endpoint.

**Fix:** Either delete the five status-only tests (`:935` covers them), or keep them and rewrite
`:838-844` to say that the five endpoints return the D-01 404 through `requirePlayerInTournament`,
and that the consolidated check lives in `tokenTournamentReads_playerHasNoSquadRow_return404LikeAnUnknownId`.
Change "four" to "five" at `:570`.

### IN-03: A fixture name and a decision citation now contradict the tests they label

**File:** `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java:1098, 1064`
**Issue:**
- `getTournamentTopPerformers_ownTournamentWithNoGoalsOrAssists_returns200AndEmptyList` was renamed
  correctly, but its tournament is still named `"Fixture-less Top Performers"`. Since
  `seedSquadRow(empty, playerId)` at `:1102`, that tournament has a match, so the name describes the
  deleted no-matches case. The local variable `empty` misleads in the same way.
- The comment at `:1064` opens with "142 TOUR-09 / D-10 / D-11". D-10 is the decision this phase
  reverses (the controller comment at `PlayerViewController.java:187` says "VIEW-21 replaces 142
  D-10"), so citing it as a rule this test pins is wrong.

**Fix:** Rename the fixture to something like `"Goalless Top Performers"`, and the variable to
`goalless`. Change the comment's citation to `142 TOUR-09 / D-11` and keep the existing VIEW-21
parenthetical.

---

_Reviewed: 2026-11-28T14:40:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
