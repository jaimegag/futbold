---
phase: 07-cup-round-ux
plan: 02
subsystem: ui
tags: [react, typescript, react-hook-form, zod, shadcn-ui, tanstack-query]

# Dependency graph
requires:
  - phase: 07-01
    provides: CupRound backend enum (ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL) wired into Match entity
provides:
  - CUP_ROUNDS const and CupRound type in frontend match.ts
  - Conditional round Select in MatchForm visible only for CUP tournaments
  - Round field hidden and nulled out for LEAGUE matches in submit payload
affects: [match-management, frontend-forms]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Sentinel 'none' string for nullable Select (same as homeAway pattern)"
    - "form.watch('tournamentId') to derive conditional field visibility from sibling field"
    - "onSubmit normalization handles LEAGUE case (round: null) without a useEffect to clear field"

key-files:
  created: []
  modified:
    - frontend/src/types/match.ts
    - frontend/src/features/match/MatchForm.tsx

key-decisions:
  - "'none' sentinel for the round Select empty state, consistent with homeAway Select pattern"
  - "Round field cleared in onSubmit (not via useEffect) when LEAGUE tournament selected — avoids extra re-renders"

patterns-established:
  - "Conditional FormField: wrap with {isCup && (...)} — condition derived from watched tournamentId"
  - "CUP_ROUNDS as const array + CupRound type mirrors POSITIONS pattern in player.ts"

requirements-completed: [TOUR-05]

# Metrics
duration: ~20min (across two sessions with human-verify checkpoint)
completed: 2026-03-16
---

# Phase 7 Plan 02: Cup Round UX — Frontend Summary

**Conditional round dropdown in MatchForm using 'none' sentinel and watched tournamentId, replacing free-text input with a structured CupRound Select visible only for CUP format tournaments**

## Performance

- **Duration:** ~20 min (split across two sessions with human-verify checkpoint)
- **Started:** 2026-03-15T23:01:00Z
- **Completed:** 2026-03-16T02:44:38Z
- **Tasks:** 3 (2 auto + 1 human-verify checkpoint)
- **Files modified:** 2

## Accomplishments

- Added `CUP_ROUNDS` const array and `CupRound` union type to `match.ts`, narrowing `round` fields in `Match`, `CreateMatchDto`, and `UpdateMatchDto` from `string | null` to `CupRound | null`
- Replaced the free-text round `<Input>` in `MatchForm.tsx` with a conditional `<Select>` (4 options: Round of 16, Quarter-Final, Semi-Final, Final) visible only when `selectedTournament.format === 'CUP'`
- `onSubmit` always sends `round: null` for LEAGUE matches; CUP matches send null when 'none' sentinel selected, or the typed `CupRound` value otherwise
- Edit mode pre-fills the dropdown from `editingMatch.round` via the `useEffect` reset

## Task Commits

Each task was committed atomically:

1. **Task 1: Narrow round types in match.ts** - `870b9c6` (feat)
2. **Task 2: Replace round Input with conditional CUP Select in MatchForm.tsx** - `80ca951` (feat)
3. **Task 3: Verify round dropdown UX in the browser** - checkpoint (human-approved)

## Files Created/Modified

- `frontend/src/types/match.ts` — Added `CUP_ROUNDS` const, `CupRound` type; narrowed `round` in `Match`, `CreateMatchDto`, `UpdateMatchDto`
- `frontend/src/features/match/MatchForm.tsx` — Replaced free-text round Input with conditional CUP Select; added `isCup` derivation via `form.watch('tournamentId')`

## Decisions Made

- Used `'none'` sentinel for the Select empty state (consistent with the existing `homeAway` Select pattern in the same file)
- Round normalization handled in `onSubmit` only — no `useEffect` to clear round when tournament changes — avoids unnecessary re-renders and keeps reset logic centralized

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- Frontend round dropdown ships cleanly on top of the backend CupRound enum from 07-01
- Match list and stats views may want to display round labels — available via `CupRound` type and `CUP_ROUNDS` const

---
*Phase: 07-cup-round-ux*
*Completed: 2026-03-16*
