---
phase: 109-pitch-view
plan: 01
subsystem: ui
tags: [react, tanstack-query, pitch-view, stats-filter, player-detail]

# Dependency graph
requires:
  - phase: 90-stats-pitch-view
    provides: PositionBreakdownTable's PitchView (coordinates, group colours, DOT_ALPHA, STAT-17 phone sizing) — extracted, not reimplemented
  - phase: 98-position-stat-refinements
    provides: viewport-gated phone pitch sizing (STAT-17, PHONE_PITCH_SIZING/phonePitchSizing)
provides:
  - "PositionPitchCard and ValueModeToggle exported from PositionBreakdownTable.tsx (D-09)"
  - "usePlayerStatsFilter: the page-level shared filter hook, the fourth consumer of useStatsFilterDefaults"
  - "PlayerPitchView: the Pitch view component with its own states (ready, no-minutes, empty-selection, loading, error)"
  - "PlayerDetailPage wired to a three-way Stats/Card/Pitch toggle with one page-level filter row"
affects: [109-02-stats-on-shared-filter]

# Actuals (#2632)
actuals:
  tokens: 12976
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Page-level filter lift: PlayerDetailPage owns usePlayerStatsFilter and drives Card (controlled props), Pitch and (in 109-02) Stats from one selection"
    - "Same-player-guarded placeholderData: TanStack's plain keepPreviousData is unsafe when a route change keeps the page mounted across a player switch — guard on previousData.player.id === playerId"
    - "Component extraction with a showName flag rather than a fork: PositionPitchCard/ValueModeToggle serve both /stats (showName=true) and the player page (showName=false) from one implementation"

key-files:
  created:
    - frontend/src/features/player-detail/usePlayerStatsFilter.ts
    - frontend/src/features/player-detail/PlayerPitchView.tsx
    - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx

key-decisions:
  - "D-09 extraction is byte-preserving: PositionPitchCard/ValueModeToggle are PitchView's existing JSX and computation moved verbatim, not rewritten — proven by PositionBreakdownTable.test.tsx's unedited 16 tests staying green"
  - "The shared filter reuses the card's exact cardStats cache key so Card and Pitch (and, in 109-02, Stats) share one fetch per selection instead of issuing duplicate requests"
  - "placeholderData is guarded on player.id, not TanStack's plain keepPreviousData, because an in-app route change keeps PlayerDetailPage mounted across a player switch — an unguarded placeholder would leak the previous player's pitch (P7, M3a red-check)"
  - "The %/% + min switch (D-08) lives inside PlayerPitchView's own local state, not the shared filter — it is view-local UI, not a filter selection"

patterns-established:
  - "Deferring a plan-specified test helper (chooseFilter) to the task that first uses it, rather than the task that names it, to keep lint clean at every intermediate commit — documented below as a deviation"

requirements-completed: [VIEW-12, VIEW-13, VIEW-14]

coverage:
  - id: D1
    description: "Every player page (manager, session-viewer, token) shows a Stats/Card/Pitch toggle; Pitch renders that player's position minutes on the /stats pitch graphic at card width, with the summary line and no name line"
    requirement: "VIEW-12"
    verification:
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#P1: token layout — Pitch shows the player's position minutes for the manager-flagged tournament, from the token endpoint"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#P2: manager layout — the filter opens on the manager-flagged tournament and Pitch reads the session endpoints"
        status: pass
      - kind: unit
        ref: "PlayerPitchView.test.tsx#C1-C9"
        status: pass
    human_judgment: true
    rationale: "The 357px footprint, 360/390px legibility and no-horizontal-scroll claims (D-06, D-15) are layout facts jsdom cannot observe — deferred to 109-02's real-browser pass per the plan's own verification section."
  - id: D2
    description: "One page-level filter (By Tournament / By Season / All Time) opens on the manager-flagged active tournament, falls back to All Time when empty, and drives the Card and the Pitch through one shared cache key"
    requirement: "VIEW-13"
    verification:
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#P1, P2 (active-flagged tournament default), P3, P6 (empty-selection fallback)"
        status: pass
      - kind: unit
        ref: "usePlayerStatsFilter.ts cardStats key grep — one shared cache key"
        status: pass
    human_judgment: false
  - id: D3
    description: "A token viewer changes the filter on Pitch without ever touching a session or squad-wide endpoint (SC-3); a no-session/no-token visitor sees the access message and triggers no request"
    requirement: "VIEW-13"
    verification:
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#P3 (token-only routing), P4 (no-session/no-token gate)"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx M1 red-check (token routing forced to manager endpoints fails P1/P3), M2 red-check (auth/presence gate removed fails P4)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Zero position minutes for a valid selection shows an explicit muted message in place of the pitch; nothing-selected is a distinct prompt; a filter change keeps the previous pitch, dimmed, until new data arrives"
    requirement: "VIEW-14"
    verification:
      - kind: unit
        ref: "PlayerPitchView.test.tsx#C3, C4 (no-minutes), C5 (empty-selection prompt), C6 (dimming)"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#P5 (keep-previous dimming), P6 (empty-selection prompt), P7 (player-switch placeholder guard)"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx M3a/M3b red-checks (unguarded placeholder fails P7, no placeholder fails P5)"
        status: pass
    human_judgment: false
  - id: D5
    description: "/stats and /cards are unchanged, and the full CLAUDE.md frontend gate (lint, unit tests, build) is green"
    verification:
      - kind: unit
        ref: "PositionBreakdownTable.test.tsx (16 tests, unedited), StatsPage.test.tsx (10), CardsPage.test.tsx (10), PlayerTradingCard.test.tsx (26) — all green, none of the four test files edited"
        status: pass
      - kind: other
        ref: "npm run lint && npm run test && npm run build — all exit 0 (46 files, 552 tests)"
        status: pass
    human_judgment: false

duration: 55min
completed: 2026-09-26
status: complete
---

# Phase 109 Plan 1: Pitch View Foundation Summary

**A page-level shared filter now drives a Stats/Card/Pitch toggle on every player page, with Pitch rendering the player's own position minutes on the extracted /stats pitch card at trading-card width.**

## Performance

- **Duration:** 55 min
- **Started:** 2026-09-26T23:19:00Z
- **Completed:** 2026-09-26T23:55:00Z (approximate — session clock)
- **Tasks:** 3
- **Files modified:** 6 (3 created, 3 modified)

## Accomplishments
- Extracted `PositionPitchCard` and `ValueModeToggle` from `/stats`'s `PitchView` as a pure, byte-preserving refactor (D-09) — `/stats`'s own 16-test file stayed unedited and green throughout.
- Built `usePlayerStatsFilter`, the page-level shared filter that seeds token-vs-session option queries, reuses the card's exact `cardStats` cache key, and derives an explicit `FilteredStatsState` (loading / error / empty-selection / ready) instead of leaving those cases implicit.
- Built `PlayerPitchView` with its full state surface: the %/% + min switch (D-08), the D-10 no-minutes message, the D-11 nothing-selected prompt, and D-12 keep-previous dimming.
- Wired `PlayerDetailPage` to a three-way Stats/Card/Pitch toggle (Card still default, D-13) with one filter row rendered once under the toggle in both the manager and token layouts, driving the controlled `PlayerTradingCard` and the new `PlayerPitchView` from the same selection.
- Guarded the player-switch placeholder on `player.id` rather than TanStack's plain `keepPreviousData`, closing a real cross-player data leak an in-app route change could otherwise cause.

## Task Commits

Each task was committed atomically:

1. **Task 1: Tracer — page-owned filter drives Card and Pitch through one shared cache key** - `dc51773a` (feat)
2. **Task 2: Pitch view states and controls** - `6aa3e5f2` (feat)
3. **Task 3: Page-level guards** - `8f01c6fe` (test)

**Plan metadata:** (this commit, docs)

_Note: Task 1 is `type="tracer"` and Task 2 is `tdd="true"` — both carried their own internal red-first proof inside a single commit per the plan's task boundaries, not a separate RED/GREEN/REFACTOR commit sequence (this plan's frontmatter is `type: execute`, not `type: tdd`)._

## Files Created/Modified
- `frontend/src/features/stats/PositionBreakdownTable.tsx` - Exports `PositionPitchCard`, `ValueModeToggle` and `ValueMode`; `/stats` markup unchanged
- `frontend/src/features/player-detail/usePlayerStatsFilter.ts` - New: the page-level shared filter hook
- `frontend/src/features/player-detail/PlayerPitchView.tsx` - New: the Pitch view component
- `frontend/src/features/player-detail/PlayerPitchView.test.tsx` - New: component tests C1-C9
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` - Three-way toggle, page-level filter row, controlled card, Pitch branch
- `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` - Tests P1-P7, harness additions (fixtures, `clickTab`/`chooseFilter`/`rerenderPage`, mutable `mockId`)

## Decisions Made
- Deferred defining the `chooseFilter` test helper from Task 1 (where the plan named it) to Task 3 (where it is first used) — see Deviations below.
- Kept the %/% + min switch as `PlayerPitchView`'s own local `useState`, not part of the shared filter, since it is view-local presentation, not a filter selection that Card or Stats also need.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Deferred the `chooseFilter` test helper's definition from Task 1 to Task 3**
- **Found during:** Task 1, running `npm run lint` after the tracer's red-first proof and implementation
- **Issue:** The plan's Task 1 step 1 named both `clickTab` and `chooseFilter` as helpers to add. `chooseFilter` has no caller until Task 3's P3/P5/P6 — defining it in Task 1 tripped `@typescript-eslint/no-unused-vars` (`'chooseFilter' is defined but never used`), which the plan's own Task 1 verify step requires to be lint-clean (0 errors).
- **Fix:** Defined `clickTab` in Task 1 (used immediately by P1) and moved `chooseFilter`'s definition into Task 3, alongside the tests that call it.
- **Files modified:** `frontend/src/features/player-detail/PlayerDetailPage.test.tsx`
- **Verification:** `npm run lint` exits 0 at the end of both Task 1 and Task 3.
- **Committed in:** `dc51773a` (Task 1, without `chooseFilter`), `8f01c6fe` (Task 3, adds `chooseFilter`)

---

**Total deviations:** 1 auto-fixed (1 blocking — unused-var lint gate)
**Impact on plan:** Cosmetic only — no behavior, coverage or test-count change from what the plan specified; both helpers exist with identical bodies to what the plan described, just introduced one task later for the one that had no earlier caller.

## Red-First and Red-Check Evidence

**Task 1 tracer, red-first (before any production code):**
```
✓ token layout: lands on Card view by default, not Stats
✓ manager layout: also lands on Card view by default
✓ clicking the Stats toggle switches the active view to Stats
✓ Match History is collapsed by default and expands/collapses inline without hiding the view
✓ shows an error message in the Match History section when the history query fails
✓ token layout: the player name is the page's only h1 (VIEW-10, D-02)
× P1: token layout — Pitch shows the player's position minutes for the manager-flagged tournament, from the token endpoint (VIEW-12, VIEW-13, D-01, D-03, D-05, D-13)
  AssertionError: expected [ 'Stats', 'Card' ] to deeply equal [ 'Stats', 'Card', 'Pitch' ]
Tests  1 failed | 6 passed (7)
```
After implementation: all 7 pass.

**Task 2, red-first against Task 1's tracer component:**
```
Tests  4 failed | 5 passed (9)
```
Failing: C2 (no %/% + min switch existed), C3 and C4 (`Unable to find an element with the text: No position minutes for this selection.` — the tracer always rendered the pitch), C6 (`expected null not to be null` — no dimming wrapper existed). Passing unmodified: C1, C5, C7, C8, C9. After implementation: all 9 pass.

**Task 3 red-checks (D-15), each restored to HEAD before the next:**

- **Base restore** (`PlayerDetailPage.tsx` replaced with the phase-base commit `d5c3880c` version, test file unchanged): `Tests  6 failed | 7 passed (13)` — failing P1, P2, P3, P5, P6, P7; passing the 6 pre-existing tests plus P4 (a property the base already had — no session/no token already showed the access message and fired no extra request).
- **M1** (token routing forced to `undefined` in `usePlayerStatsFilter.ts`): `Tests  4 failed | 9 passed (13)` — failing P1, P3, P5, P6. P1 and P3 are the mutation's intended targets; P5 and P6 are collateral because they are also token-layout tests and the mutation routes every query onto the manager/session endpoints regardless of the actual token.
- **M2** (both option queries' `enabled` forced to `true` unconditionally): `Tests  1 failed | 12 passed (13)` — failing P4 only, exactly as planned.
- **M3a** (`placeholderData` replaced with TanStack's plain `keepPreviousData`, dropping the same-player guard): `Tests  1 failed | 12 passed (13)` — failing P7 only, exactly as planned.
- **M3b** (`placeholderData` removed entirely): `Tests  1 failed | 12 passed (13)` — failing P5 only, exactly as planned.

`git diff --quiet HEAD -- frontend/src/features/player-detail/PlayerDetailPage.tsx frontend/src/features/player-detail/usePlayerStatsFilter.ts` exits 0 after every restore — no mutation or base-restore state was left behind.

## Frontend Gate (final run)

- `npm run lint` — exits 0, no errors.
- `npm run test` — 46 files, 552 tests, all passed on the first full run (no `--no-file-parallelism` rerun was needed).
- `npm run build` — `tsc -b && vite build` exits 0, no `error TS`.
- `git diff --name-only d5c3880cfb8315ef3eb1b9ac450d99291022fefd -- frontend backend` lists exactly this plan's six files.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Known Stubs
None. Every path (ready, no-minutes, empty-selection, loading, error, refreshing) renders real data or an explicit message; nothing is hardcoded to an empty placeholder.

## Next Phase Readiness
- 109-02 can build directly on `usePlayerStatsFilter`'s `filteredState` to move `StatsTab` onto the same shared filter (VIEW-15, D-04) and add the real-browser pass at 360/390px and desktop width (D-15) that this plan's jsdom-only proof deliberately deferred.
- No blockers. `/stats` and `/cards` are unchanged and their test suites stayed green throughout, so 109-02 starts from a clean baseline.

---
*Phase: 109-pitch-view*
*Completed: 2026-09-26*

## Self-Check: PASSED

- All six `files_modified` paths confirmed present on disk with `[ -f ]`.
- `git log --oneline -5` confirms commits `dc51773a`, `6aa3e5f2`, `8f01c6fe` exist on `main`, following `eda46ca9` (phase execution-start commit).
- `git diff --name-only d5c3880cfb8315ef3eb1b9ac450d99291022fefd -- frontend backend` returns exactly the six planned files.
- Re-ran `npm run lint`, `npm run test` (552 passed) and `npm run build` after all red-checks were restored — all exit 0.
