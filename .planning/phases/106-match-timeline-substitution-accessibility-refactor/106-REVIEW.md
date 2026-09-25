---
phase: 106-match-timeline-substitution-accessibility-refactor
reviewed: 2026-09-24T23:50:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/match/MatchEventTimeline.tsx
  - frontend/src/features/match/MatchEventTimeline.test.tsx
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 106: Code Review Report

**Reviewed:** 2026-09-24T23:50:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found (Info only)

## Narrative Findings (AI reviewer)

## Summary

Reviewed the phase-106 diff (`git diff e6e3b73e`) to `MatchEventTimeline.tsx` and its test file.
The diff folds the empty and hidden-only returns into one render path with a local
`TimelineMessage` component (MATCH-15), and adds an `sr-only` `role="status"` / `aria-live="polite"`
span inside `checkboxRow` (MATCH-13).

I traced every state combination against the locked decisions D-01 to D-08:

- **Zero events:** `messageState = 'empty'`. There is no checkbox row because `substitutionCount` is 0, so there is no live region either (Phase 104 D-04 still holds).
- **Subs-only, shown:** shows the card. The region is present but empty.
- **Subs-only, hidden:** shows `'hidden-only'`. The row stays at child index 0 of the same wrapper, and the region text becomes `"N substitution(s) hidden"`.
- **Mixed, hidden:** shows the card with the non-sub events and a populated region.
- **Hidden with zero subs but other events:** `visibleEvents` is not empty, so it shows the card and no row. This is correct.
- **Refetch while hidden:** the count and the announcement update together, because both read `substitutionCount`.

Other checks:

- The message copy and the `text-sm text-muted-foreground` classes are byte-identical to the previous version.
- The `isError` and `isPending` guards and their order are unchanged (D-01).
- The span sits outside the `<Label>`, so the checkbox's accessible name is unchanged. The new tests confirm this by querying `name: 'Show substitutions (2)'`.
- The test diff only adds lines. No existing assertion was edited (D-04).
- `npx vitest run` on `MatchEventTimeline.test.tsx` and `MatchEventsSection.test.tsx` passed: 49 passed, 0 failed.

I found no bugs and no security issues. The component takes no untrusted input beyond the event names it already rendered, and React escapes those. Two minor Info items follow.

## Info

### IN-01: The code comments claim the refactor is what stops remounts, but the old code already kept the node, so the D-03 test is a regression guard, not proof

**File:** `frontend/src/features/match/MatchEventTimeline.tsx:344-345`, `frontend/src/features/match/MatchEventTimeline.test.tsx:817-859`
**Issue:** The comment "Rendered once at a stable position in the single render path below (D-03), so toggling never remounts checkboxRow or its live region" implies that the old code did remount. It did not. Both old return branches were `<div>{checkboxRow}…</div>`, and React reconciles by position and type, so the row was already the same DOM node across the toggle. 106-01-PLAN.md flags this as a false premise in CONTEXT.md's domain note, and the SUMMARY red-checks with a `key` mutation instead of a revert, so the process record is honest. Only the in-code comment is misleading. It also means the node-identity assertions in the first new test catch a future keyed or branch-split remount, but would not have failed on the pre-refactor code.
**Fix:** Reword the comment so the next reader does not believe the old structure was broken:
```tsx
// Rendered once at a fixed position in the single render path below (D-03). The old
// two-return shape also reconciled to the same node; this makes that stability structural.
```

### IN-02: The JSDoc for `TimelineMessage` is attached to the type alias

**File:** `frontend/src/features/match/MatchEventTimeline.tsx:263-271`
**Issue:** The `/** MATCH-15/D-01/D-02 … */` block sits directly above `type TimelineMessageState`, not above `function TimelineMessage`. Editor hover and TS doc tooling attach it to the type alias, so hovering the component shows no documentation.
**Fix:** Put the type alias above the doc block, so the comment sits directly on `function TimelineMessage`.

---

_Reviewed: 2026-09-24T23:50:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
