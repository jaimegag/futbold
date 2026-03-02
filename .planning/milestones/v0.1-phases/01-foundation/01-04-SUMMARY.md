---
phase: 01-foundation
plan: "04"
subsystem: api, ui
tags: [java, spring-boot, react, tanstack-query, typescript]

# Dependency graph
requires:
  - phase: 01-foundation/01-03
    provides: "Roster UI with deactivate action, PlayerTable/columns/usePlayerMutations patterns"
provides:
  - "PATCH /api/players/{id}/reactivate endpoint returning updated player"
  - "DELETE /api/players/{id} endpoint returning 204 No Content"
  - "playersApi.reactivate() and playersApi.delete() API client functions"
  - "useReactivatePlayer and useDeletePlayer mutation hooks"
  - "Reactivate button on inactive rows, Delete button on all rows in roster table"
affects: [02-tournament-match-structure, 03-stats-standings]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Conditional action buttons in table: active rows show Deactivate, inactive rows show Reactivate"
    - "Delete with native confirm guard before mutate — mirrors deactivate confirm pattern"
    - "Spring @DeleteMapping returning ResponseEntity<Void> with 204 noContent"

key-files:
  created: []
  modified:
    - "backend/src/main/java/com/futbold/player/PlayerService.java"
    - "backend/src/main/java/com/futbold/player/PlayerController.java"
    - "frontend/src/api/players.ts"
    - "frontend/src/features/roster/usePlayerMutations.ts"
    - "frontend/src/features/roster/columns.tsx"
    - "frontend/src/features/roster/PlayerTable.tsx"
    - "frontend/src/features/roster/RosterPage.tsx"

key-decisions:
  - "Reactivate is a no-confirm action (unlike deactivate and delete) — reversible operations don't warrant friction"
  - "Delete button shown on all rows (active and inactive) — a deactivated player can still be permanently removed"

patterns-established:
  - "Conditional Deactivate/Reactivate toggle: ternary in columns.tsx actions cell based on player.active"
  - "Permanent delete with native confirm guard in RosterPage handler before calling mutate"

requirements-completed: [ROST-03]

# Metrics
duration: 2min
completed: 2026-03-01
---

# Phase 1 Plan 04: Reactivate and Delete Actions Summary

**Full-stack reactivate and permanent delete for roster lifecycle — PATCH /reactivate and DELETE endpoints, mutation hooks, and conditional UI buttons closing UAT gaps #10 and #11**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-01T17:25:34Z
- **Completed:** 2026-03-01T17:27:23Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments
- Added `reactivate()` and `delete()` methods to PlayerService and two matching endpoints to PlayerController
- Added `playersApi.reactivate()` and `playersApi.delete()` to the API client, plus `useReactivatePlayer` and `useDeletePlayer` hooks
- Wired Reactivate button (inactive rows only) and Delete button (all rows) into columns, PlayerTable props, and RosterPage handlers

## Task Commits

Each task was committed atomically:

1. **Task 1: Backend — reactivate and delete in PlayerService and PlayerController** - `871688c` (feat)
2. **Task 2: Frontend — API functions, mutation hooks, columns, table props, and RosterPage wiring** - `d614f17` (feat)

**Plan metadata:** _(docs commit — see final commit)_

## Files Created/Modified
- `backend/src/main/java/com/futbold/player/PlayerService.java` - Added reactivate() and delete() methods
- `backend/src/main/java/com/futbold/player/PlayerController.java` - Added PATCH /{id}/reactivate and DELETE /{id} endpoints
- `frontend/src/api/players.ts` - Added reactivate() and delete() API client functions
- `frontend/src/features/roster/usePlayerMutations.ts` - Added useReactivatePlayer and useDeletePlayer hooks
- `frontend/src/features/roster/columns.tsx` - Extended ColumnActions interface; added Reactivate (inactive rows) and Delete (all rows) buttons
- `frontend/src/features/roster/PlayerTable.tsx` - Extended PlayerTableProps and buildColumns call with onReactivate and onDelete
- `frontend/src/features/roster/RosterPage.tsx` - Imported new hooks, added handleReactivate and handleDelete, passed new props to PlayerTable

## Decisions Made
- Reactivate has no confirm dialog — it is a reversible, low-risk action, unlike deactivate and delete which have explicit confirm guards.
- Delete button is present on all rows (active and inactive) — a deactivated player may still need to be permanently removed.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Full roster lifecycle is now complete: create, edit, deactivate, reactivate, delete.
- UAT gaps #10 (reactivate) and #11 (delete) are closed.
- Phase 2 (Tournament and Match Structure) can begin with a stable roster foundation.

## Self-Check: PASSED

All files verified present. Both task commits (871688c, d614f17) confirmed in git log.

---
*Phase: 01-foundation*
*Completed: 2026-03-01*
