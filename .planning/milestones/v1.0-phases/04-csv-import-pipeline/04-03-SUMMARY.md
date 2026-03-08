---
phase: 04-csv-import-pipeline
plan: 03
subsystem: ui
tags: [react, tanstack-table, shadcn, dialog, csv-import]

requires:
  - phase: 04-01
    provides: ParseResponse shape (playerMappings, goalEvents, subEvents, scoreConflict, isReimport)
  - phase: 04-02
    provides: POST /api/import/confirm endpoint

provides:
  - /import route and Import nav item
  - ImportPage shell with "New Import" button
  - ImportDialog: 3-step upload → preview → re-import warning flow
  - ImportPreviewTable: TanStack Table with per-row player mapping dropdowns
  - useImportMutations: useParseCsv + useConfirmImport hooks

affects: [verification]

tech-stack:
  added: []
  patterns: [multi-step-dialog, local-state-machine, csv-name-to-id-resolution]

key-files:
  created:
    - frontend/src/types/import.ts
    - frontend/src/api/imports.ts
    - frontend/src/features/import/useImportMutations.ts
    - frontend/src/features/import/ImportPage.tsx
    - frontend/src/features/import/ImportDialog.tsx
    - frontend/src/features/import/ImportPreviewTable.tsx
  modified:
    - frontend/src/components/layout/AppNav.tsx
    - frontend/src/App.tsx

key-decisions:
  - "Dialog state uses React useState (no form library) — squad-like local state per CONTEXT.md decision"
  - "open in useEffect deps for dialog reset — per CLAUDE.md Radix Dialog pattern"
  - "resolveNameToId helper lives outside component to avoid closure stale-state issues"
  - "AMBIGUOUS gate: Confirm disabled until every AMBIGUOUS row has an explicit override"
  - "Editable opponent + matchDate in create mode: pre-filled from CSV, manager can correct before confirming"

patterns-established:
  - "Multi-step Dialog state machine: step useState ('upload'|'preview'|'warning') drives conditional rendering"
  - "CSV name resolution: resolvedOverrides map (csvName → playerId|null) layered over auto-matched IDs"

requirements-completed: [IMPT-01, IMPT-02, IMPT-03]

duration: 25min
completed: 2026-03-07
---

# Plan 04-03: CSV Import Frontend Summary

**Multi-step ImportDialog (upload → preview → re-import warning) with ImportPreviewTable and per-row name-mapping dropdowns wired to parse + confirm endpoints**

## Performance

- **Duration:** ~25 min
- **Tasks:** 2/2 (+ checkpoint pending human verification)
- **Files modified:** 8

## Accomplishments
- TypeScript types for full import contract (ParseResponse, PlayerMapping, ConfirmRequest, etc.) (Task 1)
- API layer (importsApi.parse + importsApi.confirm), useParseCsv + useConfirmImport mutations (Task 1)
- Import nav item + /import route + ImportPage shell (Task 1)
- ImportPreviewTable: TanStack Table, MATCHED rows show name with override Select, AMBIGUOUS/UNRECOGNIZED show mandatory dropdown (Task 2)
- ImportDialog: 3-step state machine with file upload, mode/tournament/match selectors, score conflict UI, AMBIGUOUS gate, re-import warning step (Task 2)

## Task Commits

1. **Task 1: Types, API layer, mutations, nav + route wiring** — `5a39ec1` (feat)
2. **Task 2: ImportPreviewTable + ImportDialog multi-step flow** — `db32baa` (feat)

## Files Created/Modified
- `frontend/src/types/import.ts` — full TypeScript contract
- `frontend/src/api/imports.ts` — parse (multipart) and confirm endpoints
- `frontend/src/features/import/useImportMutations.ts` — useParseCsv, useConfirmImport
- `frontend/src/features/import/ImportPage.tsx` — page shell
- `frontend/src/features/import/ImportDialog.tsx` — full 3-step dialog
- `frontend/src/features/import/ImportPreviewTable.tsx` — TanStack Table with mapping dropdowns
- `frontend/src/components/layout/AppNav.tsx` — Import nav item added
- `frontend/src/App.tsx` — /import route added

## Decisions Made
- resolveNameToId defined as module-level function (not inside component) to avoid stale closure issues when called from handleConfirm
- eslint-disable comment on useEffect deps line: parseMutation and confirmMutation are stable refs; adding them would cause reset on every render

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
- Agent hit rate limit after Task 1; ImportDialog stub remained unimplemented. Orchestrator implemented ImportDialog.tsx directly.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Human verification checkpoint required: start backend (:8080) + frontend (:5173), test full import flow end-to-end with the sample CSV

---
*Phase: 04-csv-import-pipeline*
*Completed: 2026-03-07*
