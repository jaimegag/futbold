---
phase: 02-tournament-match-structure
plan: "04"
subsystem: frontend
tags: [tournament, crud, tanstack-query, tanstack-table, react-hook-form, zod, shadcn]
dependency_graph:
  requires: [02-02, 02-03]
  provides: [tournament-crud-ui, tournament-list-page, tournament-detail-page]
  affects: [frontend/src/features/tournament/]
tech_stack:
  added: []
  patterns:
    - TanStack Table with createColumnHelper for typed column definitions
    - shadcn Select component for format enum field in form
    - date-fns format + parseISO for ISO date display
    - useQuery with TOURNAMENTS_KEY constant shared between page and mutations hook
key_files:
  created:
    - frontend/src/types/tournament.ts
    - frontend/src/api/tournaments.ts
    - frontend/src/features/tournament/useTournamentMutations.ts
    - frontend/src/features/tournament/TournamentForm.tsx
    - frontend/src/features/tournament/TournamentTable.tsx
  modified:
    - frontend/src/features/tournament/TournamentPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
decisions:
  - "TOURNAMENTS_KEY exported from useTournamentMutations so TournamentPage and future pages share the same query key without duplication"
  - "TournamentTable uses createColumnHelper for type-safe column definitions rather than plain array"
  - "TournamentDetailPage uses enabled: !isNaN(tournamentId) guard to prevent fetching with invalid id"
metrics:
  duration_minutes: 4
  tasks_completed: 2
  tasks_total: 2
  files_created: 5
  files_modified: 2
  completed_date: "2026-03-03"
---

# Phase 2 Plan 4: Tournament Frontend CRUD Summary

Tournament CRUD UI with TanStack Query + TanStack Table + RHF/Zod form, including list page, detail stub, and mutations hook following the canonical roster pattern.

## What Was Built

### Task 1: Types, API client, mutations hook (commit: 55aa092)

- `frontend/src/types/tournament.ts` — `Tournament`, `CreateTournamentDto`, `UpdateTournamentDto` interfaces matching the backend response shape
- `frontend/src/api/tournaments.ts` — `tournamentsApi` with `getAll`, `getById`, `create`, `update`, `delete` following the `players.ts` pattern exactly
- `frontend/src/features/tournament/useTournamentMutations.ts` — `useCreateTournament`, `useUpdateTournament`, `useDeleteTournament` hooks; exports `TOURNAMENTS_KEY` constant

### Task 2: UI components (commit: e6c5fdc)

- `TournamentForm.tsx` — Dialog with 5 fields: name (required text), format (shadcn Select: LEAGUE/CUP), season (optional, regex validated `YYYY` or `YYYY-YY`), start/end date (optional `type="date"` inputs). `useEffect` includes `open` in deps for correct reset on re-open. Empty string optional fields normalized to `null` before API call.
- `TournamentTable.tsx` — TanStack Table using `createColumnHelper`. Name column navigates to `/tournaments/:id` on click. Format column renders a Badge. Start date formatted with `date-fns`. Edit/Delete action buttons.
- `TournamentPage.tsx` — Replaces stub. `useQuery(TOURNAMENTS_KEY)` for list, `useDeleteTournament` with `confirm()` guard, controls form dialog open/edit state.
- `TournamentDetailPage.tsx` — `useParams` + `useQuery(['tournament', id])` fetches individual tournament. Displays name, format badge, season/dates. Empty matches section with placeholder text. Back link to /tournaments.

## Success Criteria Verification

- Tournament CRUD UI fully functional: Yes — TournamentPage with create/edit/delete
- Season validation enforces YYYY or YYYY-YY format: Yes — `z.string().regex(/^\d{4}(-\d{2})?$/)`
- useEffect includes `open` in deps: Yes — `}, [open, editingTournament, form]`
- Empty string optional fields normalized to null: Yes — `values.season === '' ? null : ...`
- Row click navigates to detail page: Yes — `onClick={() => navigate('/tournaments/${row.original.id}')}`
- TypeScript compiles without errors: Yes — `npx tsc --noEmit` exits 0

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED
