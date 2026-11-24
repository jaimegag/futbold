---
phase: 142-tournament-top-performers
plan: 02
subsystem: ui
tags: [react, tanstack-query, vitest, tournament, top-performers, token-view]

requires:
  - phase: 142-tournament-top-performers
    provides: "Plan 01's GET /api/player/{token}/tournaments/{id}/top-performers returning [{playerId, playerName, goals, assists}]"
  - phase: 105-top-performers
    provides: "TopPerformersTable and rankPlayers (the /stats cards)"
provides:
  - "TopPerformersTable variant prop ('stats' default, 'section' opt-in) and the TopPerformerRow narrow row type"
  - "Top Performers as the last section of /tournaments/:id for managers (/api/stats) and token holders (token endpoint)"
  - "playerViewApi.getTournamentTopPerformers and queryKeys.tournaments.viewTopPerformers"
affects: [142-03 real-browser fit check at 390px and 360px]

actuals:
  tokens: 8700
  tasks: 3
  commits: 3
plan_head_before: 700adcad4c9219d74a9dcd5a948c7eb801238dfc
plan_head_after: b613fed074453e2cf29f3db3e2433f1cfa8481b8
commits: 3

tech-stack:
  added: []
  patterns:
    - "Opt-in component variant whose default reproduces the existing render byte-for-byte (D-04)"
    - "Page query branches on isManager, never the raw ?token=, so the session wins (WR-01)"
    - "Silent but diagnosable failure: useEffect console.error keyed on the query error (WR-02 shape)"

key-files:
  created: []
  modified:
    - frontend/src/types/stats.ts
    - frontend/src/features/stats/TopPerformersTable.tsx
    - frontend/src/features/stats/TopPerformersTable.test.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx
    - frontend/src/api/playerView.ts
    - frontend/src/lib/queryKeys.ts

key-decisions:
  - "One ranking path: both modes feed rankPlayers TopPerformerRow rows as they are, no mapping layer and no client-side active filter (D-09, TOUR-09)"
  - "Manager mode reuses the /stats By Tournament query key and request for one id, so the cache entry is shared"
  - "The section is not part of the page's isLoading: pending and failed loads render nothing, and the empty copy is only ever shown after a successful empty load (D-05)"

patterns-established:
  - "Red-check a regression test by reverting the one change it pins (raw-token branch, unconditional empty guard) and confirming the expected failure"

requirements-completed: [TOUR-07, TOUR-08, TOUR-09, VIEW-19]

coverage:
  - id: D1
    description: "A manager opens a league tournament and sees Top Scorers and Top Assisters as the page's last section, from /api/stats scoped to that tournament, with the page's own h2 and no links"
    requirement: TOUR-07
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#TOUR-07/D-01: a manager sees Top Performers last on a league tournament, read from /api/stats scoped to it"
        status: pass
    human_judgment: false
  - id: D2
    description: "On a cup tournament the section follows the Cup Bracket and is last"
    requirement: TOUR-07
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#D-01: on a cup tournament the section follows the Cup Bracket and is last"
        status: pass
    human_judgment: false
  - id: D3
    description: "A token holder sees the same section from the token endpoint; a manager with a stray ?token= reads /api/stats and never the token endpoint"
    requirement: VIEW-19
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#VIEW-19/D-02: a token holder sees the same section last, read from the token endpoint"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#WR-01: a manager with a stray ?token= reads /api/stats, never the token endpoint"
        status: pass
    human_judgment: false
  - id: D4
    description: "No goals or assists after a successful load shows the h2 and 'No goals or assists recorded yet.' in both modes; pending and failed loads show nothing and a failure logs console.error"
    requirement: TOUR-08
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#TOUR-08/D-03: manager rows that are all zero show the heading and the empty copy, with no cards"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#D-05/UC-2: a failed token request renders nothing and logs console.error"
        status: pass
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentDetailPage.test.tsx#D-05/UC-1: while the query is pending nothing renders, and the page is not held back"
        status: pass
    human_judgment: false
  - id: D5
    description: "/stats keeps its DOM: the default variant hides on empty data, keeps mt-6, the mb-3 wrapper and the small uppercase heading"
    requirement: TOUR-07
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/TopPerformersTable.test.tsx#D-04/D-06: the default variant keeps the /stats DOM"
        status: pass
    human_judgment: false
  - id: D6
    description: "Cards fit 390px and 360px without overflow or clipped names on the real page (jsdom has no layout engine)"
    requirement: TOUR-07
    verification: []
    human_judgment: true
    rationale: "Layout and truncation cannot be observed in jsdom; Plan 03 owns the real-browser check"

duration: 4min
completed: 2026-11-24
status: complete
---

# Phase 142 Plan 02: Tournament Top Performers Page Section Summary

**The existing Top Scorers and Top Assisters cards now close `/tournaments/:id` for managers (from `/api/stats` scoped to the tournament) and for token holders (from Plan 01's endpoint), through one narrow `TopPerformerRow` type and an opt-in `variant="section"` that leaves `/stats` byte-identical**

## Performance

- **Duration:** about 4 min
- **Started:** 2026-11-24T15:11:50Z
- **Completed:** 2026-11-24T15:15:45Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- A manager sees the section last in both league and cup format, ranked by the unchanged `rankPlayers` (TOUR-07). Deactivated players are ranked because no client filter exists (TOUR-09).
- A token holder sees the same section in the same place from `playerViewApi.getTournamentTopPerformers`, and `statsApi.getAggregateStats` is never called in that mode (VIEW-19).
- A tournament with no goals or assists shows the empty box after a successful load in both modes (TOUR-08). A pending request shows nothing, and a failed one shows nothing and logs `Failed to load top performers:` (D-05).

## Task Commits

1. **Task 1: tracer, manager sees Top Performers last** - `f083baf0` (feat)
2. **Task 2: token holder from the token endpoint, session wins** - `714757c9` (feat)
3. **Task 3: D-05 error log, empty/loading/error coverage, /stats pins** - `b613fed0` (feat)

**Plan metadata:** committed with this SUMMARY (docs: complete plan)

## Red and green evidence

- **Task 1 RED:** `npm --prefix frontend run test -- src/features/tournament/TournamentDetailPage.test.tsx` ended `Tests  1 failed | 19 passed (20)`, TP1 failing with `Unable to find an accessible element with the role "heading" and name "Top Performers"`. **GREEN:** both files `Tests  47 passed (47)`, `npm run build` `built in 2.28s`, StatsPage.tsx `STATS_PAGE_UNCHANGED`. The tracer's `<verify>` was re-run end to end before Task 2 began.
- **Task 2 RED:** `Tests  1 failed | 21 passed (22)`, the token-holder test failing with `Unable to find role="heading" and name "Top Performers"` (TP3 already passed, as the plan predicted). **GREEN:** `Tests  22 passed (22)`.
- **Task 2 TP3 red-check:** with `queryKey`/`queryFn` temporarily branched on `!token` instead of `isManager`, `Tests  1 failed | 21 passed (22)`, failing `WR-01: a manager with a stray ?token= reads /api/stats, never the token endpoint`. After restoring the file, `Tests  22 passed (22)`.
- **Task 3 RED:** `Tests  2 failed | 58 passed (60)`, both `D-05/UC-2` tests failing with `expected "error" to be called with arguments` (no effect existed yet). **GREEN:** `Tests  60 passed (60)`.
- **Task 3 always-render red-check:** with the guard temporarily an unconditional `if (data.length === 0) return null;`, `Tests  2 failed | 58 passed (60)`: `D-03/D-06: the section variant renders the page heading and the empty box for []` and `TOUR-08/VIEW-19: a token holder on a tournament with no goals or assists sees the empty copy`. After the revert, `Tests  60 passed (60)`.
- **Full frontend gate:** `npm --prefix frontend run lint` exit 0; `npm --prefix frontend run test` `Test Files  53 passed (53)`, `Tests  718 passed (718)` (default parallelism, no flake, so no `--no-file-parallelism` re-run was needed); `npm --prefix frontend run build` `built in 2.23s`, no `error TS`.
- **Counts:** TournamentDetailPage.test.tsx 28 `it(`, TopPerformersTable.test.tsx 32, no existing `it(` removed or renamed (`0`), StatsPage.tsx unchanged against base `b1bca7d6`.

## Files Created/Modified

- `frontend/src/types/stats.ts` - `TopPerformerRow = Pick<AggregateStat, 'playerId' | 'playerName' | 'goals' | 'assists'>`
- `frontend/src/features/stats/TopPerformersTable.tsx` - `variant` prop, `cardsGrid` const, section branch with the page's `h2` in `space-y-3`, rows retyped to `TopPerformerRow`
- `frontend/src/features/stats/TopPerformersTable.test.tsx` - the `variant="section"` describe (5 tests)
- `frontend/src/features/tournament/TournamentDetailPage.tsx` - `topPerformersQuery`, the D-05 error effect, the section as the body's last child
- `frontend/src/features/tournament/TournamentDetailPage.test.tsx` - `@/api/stats` mock, handles, `makeAggregateRow`, the Phase 142 describe (9 tests)
- `frontend/src/api/playerView.ts` - `getTournamentTopPerformers(token, tournamentId)`
- `frontend/src/lib/queryKeys.ts` - `tournaments.viewTopPerformers`

## Decisions Made

- Passed rows to the cards untouched in both modes (D-09). The token endpoint's row order is not part of its contract, since `rankPlayers` orders ties itself.
- Placed the error effect on `topPerformersQuery.error` directly above the existing early returns, with the other hooks, so the rules of hooks hold (lint is green).

## Deviations from Plan

None - plan executed exactly as written. One note on the acceptance greps: `grep -c '/tournaments/${tournamentId}/top-performers' ...` prints 0 under BSD `grep` because `${` is read as a regex in BRE; `grep -cF` prints 1, so the criterion holds.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Threat Flags

None. No new endpoint or input beyond the URL token the page already reads. T-142-05 (query branches on `isManager`) is pinned by the red-checked WR-01 test. T-142-06 holds: the section has zero `<a>` elements in both modes, and names render as React text.

## Known Stubs

None.

## Next Phase Readiness

Ready for Plan 03: the real-browser check that the cards fit at 390px and 360px with no overflow, and the manager and token views against the running backend. jsdom proved placement, data flow, states and DOM only.

## Self-Check: PASSED

- Files modified all exist on disk (7 of 7 under `frontend/src/`), and `f083baf0`, `714757c9` and `b613fed0` are ancestors of HEAD.
- `commits: 3` measured from `git rev-list --count 700adcad..HEAD`.

---
*Phase: 142-tournament-top-performers*
*Completed: 2026-11-24*
