---
phase: 110-player-page-responsive-layout
plan: 03
subsystem: ui
tags: [react, tailwind, container-queries, stats, player-detail]

requires:
  - phase: 110-player-page-responsive-layout (110-02)
    provides: PlayerPitchView reusing PositionPitchCard with a fluid sizing prop
provides:
  - PositionPitchCard with one card-relative cqw sizing at every viewport, no viewport gate
affects: [110-player-page-responsive-layout]

actuals:
  tokens: 4036
  tasks: 2
  commits: 2
plan_head_before: c8cc52b41192beb67d56555f5f699f7e3be89440
plan_head_after: e192ed97222f532e779ed94c1a98d90e6320be63

tech-stack:
  added: []
  patterns:
    - "Single card-relative (cqw) sizing replaces a viewport-media-query branch, deleting the
      dead branch rather than defaulting a prop to it (VIEW-18, G-110-4)"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx
    - frontend/src/features/player-detail/PlayerPitchView.tsx
    - frontend/src/features/player-detail/PlayerPitchView.test.tsx
    - .planning/phases/110-player-page-responsive-layout/110-REVIEW-DISPOSITION.md

key-decisions:
  - "Option A (fluid everywhere) then delete the now-dead viewport gate, sizing prop and desktop
    px formula, rather than leave them as unreachable code (objective, D-06/D-07)"
  - "IN-01 (idle matchMedia listener under fluid sizing) is dissolved, not just fixed — the whole
    viewport hook that produced it no longer exists"

patterns-established:
  - "A prop no caller sets differently is a false extension point — delete it rather than keep a
    default no one overrides"

requirements-completed: [VIEW-18]

coverage:
  - id: D1
    description: "B-VIEW18: /stats at a desktop viewport (matchMedia absent) takes the
      card-relative cqw sizing — cqw dot equal to phonePitchSizing(1).dotCqw, equal height, the
      pitch box's [container-type:inline-size] class, cqw label/value font-sizes, and no 25%
      printed at the cqw print threshold"
    requirement: VIEW-18
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#B-VIEW18: /stats at a desktop viewport takes the card-relative cqw sizing — cqw dot, label and value, and the cqw print threshold (VIEW-18, 110 G-110-4, D-07)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Rewritten first STAT-17 test: the /stats pitch dot width is cqw whether the
      640px phone query matches or not, and the two widths are equal (no desktop px branch)"
    requirement: VIEW-18
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#renders the /stats pitch dot width in cqw units whether or not the 640px phone query matches, with no desktop px branch (VIEW-18, 110 G-110-4)"
        status: pass
    human_judgment: false
  - id: D3
    description: "PositionPitchCard has exactly one sizing: the viewport gate (media query, hook,
      matchMedia listener), the sizing prop and the desktop px formula are removed"
    requirement: VIEW-18
    verification:
      - kind: other
        ref: "comment-filtered negative grep over PositionBreakdownTable.tsx for useIsPhoneViewport|PHONE_MEDIA_QUERY|matchMedia|useEffect|phoneSizing|'fluid'|'viewport'|}px — exits 0 (count 0); grep -c 'sizing=' PlayerPitchView.tsx — exits 0 (count 0)"
        status: pass
      - kind: other
        ref: "npm --prefix frontend run build"
        status: pass
    human_judgment: false
  - id: D4
    description: "The player page's pitch is unchanged: C1-C11 in PlayerPitchView.test.tsx pass
      with only C10's explanatory comment updated"
    requirement: VIEW-18
    verification:
      - kind: unit
        ref: "frontend/src/features/player-detail/PlayerPitchView.test.tsx (C1-C11, 11 tests)"
        status: pass
      - kind: other
        ref: "git diff 29eb2c96 -- PlayerPitchView.test.tsx touches comment lines only, no line containing expect("
        status: pass
    human_judgment: false
  - id: D5
    description: "PHONE_PITCH_SIZING, phonePitchSizing and PitchView are byte-identical to the
      pre-plan base, and the 98-03 floor tests stay green unchanged"
    verification:
      - kind: other
        ref: "diff of the git show 29eb2c96 region (PHONE_PITCH_SIZING through PitchView) against the current file — empty output"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#'phone pitch sizing floor (STAT-17 gap closure)' (5 tests)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The CLAUDE.md frontend gate is green: lint, the whole unit suite in one run
      (46 files / 567 tests, no flakiness needing --no-file-parallelism), and the build"
    requirement: VIEW-18
    verification:
      - kind: other
        ref: "npm --prefix frontend run lint && npm --prefix frontend run test && npm --prefix frontend run build"
        status: pass
    human_judgment: false
  - id: D7
    description: "VIEW-18 real-browser proof: on /stats Pitch, the per-dot capture is
      string-identical at 639/640/1024/1440px, labels stay legible, and no dot centre covers
      another"
    requirement: VIEW-18
    verification: []
    human_judgment: true
    rationale: "jsdom cannot resolve cqw to pixels — only a real browser can prove the
      proportions carry across the 640px boundary and the grid's 3/4/5-across widths. Pending
      the end-of-phase UAT check queued in this plan's Task 2."
  - id: D8
    description: "Player-page re-check: the ratio one-liner from 110-02-PLAN.md gives identical
      lists at 390 and 1024px, confirming VIEW-17 still holds"
    requirement: VIEW-17
    verification: []
    human_judgment: true
    rationale: "jsdom cannot resolve cqw to pixels. Pending the end-of-phase UAT check queued in
      this plan's Task 2."

duration: ~20min
completed: 2026-09-28
status: complete
---

# Phase 110 Plan 03: /stats pitch cards keep card-relative proportions at every viewport (VIEW-18) Summary

**PositionPitchCard now has one cqw sizing at every viewport — the STAT-17 viewport gate, the
`sizing` prop, and the desktop px formula are deleted, not bypassed.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-09-27T22:45Z (approx, resumed session)
- **Completed:** 2026-09-28T02:51:37Z
- **Tasks:** 2
- **Files modified:** 5 (4 code + 1 planning doc; a 6th, gitignored design-reference file was
  annotated but is not committed)

## Accomplishments

- Re-pinned the two `/stats` tests red-first against the unchanged base (2 failed / 15 passed,
  both on `'47px'` width assertions), then implemented the single cqw sizing and re-ran green
  (28 passed: 17 + 11)
- `PositionPitchCard` has exactly one sizing: `useIsPhoneViewport`, `PHONE_MEDIA_QUERY`, the
  `sizing` prop and the desktop px/fontSize formula are all removed, not defaulted around
- `PHONE_PITCH_SIZING`, `phonePitchSizing` and `PitchView` are byte-identical to the pre-plan
  base (region diff empty); the 98-03 floor tests are unchanged and green
- `PlayerPitchView.tsx` drops the now-nonexistent `sizing="fluid"` prop; the player page's
  output and all 11 of its tests (C1-C11) are unchanged except C10's explanatory comment
- IN-01 (the idle `matchMedia` listener under fluid sizing) is dissolved, not just fixed — the
  whole viewport hook that produced it no longer exists — and recorded as such in
  `110-REVIEW-DISPOSITION.md`
- The local (gitignored) design reference `stats-position-view.md` is annotated to mark its
  px `size`/`fontSize` lines as superseded by VIEW-18
- Full CLAUDE.md frontend gate green: lint, 46 test files / 567 tests in one run, and the build
  (2380 modules)

## Task Commits

Each task was committed atomically:

1. **Task 1: Re-pin the /stats tests red-first, then give PositionPitchCard one cqw sizing and
   delete the viewport gate, the sizing prop and the desktop px formula** - `e192ed97` (feat)
2. **Task 2: Run the full frontend gate, check scope, record IN-01 as dissolved, annotate the
   local sketch-findings sizing note, and queue the VIEW-18 browser checks for end-of-phase
   UAT** - no separate commit (verification-only; its one file change,
   `110-REVIEW-DISPOSITION.md`, is committed with this plan's metadata commit per the plan's own
   Task 2 step 4 instruction)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified

- `frontend/src/features/stats/PositionBreakdownTable.tsx` - `PositionPitchCard` now computes
  every dot from `phonePitchSizing(entry.pct / denom)` unconditionally; viewport gate and desktop
  formula deleted; comments updated (VIEW-18, D-15 stale references fixed)
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` - rewrote the first STAT-17 test
  (cqw on both sides of the 640px query) and replaced B-SC4 with B-VIEW18; updated the stub
  helper's header comment
- `frontend/src/features/player-detail/PlayerPitchView.tsx` - dropped the removed `sizing="fluid"`
  prop; updated header comment
- `frontend/src/features/player-detail/PlayerPitchView.test.tsx` - updated C10's explanatory
  comment only, no assertion changed
- `.planning/phases/110-player-page-responsive-layout/110-REVIEW-DISPOSITION.md` - IN-01
  disposition changed from `deferred` to `fixed`, in both frontmatter and the table row;
  `open: 0` / `total: 3` unchanged

## Red-First Evidence (D-09)

Against the unchanged base (commit `29eb2c9657f4e55faaa8c9165ad6efbdd5900639`), running
`npm --prefix frontend run test -- src/features/stats/PositionBreakdownTable.test.tsx` gave:

```
Tests  2 failed | 15 passed (17)
```

Both failures, quoted verbatim:

```
FAIL src/features/stats/PositionBreakdownTable.test.tsx > PositionBreakdownTable > phone pitch dot sizing (STAT-17) > renders the /stats pitch dot width in cqw units whether or not the 640px phone query matches, with no desktop px branch (VIEW-18, 110 G-110-4)
AssertionError: expected '47px' to contain 'cqw'
Expected: "cqw"
Received: "47px"

FAIL src/features/stats/PositionBreakdownTable.test.tsx > PositionBreakdownTable > phone pitch dot sizing (STAT-17) > B-VIEW18: /stats at a desktop viewport takes the card-relative cqw sizing — cqw dot, label and value, and the cqw print threshold (VIEW-18, 110 G-110-4, D-07)
AssertionError: expected '47px' to be '27cqw' // Object.is equality
Expected: "27cqw"
Received: "47px"
```

Both fail exactly as the plan predicted: on a `'47px'` width assertion, not a query error.

After implementation, the same command plus `PlayerPitchView.test.tsx` gave:

```
Test Files  2 passed (2)
     Tests  28 passed (28)
```

`npm --prefix frontend run lint` and `npm --prefix frontend run build` both exited 0 at the
per-file stage (Task 1) and again at the full-suite stage (Task 2: 46 files / 567 tests, one
run, no `--no-file-parallelism` rerun needed).

## Decisions Made

- Option A (make everything fluid), then delete what it makes dead, rather than default the
  `sizing` prop to `'fluid'` and leave the viewport gate as unreachable code (plan's own
  objective, D-06/D-07)
- IN-01 is recorded as dissolved (not merely fixed) because the mechanism that produced it — the
  viewport hook and its `matchMedia` listener — no longer exists in the file

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. The full frontend gate passed in a single run (no parallel-run flakiness observed on this
box for this suite), so the `--no-file-parallelism` fallback in Task 2's verify was not needed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Not phase-complete: per this plan's `<output>`, the phase is not done until `/gsd-verify-work 110`
re-runs UAT with the two queued human-checks (VIEW-18 at 639/640/1024/1440px, and the VIEW-17
player-page re-check at 390/1024px) and they pass. After that, the ROADMAP Phase 110 checkbox
must be confirmed by hand (CLAUDE.md: "Phase completion is NOT automatic"), and the folded todo
`2026-09-27-tournament-dropdown-cropped-below-360px.md` must be moved to `completed/` by hand
(`close_phase_todos` does not run after verify-work).

## Self-Check: PASSED

- `[ -f frontend/src/features/stats/PositionBreakdownTable.tsx ]` — FOUND
- `[ -f frontend/src/features/stats/PositionBreakdownTable.test.tsx ]` — FOUND
- `[ -f frontend/src/features/player-detail/PlayerPitchView.tsx ]` — FOUND
- `[ -f frontend/src/features/player-detail/PlayerPitchView.test.tsx ]` — FOUND
- `[ -f .planning/phases/110-player-page-responsive-layout/110-REVIEW-DISPOSITION.md ]` — FOUND
- `git log --oneline --all --grep="110-03"` — FOUND (`e192ed97`)
- Re-ran all acceptance criteria for both tasks — all PASS (see verify commands above and in the
  transcript: negative grep, sizing= grep, region diff, comment-only diff, IN-01 count, scope
  diff)

---
*Phase: 110-player-page-responsive-layout*
*Completed: 2026-09-28*
