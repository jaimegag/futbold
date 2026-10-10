---
phase: 119-residuals-paydown
plan: 01
subsystem: ui
tags: [react, tanstack-query, tailwind, roster, a11y]

requires:
  - phase: 111-copy-link-feedback
    provides: GetLinkDialog WR-02 supersession and close resets
  - phase: 112-roster-avatar-link
    provides: PlayerAvatarLink pointer-only avatar link
provides:
  - Per-player in-flight token guard in GetLinkDialog that survives a close and reopen (ROST-18)
  - Invisible 44px hit area on the roster avatar link (ROST-17)
affects: [roster, get-link-dialog]

actuals:
  tokens: 3298
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Cross-close mutation in-flight state read from the MutationCache with useMutationState on a shared module-level mutationKey, never a player-dependent filter"
    - "Pointer-only hit-area extension via a centred absolute before: box on the link"

key-files:
  created: []
  modified:
    - frontend/src/features/roster/GetLinkDialog.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - frontend/src/features/roster/PlayerAvatarLink.tsx

key-decisions:
  - "ROST-18 in-flight flag reads useMutationState (status pending, shared GENERATE_TOKEN_MUTATION_KEY) and compares playerId at render; onSuccess returns the invalidation promise so Generating... holds until the refetch lands"
  - "ROST-18 tests placed before the SHARE-03 describe, because C16 leaks a fake setTimeout to every later test"

patterns-established:
  - "Tests that use waitFor/findBy must not run after GetLinkDialog C16 (fake setTimeout leak via restoreAllMocks)"

requirements-completed: [ROST-18, ROST-17]

coverage:
  - id: D1
    description: "Same-player Get Link reopen mid-request shows disabled Generating..., then that request's link, with exactly one token POST; another player's Generate stays enabled; a failure re-enables Generate"
    requirement: ROST-18
    verification:
      - kind: unit
        ref: "frontend/src/features/roster/GetLinkDialog.test.tsx#ROST-18: Get Link reopen mid-request (R1-R3), red-checked against 9264ed54 and M1"
        status: pass
    human_judgment: false
  - id: D2
    description: "Roster avatar link has a 44x44 pointer target with no layout change, unclipped, not focusable, at 360, 390 and 1280px"
    requirement: ROST-17
    verification:
      - kind: automated_ui
        ref: "Browser measurement M (Claude-in-Chrome, /roster iframe at 360/390/1280) recorded below"
        status: pass
      - kind: manual_procedural
        ref: "Real Tab presses at desktop width; operator approved the checkpoint 2026-10-08"
        status: pass
    human_judgment: false

duration: 6min
completed: 2026-10-08
status: complete
---

# Phase 119 Plan 01: Get Link reopen guard and avatar tap target Summary

**A Get Link dialog closed and reopened mid-request now holds "Generating..." per player via the MutationCache (one POST), and the roster avatar link gains an invisible, layout-neutral 44px tap target proven in a real browser.**

Phase base: `832ce3a76c0af0e4e18becf1c872518cd2300254`

## Performance

- **Duration:** 6 min recorded from the start marker (the interactive checkpoint wait is not counted)
- **Completed:** 2026-10-08
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- ROST-18: `GENERATE_TOKEN_MUTATION_KEY` on the generate mutation, a `useMutationState` read of pending mutations' `playerId`, and `isGenerating` replacing all five `generateMutation.isPending` reads. onSuccess returns the pinned-id invalidation promise. The gen guard, close resets and `resetGenerate()` are unchanged (D-11).
- ROST-17: `relative` plus `before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2` on `PlayerAvatarLink`. Every Phase 112 class and attribute kept.

## Task Commits

1. **Task 1: ROST-18 tracer** - `d567eb3f` (fix)
2. **Task 2: ROST-17 hit area** - `dbd663c2` (fix)
3. **Task 3: Browser measurement M** - recorded in this SUMMARY (no code)

## ROST-18 test runs (Task 1)

- TDD red, unfixed component: `Tests  2 failed | 1 passed | 25 skipped (28)`. R1 and R3 fail with `Unable to find role="button" and name /^generating\.\.\.$/i`, R2 passes.
- File-level green after the fix: `Tests  28 passed (28)`
- D-12 red-check (GetLinkDialog.tsx overwritten by 9264ed54): `Tests  2 failed | 1 passed | 25 skipped (28)`, R1 and R3 failing at the "Generating..." lookup.
- Restored: `Tests  3 passed | 25 skipped (28)`
- M1 (`inFlightTokenPlayerIds.length > 0`): `Tests  1 failed | 2 passed | 25 skipped (28)`, R2 failing (`Unable to find role="button" and name /^generate link$/i`), R1 and R3 passing.
- `git status --porcelain -- frontend` empty after the M1 restore.

## Frontend gate (Task 2, D-16)

- `npm run lint`: `eslint .` with no problems reported (exit 0)
- `npm run test -- --no-file-parallelism`: `Test Files  47 passed (47)`, `Tests  607 passed (607)`
- `npm run build`: `✓ built in 2.00s`
- Built CSS: `.before\:size-11:before{content:var(--tw-content);width:calc(var(--spacing) * 11);height:calc(var(--spacing) * 11)}`
- Class-keep check against 1b606d32: no MISSING line.
- Scope diff from the phase base (frontend, backend, .github, scripts): only GetLinkDialog.tsx, GetLinkDialog.test.tsx, PlayerAvatarLink.tsx.

## Browser measurement M

Run 2026-10-08 on `http://localhost:5173/roster` with Claude-in-Chrome, signed in as the manager, through M's same-origin iframe. All 8 measured rows at each width were identical to row 0 apart from the row index (checked in-page). The lines below are rebuilt from row 0, and their lengths match the in-browser strings exactly (1567, 1567, 1576 chars).

```
{"width":360,"rows":8,"unlinkedRows":0,"out":[{"row":0,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":1,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":2,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":3,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":4,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":5,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":6,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":7,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0}]}
{"width":390,"rows":8,"unlinkedRows":0,"out":[{"row":0,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":1,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":2,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":3,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":4,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":5,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":6,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0},{"row":7,"linked":true,"rowH":116,"rowHNoExt":116,"av":"36x36","avNoExt":"36x36","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":6,"nameHits":true,"overlaps":0}]}
{"width":1280,"rows":8,"unlinkedRows":0,"out":[{"row":0,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":1,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":2,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":3,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":4,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":5,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":6,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0},{"row":7,"linked":true,"rowH":65,"rowHNoExt":65,"av":"40x40","avNoExt":"40x40","ext":"44pxx44px","extPos":"absolute","hits":"8/8","tab":"-1/true","nameGap":81.3,"nameHits":true,"overlaps":0}]}
```

| Condition | 360 | 390 | 1280 |
|---|---|---|---|
| ext >= 44x44 | 44pxx44px pass | 44pxx44px pass | 44pxx44px pass |
| extPos absolute | pass | pass | pass |
| hits 8/8 | pass | pass | pass |
| av size, equal to avNoExt | 36x36 pass | 36x36 pass | 40x40 pass |
| rowH equal to rowHNoExt | 116 pass | 116 pass | 65 pass |
| tab -1/true | pass | pass | pass |
| nameHits true, nameGap >= 0 | 6 pass | 6 pass | 81.3 pass |
| overlaps 0 | pass | pass | pass |

**Tab sequence** (top-level /roster at a 1728px viewport; heading clicked, then 10 real Tab presses; tag and aria-hidden only):
BUTTON, BUTTON, BUTTON, BUTTON (header), A/aria-hidden=null row 0 (name link), BUTTON x4 row 0 (actions), A/aria-hidden=null row 1 (name link). The avatar link never received focus.

**Deactivated rows:** M's first 8 rows held none (`unlinkedRows: 0`). A read-only check of the desktop table found 12 rows, 2 deactivated with 0 avatar anchors, and 10 active, each with an avatar anchor. Phase 112's PlayerTable.test.tsx still covers the no-anchor case.

No player name was recorded and no screenshot was saved.

## Decisions Made

- Used `useMutationState` over a ref Set (119-PATTERNS Option 2), per the plan's assumption. The open player is never put in the filter.

## Deviations from Plan

**1. [Rule 3 - Blocking] ROST-18 describe placed before SHARE-03, not at the file end**
- **Found during:** Task 1, step 5
- **Issue:** Appended at the end, all three ROST-18 tests timed out at 5s in the full-file run but passed alone. Cause: C16 calls `vi.spyOn(global, 'setTimeout')` while fake timers are installed. The describe's afterEach `useRealTimers()` runs first, and the top-level `restoreAllMocks()` then restores the spy's original, which is the *fake* setTimeout. Every later test runs on a fake clock, so waitFor and findBy hang. Confirmed: `-t "C16|ROST-18"` gave 3 failed, and `-t "C15|ROST-18"` gave 4 passed.
- **Fix:** moved the describe between SHARE-02 and SHARE-03, with a comment explaining why. The file still only adds lines (verify 4 green), and no existing test was edited.
- **Files modified:** frontend/src/features/roster/GetLinkDialog.test.tsx
- **Commit:** d567eb3f

**Total deviations:** 1 auto-fixed (blocking). **Impact:** none on behaviour. The C16 leak itself is left in place and recorded as a residual below.

## Issues Encountered

None beyond the deviation above.

## Named residuals

- **C16 fake-setTimeout leak** (GetLinkDialog.test.tsx): any test placed after C16 inherits a fake setTimeout. The fix is a one-line change to C16 or the top-level afterEach. It was not done here, because the plan required existing tests to stay byte-identical.
- **E3 single-commit flash:** not observed. R1 asserts no enabled "Generate Link" between the POST settling and the refetch landing.
- **Error copy after a reopen:** a failure that settles after a reopen shows no error paragraph, because the observer was reset. This matches UI-SPEC Contract B, which leaves it optional.

## Next Phase Readiness

Ready for 119-02.
