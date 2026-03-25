---
phase: 13-cup-round-capacity
plan: 04
subsystem: ui
tags: [react, shadcn, select, cup-bracket, capacity-enforcement]

# Dependency graph
requires:
  - phase: 13-cup-round-capacity/13-02
    provides: CUP_ROUND_CAPACITY and CUP_ROUND_LABELS from match.ts; bracket data shape with rounds/matches
provides:
  - Select-based round picker in the "Add additional match to new round" form in CupBracketSection
affects: [13-cup-round-capacity]

# Tech tracking
tech-stack:
  added: []
  patterns: [Select dropdown with disabled items for capacity enforcement in bracket new-round form]

key-files:
  created: []
  modified:
    - frontend/src/features/tournament/CupBracketSection.tsx

key-decisions:
  - "roundMatchCounts Map computed from bracket data before JSX for O(1) capacity lookup per CUP_ROUND"
  - "Select value={newRound || undefined} so placeholder shows when no round selected (Radix requires undefined not empty string for placeholder)"

patterns-established:
  - "Capacity-aware Select: compute counts map from data, disable SelectItem when count >= capacity"

requirements-completed:
  - CUP-04

# Metrics
duration: 5min
completed: 2026-03-25
---

# Phase 13 Plan 04: Cup Round Capacity Summary

**Select dropdown with at-capacity round disabling replaces free-text Input in CupBracketSection new-round form**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-03-25T00:00:00Z
- **Completed:** 2026-03-25T00:05:00Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments
- Replaced `<Input placeholder="Round name">` in the bottom "Add additional match to new round" form with a `<Select>` component showing all 5 CUP_ROUNDS options with human-readable labels
- Rounds already at capacity are disabled (greyed out) in the dropdown, enforcing the same capacity rules as the per-round add button
- TypeScript compiles cleanly with no errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Replace Input with Select dropdown in new-round form** - `23355c2` (feat)

**Plan metadata:** _(to be added in final commit)_

## Files Created/Modified
- `frontend/src/features/tournament/CupBracketSection.tsx` - Added Select import, CUP_ROUND_LABELS import, roundMatchCounts Map computation, replaced free-text Input with capacity-aware Select

## Decisions Made
- `roundMatchCounts` Map computed once before JSX, outside the Select render, to avoid re-computing per-item
- Used `value={newRound || undefined}` on the Select to trigger the placeholder when `newRound` is an empty string, since Radix Select requires `undefined` (not `''`) to show the placeholder text

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- CUP-04 complete: round dropdown disables at-capacity rounds in both the MatchForm (plan 13-02) and CupBracketSection new-round form (this plan)
- Phase 13 UAT test 3 should now pass on retest
- All phase 13 plans complete; phase ready for verification/closure

---
*Phase: 13-cup-round-capacity*
*Completed: 2026-03-25*

## Self-Check: PASSED
- FOUND: frontend/src/features/tournament/CupBracketSection.tsx
- FOUND: commit 23355c2 (feat(13-04): replace free-text round input with Select dropdown in new-round form)
