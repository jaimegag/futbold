---
phase: 13-cup-round-capacity
plan: 02
subsystem: ui
tags: [react, tanstack-query, radix-select, cup-bracket, capacity-enforcement]

# Dependency graph
requires:
  - phase: 13-01
    provides: CUP_ROUND_CAPACITY, CUP_ROUNDS, CUP_ROUND_LABELS exported from match.ts; bracket sorted by CUP_ROUNDS order
provides:
  - CupBracketSection hides per-round add button when round.matches.length >= CUP_ROUND_CAPACITY
  - MatchForm disables at-capacity rounds in round dropdown via bracket query
  - Edit mode excludes current match's round from capacity count (allows saving without round change)
affects: [cup-bracket, match-form, future-cup-features]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Conditional rendering (not just disabling) for capacity-exceeded UI — per D-03 decision"
    - "Bracket query in MatchForm enabled only for CUP tournaments with selected tournamentId"
    - "Edit-mode adjustment: subtract 1 from capacity count for the match's current round"

key-files:
  created: []
  modified:
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/features/match/MatchForm.tsx

key-decisions:
  - "isAtCapacity uses NOT RENDERED (not disabled) for bracket add button — hidden means absent, per D-03"
  - "bracketData query in MatchForm is enabled only when isCup && selectedTournamentId != null — avoids unnecessary fetches for LEAGUE tournaments"
  - "Edit-mode adjustment: when editing a match already in round R, subtract 1 from R's count so the user can save to the same round without being blocked"

patterns-established:
  - "Capacity check pattern: capacity = CUP_ROUND_CAPACITY[round as CupRound]; isAtCapacity = capacity != null && count >= capacity"
  - "Unknown/custom round names fall through to isAtCapacity=false — button/option remains available for non-standard rounds"

requirements-completed: [CUP-03, CUP-04]

# Metrics
duration: 3min
completed: 2026-03-25
---

# Phase 13 Plan 02: Cup Round Capacity Enforcement Summary

**Per-round capacity enforcement: bracket hides add button when full, match form greys out full rounds, edit mode preserves current round selectability**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-03-25T03:25:22Z
- **Completed:** 2026-03-25T03:28:10Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- CupBracketSection conditionally hides the "+ Add additional match" button per round when round.matches.length >= CUP_ROUND_CAPACITY[roundName]
- MatchForm fetches bracket data (enabled only for CUP tournaments) and uses it to disable at-capacity rounds in the round SelectItem dropdown
- Edit-mode adjustment ensures a match already in a full round can still be saved to that same round without being blocked

## Task Commits

Each task was committed atomically:

1. **Task 1: Hide add-match button in bracket when round is at capacity** - `05a4d9b` (feat)
2. **Task 2: Disable at-capacity rounds in MatchForm dropdown** - `6123006` (feat)

**Plan metadata:** (see final commit below)

## Files Created/Modified

- `frontend/src/features/tournament/CupBracketSection.tsx` - Added CUP_ROUND_CAPACITY import, isAtCapacity computation, conditional render of AddExternalMatchForm
- `frontend/src/features/match/MatchForm.tsx` - Added CUP_ROUND_CAPACITY import, bracket useQuery, roundMatchCounts derivation, isRoundAtCapacity helper, disabled prop on SelectItems

## Decisions Made

- "Hidden" means NOT rendered for the bracket add button (per D-03) — used `{!isAtCapacity && <AddExternalMatchForm />}` not `disabled`
- Bracket query in MatchForm is gated by `enabled: isCup && selectedTournamentId != null` to avoid unnecessary API calls for LEAGUE tournaments
- Edit-mode adjustment subtracts 1 from the current round count when editing, allowing save without forcing a round change

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 13-02 complete; CUP-03 and CUP-04 requirements satisfied
- Plan 13-03 (final verification/UAT) is the only remaining plan in the phase

## Self-Check: PASSED

- CupBracketSection.tsx: FOUND
- MatchForm.tsx: FOUND
- 13-02-SUMMARY.md: FOUND
- Commit 05a4d9b: FOUND
- Commit 6123006: FOUND

---
*Phase: 13-cup-round-capacity*
*Completed: 2026-03-25*
