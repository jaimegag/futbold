---
phase: 109-pitch-view
plan: 02
subsystem: ui
tags: [react, tanstack-query, stats-filter, player-detail]

# Dependency graph
requires:
  - phase: 109-pitch-view (plan 01)
    provides: usePlayerStatsFilter's FilteredStatsState/filteredStateMessage/EMPTY_SELECTION_PROMPT and the page-level shared filter, Card and Pitch controlled from it
provides:
  - "StatsTab's optional placeholderMessage prop (D-11/D-12): dashes for the four totals plus a message in place of the Actual Positions bars"
  - "PlayerDetailPage's statsView, driving both layouts' Stats branch from filter.filteredState instead of the unfiltered statsQuery (D-04)"
  - "Proof that one filter selection drives Stats, Card and Pitch across view switches (D-01)"
affects: []

# Actuals (#2632)
actuals:
  tokens: 2985
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Placeholder-mode presentational prop: StatsTab takes an optional placeholderMessage rather than a second component, keeping one render path for both the filtered-ready and not-ready states"
    - "A JSX ternary branch that must literally read {statsView} (per the plan's interfaces contract and its grep-based acceptance check) wraps the variable in a Fragment (<>{statsView}</>) rather than a bare reference, since a bare {statsView} inside a parenthesized ternary branch parses as an object-literal shorthand, not a JSX expression container"

key-files:
  created: []
  modified:
    - frontend/src/features/player-view/StatsTab.tsx
    - frontend/src/features/player-view/StatsTab.test.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
    - frontend/src/features/player-detail/PlayerDetailPage.test.tsx

key-decisions:
  - "StatsTab's placeholder mode reads only data.player, never the unfiltered totals — the caller (PlayerDetailPage) always supplies statsQuery.data as the data prop in placeholder mode purely to satisfy the type and keep Preferred Positions available"
  - "The D-15 real-browser pass was not performed in this session (no browser tooling invoked) — recorded as pending end-of-phase UAT per the plan's own instruction, not claimed as passed"

patterns-established: []

requirements-completed: [VIEW-15, VIEW-12, VIEW-13, VIEW-14]

coverage:
  - id: D1
    description: "The Stats view on every player page renders from the same filtered StatsResponse the Card and Pitch use, showing the selected tournament's or season's totals instead of all-time; nothing selected shows dashes with a prompt; a filter change keeps the previous totals dimmed until new data arrives"
    requirement: "VIEW-15"
    verification:
      - kind: unit
        ref: "StatsTab.test.tsx#ST1: D-11 placeholder mode — dashes and the message replace the bars"
        status: pass
      - kind: unit
        ref: "StatsTab.test.tsx#ST2: VIEW-15 adjacency edge — a valid selection with no appearances shows real zeros, not dashes"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#S1: Stats shows the selected tournament's totals, not all-time"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#S2: D-11 nothing selected shows dashes and the season prompt, fires no season-filtered request"
        status: pass
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#S4: D-12 switching the filter keeps the previous Stats totals dimmed until new data arrives"
        status: pass
    human_judgment: false
  - id: D2
    description: "One filter selection drives Stats, Card and Pitch — switching views keeps the pick (D-01, SC-5)"
    requirement: "VIEW-15"
    verification:
      - kind: unit
        ref: "PlayerDetailPage.test.tsx#S3: By Season chosen on Card survives Stats, Pitch and back to Card"
        status: pass
    human_judgment: false
  - id: D3
    description: "VIEW-12/VIEW-13/VIEW-14 layout half: the 357px pitch footprint, 360/390px dot legibility and adjacency, absence of horizontal scroll, unchanged /stats and /cards, and the token/session-viewer layouts — proven only by a real browser, jsdom cannot observe layout (D-15)"
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine (CLAUDE.md 'UI Components'). The plan's Task 2 human-check queues this for end-of-phase UAT, harvested into 109-UAT.md; this session did not invoke browser tooling, so the pass is recorded as pending, not performed."
  - id: D4
    description: "The full CLAUDE.md frontend gate is green, exactly eight files changed across the whole phase (D-14: no UI-SPEC), and every shared-filter test of the phase has a recorded red run against the pre-phase page (D-15)"
    verification:
      - kind: other
        ref: "npm run lint && npm run test (46 files, 558 tests) && npm run build — all exit 0, first full run, no --no-file-parallelism rerun needed"
        status: pass
      - kind: other
        ref: "git diff --name-only d5c3880cfb8315ef3eb1b9ac450d99291022fefd -- frontend backend — lists exactly the eight phase files"
        status: pass
      - kind: other
        ref: "Page base restore (10 failed: P1,P2,P3,P5,P6,P7,S1,S2,S3,S4 / 7 passed) and StatsTab base restore (1 failed: ST1 / 4 passed), both against phase base d5c3880c, both restored to HEAD before continuing"
        status: pass
    human_judgment: false

duration: ~15min
completed: 2026-09-27
status: complete
---

# Phase 109 Plan 2: Stats On The Shared Filter Summary

**Stats now renders from the same filtered response Card and Pitch use — switching tournaments or seasons changes the totals and position bars everywhere, and one selection is proven to survive every view switch.**

## Performance

- **Duration:** ~15 min (session clock)
- **Started:** 2026-09-26T23:35:00-04:00 (approximate)
- **Completed:** 2026-09-26T23:49:21-04:00
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- `StatsTab` gained an optional `placeholderMessage` prop (D-11/D-12): with it set, the four totals show `—` and the message replaces the Actual Positions bars; without it, the component renders exactly as before. Preferred Positions is unaffected either way.
- `PlayerDetailPage` builds a `statsView` constant from the shared `usePlayerStatsFilter` state (109-01) instead of the page's own unfiltered `statsQuery` — the header, loading and error paths (`statsQuery`) are untouched, but both layouts' Stats branch (`{statsView}`) now shows the selected tournament's or season's totals (VIEW-15, D-04).
- Proved D-01: one filter selection (By Season, on Card) survives switching to Stats, to Pitch, and back to Card — the same combobox reads "By Season" throughout, and each view shows that selection's data (S3).
- Red-checked every shared-filter test of the whole phase (109-01 and 109-02 together) against the pre-phase page and StatsTab, restoring each target to HEAD before continuing — no leftover mutation state.
- Ran the full CLAUDE.md frontend gate (lint, 558 unit tests, build) green on the first attempt, and confirmed the whole phase touches exactly eight files.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end VIEW-15 tracer — Stats on the shared filter** - `3ffb1422` (feat)
2. **Task 2: D-01 persistence proof + phase-wide red-check + full gate** - `4abce3c8` (test)

**Plan metadata:** (this commit, docs)

## Files Created/Modified
- `frontend/src/features/player-view/StatsTab.tsx` - Added the optional `placeholderMessage` prop
- `frontend/src/features/player-view/StatsTab.test.tsx` - Added ST1 (placeholder mode) and ST2 (real-zero adjacency edge)
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` - Added `statsView`, wired into both layouts' Stats branch
- `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` - Added S1, S2, S3, S4 and the `SEASON_STATS` fixture

## Decisions Made
- Kept `StatsTab`'s placeholder branch reading only `data.player` (Preferred Positions), matching the plan's interfaces contract exactly — no new prop or component was needed for the not-ready states.
- Used `<>{statsView}</>` rather than a bare `statsView` reference in the ternary's final branch, so the source literally contains `{statsView}` (satisfying both the plan's interfaces spec and its grep-based acceptance criterion) while staying valid JSX — a bare `{statsView}` inside the surrounding parentheses would parse as an object-literal shorthand property, not a JSX expression.

## Deviations from Plan

None - plan executed exactly as written. (S2's arrangement text in the plan named only the tournament/season mocks; the `getStats` mockImplementation needed to reach the "await '100'" step before switching to By Season was inferred from the parallel Pitch-view test P6's identical arrangement pattern — not a deviation, since the plan's own S2 assertions and flow require it and P6 established the precedent within the same phase.)

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Known Stubs
None. Every path (ready, refreshing, empty-selection, loading, error) renders real filtered data or an explicit message.

## Red-First and Red-Check Evidence

**Task 1, red-first (before any production code):**
```
StatsTab.test.tsx: Tests  1 failed | 4 passed (5)
  × ST1: D-11: with placeholderMessage the four totals read —, ...
    TestingLibraryElementError: Unable to find an element with the text: —
```
```
PlayerDetailPage.test.tsx: Tests  3 failed | 13 passed (16)
  × S1: Stats shows the selected tournament's totals, not all-time (VIEW-15, SC-5, D-04)
  × S2: D-11: nothing selected shows — for every Stats total and the season prompt, ...
  × S4: D-12: switching the filter keeps the previous Stats totals visible and dimmed ...
    TestingLibraryElementError: Unable to find an element with the text: 100.
```
After implementation: StatsTab.test.tsx 5 passed, PlayerDetailPage.test.tsx 16 passed.

**Task 2, S3 added:** PlayerDetailPage.test.tsx 17 passed; StatsTab.test.tsx 5 passed (22 total).

**Task 2 red-checks (D-15), each restored to HEAD before the next:**

- **Page base restore** (`PlayerDetailPage.tsx` replaced with the phase-base commit `d5c3880c` version, test file at its final Task 2 state): `Tests  10 failed | 7 passed (17)` — failing P1, P2, P3, P5, P6, P7, S1, S2, S3, S4; passing the 6 pre-existing tests plus P4 (a property the base already had). S3 failed at the Stats step (`screen.getByRole('combobox')` throws — no filter row exists on the base page), not earlier, as required.
- **StatsTab base restore** (`StatsTab.tsx` replaced with the phase-base version): `Tests  1 failed | 4 passed (5)` — failing ST1 only; ST2 pins pre-existing real-zero behaviour by design.

`git diff --quiet HEAD -- frontend/src/features/player-detail/PlayerDetailPage.tsx frontend/src/features/player-view/StatsTab.tsx` exits 0 after both restores — no mutation or base-restore state was left behind.

## Frontend Gate (final run)

- `npm run lint` — exits 0, no errors.
- `npm run test` — 46 files, 558 tests, all passed on the first full run (no `--no-file-parallelism` rerun was needed).
- `npm run build` — `tsc -b && vite build` exits 0, no `error TS`.
- `git diff --name-only d5c3880cfb8315ef3eb1b9ac450d99291022fefd -- frontend backend` lists exactly the eight phase files: `PositionBreakdownTable.tsx`, `usePlayerStatsFilter.ts`, `PlayerPitchView.tsx`, `PlayerPitchView.test.tsx`, `PlayerDetailPage.tsx`, `PlayerDetailPage.test.tsx`, `StatsTab.tsx`, `StatsTab.test.tsx`.

## D-15 Real-Browser Pass

**Not performed in this session.** No browser tooling was invoked — per the plan's Task 2 instruction ("Do not start or restart dev servers and do not open a browser in this task"), the pass is queued as the Task 2 `<human-check>` for end-of-phase UAT, harvested into `109-UAT.md`. Recorded in `.planning/WINDOWS.md` (kind `unrun-verify`, phase 109) so it stays visible until that pass runs. Success criteria 1-5's layout half is proven only once that human-check passes; the logic half (filtering, persistence, placeholder states) is proven here in jsdom.

## Next Phase Readiness
- Phase 109 has no further plans. The remaining work is the end-of-phase D-15 real-browser pass (`/gsd-verify-work`), which this plan's Task 2 queued with full WHERE lines for the manager, token and session-viewer layouts at 360px, 390px and desktop, plus `/stats` and `/cards`.
- Per this plan's own `<output>` note: phase completion is not automatic. After the human-check passes, confirm the ROADMAP checkbox by hand (CLAUDE.md "Phase completion is NOT automatic"). No pending todo carries `resolves_phase: 109`.
- `/stats` and `/cards` are unchanged and their test suites stayed green throughout.

---
*Phase: 109-pitch-view*
*Completed: 2026-09-27*

## Self-Check: PASSED

- Both modified files under `key-files.modified` (plus their test files) confirmed present on disk.
- `git log --oneline -5` confirms commits `3ffb1422` and `4abce3c8` exist on `main`, following `e4df8d57` (109-01 plan-metadata commit).
- `git diff --name-only d5c3880cfb8315ef3eb1b9ac450d99291022fefd -- frontend backend` returns exactly the eight phase files.
- Re-ran `npm run lint`, `npm run test` (558 passed) and `npm run build` after all red-checks were restored — all exit 0.
