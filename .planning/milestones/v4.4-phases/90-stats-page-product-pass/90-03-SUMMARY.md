---
phase: 90-stats-page-product-pass
plan: 03
subsystem: ui
tags: [react, stats, position-view, pitch-diagram, segmented-control, tailwind]

# Dependency graph
requires:
  - phase: 90-01
    provides: "The BrandTable + card-stack architecture and the D-12 negative-structural-assertion test form, proven end-to-end on AggregateStatsTable"
  - phase: 90-02
    provides: "BRAND_ACCENT_ACTIVE_CLASS in brand-table.tsx, the maroon accent's home outside table-header contexts"
provides:
  - "PositionBreakdownTable renders a heat matrix (restyled onto app-light chrome) or a per-player pitch diagram, switched by a segmented control, with a second %/% + min value toggle"
  - "PITCH coordinate map (Record<Position, readonly [number, number]>) covering the full 14-code position vocabulary, type-bound so vocabulary drift fails npm run build"
  - "The D-12 negative-structural-assertion test form applied to a fourth component (pitch card player name)"
affects: [90-04]

# Actuals (#2632)
actuals:
  tokens: 4743
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Hand-rolled segmented control over local useState (view: matrix/pitch, value: pct/pct-min) — no shadcn Tabs, per UI-SPEC"
    - "Pitch diagram: absolutely-positioned dots over an aspect-[3/4] box, sized/coloured by the same per-row scale as the matrix"
    - "Membership-check-before-lookup pattern (isPitchPosition) guards a payload-supplied string used to index a typed Record, degrading to matrix-only instead of throwing"

key-files:
  created:
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx

key-decisions:
  - "The per-row colour denominator (Math.max(0, ...Object.values(pctByPos))) is byte-preserved from production — the [^stat11] amendment's surviving encoding, not the superseded D-01 remedy that would have divided by a fixed 100."
  - "Zero cells stay '0%' on a blank background in both value modes — the sketch's muted em-dash treatment is explicitly not adopted, per UI-SPEC's locked resolution."
  - "Pitch-dot label uses the app foreground token (text-foreground), not white, because the fill alpha now varies with the per-row scale rather than the whole dot's opacity (this plan's documented divergence from sketch 009)."
  - "PITCH is typed Record<Position, readonly [number, number]> so removing or renaming any of the 14 keys fails npm run build with error TS2741 — confirmed empirically on a scratch copy, then restored, rather than assumed."

requirements-completed: [STAT-11, STAT-13, STAT-14]

coverage:
  - id: D1
    description: "Matrix restyled onto app-light chrome (rounded-lg/border/bg-white, scroller scoped to its own container) with a Matrix/Pitch segmented control and a %/% + min segmented control, both using BRAND_ACCENT_ACTIVE_CLASS for the active state"
    requirement: "STAT-11"
    verification:
      - kind: unit
        ref: "src/features/stats/PositionBreakdownTable.test.tsx#renders the literal 0% with no background for a zero cell in both value modes"
        status: pass
      - kind: other
        ref: "grep -rn '8b1c1c|fdecec' frontend/src/features/stats/ (prints nothing)"
        status: pass
      - kind: other
        ref: "cd frontend && npm run build (2,375 modules, no error TS)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The per-row colour scale is unchanged — opacity denominator is the player's own row maximum, not a fixed 100 (the [^stat11] amendment's surviving encoding)"
    requirement: "STAT-11"
    verification:
      - kind: unit
        ref: "src/features/stats/PositionBreakdownTable.test.tsx#renders the same background alpha for two players with different top shares, proving the per-row (not fixed-100) denominator"
        status: pass
    human_judgment: false
  - id: D3
    description: "Pitch diagram: one labelled-dot card per player, on the same per-row scale as the matrix, covering the full 14-code position vocabulary via a type-bound PITCH coordinate map"
    requirement: "STAT-11"
    verification:
      - kind: other
        ref: "cd frontend && npm run build after deleting a PITCH key on a scratch copy — confirmed error TS2741, then restored"
        status: pass
      - kind: unit
        ref: "src/features/stats/PositionBreakdownTable.test.tsx#renders the pitch card player-name element as a non-flex, non-button DIV (D-12)"
        status: pass
    human_judgment: false
  - id: D4
    description: "An unmapped position code (not a key of PITCH) is skipped by a membership check before coordinate lookup, degrading to matrix-only instead of crashing the page (T-90-06); an empty or zero-minute row clamps the divisor to 1 so no NaN reaches a style attribute (T-90-07)"
    requirement: "STAT-11"
    verification:
      - kind: unit
        ref: "src/features/stats/PositionBreakdownTable.test.tsx#renders an unmapped position code as a matrix column and degrades safely in the pitch view"
        status: pass
    human_judgment: false
  - id: D5
    description: "PositionBreakdownTable does not adopt BrandTable — it carries the app-light surface/border/radius tokens directly, per D-07/STAT-13's per-component table route"
    requirement: "STAT-13"
    verification:
      - kind: other
        ref: "grep -c 'BrandTable' frontend/src/features/stats/PositionBreakdownTable.tsx (0 — no import, no adoption)"
        status: pass
    human_judgment: false
  - id: D6
    description: "Real phone-width layout of the matrix (still horizontally scrolling) and the pitch diagram (clean 2-column grid, no page overflow) at ~390px/~360px"
    requirement: "STAT-14"
    verification: []
    human_judgment: true
    rationale: "jsdom cannot observe overflow/reflow. Per the plan's own must_haves.truths, every phone-width claim about either view is explicitly deferred to plan 90-04's live-browser check; no vitest assertion here is cited as phone-width evidence."

duration: 50min
completed: 2026-09-05
status: complete
---

# Phase 90 Plan 03: PositionBreakdownTable Matrix Restyle + Pitch Diagram Summary

**PositionBreakdownTable now renders a heat matrix (restyled onto app-light chrome) or a per-player pitch diagram, switched by a segmented control, with a second `%`/`% + min` value toggle — both views on the same unchanged per-row colour scale.**

## Performance

- **Duration:** ~50 min
- **Started:** 2026-09-05T08:00:00Z (approx)
- **Completed:** 2026-09-05T08:55:00Z (approx)
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- The matrix keeps its exact per-row encoding (`Math.max(0, ...Object.values(pctByPos))` divisor, `Math.round(10 + (pct / maxPct) * 60)` opacity formula, `rgba(239, 68, 68, …)` inline ramp) byte-preserved from production, now wrapped in `rounded-lg border bg-white overflow-hidden` chrome with its horizontal scroller scoped to its own container.
- Two hand-rolled segmented controls (`Matrix`/`Pitch`, `%`/`% + min`) render beside the section heading, both importing `BRAND_ACCENT_ACTIVE_CLASS` from `brand-table.tsx` for the active state — no hex literal anywhere in `frontend/src/features/stats/`, and no shadcn `Tabs` import.
- A new `PitchView` renders one labelled-dot card per player: a `PITCH` coordinate map typed `Record<Position, readonly [number, number]>` covers the full 14-code vocabulary, dot size/alpha/font-size follow the sketch's exact per-row formulas, and the label sits in the app foreground colour (not white) per this plan's documented fill-colour divergence.
- An unmapped position code is skipped via an `isPitchPosition` membership guard before the coordinate lookup — the matrix still renders its column, the pitch view degrades safely with no throw and no `NaN`.
- The `% + min` mode adds a minutes line beneath non-zero matrix cells and reports minutes in the pitch meta line and dot sub-label; zero cells stay `0%` on a blank background in both modes, unchanged from production per the UI-SPEC's locked resolution of the sketch's em-dash proposal.
- `PositionBreakdownTable.test.tsx` (4 tests, 102 lines vs. the component's 266) pins the zero-cell copy, the per-row-scale discriminator (confirmed to go red under a temporarily-edited fixed-100 divisor), the D-12 pitch-name negative structural assertion, and unmapped-code safety.
- Full frontend gate green throughout: `lint` clean, `test -- --no-file-parallelism` 37 files / 336 tests, `build` 2,375 modules with no `error TS`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Restyle the matrix onto app-light chrome and add both segmented controls, with the % / % + min cell value** - `dc5efdc` (feat)
2. **Task 2: Add the pitch diagram view — the phone answer** - `7aa9842` (feat)
3. **Task 3: Create PositionBreakdownTable.test.tsx** - `0397769` (test)

## Files Created/Modified

- `frontend/src/features/stats/PositionBreakdownTable.tsx` — rewritten: app-light matrix chrome, two segmented controls, `%`/`% + min` cell modes, new `PitchView` component and `PITCH` coordinate map
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` — new file, 4 tests covering the zero-cell copy, per-row-scale discrimination, D-12 pitch-name assertion, and unmapped-code safety

## Decisions Made

- The per-row denominator is byte-preserved exactly as production had it — this is the `[^stat11]` amendment's surviving encoding, and Test B is written specifically to go red if it is ever "fixed" back to a fixed-100 global scale (confirmed empirically: 0.4 vs the expected 0.7 under the superseded formula, then restored).
- Pitch-dot label colour uses the app foreground token rather than white, because the divergence from sketch 009 (fill alpha varies per-dot rather than whole-element opacity) makes a white label unreadable at low alpha — see this plan's own "Two documented divergences" section.
- `PITCH`'s type annotation is the sole drift guard for the 14-code vocabulary — no separate guard script was written, since `Record<Position, readonly [number, number]>` already fails `npm run build` on any missing key (confirmed via a scratch-copy deletion producing `error TS2741`, then restored).
- Section heading rounds to `text-sm font-bold text-muted-foreground uppercase tracking-wide`, byte-identical to `TopPerformersTable.tsx`'s `SECTION_HEADING_CLASS`, with `mb-3` moved onto the wrapping header row per the plan's resolved UI-SPEC weight-scale.

## Deviations from Plan

None - plan executed exactly as written. All acceptance criteria and verify commands passed on first implementation; no auto-fixes were needed beyond the plan's own scratch-copy confirmation steps (deleting a PITCH key, editing the divisor to a fixed 100), both of which were explicitly requested by the plan itself and both restored immediately after confirming the expected failure.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `PositionBreakdownTable`'s matrix and pitch views are both implemented and green (lint/test/build), on the unchanged per-row encoding, with the maroon accent's one definition and no `BrandTable` adoption per D-07.
- STAT-11 is fully delivered by this plan (single-plan requirement, no sibling blockers). STAT-13/STAT-14 stay `Pending` until plan 90-04 also finishes, per the shared-ID gate (#2388).
- This plan's phone-width claims (matrix still scrolling horizontally, pitch laying out as a clean 2-column grid at 390px) are explicitly deferred to plan 90-04's live-browser check (STAT-14) — no vitest assertion here is cited as phone-width evidence, per the plan's own prohibition.

---
*Phase: 90-stats-page-product-pass*
*Completed: 2026-09-05*

## Self-Check: PASSED

- FOUND: frontend/src/features/stats/PositionBreakdownTable.tsx
- FOUND: frontend/src/features/stats/PositionBreakdownTable.test.tsx
- FOUND commit dc5efdc (git log --oneline --all)
- FOUND commit 7aa9842 (git log --oneline --all)
- FOUND commit 0397769 (git log --oneline --all)
- Re-ran plan-level `<verification>`: `grep -c 'maxPct'` returns 2; `grep -rn '8b1c1c\|fdecec' frontend/src/features/stats/` prints nothing; gradient-utility grep returns 0; lint clean; test 37 files/336 tests passed; build green (2,375 modules, no `error TS`); the section-heading literal is byte-identical between `PositionBreakdownTable.tsx` and `TopPerformersTable.tsx`.
