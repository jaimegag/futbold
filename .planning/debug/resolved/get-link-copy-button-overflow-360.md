---
status: resolved
trigger: "Phase 111 UAT test 4 (G-111-4): at 360px the Get Link dialog's Copy/Copied button sticks out past the dialog's right edge; 362px is the narrowest width where it stays inside. Measuring one-liner R passed anyway."
created: 2026-09-29T19:44:15Z
updated: 2026-09-30T16:10:00Z
resolved: 2026-09-30
resolved_by: "Phase 111 plan 111-02 (commit 2637b4eb): min-w-0 on DialogContent's grid item + pr-8 on the title; real-browser measured 0 overflow at 360px and 1280px in both label states. Header-grid-item variant (unbroken long name) closed by 9264ed54 (review IN-05). Verified in 111-VERIFICATION.md (passed 27/27)."
goal: find_root_cause_only
---

## Current Focus

bug_class: Bohrbug (deterministic layout; identical numbers every run, both label states)
hypothesis: CONFIRMED - DialogContent's implicit auto grid column is forced to the URL row's 304px min-content (input 200 intrinsic + gap 8 + button 96) because the `div.space-y-4` grid item keeps min-width:auto; at 360px the content box is 278, so the row spills 26px right (through the 24px padding and 2px past the inner border edge).
test: real-browser measurement sweep + three counterfactual variants (see Evidence)
expecting: n/a - diagnosis complete (goal: find_root_cause_only)
next_action: return ROOT CAUSE FOUND to orchestrator; fix is plan-phase --gaps work

reasoning_checkpoint:
  hypothesis: "The Copy button protrudes because DialogContent (display:grid, no grid-template-columns) sizes its single auto column to the min-content of its `div.space-y-4` grid item (min-width:auto), which is the URL row's min-content: input 200px (text-input intrinsic width, unaffected by min-w-0) + 8px gap + 96px min-w-24 button = 304px > the 278px content box at 360px."
  confirming_evidence:
    - "Real-browser (chrome-headless-shell 151, real compiled CSS, real rendered markup): gridTemplateColumns resolves to 304px at every width <= 386; row 304; input stays 200 wide; button right edge minus dialog inner-border edge = +2 at 360, +1 at 361, 0 at 362, -1 at 363 - reproduces the developer's 362px threshold exactly."
    - "Counterfactuals at 360: min-width:0 on the space-y-4 grid item -> track 278, input shrinks to 174, row fits (0 overflow); input width:100% -> row min-content 130, fits; grid-template-columns:minmax(0,1fr) on DialogContent -> fits. Pre-Phase-111 markup (icon-only 38px button) -> row min-content 246 < 278, fits at 360."
    - "Phase 92-04 (commit 1f252061) fixed the identical mechanism in PlayerMatchBreakdownDialog with `space-y-4 min-w-0` on DialogContent's grid item - the developer's 'same problem we fixed some time ago'."
  falsification_test: "If min-width:0 on the grid item did NOT change the 304px track, or the measured threshold differed materially from 362px, the hypothesis would be wrong. Both checks came out as predicted."
  fix_rationale: "Removing the grid item's content-based automatic minimum (or the input's 200px min-content contribution) lets the row be constrained to the content box, at which point the input's existing min-w-0 finally does its job and the input shrinks while the 96px button stays whole."
  blind_spots: "Measured in chrome-headless-shell 151 (Google Chrome 154 headless is blocked by the Bash sandbox) without DevTools mobile emulation; fonts are the same macOS system fonts. The 362 match suggests no material difference. Other dialog branches (Generate, confirm-regenerate two-button row, long player-name title vs the close button) were not measured."
  candidate_causes:
    - "code: GetLinkDialog's `div.space-y-4` grid item lacks min-w-0 (pre-existing latent defect, same as pre-92-04 PlayerMatchBreakdownDialog)"
    - "code: the input's min-content contribution is its 200px size=20 intrinsic width; min-w-0 lowers only the flex shrink floor, not the intrinsic contribution"
    - "code (Phase 111): Copy button grew from 38px icon-only to 96px min-w-24, pushing row min-content from 246 to 304"
    - "config/process: UAT check R measured the row against itself (scrollWidth vs clientWidth) at 320px; it is structurally blind to a row that is wider than DialogContent's content box"
  and_gate: "yes - overflow needs all three layout conditions at once: (1) grid item min-width:auto AND (2) input's 200px intrinsic min-content AND (3) the 96px button making the sum exceed 278. Removing (1) or (2) fixes it (measured); pre-phase (3) was absent so it fit at 360 (measured). The verification gap (R) is why it shipped."

## Symptoms

expected: At 360px (narrowest realistic phone width per Phase 110), the Get Link dialog's URL row including the Copy/Copied button stays inside the dialog - nothing sticks out past the dialog's right edge, in both Copy and Copied states.
actual: Developer: "362 is the narrowest we can go without the copy button in the dialog sticking out of the dialog on the right. Both console tests are a pass" (R returned rowOverflowX 0, buttonWidth >= 96, inputWidth > 0, docOverflowX <= 0).
errors: None reported
reproduction: Test 4 in .planning/phases/111-copy-link-feedback/111-UAT.md - http://localhost:5173/roster, Chrome DevTools Responsive, open Get Link on an existing-link player, narrow viewport below 362px.
started: Discovered during Phase 111 UAT (2026-09-29)

## Eliminated

## Evidence

- timestamp: 2026-09-29T19:44:15Z
  checked: .planning/debug/knowledge-base.md
  found: does not exist (no .planning/debug directory existed before this session); MemPalace not queried
  implication: no known-pattern candidate

- timestamp: 2026-09-29T19:55:00Z
  checked: GetLinkDialog.tsx JSX + components/ui/dialog.tsx + components/ui/button.tsx class lists
  found: DialogContent is `grid w-full max-w-[calc(100%-2rem)] gap-4 border p-6` with NO grid-template-columns (single implicit `auto` column). Its in-flow grid items are DialogHeader and the `div.space-y-4` wrapper; neither has min-w-0. URL row is `div.flex.gap-2` > input `flex-1 min-w-0 ... px-3 text-sm font-mono` (no width, no size attr) + Button outline/sm `min-w-24 shrink-0`.
  implication: an auto grid track's minimum is its items' min-content contribution; if the space-y-4 wrapper's min-content exceeds the content box, the track (and everything in it) overflows DialogContent's right padding/border.

- timestamp: 2026-09-29T19:58:00Z
  checked: real browser layout. Rendered the REAL GetLinkDialog (real QRCodeSVG, existing-token state) via a scratch vitest file, dumped its outerHTML, loaded it with the REAL compiled app CSS (frontend/dist/assets/index-CON-ZzqK.css, built after the WR-02 commit) in chrome-headless-shell 151 (Playwright cache; Google Chrome headless is blocked by the Bash sandbox). Measured at viewport widths 320..390, Copy and Copied states.
  found: |
    360px: dialog 328, content box 278, grid track = 304px (not 278). min-content: space-y-4 wrapper 304 = input 200 + gap 8 + button 96. Row right edge is 26px past the content-box right edge; button right edge is 2px past the dialog's inner border edge (i.e. through the 24px padding and out past the 1px border). DialogContent scrollWidth-clientWidth = 2.
    Threshold sweep (button right edge minus dialog inner border edge): 320 +42, 360 +2, 361 +1, 362 0, 363 -1, 385 -23. Row stops overflowing the content box only at 386px (content box 304). Input stays 200px wide at every width <= 386 - it never shrinks.
    R (plan's one-liner) returned rowOverflowX 0, inputWidth 200, buttonWidth 96, docOverflowX 0 at EVERY width including 320 - identical to the developer's "both console tests are a pass".
    Copied state: byte-identical numbers (button stays at its 96px min-w-24 floor in both labels).
  implication: reproduces the developer's 362px threshold exactly. The overflow is the grid track being forced to the row's 304px min-content; R cannot see it because the row is not overflowing ITSELF - the row box is 304 wide and its content is 304 wide.

- timestamp: 2026-09-29T20:03:00Z
  checked: pre-Phase-111 GetLinkDialog (git show 1d2d9582~1), rendered and measured the same way
  found: input `flex-1` (no min-w-0), button icon-only with sr-only label = 38px. Row min-content 246. At 360: track 278, row 278, input 232, fits (0 overflow). At 320: row 246 vs content 238 -> 8px into the right padding, button still 16px inside the border (invisible).
  implication: the grid-item min-width:auto + 200px input floor is a PRE-EXISTING latent defect; Phase 111's 96px button (+58px) is what pushed the row's min-content past the 278px content box at 360.

- timestamp: 2026-09-29T20:05:00Z
  checked: three counterfactual variants of the current markup (inline styles only, no app code touched), 320/360/362, Copy and Copied
  found: |
    A) min-width:0 on div.space-y-4 (the DialogContent grid item): track 278 at 360, input 174, button 96, row right = content right (0), button 24px inside border. 320: input 134, fits.
    B) width:100% on the input (w-full): row min-content 130; same fitted geometry as A.
    C) grid-template-columns:minmax(0,1fr) on DialogContent: same fitted geometry as A (but this is the shared shadcn component - affects every dialog).
  implication: confirms mechanism; A is the established project pattern (Phase 92-04 D-15, `space-y-4 min-w-0` in PlayerMatchBreakdownDialog.tsx:70).

- timestamp: 2026-09-29T20:07:00Z
  checked: git log / Phase 92 artifacts for the "same problem we fixed some time ago"
  found: commit 1f252061 fix(92-04) "constrain the card stack's grid item" - DialogContent is display:grid, the grid item's min-width:auto resolves to its content's min-content; fixed with min-w-0 on the grid item. Recorded as a Lesson in .planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-LEARNINGS.md ("grid is the third mechanism"). Phase 111's UI-SPEC UC-4 / PLAN put min-w-0 on the input (flex item) instead of on the grid item, and specified the proof as row scrollWidth <= clientWidth at 320px.
  implication: the lesson existed but did not reach Phase 111's planning; the UC-4 contract targeted the wrong element and the wrong measurement.

## Resolution

root_cause: "AND-gate of three layout conditions: (1) GetLinkDialog's `<div className=\"space-y-4\">` is a grid item of DialogContent (display:grid, single implicit auto column, no min-w-0), so its automatic minimum width is its content's min-content and the column track grows past DialogContent's content box instead of constraining the row; (2) the URL input's min-content contribution is its 200px text-input intrinsic width (size=20 default + px-3 + border) - Phase 111's `min-w-0` on the input only lowers the flex shrink floor and has no effect because the flex row is never narrower than its own min-content; (3) Phase 111 raised the Copy button from a 38px icon-only button to `min-w-24` (96px), lifting the row's min-content from 246px to 304px, above the 278px content box at 360px. Result: the row spills 26px right at 360 (through the 24px padding, 2px past the inner border edge); the button clears the border only from 362px and the row fits the content box only from 386px. The UAT check R missed it because it compares the row to itself (scrollWidth vs clientWidth = 304 vs 304) and docOverflowX cannot see a position:fixed dialog's internal spill."
fix:
verification:
files_changed: []

## Resolution

Fixed by Phase 111 gap-closure plan 111-02 (commit `2637b4eb`), using counterfactual 1 above
(`min-w-0` on the `space-y-4` grid item), plus `pr-8` on the title. The blind spot named here, a long
player name in the title, was later found in code review as IN-05 and closed by `9264ed54`
(`min-w-0` on `DialogHeader`, `wrap-anywhere` on the title). Re-measured in a real browser at 360px
with a 36-character unbroken name: rowOver 85 to 0. Session closed at the v5.6 milestone close.
