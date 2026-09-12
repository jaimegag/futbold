---
phase: 93-player-facing-tournament-access
plan: 01
subsystem: player-facing-access
tags: [spring-boot, jpa, react-router, tanstack-query, dual-auth, tdd]

# Dependency graph
requires:
  - phase: 50
    provides: "the /api/player/{token}/** prefix — permitAll + PlayerViewInterceptor, UUID-vs-numeric disambiguation, INVALID_TOKEN/EXPIRED handling, and the existing (previously global) tournaments/seasons token endpoints this plan reverses/extends"
  - phase: 70
    provides: "PlayerDetailPage's dual-auth shape (token/session branching, per-branch query keys, per-branch layout) — the pattern D-11/D-14 copy wholesale"
provides:
  - "Player-scoped GET /api/player/{token}/tournaments (D-01/D-02/D-04) — reverses the shipped global-list behavior"
  - "TournamentRepository.findByPlayerSquadMembership — Tournament<-Match<-MatchSquad scoped @Query, DISTINCT + createdAt DESC"
  - "/tournaments and /tournaments/:id moved out of ProtectedRoute/ManagerLayout (D-11) — dual-auth standalone routes"
  - "PlayerViewHeader navLink slot (button|link emphasis) reused across token-mode pages (D-14)"
  - "playerViewLinks.ts buildTokenHref — sole token-carrying href construction site (D-12)"
  - "D-03 empty state, D-13 login redirect / expired-token copy on the token-scoped list surface"
  - "Folded todo closed: getSeasons_includesSeasonFromTournamentWithNoImportedStats"
affects: ["93-02 (tournament detail token surface, D-06..D-09)", "93-03/93-04 (VIEW-09 inert match row, browser verification)"]

# Actuals (#2632)
actuals:
  tokens: 9760
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Dual-auth page shape (PlayerDetailPage's) copied onto TournamentPage: useSearchParams token + useAuth session, per-branch query keys, per-branch chrome, D-13's /login redirect divergence from PlayerDetailPage's dead-end"
    - "Single token-href construction site (buildTokenHref) threaded through every link a token user can follow, encodeURIComponent'd"
    - "PlayerViewHeader single optional navLink slot with an emphasis discriminator (button=advance, link=return) instead of per-page bespoke headers"

key-files:
  created:
    - frontend/src/lib/playerViewLinks.ts
    - frontend/src/features/tournament/TournamentPage.test.tsx
  modified:
    - backend/src/main/java/com/futbold/tournament/TournamentRepository.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
    - frontend/src/App.tsx
    - frontend/src/features/tournament/TournamentPage.tsx
    - frontend/src/features/tournament/TournamentTable.tsx
    - frontend/src/features/player-view/PlayerViewHeader.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.tsx

key-decisions:
  - "Followed 93-CONTEXT.md D-01 through D-14 exactly as recorded — no re-litigation of the player-scoping decision or the route-move"
  - "Restored AppNav on TournamentPage's loading and error early returns (not just the populated body) — D-11 moved the route out of ManagerLayout's <Outlet />, which previously rendered AppNav unconditionally for every state; omitting it from loading/error would have been a manager-facing chrome regression this plan did not intend to introduce (Rule 1/2 fix, not scope creep)"
  - "TournamentPage.test.tsx mocks AppNav, PlayerViewHeader, TournamentTable and TournamentForm as stubs rather than exercising their internals, mirroring TournamentDetailPage.test.tsx's LeagueStandingsTable/CupBracketSection stubbing style — keeps the file proportionate to what it guards (TournamentPage's own auth/redirect/empty-state branching), per CLAUDE.md calibration rule 3"

requirements-completed: [VIEW-07]

coverage:
  - id: D1
    description: "GET /api/player/{token}/tournaments returns only tournaments the token's player has a match_squads row in (D-01/D-02/D-04), with DISTINCT dedup and newest-first ordering"
    requirement: VIEW-07
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getTournaments_validToken_returnsOnlyPlayerScopedTournaments"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournaments_validToken_multipleSquadRowsSameTournament_returnsOneRow"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournaments_validToken_noSquadRows_returnsEmptyList"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournaments_validToken_ordersNewestFirst"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournaments_expiredToken_returns401WithExpiredCode"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournaments_invalidToken_returns401"
        status: pass
    human_judgment: false
  - id: D2
    description: "GET /api/player/{token}/seasons stays global (D-05) — a tournament with a season and zero imported stats still appears, closing the folded todo"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getSeasons_includesSeasonFromTournamentWithNoImportedStats"
        status: pass
    human_judgment: false
  - id: D3
    description: "/tournaments and /tournaments/:id reachable with no manager session; a tokenless, sessionless visitor redirects to /login instead of a dead end (D-11/D-13)"
    requirement: VIEW-07
    verification:
      - kind: automated_ui
        ref: "TournamentPage.test.tsx#D-13: no session and no token redirects to /login, never a dead-end message"
        status: pass
    human_judgment: false
  - id: D4
    description: "Token-scoped list renders populated/empty/error states with token-appropriate copy; manager copy never leaks to a token viewer"
    requirement: VIEW-07
    verification:
      - kind: automated_ui
        ref: "TournamentPage.test.tsx#D-01/D-03/D-13/E3-error suite (6 cases)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Every link a token user follows on the list surface carries the token (D-12), and the token is never persisted to storage or a context"
    requirement: VIEW-07
    verification:
      - kind: unit
        ref: "grep -c buildTokenHref frontend/src/features/tournament/TournamentTable.tsx (>=2)"
        status: pass
      - kind: unit
        ref: "grep -rl sessionStorage|localStorage across touched files (0 matches)"
        status: pass
    human_judgment: false
  - id: D6
    description: "Live-browser rendering of /tournaments?token=<uuid> for an unauthenticated visitor — visual/UX confirmation beyond automated assertions"
    human_judgment: true
    rationale: "Deferred to Plan 04 by D-18 (all browser verification runs against futbold_demo, never real data). This plan's automated coverage (IT + vitest) proves the same behavior programmatically; the live-browser pass is explicitly out of this plan's scope per 93-CONTEXT.md's phase sequencing."

# Metrics
duration: ~45min
completed: 2026-09-12
status: complete
---

# Phase 93 Plan 01: Player-Scoped Tournament List (VIEW-07 Tracer) Summary

**A token holder now sees a tournaments list scoped to matches they actually played in, reached from their own player view, with the global manager list, `/api/player/{token}/seasons`, and every write control left untouched.**

## Performance

- **Duration:** ~45 min
- **Completed:** 2026-09-12T13:46:51Z
- **Tasks:** 3 completed
- **Files modified:** 11 (2 created, 9 modified)

## Accomplishments

- Reversed the shipped global-list behavior on `GET /api/player/{token}/tournaments` (D-01/D-02/D-04): a new `TournamentRepository.findByPlayerSquadMembership` JPQL `@Query` joins `Tournament <- Match <- MatchSquad` and filters on the resolved player's id, with `DISTINCT` deduping multi-squad-row tournaments and ordering identical to `findAllByOrderByCreatedAtDesc()`.
- Left `GET /api/player/{token}/seasons` byte-identical (D-05) and closed the folded todo (`2026-09-10-player-view-season-list-untested-after-source-swap.md`) with one new IT proving a tournament with a season and zero imported stats still appears there.
- Moved `/tournaments` and `/tournaments/:id` out of `ProtectedRoute`/`ManagerLayout` (D-11) and gave `TournamentPage` the same dual-auth shape `PlayerDetailPage` already proved — session users get their own self-rendered `AppNav` (including on loading/error states, not just the populated body), token users get `PlayerViewHeader`.
- Built the phase's one token-href helper (`buildTokenHref`, D-12) and threaded it through `PlayerViewHeader`'s new `navLink` slot, `PlayerDetailPage`'s "Tournaments" entry button, and both of `TournamentTable`'s row-navigation sites.
- Shipped D-03's empty state, D-13's `/login` redirect (diverging deliberately from `PlayerDetailPage`'s dead-end) and expired/invalid-token copy, and E3/error's non-actionable token-mode copy — all proven by a new `TournamentPage.test.tsx` (6 cases) plus 5 new/rewritten backend integration tests.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end "a token holder opens their own tournaments list" (tracer)** — `75860cd` (feat)
2. **Task 2: Complete the list surface — chrome, entry link, empty state, token-carrying links** — `d0311b9` (feat)
3. **Task 3: Pin the list surface with tests and close the folded seasons todo** — `99f0460` (test)

_Note: Task 1 is `type="tracer"` — production-quality, TDD-flavored (RED test cases written into `PlayerViewControllerIT` before the handler was reversed), committed as one unit per the tracer pattern rather than split RED/GREEN/REFACTOR commits._

## Files Created/Modified

- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` — `findByPlayerSquadMembership` scoped query
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` — `findByPlayerId` delegating method
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — `getTournaments` reversed to scoped; `getSeasons` untouched
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — 5 new/rewritten tournament tests + 1 folded-todo seasons test (11 → 16 tests)
- `frontend/src/App.tsx` — two tournament routes moved out of `ProtectedRoute`
- `frontend/src/features/tournament/TournamentPage.tsx` — dual-auth branch, empty state, error copy, AppNav/PlayerViewHeader chrome
- `frontend/src/features/tournament/TournamentTable.tsx` — `token` prop threaded through both navigate sites
- `frontend/src/features/player-view/PlayerViewHeader.tsx` — `navLink` slot, flex-truncation fix
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — "Tournaments" entry button
- `frontend/src/lib/playerViewLinks.ts` — new: `buildTokenHref`
- `frontend/src/features/tournament/TournamentPage.test.tsx` — new: 6 test cases

## Decisions Made

- Restored `AppNav` on `TournamentPage`'s loading and error early returns, not just the populated body — see `key-decisions` in frontmatter for the full rationale (D-11 regression prevention, Rule 1/2 fix).
- `TournamentPage.test.tsx` stubs `AppNav`/`PlayerViewHeader`/`TournamentTable`/`TournamentForm` rather than rendering their real internals, to keep the file scoped to `TournamentPage`'s own auth/redirect/empty-state branching (CLAUDE.md calibration rule 3).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] AppNav dropped from TournamentPage's loading/error states**
- **Found during:** Task 2, while finishing the dual-auth branch
- **Issue:** D-11 moved `/tournaments` out of `ManagerLayout`'s `<Outlet />`, which used to render `AppNav` unconditionally regardless of `TournamentPage`'s internal state. Rendering `AppNav` only in the populated body (as an early draft did) would have silently dropped the manager's nav bar while the tournaments list is loading or erroring — a regression the plan's D-11 mandate ("each page must render its own top-level chrome") implicitly requires avoiding.
- **Fix:** `AppNav` is now rendered on the loading branch, the error branch, and the populated body alike, gated only on `isManager`.
- **Files modified:** `frontend/src/features/tournament/TournamentPage.tsx`
- **Verification:** Covered by `TournamentPage.test.tsx`'s manager-branch case (AppNav stub present); `npm run build`/`lint`/`test` all green.
- **Committed in:** `d0311b9` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 missing-critical). **Impact on plan:** Necessary to avoid a chrome regression introduced by the route move; no scope creep beyond D-11's own mandate.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- VIEW-07 is fully proven end to end: backend IT coverage (16 tests in `PlayerViewControllerIT`, all 7 IT classes green in `mvn -B verify`) and frontend vitest coverage (`TournamentPage.test.tsx`, 6 cases; full suite 367/367 green).
- `buildTokenHref`, `PlayerViewHeader`'s `navLink` slot, and the dual-auth page shape are now established patterns Plan 02 (`TournamentDetailPage`'s D-06..D-09 token surface) can reuse directly.
- Live-browser verification against `futbold_demo` (D-18) remains deferred to Plan 04, as scoped by 93-CONTEXT.md — not a blocker for this plan's completion.
- No blockers for Plan 02.

---
*Phase: 93-player-facing-tournament-access*
*Completed: 2026-09-12*

## Self-Check: PASSED
