---
phase: 149-toggle-tap-area
reviewed: 2026-12-16T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
  necessity: 0
status: issues_found
---

# Phase 149: Code Review Report

**Reviewed:** 2026-12-16T00:00:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Scope: `git diff c822abae HEAD -- frontend/`, which is two commits (`07051c94` red test, `3978fc3b` fix). The
diff adds `py-1 -my-1` to the "+N more" / "Show less" toggle's class string, adds a comment explaining it,
and adds one `it.each` regression test over both variants.

What I traced, and what holds:

- **Box arithmetic.** Tailwind v4 (`^4.3.3`) sets `text-xs` to 0.75rem with line-height `calc(1 / 0.75)`,
  which is 16px. `frontend/src/index.css` does not override it. Preflight zeroes button padding, so the
  border box is 16 + 4 + 4 = 24px and the margin box is 24 - 8 = 16px. The grid row, and so the card,
  keep their old size. This matches the browser check (h 24, HEAD h 16, dCardH 0, dTextY 0).
- **Overhang targets.** The 4px above the button lands exactly in the rank grid's `gap-y-1` (4px). The 4px
  below lands in the parent's `gap-2` (8px), or in the card's `p-4` when the rank is the card's last. No
  ancestor between the button and the card has `overflow-hidden`, so nothing clips the overhang. The
  hidden description `<span hidden>` is `display:none` and takes no grid cell. No sibling paints over
  the enlarged box.
- **D-02 / D-04 / D-05.** No horizontal padding or width utility, `justify-self-start` kept, no colour,
  background or border change, no `aria-label`. The name and description assertions in the existing
  suite are untouched.
- **Test.** The new test checks the exact `className` in collapsed and expanded states, on both cards,
  for both variants. Because it is an exact match, it would also go red on added horizontal padding
  (D-02) or a height utility. Its comment says plainly that the class list does not prove 24px and that
  the Chrome check does (the CLAUDE.md "class presence is not layout" lesson). The red commit came
  before the fix. It makes no layout claims that jsdom cannot back.
- **Comment accuracy.** I checked each statement in the new source comment (lines 175-180) against the
  markup: the 16px line, the 4px overhangs, the gap-y-1 above and the gap-2 or card padding below, and
  the unchanged layout. All are correct.

No necessity findings: the change guards nothing, it adds one sizing behaviour that a requirement calls
for (A11Y-02).

One note on evidence, outside the reviewed files: `149-BROWSER-CHECK.md` reports "Hit: yes" without
saying which point was hit-tested. If it was the centre, the 8px this phase added was proven by
`getBoundingClientRect().height`, not by a hit test at the edges. The overhang analysis above (no
overlapping sibling, no clipping ancestor) shows the edges are hittable too, so this is not a finding.

## Info

### IN-01: The keyboard focus ring now grows with the 24px box and sits flush against the name row above

**File:** `frontend/src/features/stats/TopPerformersTable.tsx:187`
**Issue:** A browser's default focus ring is drawn around the button's border box, which is now 24px
tall instead of 16px. The top 4px of that box fills the whole `gap-y-1`, so the box's top edge now
touches the bottom of the name row above (0px of space, down from 4px). The button is
`justify-self-start` in column 3, so it sits directly under that row's 24px avatar circle. Chrome's
default `outline: auto` ring is painted outside the border edge, so on keyboard focus it probably
overlaps the bottom arc of the avatar above by a pixel or two. D-04 kept the browser's default ring on
purpose ("no new focus treatment"), and this change does not alter that ring's style. Its size and
position do change, though, and 149-BROWSER-CHECK.md measured only height, the hit test and layout
deltas, not the focused state. Only keyboard focus shows this, and it changes nothing about behaviour
or accessibility.
**Fix:** No code change by default. Tab to a toggle at 390px once and look. If the ring visibly
covers the avatar and that is not acceptable, the operator has to decide, because D-04 rules out a
custom focus treatment. A one-line note in the SUMMARY that the focused state was looked at closes
this.

---

_Reviewed: 2026-12-16T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
