---
status: testing
phase: 96-position-vocabulary-import-translation
source: [96-VERIFICATION.md]
started: 2026-09-16T16:10:00Z
updated: 2026-09-16T16:10:00Z
---

## Current Test

number: 1
name: Position picker badge colour and selection treatment
expected: |
  In the player add/edit form's position picker, LCM and RCM render as green badges
  visually identical in treatment to CAM, CM, LM and RM — the same
  bg-green-100 / text-green-700 / border-green-300 default, and the same
  bg-green-500 / text-white / border-green-600 / font-semibold selected styling,
  with the same ring/selected affordance when toggled.
awaiting: user response

## Tests

### 1. Position picker badge colour and selection treatment
expected: LCM and RCM render with the identical green mid-group styling CAM/CM/LM/RM already use, including the selected ring when toggled.
why_human: jsdom has no colour or layout engine. POSITION_GROUP and GROUP_CLASSES are statically verified to map LCM/RCM to the mid group's exact class strings, but the rendered result is unprovable by a vitest assertion.
result: [pending]

### 2. Picker reflow at 360px (UC-3)
expected: At 360px the picker grid reflows by wrapping, in canonical vocabulary order, with the final row fully visible and no horizontal scrollbar — 16 toggle buttons wrapping at the existing gap-2, with no fixed column count clipping the last row.
why_human: Reflow and wrapping at a specific viewport width is a layout property jsdom cannot observe.
result: [pending]

### 3. Pitch diagram dot placement (UC-1)
expected: On the Stats page pitch diagram, for a player with minutes in those positions, LCM, CAM and RCM sit as exactly three dots on one line — LCM left of CAM, RCM right of it (x=32, 50, 68 at y=31) — while LM and RM stay wider and lower on their own line (x=17, 83 at y=47).
why_human: PITCH coordinates are statically confirmed correct in source, but actual dot placement on the rendered pitch is jsdom-unobservable.
result: [pending]

### 4. Matrix column order (UC-2)
expected: In the position-breakdown matrix, the LCM and RCM columns appear between CM and RM in defense-to-offense order, with horizontal scrolling still the only accommodation — all 16 columns render inside the existing overflow-x-auto wrapper, none dropped, stacked or hidden.
why_human: COLUMN_RANK values are statically confirmed correct, but whether all 16 columns actually render without being dropped, stacked or hidden at phone width is jsdom-unobservable.
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps

None recorded yet. Verification found no code-level gaps — all four ROADMAP success criteria are
either fully verified (3 and 4) or statically wired and provably correct in source (1 and 2), with
only the on-screen rendering outstanding.

**Out of scope for this phase:** real-browser confirmation of pitch circle *sizing* and label
legibility at 360px/390px belongs to Phase 98's STAT-17, not here. These four items cover placement,
order, colour and reflow only.

**Note on evidence standard:** per CLAUDE.md's UI Components rules, a passing class-name assertion is
NOT acceptable evidence for any of these four. This project shipped that exact false positive twice —
Phase 82 (G-82-B, truncate inert on a button) and Phase 87 (CR-01, truncate inert on a flex Badge) —
where a green test coexisted with a visually broken feature. Each item needs a real browser.
