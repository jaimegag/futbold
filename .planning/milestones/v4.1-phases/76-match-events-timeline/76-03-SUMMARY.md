---
phase: 76-match-events-timeline
plan: 03
subsystem: ui
tags: [react, match-events, timeline, access-control, ux]

# Dependency graph
requires:
  - phase: 76-match-events-timeline
    plan: 02
    provides: "MatchEventTimeline component — the single read rendering, exporting sortEventsForTimeline and isOpponentGoal"
provides:
  - "MatchEventsSection — the wrapper that owns the timeline/grid mode toggle, its canWrite-gated button, and the D-07 dirty-discard confirm guard"
  - "MatchEventTable, now manager-edit-only: read-only branch deleted (D-14), optional onDirtyChange prop reporting local dirty state"
  - "MatchDetailPage now mounts MatchEventsSection instead of MatchEventTable directly — exactly one read rendering of match events exists in the app"
affects: [76-04-PLAN.md]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Mutually exclusive mode toggle owned by a thin wrapper component (mode state + effective-mode collapse formula `canWrite && mode === 'edit' ? 'edit' : 'timeline'`), rather than a tab switcher or dialog — first precedent in this codebase for a whole-section read/edit swap"
    - "Optional onDirtyChange callback prop passed a useState setter directly (referentially stable) so a child's local dirty state can be observed by a parent without restructuring the child's own state machine"

key-files:
  created:
    - frontend/src/features/match/MatchEventsSection.tsx
    - frontend/src/features/match/MatchEventsSection.test.tsx
  modified:
    - frontend/src/features/match/MatchEventTable.tsx
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchDetailPage.test.tsx

key-decisions:
  - "D-05/D-06/D-07/D-08/D-14 implemented exactly as specified in APPROVED-SKETCH.md and 76-CONTEXT.md — none re-opened or re-derived"
  - "MatchEventTable.tsx:214-255 (the verified range, not the earlier-draft 214-260) deleted verbatim; confirmed the next surviving line was the retained grid's own `return (`"
  - "MatchEventTable keeps its canWrite prop and returns null when false — defence in depth per project rule that a visibility prop may only ever remove capability, never grant it"

requirements-completed: [MATCH-08, MATCH-09]

# Metrics
duration: ~35min active work
completed: 2026-08-01
---

# Phase 76 Plan 03: Wire the Timeline into Match Detail Summary

**Wired `MatchEventTimeline` into `MatchDetailPage` behind a canWrite-gated "Edit events" toggle, deleted `MatchEventTable`'s read-only branch, and made the edit grid manager-only with a dirty-discard confirm guard protecting unsaved local edits.**

## Performance

- **Duration:** ~35 min active work
- **Tasks:** 3 (Task 1 component + grid slim-down, Task 2 page mount + test stubs, Task 3 test coverage)
- **Files created:** 2
- **Files modified:** 3

## Accomplishments

- `MatchEventsSection.tsx` created: owns `mode` (`'timeline' | 'edit'`, initialised to `'timeline'`
  for everyone — D-05, one code path including zero events) and `gridDirty` local state. Renders
  the `<h2>Match Events</h2>` row with a right-aligned, `canWrite`-gated text button (`variant="outline"
  size="sm"`, no icon) reading "Edit events" in timeline mode and "Back to timeline" in grid mode
  (D-08). Body is a single ternary between `MatchEventTimeline` and `MatchEventTable` — never both
  (D-06).
- MATCH-09 defence in depth: the effective mode is computed as `canWrite && mode === 'edit' ? 'edit'
  : 'timeline'`, so even a forced state change cannot mount the grid for a viewer. `canWrite` is
  taken as a prop (not `useCanWrite()` internally), matching every other child of
  `MatchDetailPage`.
- D-07 dirty-discard guard: leaving edit mode with `gridDirty` true raises `window.confirm` naming
  what is lost; declining leaves both `mode` and `gridDirty` untouched (grid stays mounted, edits
  intact); accepting switches to timeline and clears `gridDirty`. Entering edit mode never confirms.
  `setGridDirty` (the raw `useState` setter) is passed straight through as `onDirtyChange` — no
  wrapper closure, so the child's effect never re-fires spuriously.
- `MatchEventTable.tsx`: deleted the read-only viewer branch at the verified range **214-255**
  (verified before cutting — the next surviving line was the retained grid's own `return (`),
  replacing it with a `canWrite === false` guard that returns `null`. Added an optional
  `onDirtyChange?: (dirty: boolean) => void` prop reported via a `useEffect` keyed on `isDirty` and
  the callback; the existing dirty bookkeeping (`removeRow`, `updateRow`, `handleSave`'s success
  callback) is untouched. Save path, validation, `rowToRequest`, `useBulkReplaceEvents`, and every
  `PlayerSelect` call site are byte-identical (`git diff` confirms no touch to any of them).
  Net diff: 42 deletions / 19 insertions.
- `MatchDetailPage.tsx`: the Match Events `<section className="mt-6">` now mounts
  `<MatchEventsSection matchId squadPlayers allPlayers canWrite />` in place of the old `<h2>` +
  static description + `<MatchEventTable>` call; the import swapped from `MatchEventTable` to
  `MatchEventsSection`. The Player Stats section (`Goals and assists are auto-computed from events`
  ternary) is byte-identical — confirmed via `git diff -U0`.
- `MatchDetailPage.test.tsx`: retired the `./MatchEventTable` stub in favor of
  `./MatchEventsSection`, and added one new test proving the section renders for a read-only token
  viewer (`mockCanWrite = false`) — the starting point for MATCH-08's "a viewer sees the same facts"
  claim. All 7 pre-existing tests pass unmodified alongside the new one (8/8, 0 failures).
- `MatchEventsSection.test.tsx` created with 8 tests covering every behavior in the plan's
  `<behavior>` block: MATCH-09 viewer gating (no button, no grid, timeline present), D-05 manager
  default (timeline, no grid), D-06/D-08 exclusivity + label swap on click, and all three D-07
  `window.confirm` branches (clean/not-called, dirty+declined/grid-stays, dirty+accepted/returns-to-
  timeline) plus the manager-edit description copy's presence/absence across modes. Zero
  `toBeInTheDocument` usages — house `.toBeTruthy()`/`.toBeNull()` convention throughout.
- Frontend gate green: `npm run lint` (0 errors), `npm run build` (tsc + vite clean),
  `npx vitest run --no-file-parallelism` — **31 files / 259 tests**, 0 failures (baseline entering
  this plan: 30 files / 250 tests; this plan added 2 files / 9 tests net — 8 new
  `MatchEventsSection.test.tsx` tests plus 1 new `MatchDetailPage.test.tsx` test).
- `git diff --stat frontend/package.json frontend/package-lock.json` is empty — no package
  installs in this plan.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create MatchEventsSection and make MatchEventTable manager-edit-only** — `569bafb` (feat)
2. **Task 2: Mount the section on MatchDetailPage and repoint its test stubs** — `be96d48` (feat)
3. **Task 3: Prove the gating, the exclusivity and the dirty guard with tests** — `e9d9d1a` (test)

**Plan metadata:** (this commit, following SUMMARY.md)

## Files Created/Modified

- `frontend/src/features/match/MatchEventsSection.tsx` — new wrapper: mode state, canWrite-gated
  toggle button, D-07 confirm guard, mutually exclusive timeline/grid rendering (91 lines)
- `frontend/src/features/match/MatchEventsSection.test.tsx` — its test suite, 8 tests (124 lines)
- `frontend/src/features/match/MatchEventTable.tsx` — read-only branch deleted (D-14), gained
  `onDirtyChange` prop and its reporting effect, `canWrite` retained as defence in depth
- `frontend/src/features/match/MatchDetailPage.tsx` — mounts `MatchEventsSection` in place of
  `MatchEventTable`; h2/description text moved into the section component
- `frontend/src/features/match/MatchDetailPage.test.tsx` — stub repointed to `./MatchEventsSection`;
  one new viewer-facing test added

## Decisions Made

- Implemented D-05, D-06, D-07, D-08, D-14 exactly as locked in `APPROVED-SKETCH.md` and
  `76-CONTEXT.md` — none re-opened or re-derived.
- Deleted `MatchEventTable.tsx:214-255` verbatim (the verified range), not the earlier-draft
  214-260. Confirmed by reading the file before cutting that the next surviving statement was the
  retained grid's own `return (` — no working code lost, confirmed further by `npm run build`
  passing clean and the `Type</th>` header count dropping from 2 to exactly 1.
- Kept `MatchEventTable`'s `canWrite` prop after D-14 (Claude's Discretion note in 76-CONTEXT.md,
  recommended option) — it now returns `null` when `false`, unreachable in practice since
  `MatchEventsSection` never mounts the grid for a viewer, but present as defence in depth per the
  project rule that a visibility prop may only ever remove capability, never grant it.

## Deviations from Plan

None — plan executed exactly as written. No Rule 1/2/3 auto-fixes were needed; the build and lint
gates passed on the first pass for every task, and no existing test assertion was weakened or
deleted.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- `MatchEventsSection` is the single owner of the timeline/grid mode toggle; 76-04 (mobile edit-grid
  card stack + sticky action bar, D-13/D-15) can build on top of `MatchEventTable`'s existing
  desktop-only markup without touching the mode-switch logic in `MatchEventsSection`.
- Exactly one read rendering of match events exists in the app (`MatchEventTimeline`), and exactly
  one edit surface (`MatchEventTable`, now manager-edit-only) — the D-14 goal that motivated this
  plan is fully closed.
- Frontend gate green throughout: lint 0 errors, build clean, 31 files / 259 tests (up from
  30/250), 0 failures.

---
*Phase: 76-match-events-timeline*
*Completed: 2026-08-01*

## Self-Check: PASSED

- FOUND: `frontend/src/features/match/MatchEventsSection.tsx`
- FOUND: `frontend/src/features/match/MatchEventsSection.test.tsx`
- FOUND commit `569bafb` (Task 1)
- FOUND commit `be96d48` (Task 2)
- FOUND commit `e9d9d1a` (Task 3)
- `grep -c '<th className="py-2 pr-3 text-left font-medium w-36">Type</th>' frontend/src/features/match/MatchEventTable.tsx` = 1 (confirmed)
- `git diff --stat frontend/package.json frontend/package-lock.json` confirmed empty
