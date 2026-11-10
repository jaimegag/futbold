---
phase: 106-match-timeline-substitution-accessibility-refactor
plan: 01
subsystem: ui
tags: [react, aria-live, accessibility, vitest, testing-library]

# Dependency graph
requires:
  - phase: 104-match-timeline-roster-dialog-fixes
    provides: MatchEventTimeline's MATCH-12 substitution toggle (checkboxRow, isSubstitution, (N) label), owned by MatchEventsSection
provides:
  - "TimelineMessageState type and the non-exported TimelineMessage sub-component: single home for the empty and hidden-only messages"
  - "A single post-guard render path in MatchEventTimeline: checkboxRow, then either TimelineMessage or the timeline card"
  - "A polite, sr-only aria-live status span inside checkboxRow announcing '{N} substitutions hidden' / '1 substitution hidden' only while hidden"
affects: [106-02-match-timeline-substitution-accessibility-refactor (real-browser MATCH-14 check against this committed code)]

# Actuals (#2632)
actuals:
  tokens: 2983
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Local, non-exported sub-component (TimelineMessage) for two mutually-exclusive message states, replacing two separate early returns, per D-02"
    - "Present-but-empty aria-live=polite span co-located inside an existing stable-position row rather than a separate conditionally-mounted node, so toggling never unmounts/remounts the live region (D-03/D-07)"
    - "Inline pluralization ternary, no shared pluralize utility (same call as Phase 105)"

key-files:
  created: []
  modified:
    - frontend/src/features/match/MatchEventTimeline.tsx
    - frontend/src/features/match/MatchEventTimeline.test.tsx

key-decisions:
  - "Followed 106-CONTEXT.md D-01..D-08 exactly: only the empty/hidden-only messages unify (isError/isPending guards untouched); role=status chosen for the live region under Claude's Discretion (aria-live=polite is the CONTEXT requirement)"
  - "Used renderSectionWithEvents (the real MatchEventsSection toggle state), not the controlled-prop renderTimeline helper, for all new tests — a same-node-identity claim only means something across a real state transition"

patterns-established:
  - "Node-identity red-check idiom: capture a DOM node via .closest('div') before a real state transition, assert .toBe() after; red-check the assertion with a branch-dependent React key mutation (forces a remount), not by reverting the feature"

requirements-completed: [MATCH-13, MATCH-15]

coverage:
  - id: D1
    description: "MatchEventTimeline collapses its zero-events and hidden-only early returns into one render path (checkboxRow, then TimelineMessage or the card), copy and classes byte-identical to before"
    requirement: MATCH-15
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#renders no live region for a match with no substitutions or no events (Phase 104 D-04 unchanged, MATCH-15 empty edge)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#renders an empty event array as \"No events recorded yet.\" and nothing else (D-05) [pre-existing, unedited]"
        status: pass
    human_judgment: false
  - id: D2
    description: "A polite, visually hidden live region inside the checkbox row announces the hidden-substitution count ('{N} substitutions hidden', singular '1 substitution hidden') only while hidden, staying in step with the visible (N) label, and stays the same DOM node across the toggle in both directions"
    requirement: MATCH-13
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#keeps the checkbox row and its live region as the same nodes across the toggle on a substitutions-only match, announcing \"2 substitutions hidden\" only while hidden (D-03, D-06, D-07)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#announces the pluralized count on a mixed match and follows a refetch while hidden (D-05, D-07)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#uses the singular form for one hidden substitution on a single-substitution match, with the hidden-only message (D-05, D-06)"
        status: pass
    human_judgment: true
    rationale: "jsdom cannot observe an actual screen-reader announcement (CONTEXT D-09/discretion). The real-browser confirmation is MATCH-14, deferred to Plan 02, which needs this code committed and a running app."

duration: ~10min
completed: 2026-09-24
status: complete
---

# Phase 106 Plan 01: Match Timeline Substitution Accessibility & Refactor Summary

**Unified MatchEventTimeline's empty/hidden-only messages into one `TimelineMessage` sub-component on a single render path, and added a polite `sr-only` `aria-live` region announcing "{N} substitutions hidden" that stays present (empty while shown) at a stable DOM position across the toggle.**

## Performance

- **Duration:** ~10 min (2026-09-24T23:28 → 23:36 local)
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- MATCH-15: Removed the two separate early returns (zero-events, D-08 hidden-only) and replaced them with one render path after the `isError`/`isPending` guards — `checkboxRow`, then either the new local `TimelineMessage` sub-component or the timeline card. Copy and classes (`text-sm text-muted-foreground`) are byte-identical to before.
- MATCH-13: Added `<span role="status" aria-live="polite" className="sr-only">` as the last child of `checkboxRow`, reading the existing `substitutionCount` (never a re-derived filter) so the announced number can never disagree with the visible `(N)` label. Empty while `showSubstitutions` is true; `"{N} substitutions hidden"` / `"1 substitution hidden"` while hidden.
- D-03 structural coupling proven, not just implemented: a red-first test drives the real `MatchEventsSection` toggle on a substitutions-only match and asserts the checkbox row and the live region are the **same DOM node** (`.toBe()`) before and after toggling in both directions.
- 4 new tests added (46 → 49 total across the two test files), all additive — zero lines of the 45 pre-existing tests edited or removed (D-04, verified by `git diff` against the phase base commit).

## Task Commits

1. **Task 1: End-to-end live region + unified render path, red-first via the real toggle** - `67879139` (feat)
2. **Task 2: Pin plural/refetch/singular/absent-region cases, mutation-red-checked** - `c85748a4` (test)

**Plan metadata:** commit pending (this SUMMARY + STATE.md/ROADMAP.md/REQUIREMENTS.md)

## Files Created/Modified

- `frontend/src/features/match/MatchEventTimeline.tsx` — Added `TimelineMessageState`/`TimelineMessage`; folded `events` into `allEvents = events ?? []`; added `hiddenAnnouncement` and the live-region span inside `checkboxRow`; added `messageState`; collapsed both post-guard returns into one wrapper `<div>`.
- `frontend/src/features/match/MatchEventTimeline.test.tsx` — New describe `'substitutions-hidden live region and unified message path (MATCH-13, MATCH-15)'` with 4 tests (node-identity/plural/refetch, singular, absent-region).

## Red-First and Mutation Red-Check Evidence

**Task 1 red run** (before implementing):
```
Test Files  1 failed (1)
     Tests  1 failed | 33 passed (34)
```
Failure: `TestingLibraryElementError: Unable to find an accessible element with the role "status"` at `MatchEventTimeline.test.tsx:838` (`screen.getByRole('status')`).

**Task 1 node-identity mutation red-check:** added `key={messageState ?? 'card'}` to the wrapper `<div>` (forces a remount on state change). Result:
```
Tests  1 failed | 33 passed (34)
```
Failure: `expect(screen.getByRole('checkbox', { name: 'Show substitutions (2)' }).closest('div')).toBe(row)` — AssertionError, received a different `<div>` (was remounted). Mutation reverted; rerun green at 34 passed.

**Task 2, three mutations, each applied, rerun, reverted:**
- **(i)** Singular ternary arm also returns `'substitutions'` → test (b) fails: `AssertionError: expected '1 substitutions hidden' to be '1 substitution hidden'`.
- **(ii)** `hiddenAnnouncement` ignores `showSubstitutions` (always holds the count text) → Task 1's test fails on its while-shown `''` assertion (`AssertionError: expected '2 substitutions hidden' to be ''`), and test (a) fails on its final `''` assertion (`AssertionError: expected '3 substitutions hidden' to be ''`).
- **(iii)** Live-region span moved out of `checkboxRow` to render unconditionally as the wrapper's first child → test (c) fails on the goal-only case: `AssertionError: expected <span role="status" …(2)></span> to be null`.

After the last revert: `git diff HEAD -- frontend/src/features/match/MatchEventTimeline.tsx` printed nothing (empty).

## Verification Run Summary

- Per-file run: `Test Files 2 passed (2)`, `Tests 49 passed (49)` — 37 in `MatchEventTimeline.test.tsx`, 12 in `MatchEventsSection.test.tsx`.
- `npm --prefix frontend run lint` — exit 0, no findings.
- `npm --prefix frontend run test` (full suite) — green on the **first, default-parallelism run**: `Test Files 44 passed (44)`, `Tests 528 passed (528)`. The `--no-file-parallelism` rerun rule (project memory: flaky under default parallelism) was not needed this run.
- `npm --prefix frontend run build` — `tsc -b && vite build` succeeded, `✓ built in 1.95s`.
- D-04 diff gate: `git diff 991f9128...HEAD -- MatchEventTimeline.test.tsx` has no removed/edited line (only additions); `MatchEventsSection.test.tsx`/`MatchEventsSection.tsx` are byte-identical to the phase base commit.
- Scope check: `git diff --name-only 991f9128...HEAD -- frontend backend` lists only `MatchEventTimeline.tsx` and `MatchEventTimeline.test.tsx`.
- All acceptance-criteria `grep` checks from both tasks passed (span literal count 1, `text-sm text-muted-foreground` count 2, `TimelineMessage(` count 1 non-exported, D-05 ternary literal count 1, `useEffect` count 2, zero timer/ref usage, `allEvents` const count 1, all four new test titles present, both plural/singular literal strings present).

## Decisions Made

- Followed 106-CONTEXT.md D-01 through D-08 exactly: `isError`/`isPending` guards untouched; message copy/classes byte-identical; `substitutionCount` is the single source read by both the visible label and the announcement.
- `role="status"` chosen for the live-region element (Claude's Discretion per CONTEXT — `aria-live="polite"` was the fixed requirement; the tag/role choice was open). `role="status"` also makes `screen.getByRole('status')` unambiguous in tests, since no other element in `frontend/src` carries that role.
- Used `renderSectionWithEvents` (the real `MatchEventsSection` toggle state owner) rather than the controlled-prop `renderTimeline` helper for every new test in this plan, per 106-PATTERNS.md guidance — a same-node-identity assertion only proves something across a genuine state transition, not a prop flip forced by the test.

## Deviations from Plan

None — plan executed exactly as written. No Rule 1/2/3 auto-fixes were needed; the existing code already had no gaps this plan's scope required filling beyond what MATCH-13/MATCH-15 specified.

## Issues Encountered

None. The red-first test failed exactly as predicted (missing `role="status"` element), and every mutation red-check reddened on the exact assertion the plan named.

## Known Stubs

None. No hardcoded empty values, placeholder text, or unwired data sources were introduced.

## Threat Flags

None. This plan's threat model (T-106-01, T-106-02) already covers the only new surface (the live-region text, and the render-path refactor); no additional trust boundary or endpoint was introduced.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 02 (MATCH-14) can proceed: the refactored `MatchEventTimeline.tsx` is committed, so the real-browser check (throwaway match, substitutions-only + toggle-off state at 1280px/390px) has stable code to verify against.
- No blockers. `.planning/todos/pending/2026-09-24-show-substitutions-aria-live-count.md` and `.planning/todos/pending/2026-09-24-match-event-timeline-return-paths.md` are resolved by this plan's code (MATCH-13/MATCH-15) but are closed by hand at phase completion per CLAUDE.md, not by this plan.

---
*Phase: 106-match-timeline-substitution-accessibility-refactor*
*Completed: 2026-09-24*

## Self-Check: PASSED

All claimed files and commits verified present on disk / in git history:
- `frontend/src/features/match/MatchEventTimeline.tsx` — FOUND
- `frontend/src/features/match/MatchEventTimeline.test.tsx` — FOUND
- `.planning/phases/106-match-timeline-substitution-accessibility-refactor/106-01-SUMMARY.md` — FOUND
- Commit `67879139` — FOUND
- Commit `c85748a4` — FOUND
