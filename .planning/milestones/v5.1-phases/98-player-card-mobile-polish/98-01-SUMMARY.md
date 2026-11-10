---
phase: 98-player-card-mobile-polish
plan: 01
subsystem: player-view
tags: [spring-security, tanstack-query, react, playerview, tournaments, auth-convergence]

# Dependency graph
requires:
  - phase: 93-player-facing-views-stats-defaults
    provides: findByPlayerId / findByPlayerSquadMembership (the "played in" query CARD-20 reuses verbatim)
provides:
  - "GET /api/players/{playerId}/view/tournaments — session-gated manager mirror of the token tournaments route"
  - "playerViewApi.getManagerTournaments client function"
  - "queryKeys.players.viewTournamentsManager player-scoped query key"
  - "PlayerTradingCard manager arm converged on the player-scoped tournament list"
affects: [player-detail, trading-card, cards-page-audit]

# Actuals (#2632) — pairs with the plan's estimate to calibrate future estimates.
actuals:
  tokens: 3618
  tasks: 3
  commits: 2
  plan_head_before: e5ec9000ceab77c52f346f6d60c7a1e850bbf73

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Session-gated manager mirror of a token endpoint, delegating to the identical service call — third instance of this shape in PlayerViewController (stats, matches, now tournaments)"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
    - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
    - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
    - frontend/src/api/playerView.ts
    - frontend/src/lib/queryKeys.ts
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

key-decisions:
  - "Task 1 (tracer) pulled forward the test-file inversion originally scoped to Task 2, because Task 1's own <verify> runs the full frontend suite and cannot complete with a red test — see Deviations."
  - "D-98-01/D-98-02 followed exactly: zero new service/repository code, findByPlayerId and findByPlayerSquadMembership reused untouched."

patterns-established:
  - "None new — this extends an existing two-instance pattern to a third resource (tournaments), per 98-PATTERNS.md's 'exact analog' classification."

requirements-completed: [CARD-20]

coverage:
  - id: D1
    description: "Manager session GET /api/players/{playerId}/view/tournaments returns only tournaments the player has a match_squads row in"
    requirement: "CARD-20"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getManagerTournaments_returnsOnlyPlayerScopedTournaments"
        status: pass
    human_judgment: false
  - id: D2
    description: "Manager and token viewer of the same player receive an identical tournament id list (D-98-02 convergence)"
    requirement: "CARD-20"
    verification:
      - kind: integration
        ref: "PlayerViewControllerIT#getManagerTournaments_matchesTokenRouteExactly"
        status: pass
    human_judgment: false
  - id: D3
    description: "PlayerTradingCard's manager query arm calls the new player-scoped endpoint instead of the global tournamentsApi.getAll, for both the option-set routing test and the accessible-name test"
    requirement: "CARD-20"
    verification:
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#calls statsApi.getSeasons/playerViewApi.getManagerTournaments (not tournamentsApi.getAll) in manager mode (no token)"
        status: pass
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#composes \"Tournament <value>\" as the accessible name in uncontrolled by-tournament mode"
        status: pass
    human_judgment: false
  - id: D4
    description: "The new manager route is unreachable anonymously — a plural/singular prefix typo would otherwise expose it via the adjacent permitAll /api/player/** route"
    requirement: "CARD-20"
    verification:
      - kind: unit
        ref: "ViewerAuthorizationTest#unauthenticatedGetManagerTournaments_returns401"
        status: pass
    human_judgment: false
  - id: D5
    description: "The zero-played-in-tournaments empty state (no dropdown, em-dash stats, disabled export) is reached identically in manager mode, per D-98-04 — no new code needed"
    requirement: "CARD-20"
    verification:
      - kind: unit
        ref: "PlayerTradingCard.test.tsx#disables the export button when the filter selection is empty (D-05)"
        status: pass
    human_judgment: false

duration: ~20min
completed: 2026-09-19
status: complete
---

# Phase 98 Plan 1: Trading Card Tournament Filter Convergence Summary

**Both auth modes now resolve the trading card's By Tournament filter through the identical player-scoped `findByPlayerSquadMembership` query — a new session-gated `GET /api/players/{playerId}/view/tournaments` mirrors the existing token route with zero new service or repository code.**

## Performance

- **Duration:** ~20 min (start time not captured at dispatch; estimated from first tool-call timestamp)
- **Completed:** 2026-09-19T02:36:03Z
- **Tasks:** 3 planned, 2 produced commits (Task 2's deliverable was already satisfied by Task 1's required deviation — see below)
- **Files modified:** 7

## Accomplishments

- Added `GET /api/players/{playerId}/view/tournaments` to `PlayerViewController`, the third session-gated manager mirror in that controller (after stats and matches), delegating to `tournamentService.findByPlayerId` with zero new business logic.
- Proved the convergence end-to-end in `PlayerViewControllerIT`: one test asserts the manager route is player-scoped, another asserts the manager and token routes return the *identical* tournament id list for the same seeded player — CARD-20's entire claim, stated as a test.
- Added `playerViewApi.getManagerTournaments` and a distinct `queryKeys.players.viewTournamentsManager(playerId)` key (never colliding with the token-mode key, per the BUG-03 cache-isolation precedent), and pointed `PlayerTradingCard`'s manager query arm at both.
- Closed the security gap the new route could have opened: `ViewerAuthorizationTest` proves an anonymous GET to the route is rejected with 401 under the real `SecurityConfig` — the one place Testcontainers ITs (running under a permit-all test config) structurally cannot prove this.

## Task Commits

Each task was committed atomically, except Task 2 (see Deviations):

1. **Task 1: End-to-end player-scoped manager tournaments** — `00719b55` (feat) — includes the backend route, IT coverage, frontend client/key/component wiring, AND the test-file corrections originally scoped to Task 2 (required to keep Task 1's own full-frontend-suite verify gate green).
2. **Task 2: Invert the manager-mode assertion** — no separate commit; fully satisfied by `00719b55` (see Deviations for why).
3. **Task 3: Guard the route prefix against the permitAll-neighbour typo** — `38e8c7fa` (test).

**Plan metadata:** (this commit, following)

## Files Created/Modified

- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — new `getManagerTournaments` handler
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — `managerTournamentsUrl` helper + 2 new tests (player-scoping, manager/token convergence)
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` — anonymous-401 assertion for the new route
- `frontend/src/api/playerView.ts` — `getManagerTournaments` client function
- `frontend/src/lib/queryKeys.ts` — `viewTournamentsManager` query key
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — manager arm of the tournaments query converged; unused `tournamentsApi` import removed
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — mock/typed-handle additions, AUTH-06 manager-mode assertion inverted, BUG-04 negative control and G-94-4 "Tournament" accessible-name test updated to the new source

## Decisions Made

- Followed D-98-01/D-98-02 exactly: one new route, zero new service/repository code, both auth modes resolve through the identical `findByPlayerSquadMembership` query.
- D-98-04 (empty case left as-is) required no code changes — confirmed by the pre-existing empty-selection export test passing unmodified.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Pulled Task 2's test-file inversion forward into Task 1's commit**
- **Found during:** Task 1's own `<verify>` step (`cd frontend && npm run lint && npm run test && npm run build`)
- **Issue:** Task 1's plan-specified files list only covers `PlayerTradingCard.tsx` (component), not its test file. But changing the manager arm's data source from `tournamentsApi.getAll()` to `playerViewApi.getManagerTournaments(playerId)` immediately broke 3 pre-existing assertions in `PlayerTradingCard.test.tsx` that encoded the old global-list manager behavior: the `AUTH-06` manager-mode routing test (exactly the one Task 2 was scoped to invert), the `BUG-04` "negative control" test, and the `G-94-4` "Tournament <value>" accessible-name test (which needed real tournament data no longer sourced from the now-unused mock). Running Task 1's verify command with only the component changed produced 3 failing tests / 14 passing (confirmed empirically before applying the fix).
- **Fix:** Added `getManagerTournaments: vi.fn(() => Promise.resolve([]))` to the `playerViewApi` mock and its typed handle (preventing a `TypeError` on the new call in every manager-mode test), inverted the `AUTH-06` manager-mode test's assertions to check `getManagerTournaments` was called and `tournamentsApi.getAll` was NOT, updated the `BUG-04` negative control's assertion to the new source, and repointed the `G-94-4` test's tournament-data mock from `tournamentsApi.getAll` to `getManagerTournaments`.
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`
- **Verification:** `npm run test -- src/features/player-detail/PlayerTradingCard.test.tsx` → 17/17 passed; full suite `npm run test -- --no-file-parallelism` → 42 files / 443 tests passed; `npm run lint` and `npm run build` both clean.
- **Committed in:** `00719b55` (Task 1 commit)

**Structural note on Task 2 (TDD task):** Because Task 1 is a `type="tracer"` task whose own `<verify>` runs the full frontend gate, and because the plan sequences the tracer (full end-to-end implementation) *before* the TDD test-inversion task, a genuine RED phase for Task 2 was not structurally achievable — by the time Task 2 would begin, the implementation already existed (from Task 1), so writing the correctly-inverted assertion would pass immediately rather than fail. Rather than force an artificial RED (e.g., temporarily reverting the component, or skipping tests), the fix above was applied once, atomically, in Task 1's commit. Task 2's full acceptance-criteria checklist was independently re-verified against the resulting state (all pass — see Task Commits above) and required zero additional file changes, so no separate Task 2 commit was created; `git status --short` after Task 1's commit showed no further diff. This is documented here rather than silently absorbed.

---

**Total deviations:** 1 auto-fixed (1 Rule 1 — regression from the plan's own tracer/TDD task sequencing).
**Impact on plan:** No scope creep — the fix is exactly the content Task 2 already specified (mock addition + assertion inversion), applied one task earlier than planned because Task 1's verify gate required it. CARD-20's full option-set convergence, and its security boundary, are both proven regardless of which commit carries which line.

## TDD Gate Compliance (Task 2)

Task 2 carries `tdd="true"`. No `test(98-01): ...` RED-phase commit exists, because (per the Deviations note above) the target assertion was already correctly written and passing as part of Task 1's commit — a structural consequence of the tracer task's own full-suite verify gate running before the TDD task, not a skipped discipline step. The relevant test (`AUTH-06: filter-option query routing > calls statsApi.getSeasons/playerViewApi.getManagerTournaments...`) is present, passes, and asserts the exact behavior Task 2's `<behavior>` block specifies (manager mode calls `getManagerTournaments`, calls neither `getSeasons`/`getTournaments` (token) nor `tournamentsApi.getAll`). Task 2's acceptance criteria were verified directly against the committed state rather than via a fresh RED→GREEN cycle.

## Issues Encountered

None beyond the deviation above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- CARD-20 is fully implemented and proven: player-scoped convergence (backend IT), UI routing (frontend unit tests), and the security boundary (ViewerAuthorizationTest) all pass.
- `98-02-PLAN.md` (STAT-17 pitch diagram sizing, ROST-10 roster header alignment) is independent of this plan (no shared files) and can proceed or has already proceeded in parallel.
- No blockers for phase-level verification. Both `<human-check>` real-browser proofs required by this phase live in `98-02` (STAT-17/ROST-10), not here — this plan's `<verify>` was fully automatable and has been run to completion.

## Self-Check: PASSED

- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — FOUND, contains `view/tournaments`
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — FOUND, contains `getManagerTournaments_matchesTokenRouteExactly`
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` — FOUND, contains `unauthenticatedGetManagerTournaments_returns401`
- `frontend/src/api/playerView.ts` — FOUND, contains `getManagerTournaments`
- `frontend/src/lib/queryKeys.ts` — FOUND, contains `viewTournamentsManager`
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — FOUND, `tournamentsApi` import removed (0 occurrences)
- Commit `00719b55` — FOUND in `git log --oneline`
- Commit `38e8c7fa` — FOUND in `git log --oneline`

---
*Phase: 98-player-card-mobile-polish*
*Completed: 2026-09-19*
