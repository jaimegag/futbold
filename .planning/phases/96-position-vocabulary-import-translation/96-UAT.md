---
status: testing
phase: 96-position-vocabulary-import-translation
source: [96-VERIFICATION.md]
started: 2026-09-16T16:10:00Z
updated: 2026-09-16T16:45:00Z
---

## Current Test

number: 2
name: Picker reflow at 360px (UC-3)
expected: |
  At 360px the picker grid reflows by wrapping, in canonical vocabulary order, with the
  final row fully visible and no horizontal scrollbar — 16 toggle buttons wrapping at the
  existing gap-2, with no fixed column count clipping the last row.
awaiting: user response

## Tests

### 1. Position picker badge colour and selection treatment
expected: LCM and RCM render with the identical green mid-group styling CAM/CM/LM/RM already use, including the selected ring when toggled.
why_human: jsdom has no colour or layout engine. POSITION_GROUP and GROUP_CLASSES are statically verified to map LCM/RCM to the mid group's exact class strings, but the rendered result is unprovable by a vitest assertion.
result: pass
reported: "LCM and RCM render as green badges and color looks good"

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
passed: 1
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps

None. Test 1 passed against its stated expectation.

## Deferred Follow-Ups

- test: 1
  idea: "LCM and RCM render as green badges and color looks good. But this tests helped realize I want to change the order in that list. It should be: GK, LCB, CB, RCB, LB, RB, CDM, CM, LM, RM, LCM, CAM, RCM, LW, RW, ST"
  deferred_at: 2026-09-16
  disposition: "Filed as .planning/todos/pending/2026-09-16-position-vocabulary-canonical-order-reorder.md — operator chose a separate task after Phase 96 closes."
  not_a_gap_because: >-
    Test 1 passed against its stated expectation (badge colour and selection treatment). The
    reorder is a new scope request raised on seeing the picker rendered, not a failure. It
    contradicts locked decision D-96-07, and a POSITIONS reorder additionally changes
    PlayerTradingCard's indexOf sort, PlayerStatsTable's unused-position chips, and the
    player-view badge order via enum ordinal — three surfaces 96-01's own acceptance criteria
    assert are unmodified. COLUMN_RANK is a separate map and is unaffected.
