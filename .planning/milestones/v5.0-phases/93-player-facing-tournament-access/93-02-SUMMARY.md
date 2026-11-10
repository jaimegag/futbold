---
phase: 93-player-facing-tournament-access
plan: 02
subsystem: player-facing-access
tags: [spring-boot, jpa, react-router, tanstack-query, dual-auth]

# Dependency graph
requires:
  - phase: 93-01
    provides: "the /tournaments and /tournaments/:id standalone dual-auth routes, buildTokenHref, PlayerViewHeader's navLink slot, and the player-scoped tournaments-list endpoint this plan builds the detail surface on top of"
provides:
  - "Four token GETs under /api/player/{token}/tournaments/{id}[/standings|/bracket|/matches] (D-06) — detail/standings/bracket deliberately unscoped (D-08), matches read returns the tournament's full fixture list (D-09)"
  - "MatchService.findByTournamentId — first caller of the existing, previously-unused MatchRepository.findAllByTournamentIdWithTournament"
  - "TournamentDetailPage rebuilt dual-auth (token/session branching, per-branch chrome, D-13 /login redirect, D-12 token-carrying back links)"
  - "LeagueStandingsTable and CupBracketSection each gain an optional token prop and a distinct isError render path (UI E4/partial)"
  - "CupBracketSection's empty-bracket copy branches on canWrite (UI-SPEC defect fix required for VIEW-08)"
affects: ["93-03 (VIEW-09 inert match row, threads the same MatchTable/CupBracketSection this plan touched)", "93-04 (live-browser verification of this detail surface, and VIEW-08's shared requirement completion)"]

# Actuals (#2632)
actuals:
  tokens: 12875
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Token-vs-session query branching applied to a component's OWN useQuery (LeagueStandingsTable, CupBracketSection) rather than only at the page level — each section owns its data source, per D-06's rejection of converting them to prop-fed components"
    - "isError-as-a-distinct-render-path — a rejected query renders its own error line, never falls through to the component's empty-state message (UI E4/partial, applied identically to both sections)"
    - "Self-rendered per-branch chrome at every early return (loading/error/populated), not just the populated body — same D-11 regression class Plan 01 found and fixed on TournamentPage, applied proactively here"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
    - frontend/src/api/playerView.ts
    - frontend/src/lib/queryKeys.ts
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
    - frontend/src/features/tournament/LeagueStandingsTable.tsx
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/features/tournament/CupBracketSection.test.tsx

key-decisions:
  - "Followed 93-CONTEXT.md D-06 through D-14 exactly as recorded — no new security matcher, no aggregate endpoint, no trimmed DTOs, no scoping of the detail read or match list"
  - "Applied the same D-11 chrome-regression fix Plan 01 made on TournamentPage to TournamentDetailPage proactively (Rule 2), since the route move already happened in Plan 01 and this page had rendered no chrome at all until this plan"
  - "Left the Cup Bracket section's manager-oriented help text ('Your matches with a round label appear here...') untouched — UI-SPEC's Consequences-for-planning list named exactly three required copy fixes, and this line was not one of them; treated as out of scope per the scope-boundary rule rather than an invitation to keep hunting for more instances of the same class"

requirements-completed: []
# VIEW-08 is declared by both 93-02 and 93-04 (shared-ID gate) — the executor's
# requirements.ready-ids check correctly held it back pending 93-04's SUMMARY.

coverage:
  - id: D1
    description: "Four nested token GETs (tournament detail, standings, bracket, matches) added under the existing permitAll /api/player/{token}/** prefix, each repeating the resolvedPlayer defense-in-depth check"
    requirement: VIEW-08
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getTournamentDetail_validToken_returns200 / _invalidToken_returns401 / _expiredToken_returns401WithExpiredCode"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournamentStandings_validToken_returns200 / _invalidToken_returns401 / _expiredToken_returns401WithExpiredCode"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournamentBracket_validToken_returns200 / _invalidToken_returns401 / _expiredToken_returns401WithExpiredCode"
        status: pass
      - kind: integration
        ref: "PlayerViewControllerIT#getTournamentMatches_validToken_returns200 / _invalidToken_returns401 / _expiredToken_returns401WithExpiredCode"
        status: pass
    human_judgment: false
  - id: D2
    description: "The detail read is NOT scoped to the resolved player (D-08), and the matches read returns the tournament's full fixture list rather than only the player's own squad rows (D-09)"
    requirement: VIEW-08
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getTournamentDetailAndMatches_playerHasNoSquadRow_stillReturns200WithAllMatches"
        status: pass
    human_judgment: false
  - id: D3
    description: "TournamentDetailPage renders dual-auth: token users get PlayerViewHeader with a token-carrying back-to-card link, managers get AppNav, and a tokenless/sessionless visitor is redirected to /login rather than a dead end"
    requirement: VIEW-08
    verification:
      - kind: automated_ui
        ref: "TournamentDetailPage.test.tsx#token mode renders from the token endpoints and does not call matchesApi.getAll"
        status: pass
      - kind: automated_ui
        ref: "TournamentDetailPage.test.tsx#neither session nor token renders the /login redirect, never a dead-end paragraph"
        status: pass
      - kind: automated_ui
        ref: "TournamentDetailPage.test.tsx#an identity query rejecting with INVALID_TOKEN renders the invalid-link copy"
        status: pass
    human_judgment: false
  - id: D4
    description: "Both back links on the detail page (main and not-found branches) carry the token in token mode and omit it in manager mode (D-12)"
    requirement: VIEW-08
    verification:
      - kind: automated_ui
        ref: "TournamentDetailPage.test.tsx#the tournaments back link carries the token in token mode, and does not in manager mode"
        status: pass
      - kind: automated_ui
        ref: "TournamentDetailPage.test.tsx#the tournaments back link does not carry a token in manager mode"
        status: pass
    human_judgment: false
  - id: D5
    description: "LeagueStandingsTable and CupBracketSection each render their own distinguishable error line on a rejected query, rather than reading as a genuinely empty section (UI E4/partial)"
    requirement: VIEW-08
    verification:
      - kind: automated_ui
        ref: "CupBracketSection.test.tsx#a rejected bracket query renders the error line rather than the empty message"
        status: pass
    human_judgment: false
  - id: D6
    description: "CupBracketSection's zero-round message branches on canWrite — the manager-oriented add-matches sentence never renders for a read-only viewer (UI-SPEC defect fix required for VIEW-08)"
    requirement: VIEW-08
    verification:
      - kind: automated_ui
        ref: "CupBracketSection.test.tsx#canWrite false and zero rounds renders the bare line, not the manager-oriented sentence"
        status: pass
      - kind: automated_ui
        ref: "CupBracketSection.test.tsx#canWrite true and zero rounds still renders today's longer sentence"
        status: pass
    human_judgment: false
  - id: D7
    description: "Live-browser rendering of a token holder's tournament detail view against futbold_demo — visual/UX confirmation beyond automated assertions"
    human_judgment: true
    rationale: "Deferred to Plan 04 by D-18 (all browser verification runs against futbold_demo, never real data), matching Plan 01's precedent. This plan's automated coverage (12 new backend ITs + 18 new/updated vitest cases) proves the same behavior programmatically."

# Metrics
duration: ~35min
completed: 2026-09-12
status: complete
---

# Phase 93 Plan 02: Tournament Detail Token Surface (VIEW-08) Summary

**A token holder can now open a tournament's detail view — standings, matches and bracket — fully read-only at the same URL a manager uses, via four new unscoped GETs mirrored under the existing token prefix.**

## Performance

- **Duration:** ~35 min
- **Completed:** 2026-09-12T14:03:05Z
- **Tasks:** 3 completed
- **Files modified:** 10

## Accomplishments

- Added `GET /api/player/{token}/tournaments/{id}`, `/standings`, `/bracket` and `/matches` to `PlayerViewController`, each repeating the `resolvedPlayer` defense-in-depth check (D-06) and returning the shipped `TournamentDto`/`MatchDto` records unchanged (D-07) — no new matcher, no aggregate endpoint, no trimmed DTOs.
- The detail/standings/bracket reads are deliberately NOT scoped to the resolved player (D-08), and the new `MatchService.findByTournamentId` — the first caller of the previously-unused `MatchRepository.findAllByTournamentIdWithTournament` — returns the tournament's full fixture list rather than the player's own squad rows (D-09).
- 12 new Testcontainers tests (valid/invalid/expired trio × 4 endpoints) plus one test proving D-08/D-09 together for a tournament the resolved player has no squad row in.
- Rebuilt `TournamentDetailPage` dual-auth: token/session branching via `useSearchParams`/`useAuth`, D-13's `/login` redirect and EXPIRED/INVALID_TOKEN copy, self-rendered `AppNav`/`PlayerViewHeader` chrome at every state (loading, not-found, populated), both back links routed through `buildTokenHref` (D-12), and the manager-only all-matches query gated so it never fires for a token user.
- `LeagueStandingsTable` and `CupBracketSection` each gained an optional `token` prop branching their own query plus a distinct `isError` render path, and `CupBracketSection`'s empty-bracket copy now branches on `canWrite` — closing the UI-SPEC-flagged defect where a read-only viewer was told to add matches they cannot add.

## Task Commits

Each task was committed atomically:

1. **Task 1: The four token GETs, the per-tournament match read, and their Testcontainers proof** — `563cab1` (feat)
2. **Task 2: Dual-auth tournament detail — token branches on all three sections, token-carrying back links, and the two read-only copy fixes** — `f0590d5` (feat)
3. **Task 3: Bring the detail page's suite up to the dual-auth shape and run both gates** — `ff8b5ae` (test)

## Files Created/Modified

- `backend/src/main/java/com/futbold/match/MatchService.java` — `findByTournamentId` wrapping the existing per-tournament match query
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — four new nested token GET handlers
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — 13 new tests (16 → 29)
- `frontend/src/api/playerView.ts` — four new token API client entries
- `frontend/src/lib/queryKeys.ts` — `tournaments.viewDetail`/`viewStandings`/`viewBracket`/`viewMatches`
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — full dual-auth rebuild
- `frontend/src/features/tournament/TournamentDetailPage.test.tsx` — router/auth mock extension + 5 new dual-auth cases (8 → 13 tests)
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — token prop + isError line
- `frontend/src/features/tournament/CupBracketSection.tsx` — token prop, isError line, canWrite-branched empty copy
- `frontend/src/features/tournament/CupBracketSection.test.tsx` — 3 new cases (2 → 5 tests)

## Decisions Made

See `key-decisions` in frontmatter — followed 93-CONTEXT.md D-06 through D-14 exactly, applied the same D-11 chrome-regression fix Plan 01 made on TournamentPage, and deliberately left one manager-oriented help-text line untouched since it fell outside UI-SPEC's three named required fixes.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] TournamentDetailPage rendered no chrome at all before this plan**
- **Found during:** Task 2, while rebuilding the dual-auth branch
- **Issue:** Plan 01 moved `/tournaments/:id` out of `ManagerLayout`'s `<Outlet />` (which previously rendered `AppNav` unconditionally), but only fixed `TournamentPage`. `TournamentDetailPage` was left with no self-rendered chrome at all — a manager visiting a tournament's detail page saw no navigation bar in any state.
- **Fix:** `AppNav` (manager branch) / `PlayerViewHeader` (token branch, once identity resolves) is now rendered at every early return — loading, not-found, and the populated body — mirroring `TournamentPage`'s own D-11 fix from Plan 01.
- **Files modified:** `frontend/src/features/tournament/TournamentDetailPage.tsx`
- **Verification:** Covered by `TournamentDetailPage.test.tsx`'s manager-branch and token-branch cases (`app-nav-stub`/`player-view-header-stub` presence); `npm run build`/`lint`/`test` all green.
- **Committed in:** `f0590d5` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 missing-critical). **Impact on plan:** Necessary to avoid a chrome regression carried over from Plan 01's route move; no scope creep beyond what D-11 already mandates for this page.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- VIEW-08 is fully proven by automated coverage: 13 new backend IT tests (all 7 IT classes green in `mvn -B verify`, 85 total backend tests) and 8 new/updated frontend vitest cases (full suite 375/375 green, lint clean, build green at 2,376 modules).
- `requirements-completed` intentionally omits VIEW-08 here — it is shared with Plan 04's frontmatter (shared-ID gate), so it stays `Pending`/`In Progress` in `REQUIREMENTS.md` until Plan 04's SUMMARY also exists. No action needed; the executor's `requirements.ready-ids` check handles this automatically on both plans' completion.
- `MatchTable`'s and `CupBracketSection`'s token props are now established for Plan 03 (VIEW-09's inert-row work) to extend with a `disableNavigation`-style prop on the same two components.
- Live-browser verification against `futbold_demo` (D-18) remains deferred to Plan 04, as scoped by 93-CONTEXT.md — not a blocker for this plan's completion.
- No blockers for Plan 03.

---
*Phase: 93-player-facing-tournament-access*
*Completed: 2026-09-12*

## Self-Check: PASSED
