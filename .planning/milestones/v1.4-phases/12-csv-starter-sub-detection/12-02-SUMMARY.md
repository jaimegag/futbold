---
phase: 12-csv-starter-sub-detection
plan: "02"
subsystem: ui

tags: [react, typescript, tanstack-table, shadcn, import, csv, badge]

requires:
  - phase: 12-csv-starter-sub-detection
    plan: "01"
    provides: isStarter field on backend PlayerMapping and MappedPlayerDto DTOs; CsvParser detects Starting Lineup section

provides:
  - isStarter: boolean on frontend PlayerMapping interface in import.ts
  - isStarter: boolean on frontend MappedPlayerDto interface in import.ts
  - ImportPreviewTable Role column showing Starter/Sub badge per player row
  - ImportDialog handleConfirm() propagates isStarter through confirm request MappedPlayerDto

affects:
  - CSV import confirm flow — backend now receives isStarter per player

tech-stack:
  added: []
  patterns:
    - ROLE_BADGE Record<string, string> constant pattern mirrors STATUS_BADGE for badge color lookup
    - columnHelper.accessor('isStarter') with conditional label for boolean badge columns

key-files:
  created: []
  modified:
    - frontend/src/types/import.ts
    - frontend/src/features/import/ImportPreviewTable.tsx
    - frontend/src/features/import/ImportDialog.tsx

key-decisions:
  - "badge variant='outline' with explicit className overrides follows same pattern as STATUS_BADGE — no new variant needed"
  - "ROLE_BADGE keyed by label string ('Starter'/'Sub') rather than boolean — makes color lookup readable at the call site"

patterns-established:
  - "Boolean badge columns: derive string label from boolean, use label to look up color in a Record<string, string> constant"

requirements-completed:
  - IMPT-08

duration: 20min
completed: "2026-03-25"
---

# Phase 12 Plan 02: CSV Starter/Sub Detection Summary

**Starter/Sub role badge added to import preview table as the 3rd column; isStarter propagates from parse response through frontend types to confirm request MappedPlayerDto**

## Performance

- **Duration:** 20 min
- **Started:** 2026-03-24T23:51:26Z
- **Completed:** 2026-03-25T00:11:06Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- `PlayerMapping` and `MappedPlayerDto` interfaces in `frontend/src/types/import.ts` both gain `isStarter: boolean`, matching the updated backend DTOs from Plan 01
- `ImportDialog.handleConfirm()` now includes `isStarter: m.isStarter` in the `MappedPlayerDto` objects sent to the backend confirm endpoint — the full isStarter pipeline is closed
- `ImportPreviewTable` gains a `Role` column as the 3rd column (CSV Name, Minutes, **Role**, Roster Player, Status) with a `Starter` badge (blue: bg-blue-100/text-blue-800) or `Sub` badge (slate: bg-slate-100/text-slate-600) using `variant="outline"` on the shadcn Badge component

## Task Commits

Each task was committed atomically:

1. **Task 1: Add isStarter to frontend types and ImportDialog confirm flow** - `07623bc` (feat)
2. **Task 2: Add Role badge column to ImportPreviewTable** - `8093695` (feat)

## Files Created/Modified

- `frontend/src/types/import.ts` — Added `isStarter: boolean` to `PlayerMapping` and `MappedPlayerDto` interfaces
- `frontend/src/features/import/ImportDialog.tsx` — `handleConfirm()` includes `isStarter: m.isStarter` in `MappedPlayerDto` construction
- `frontend/src/features/import/ImportPreviewTable.tsx` — Added `ROLE_BADGE` constant; added `isStarter` column with Starter/Sub Badge between Minutes and Roster Player columns

## Decisions Made

- Badge uses `variant="outline"` with explicit `className` color overrides — consistent with STATUS_BADGE pattern already in the file; no new shadcn variant needed
- `ROLE_BADGE` keyed by string label ('Starter'/'Sub') rather than boolean — makes the call site `ROLE_BADGE[label]` self-documenting

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

Node modules not installed in the git worktree. Used the main workspace `tsc` binary at `/Users/jaime/workspace/futbold/frontend/node_modules/.bin/tsc` to verify TypeScript compilation. Both tasks compiled clean with zero errors.

## Next Phase Readiness

- The full isStarter pipeline is complete: CsvParser detects starters → backend DTOs carry isStarter → frontend types match → preview table shows Role badge → confirm request sends isStarter → service writes SquadRole.STARTER or SUB
- IMPT-08 requirement is fully delivered
- Phase 12 is complete; Phase 13 (Cup Round Capacity) is the final phase in v1.4

---
*Phase: 12-csv-starter-sub-detection*
*Completed: 2026-03-25*

## Self-Check: PASSED

All files present and all commits verified:
- frontend/src/types/import.ts — FOUND
- frontend/src/features/import/ImportPreviewTable.tsx — FOUND
- frontend/src/features/import/ImportDialog.tsx — FOUND
- 12-02-SUMMARY.md — FOUND
- Commit 07623bc (Task 1 feat) — FOUND
- Commit 8093695 (Task 2 feat) — FOUND
