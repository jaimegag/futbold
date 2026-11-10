---
phase: 104-match-timeline-roster-dialog-fixes
reviewed: 2026-09-23T20:20:28Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/match/MatchEventTimeline.test.tsx
  - frontend/src/features/match/MatchEventTimeline.tsx
  - frontend/src/features/match/MatchEventsSection.test.tsx
  - frontend/src/features/match/MatchEventsSection.tsx
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
status: clean
---

# Phase 104: Code Review Report

**Reviewed:** 2026-09-23T20:20:28Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** clean

## Summary

Reviewed the MATCH-12 "Show substitutions" toggle (plan 104-01) at standard depth: full reads of
both source files and both test files, a diff against `3f293c7d` to isolate exactly what changed,
and a cross-file check for every other call site of `MatchEventTimeline` (there is exactly one,
`MatchEventsSection.tsx`, matching the plan's stated interface contract) and of `MatchEventsSection`
(exactly one, `MatchDetailPage.tsx`, which mocks it entirely in its own test file, so the new
required props cannot silently break an untested call site).

Traced the substituted logic by hand against every must-have in `104-01-PLAN.md`:
- `isSubstitution` is the single type-only predicate; `isOutOnlySubstitution` now composes it
  rather than re-deriving `event.eventType === 'SUBSTITUTION'` — confirmed no second copy exists.
- The filter (`visibleEvents`) runs before `sortEventsForTimeline`, so the "minute not recorded"
  divider correctly follows the filtered list, not the raw list.
- The D-08 "only substitutions recorded" branch is reachable if and only if
  `!showSubstitutions && visibleEvents.length === 0`, which — given the zero-events check already
  returns earlier — can only be true when every event in the match is a substitution. No dead or
  unreachable branch.
- The checkbox row (`checkboxRow`) is built once and shared between the D-08 branch and the normal
  card branch, matching the plan's "never duplicate this JSX" requirement; `grep -c
  'id="show-substitutions"'` confirms exactly one occurrence.
- `onCheckedChange` narrows Radix's `CheckedState` (`boolean | 'indeterminate'`) with a strict
  `=== true` check before calling the parent setter — correct, since `checked` is always a
  controlled boolean here so `'indeterminate'` is never actually reachable, but the narrowing is
  harmless defensive code, not a bug.
- The hide state lives in `MatchEventsSection` as a plain `useState(true)`, is passed down as two
  required props, is never written to `localStorage`/`sessionStorage` (confirmed by both the
  plan's own grep gate and a manual read), and is untouched by the edit-grid branch, so the toggle
  can never affect what `MatchEventTable` saves.

Ran the actual gates rather than trusting the plan's SUMMARY: `MatchEventTimeline.test.tsx` +
`MatchEventsSection.test.tsx` (45/45 passing), the full frontend suite with
`--no-file-parallelism` (44 files / 523 tests, all passing), `npm run lint` (clean) and
`npm run build` (clean, no `error TS`). No test was weakened to make the suite pass — the
cache-integrity test (`client.getQueryData(...)` still holding all four fixtures after hiding) and
the concurrency test (a `setQueryData` refetch while hidden) both exercise the real
`MatchEventsSection` + `MatchEventTimeline` wiring through a real `QueryClient`, not a stub.

No logic error, security issue, or unhandled edge case was found in the diff. All reviewed files
meet quality standards; the one item below is a maintainability observation, not a defect.

## Info

### IN-01: `MatchEventTimeline` component function has grown past ~100 lines with five return paths

**File:** `frontend/src/features/match/MatchEventTimeline.tsx:271-372`
**Issue:** The MATCH-12 change added a fourth early-return branch (the D-08 "only substitutions
recorded" case) to a component that already had three (error, pending, zero-events), on top of the
final card render — five distinct return paths in one function, spanning roughly 100 lines. This
is not a bug (every branch is correctly gated, as traced above, and the suite exercises all five),
but the branch count raises the chance that a future change adds a sixth path without noticing an
existing one needs the same treatment — e.g. a later feature that also depends on `visibleEvents`
being empty could be tempted to duplicate the D-08 condition rather than compose it.
**Fix:** Optional, no action required now. If another conditional-empty-state branch is added
later, consider extracting the loading/error/empty/D-08 checks into one small guard clause helper
(or hoisting `substitutionCount`/`visibleEvents` derivation above the early returns into a tiny
`useMemo`-free helper function) so the five paths read as one ordered list rather than accumulating
inline.

---

_Reviewed: 2026-09-23T20:20:28Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
