---
status: testing
phase: 94-matches-view-rework
source: [94-VERIFICATION.md]
started: 2026-09-13T13:10:00Z
updated: 2026-09-13T13:10:00Z
---

## Current Test

number: 1
name: Long free-text season value truncates in the Season trigger (E2/long-text)
expected: |
  With a tournament whose `season` is 60+ characters selected, the Season trigger clips
  with a trailing ellipsis, the chevron stays in place, and the text is not hard-clipped
  at both ends.
awaiting: user response

## Tests

### 1. Long free-text season value truncates in the Season trigger (E2/long-text)
expected: The Season trigger clips with a trailing ellipsis; chevron stays in place; no hard clip at both ends.
result: [pending]

Why human: jsdom has no layout engine, so no vitest test here can observe overflow. The live
browser pass proved real truncation on the *Tournament* trigger (measured scrollWidth 506 vs
clientWidth 206) but only ever exercised short season values (2023–2026), so the Season axis's
long-text case rests on the same shared `min-w-0` fix rather than on direct observation.

### 2. Mobile card stack truncates a long opponent name (E4/long-text)
expected: At a real 390px viewport, a 60+ character opponent name truncates with an ellipsis inside the card, matching the pre-existing inner `<span className="truncate block">` shape.
result: [pending]

Why human: the live pass could not reach a sub-`md` layout — the window resized (outerWidth 498)
but the page's layout viewport did not follow (innerWidth stayed 1728), so no mobile layout ever
rendered to observe. `MatchTable.tsx` was not modified by the gap-closure commit.

### 3. Filter controls stack full-width below md (E1/overflow)
expected: At a real sub-md viewport, Season and Tournament stack vertically, each full-width, Season first, each under its own caption.
result: [pending]

Why human: same tooling limitation as test 2. The declarative evidence is solid — the live DOM
carries `flex flex-col gap-3 md:flex-row` on the row and `w-full md:w-48` / `w-full md:w-64` on
the groups — but the breakpoint was never actually rendered and observed.

### 4. Screen-reader announcement of the filter triggers — a product judgment call (WR-02)
expected: Decide whether announcing only the field identity ("Season", "Tournament"), without the currently selected value, is acceptable for this app.
result: [pending]

Why human: this is a disclosed, deliberate trade-off from commit `bd35f1b`, not a defect. Before
the fix the triggers had no caption association at all; now `aria-labelledby` names each one after
its caption, but that *replaces* rather than augments the accessible name, so the selected value
("2025", "All tournaments") is no longer part of what is announced on focus. The spec-correct way
to keep both is a self-referencing `aria-labelledby` (yielding "Season 2025"), which was NOT
shipped because `dom-accessibility-api` — what this repo's tests use — drops the self-reference and
computes just "Season", making that form unverifiable in the suite. Real browsers do honour it.
If the lost value disclosure matters, the follow-up options are that self-referencing form (with a
browser-level check instead of a unit test) or an aria-live region.

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
