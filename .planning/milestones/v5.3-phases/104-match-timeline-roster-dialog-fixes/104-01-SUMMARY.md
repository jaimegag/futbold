---
phase: 104-match-timeline-roster-dialog-fixes
plan: 01
subsystem: ui
tags: [react, tanstack-query, radix-checkbox, vitest, match-events]

# Dependency graph
requires: []
provides:
  - "Show substitutions checkbox on /matches/:id that hides/re-shows every SUBSTITUTION event (OUT-only included), shown by default, per-page-view state only"
  - "Single isSubstitution predicate in MatchEventTimeline.tsx, reused by isOutOnlySubstitution, the filter, the presence check and the hidden count"
affects: [104-02]

# Actuals (#2632)
actuals:
  tokens: 7175
  tasks: 3
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Filter-before-partition: compute visibleEvents ahead of sortEventsForTimeline so the untimed divider follows the filter with no extra logic"
    - "Checkbox row built once as a local element, reused across the card branch and the D-08 empty-state branch"

key-files:
  created: []
  modified:
    - frontend/src/features/match/MatchEventTimeline.tsx
    - frontend/src/features/match/MatchEventsSection.tsx
    - frontend/src/features/match/MatchEventTimeline.test.tsx
    - frontend/src/features/match/MatchEventsSection.test.tsx

key-decisions:
  - "Checkbox and filter live inside MatchEventTimeline (not MatchEventsSection) — the timeline already owns the events query, so D-04's presence check and D-07's count need no second query"
  - "showSubstitutions state lives in MatchEventsSection (D-06), passed to the timeline as two required props, so it survives the Edit events <-> Back to timeline round trip but resets on remount"
  - "D-08 hidden-only copy uses a literal apostrophe (not &apos;), matching the plan's exact acceptance-criteria grep and the project's existing native-`<label>`-style JSX text conventions"

patterns-established:
  - "MATCH-12 filter predicate: read event.eventType only, never player/guest fields, so OUT-only substitutions are never missed by count or filter (D-10)"

requirements-completed: [MATCH-12]

coverage:
  - id: D1
    description: "A viewer unchecks Show substitutions to hide every substitution (OUT-only included) and re-checks to restore the identical timeline, including a second idempotent cycle"
    requirement: "MATCH-12"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#Show substitutions toggle (MATCH-12) > a viewer unchecks Show substitutions to hide every substitution, OUT-only included, and re-checks to restore the identical timeline (SC-1, D-05, D-10)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Unchecked label reads 'Show substitutions (N)'; checked label has no count. A match with only hidden substitutions shows the D-08 muted line instead of an empty card. Goals/cards render identically in both states"
    requirement: "MATCH-12"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#hidden-state feedback (MATCH-12, D-04/D-07/D-08/D-09/D-10)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The hide state lives in MatchEventsSection: defaults to shown for viewer and manager alike, survives an Edit events -> Back to timeline round trip with no control visible in the grid, resets on remount, and is not gated on canWrite"
    requirement: "MATCH-12"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchEventsSection.test.tsx#MatchEventsSection substitution toggle state (MATCH-12)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Hiding substitutions is display-only: the queryKeys.matches.events cache MatchEventTable saves the whole match from is never filtered, and a cache update (e.g. after Save events) while hidden keeps the new substitution hidden and updates the count"
    requirement: "MATCH-12"
    verification:
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#Show substitutions toggle (MATCH-12) > hiding substitutions never filters the events cache..."
        status: pass
      - kind: unit
        ref: "frontend/src/features/match/MatchEventTimeline.test.tsx#Show substitutions toggle (MATCH-12) > a refetch while hidden keeps the new substitution hidden and updates the count..."
        status: pass
    human_judgment: false
  - id: D5
    description: "Real-browser visual contract (no UI-SPEC, D-14): checkbox row placement between the h2 row and the timeline card, phone-width (390px) fit with no overflow, and no checkbox for a match with zero substitutions"
    requirement: "MATCH-12"
    verification: []
    human_judgment: true
    rationale: "jsdom has no layout engine, so row placement and phone-width fit can only be seen in a browser. D-14 skipped the UI-SPEC that would otherwise define them. Recorded as a pending human-check for end-of-phase UAT (workflow.human_verify_mode = end-of-phase), not performed by this executor."

# Metrics
duration: ~45min
completed: 2026-09-23
status: complete
---

# Phase 104 Plan 01: Match Events "Show Substitutions" Toggle Summary

**A viewer-visible "Show substitutions" checkbox on `/matches/:id` that hides every SUBSTITUTION event (OUT-only included) via a single `isSubstitution` predicate, filtered before the existing timed/untimed partition, with state owned by `MatchEventsSection` and never persisted to the events cache.**

## Performance

- **Duration:** ~45 min
- **Started:** 2026-09-23 (session start)
- **Completed:** 2026-09-23T19:43:57Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- `MatchEventTimeline` gained `showSubstitutions`/`onShowSubstitutionsChange` required props, a single `isSubstitution` predicate (rewriting `isOutOnlySubstitution` to build on it), and a checkbox row rendered whenever the match has at least one substitution — never gated on `canWrite` (D-05).
- Filtering runs before `sortEventsForTimeline`, so the "minute not recorded" divider automatically follows the filtered list (D-09) with no separate logic.
- Unchecked, the label reads "Show substitutions (N)"; checked, it's plain "Show substitutions" (D-07). A match left with only hidden substitutions shows a distinct muted line, "Only substitutions recorded — they're hidden." (D-08), instead of the true-empty "No events recorded yet." copy.
- `MatchEventsSection` owns the hide state as a plain `useState(true)` sibling to `mode`/`gridDirty` (D-06): it survives an "Edit events" → "Back to timeline" round trip (the control never renders inside the grid, D-03) and resets on remount — nothing is written to browser storage.
- Hiding substitutions never mutates the `queryKeys.matches.events(matchId)` cache the edit grid seeds and saves the whole match from; a cache update while hidden (e.g. from a concurrent "Save events") keeps the new substitution hidden and updates the count.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end substitution toggle (tracer)** - `01908246` (feat)
2. **Task 2 RED: hidden-state feedback tests** - `67e11498` (test)
2. **Task 2 GREEN: hidden count label + D-08 empty-state line** - `0cb95f2e` (feat)
3. **Task 3: edit round trip, refetch, cache-integrity, full gate** - `9f0f702c` (test)

**Plan metadata:** commit pending (this SUMMARY + STATE/ROADMAP/REQUIREMENTS update)

_Task 2 is `tdd="true"`: split into a RED (`test(104-01)`) and GREEN (`feat(104-01)`) commit per the TDD gate; no REFACTOR commit was needed._

## Files Created/Modified
- `frontend/src/features/match/MatchEventTimeline.tsx` - `isSubstitution` predicate, `showSubstitutions`/`onShowSubstitutionsChange` props, filter-before-partition, checkbox row (built once), D-07 count label, D-08 hidden-only line
- `frontend/src/features/match/MatchEventsSection.tsx` - `showSubstitutions` state (plain `useState(true)`), passed to the timeline as props
- `frontend/src/features/match/MatchEventTimeline.test.tsx` - `renderTimeline` gains an optional props arg, new `renderSectionWithEvents` helper, MATCH-12 tracer test, hidden-state feedback describe (6 tests), cache-integrity and refetch-while-hidden tests
- `frontend/src/features/match/MatchEventsSection.test.tsx` - props-aware timeline stub with a `data-show-substitutions` attribute and a "toggle subs" control, `renderSection` now returns the render result, new substitution-toggle-state describe (4 tests)

## Decisions Made
- Checkbox and filter logic live inside `MatchEventTimeline` rather than `MatchEventsSection` — the timeline already owns the `queryKeys.matches.events(matchId)` query, so D-04's presence check and D-07's count need no second query call site (per CONTEXT.md's "Claude's Discretion").
- The D-08 muted line uses a literal apostrophe character (not `&apos;`) so the plan's exact acceptance-criteria grep (`"Only substitutions recorded — they're hidden."`) matches byte-for-byte; ESLint has no unescaped-entities rule configured in this repo, so both forms were lint-clean, and the literal form was chosen for grep fidelity.
- No new files, no new dependency (`ui/checkbox.tsx` and `ui/label.tsx` reused as-is per D-01), no persistence (D-06), no UI-SPEC (D-14).

## Deviations from Plan

None — plan executed exactly as written. All three tasks' acceptance criteria passed without requiring a Rule 1/2/3 auto-fix.

## Issues Encountered

None.

## Red-Check / Pre-Implementation Failure Evidence

**Task 1 tracer (RED before GREEN, all in one commit since `type="tracer"` not `tdd="true"`):**
The new tracer test failed at the checkbox lookup, as required:
```
TestingLibraryElementError: Unable to find an element with the text of: Show substitutions.
...
❯ src/features/match/MatchEventTimeline.test.tsx:464:35
    462|     renderSectionWithEvents(events, false);
    463|
    464|     const checkbox = await screen.findByRole('checkbox', { name: 'Show…
    |                                  ^
```
All 24 pre-existing tests passed unchanged. After implementing `isSubstitution`, the props, the filter, and the checkbox row: 25/25 passed.

**Task 2 (`tdd="true"`) RED, both required failures confirmed before implementation:**
```
FAIL src/features/match/MatchEventTimeline.test.tsx > hidden-state feedback (MATCH-12, D-04/D-07/D-08/D-09/D-10) > label carries the hidden count when unchecked, and no count when checked (D-07)
TestingLibraryElementError: Unable to find role="checkbox" and name "Show substitutions (3)"

FAIL src/features/match/MatchEventTimeline.test.tsx > hidden-state feedback (MATCH-12, D-04/D-07/D-08/D-09/D-10) > shows the D-08 hidden-only line when hiding subs leaves no events, keeping the checkbox visible
TestingLibraryElementError: Unable to find an element with the text: Only substitutions recorded — they're hidden.
```
(A third test, the `onShowSubstitutionsChange` control-contract test, also failed for the same D-07 reason since its second half queries the counted label — expected, since it incidentally depends on the same unimplemented behavior.) After implementing the D-07 label text and the D-08 branch: 31/31 passed.

**Task 3 round-trip red-check (D-06 observation proof, per the plan's explicit red-check step):**
Temporarily changed `MatchEventsSection.tsx`'s `MatchEventTimeline` call site to pass a literal `showSubstitutions={true}` instead of the state variable, then ran `MatchEventsSection.test.tsx`:
```
FAIL src/features/match/MatchEventsSection.test.tsx > MatchEventsSection substitution toggle state (MATCH-12) > the hidden state survives an Edit events -> Back to timeline round trip (D-03, D-06)
AssertionError: expected 'true' to be 'false' // Object.is equality
❯ src/features/match/MatchEventsSection.test.tsx:158:7
```
Restored with `git checkout -- frontend/src/features/match/MatchEventsSection.tsx`; `git diff --quiet -- frontend/src/features/match/MatchEventsSection.tsx` exited 0 (clean). Re-ran to green: 12/12 passed.

## User Setup Required

None - no external service configuration required.

## Known Stubs

None.

## Threat Flags

None beyond what PLAN.md's own `<threat_model>` already names (T-104-01, T-104-02) — both are mitigated in this plan: T-104-01 (cache integrity) by the Task 3 cache-integrity test, T-104-02 (filter correctness) by Task 2's D-10 test and Task 1's OUT-only assertions. No new trust boundary or dependency was introduced.

## Next Phase Readiness

Plan 01 (MATCH-12) is complete and the full frontend gate is green. Plan 02 (ROST-12) runs next in wave 2, on the same working tree — it shares no files with this plan but shares the frontend test suite and `git stash`-based red-check discipline. The Task 3 real-browser human-check (checkbox placement, phone-width fit, zero-checkbox case) is recorded as a pending human-check for end-of-phase UAT (`workflow.human_verify_mode = end-of-phase`) and was not performed by this executor.

## Self-Check: PASSED

- All 4 key files confirmed present on disk (`[ -f ]`): `MatchEventTimeline.tsx`, `MatchEventsSection.tsx`, `MatchEventTimeline.test.tsx`, `MatchEventsSection.test.tsx`.
- All 4 task commit hashes confirmed in `git log --oneline --all`: `01908246`, `67e11498`, `0cb95f2e`, `9f0f702c`.
- Re-ran plan-level `<verification>`: `npm --prefix frontend run lint` exit 0; `npm --prefix frontend run test` — 44 files / 523 tests passed (no `--no-file-parallelism` re-run needed, green on the default run); `npm --prefix frontend run build` exit 0, no `error TS`.
- `git log --oneline cce2a4b24f7cae33c63e679f81ae774170cb377a..HEAD -- backend/` printed nothing — no backend file touched in this phase.
- Acceptance-criteria greps for all three tasks re-verified: `isSubstitution` single definition, `=== 'SUBSTITUTION'` count 3, `sortEventsForTimeline(visibleEvents)` present, `useState(true)`/`onShowSubstitutionsChange={setShowSubstitutions}` each present once in `MatchEventsSection.tsx`, `id="show-substitutions"`/`htmlFor="show-substitutions"` each present once, D-08 copy grep (exact plan string) matches once.

---
*Phase: 104-match-timeline-roster-dialog-fixes*
*Completed: 2026-09-23*
