---
phase: 02-tournament-match-structure
plan: 07
subsystem: ui
tags: [react, tanstack-query, react-hook-form, zod, shadcn-ui, match-detail, squad-picker, tournament-detail]

# Dependency graph
requires:
  - phase: 02-06
    provides: useUpdateScore, useUpdateStatus, useUpdateSquad exported from useMatchMutations; matchesApi.getSquad/updateSquad; MATCHES_KEY
  - phase: 02-05
    provides: Backend endpoints for score, status, squad update with lock/unlock semantics
  - phase: 02-04
    provides: TournamentDetailPage stub and tournamentsApi.getById

provides:
  - MatchDetailPage at /matches/:id with score entry, status management, and squad picker
  - SquadPicker component with STARTER/SUB toggle and completed-match lock/unlock
  - TournamentDetailPage showing filtered match list with color-coded result rows
affects: [03-stats-standings, 05-player-views]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Local state (not React Hook Form) for list-based squad management
    - window.confirm() guard for destructive unlock action on completed match
    - Client-side filter of full matches list by tournamentId (acceptable for small dataset)

key-files:
  created:
    - frontend/src/features/match/SquadPicker.tsx
  modified:
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx

key-decisions:
  - "SquadPicker uses local state (not RHF) because squad is a list structure, not a form"
  - "TournamentDetailPage filters allMatches client-side by tournamentId — no separate API endpoint needed for small datasets"
  - "window.confirm() used for squad unlock guard per CONTEXT.md specification — simple, no Dialog overhead"

patterns-established:
  - "Squad lock: isLocked = matchStatus === COMPLETED; amber warning + disabled save + Unlock button"
  - "Score form: z.number() + valueAsNumber (never z.coerce.number()) per project conventions"
  - "resultClass() helper used in both MatchTable and TournamentDetailPage for consistent color coding"

requirements-completed: [MTCH-02, MTCH-03]

# Metrics
duration: 2min
completed: 2026-03-03
---

# Phase 2 Plan 07: Match Detail Page, Squad Picker, and Tournament Detail Summary

**Match detail page at /matches/:id with score entry, W/D/L badge, status management, and SquadPicker with STARTER/SUB toggle and completed-match lock/unlock; TournamentDetailPage shows filtered match list**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-03T00:15:22Z
- **Completed:** 2026-03-03T00:17:15Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- MatchDetailPage replaces stub with full score/status/squad management at /matches/:id
- SquadPicker shows ALL players (active and inactive), toggles STARTER/SUB, locks on COMPLETED with unlock confirm
- TournamentDetailPage shows filtered match list (client-side) with color-coded result rows navigating to /matches/:id
- TypeScript compiles without errors across all files

## Task Commits

Each task was committed atomically:

1. **Task 1: MatchDetailPage with score, status, and squad sections** - `f221502` (feat)
2. **Task 2: Complete TournamentDetailPage with match list** - `2d7e19f` (feat)

## Files Created/Modified

- `frontend/src/features/match/MatchDetailPage.tsx` - Full match detail page: header with opponent+date+tournament chip, match info (status badge, venue, H/A), score section (z.number()+valueAsNumber form + large score display + W/D/L badge when COMPLETED), status section (shadcn Select + manual update), squad section (SquadPicker)
- `frontend/src/features/match/SquadPicker.tsx` - Squad management component: initializes from getSquad API, checkbox per player, STARTER/SUB toggle button, locked amber warning when COMPLETED, Unlock button with window.confirm() guard, Save Squad button disabled when locked or not dirty
- `frontend/src/features/tournament/TournamentDetailPage.tsx` - Replaces placeholder with real tournament info + filtered match list (color-coded rows, navigate to /matches/:id on click, empty state message)

## Decisions Made

- SquadPicker uses local state (not React Hook Form) because the squad is a dynamic list, not a fixed-shape form — RHF doesn't suit list manipulation with add/remove/toggle semantics
- TournamentDetailPage filters the full allMatches list client-side by tournamentId rather than adding a query param to the backend — acceptable for small dataset, avoids Plan 07 scope creep
- window.confirm() used for the squad unlock guard as specified in CONTEXT.md — simple, no extra Dialog component needed

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All MTCH-02 (score/result) and MTCH-03 (squad selection) requirements delivered
- Phase 3 (Stats & Standings) can now consume match results and squad data from the backend
- SquadPicker is ready to be extended with event tracking (Phase 3) once match events UI is needed

---
*Phase: 02-tournament-match-structure*
*Completed: 2026-03-03*
