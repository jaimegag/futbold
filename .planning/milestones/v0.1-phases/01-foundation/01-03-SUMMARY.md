---
phase: 01-foundation
plan: 03
subsystem: ui
tags: [react, tanstack-query, tanstack-table, react-hook-form, zod, shadcn, typescript]

# Dependency graph
requires:
  - phase: 01-01
    provides: Vite + React scaffold, shadcn/ui components (Table, Avatar, Badge, Form, Input, Button, Dialog), Tailwind v4
  - phase: 01-02
    provides: Player REST API (GET/POST/PUT/PATCH/POST-photo), JSON shape with id/name/jerseyNumber/positions/photoUrl/active

provides:
  - Working roster page at / (root) — manager can add, edit, deactivate players and upload photos
  - PlayerAvatar component with deterministic-color initials fallback
  - PositionBadge component color-coded by group (GK=yellow, def=blue, mid=green, fwd=red)
  - DataTable (TanStack Table) sorted by jersey number ascending, with deactivated rows greyed inline
  - PlayerForm dialog (react-hook-form + Zod) shared for add and edit, with photo upload
  - TanStack Query mutation hooks (create/update/deactivate/uploadPhoto) each invalidating ['players']
  - Typed API layer (playersApi) and canonical TypeScript interfaces for Player, CreatePlayerDto, UpdatePlayerDto
affects:
  - 02-tournament (UI pattern: DataTable + Dialog form + TanStack Query mutations established here)
  - 03-stats (PlayerAvatar and PositionBadge reusable primitives)
  - 05-player-views (Player types and API layer reused)

# Tech tracking
tech-stack:
  added:
    - "@tanstack/react-table v8 — DataTable with sorting"
    - "react-hook-form v7 — form state management"
    - "@hookform/resolvers v5 — Zod v4 adapter"
    - "zod v4 — schema validation"
  patterns:
    - "Feature folder under src/features/{name}/ containing page, table, form, columns, hooks"
    - "useQuery(['players'], playersApi.getAll) + useMutation + invalidateQueries(['players']) for CRUD"
    - "buildColumns(actions) factory — column defs separated from table component for testability"
    - "z.number() + valueAsNumber on input — required for Zod v4 / @hookform/resolvers v5 type compatibility"
    - "Deterministic color via hash(name) % palette — no random per render"

key-files:
  created:
    - frontend/src/types/player.ts
    - frontend/src/api/players.ts
    - frontend/src/features/roster/PositionBadge.tsx
    - frontend/src/features/roster/PlayerAvatar.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/roster/usePlayerMutations.ts
    - frontend/src/features/roster/PlayerForm.tsx
    - frontend/src/features/roster/RosterPage.tsx
  modified:
    - frontend/src/App.tsx

key-decisions:
  - "z.number() + valueAsNumber instead of z.coerce.number(): Zod v4 coerce types input as unknown, breaking FieldValues constraint in @hookform/resolvers v5. Using z.number() with valueAsNumber on the HTML input keeps the type as number end-to-end."
  - "type-only ColumnDef import: verbatimModuleSyntax in tsconfig requires type-only imports for type-level symbols — import { type ColumnDef } from @tanstack/react-table."
  - "Selected position badge visual feedback (user-found): PositionBadge toggle buttons in PlayerForm had no visual indicator for selected state. Fixed by adding ring/opacity styling on aria-pressed state."

patterns-established:
  - "DataTable + Dialog form + TanStack Query: the UI pattern every later phase follows — table renders query data, dialog wraps form, mutation invalidates query on success"
  - "Feature folder layout: page / table / form / columns / hooks all co-located under features/{name}/"
  - "buildColumns(actions) factory: separates column definitions (with injected callbacks) from the table wrapper"

requirements-completed: [ROST-01, ROST-02, ROST-03, ROST-04]

# Metrics
duration: 17min
completed: 2026-02-28
---

# Phase 1 Plan 03: Roster UI Summary

**shadcn DataTable roster page with add/edit/deactivate/photo-upload using TanStack Query + react-hook-form + Zod**

## Performance

- **Duration:** 17 min
- **Started:** 2026-02-28T04:44:31Z
- **Completed:** 2026-02-28T05:01:00Z
- **Tasks:** 2 code tasks + 1 human-verify checkpoint
- **Files modified:** 10

## Accomplishments

- Roster page renders all players in a DataTable sorted by jersey number ascending; deactivated rows stay visible with grey/opacity styling
- Add Player and Edit Player share a single dialog form with react-hook-form + Zod validation, photo upload, and position badge toggle UI
- All five API calls (getAll, create, update, deactivate, uploadPhoto) wired to TanStack Query; every mutation invalidates `['players']` so the table refreshes instantly
- PlayerAvatar shows uploaded photo or a deterministic-color circle with initials; PositionBadge is color-coded by group (GK=yellow, def=blue, mid=green, fwd=red)

## Task Commits

Each task was committed atomically:

1. **Task 1: Types, API layer, and primitive components** — `ebab0d8` (feat)
2. **Task 2: DataTable columns, mutation hooks, PlayerForm, and RosterPage** — `ab62109` (feat)
3. **Fix: selected state visual feedback on position badges** — `d547c4f` (fix, post-verify)

**Plan metadata:** _(docs commit — this file)_

## Files Created/Modified

- `frontend/src/types/player.ts` — Player, CreatePlayerDto, UpdatePlayerDto TypeScript interfaces
- `frontend/src/api/players.ts` — playersApi with all five typed fetch functions
- `frontend/src/features/roster/PositionBadge.tsx` — color-coded badge by position group; supports selected-state ring for form toggle
- `frontend/src/features/roster/PlayerAvatar.tsx` — Avatar with photo or deterministic-color initials fallback
- `frontend/src/features/roster/columns.tsx` — TanStack Table ColumnDef factory injecting edit/deactivate callbacks
- `frontend/src/features/roster/PlayerTable.tsx` — DataTable with default sort by jerseyNumber asc; inactive rows styled with opacity-60
- `frontend/src/features/roster/usePlayerMutations.ts` — useCreatePlayer, useUpdatePlayer, useDeactivatePlayer, useUploadPhoto
- `frontend/src/features/roster/PlayerForm.tsx` — Dialog form with name/jersey/positions/photo fields; used for add and edit
- `frontend/src/features/roster/RosterPage.tsx` — Top-level page composing table + form + deactivate confirm
- `frontend/src/App.tsx` — Updated to render RosterPage at root

## Decisions Made

- **z.number() + valueAsNumber instead of z.coerce.number():** Zod v4's `coerce.number()` types its input as `unknown`, which breaks the `FieldValues` constraint in `@hookform/resolvers` v5's `zodResolver`. Fix: use `z.number()` in the schema and `onChange={e => field.onChange(e.target.valueAsNumber)}` on the HTML input so the browser produces a number before Zod sees it.
- **type-only ColumnDef import:** `verbatimModuleSyntax` in tsconfig.app.json requires type-level symbols to use `import { type Foo }` syntax. Applied to `ColumnDef` from `@tanstack/react-table`.
- **Selected badge feedback (post-verify fix):** Human review revealed position badge toggles in PlayerForm had no visual selected state. PositionBadge now accepts an optional `selected` prop that adds a ring and full-opacity style; the form passes `selected={field.value.includes(pos)}` to each toggle button.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed Zod v4 + @hookform/resolvers v5 type incompatibility**
- **Found during:** Task 2 (build verification)
- **Issue:** `z.coerce.number()` in Zod v4 types `Input = unknown`, making `z4.input<T>` incompatible with react-hook-form's `FieldValues` constraint. Build failed with multiple `Control<...>` type errors.
- **Fix:** Replaced `z.coerce.number()` with `z.number()` and added `valueAsNumber` + `NaN` default to the form field, so the browser coerces the string before Zod validation.
- **Files modified:** `frontend/src/features/roster/PlayerForm.tsx`
- **Verification:** `npm run build` exits 0 after fix
- **Committed in:** ab62109 (Task 2 commit)

**2. [Rule 1 - Bug] Fixed type-only import required by verbatimModuleSyntax**
- **Found during:** Task 2 (build verification)
- **Issue:** `import { ColumnDef } from '@tanstack/react-table'` — `ColumnDef` is a type; `verbatimModuleSyntax` requires `import { type ColumnDef }`.
- **Fix:** Changed to `import { type ColumnDef }`.
- **Files modified:** `frontend/src/features/roster/columns.tsx`
- **Verification:** `npm run build` exits 0 after fix
- **Committed in:** ab62109 (Task 2 commit)

---

**Total deviations:** 2 auto-fixed (both Rule 1 — build-blocking type errors in Task 2)
**Impact on plan:** Both fixes necessary for correctness and build success. No scope creep.

## Issues Encountered

- **Post-verify fix (d547c4f):** Human review found position badge toggle buttons had no visual feedback for selected state. User committed the fix (`d547c4f`) before approval. PositionBadge now accepts `selected?: boolean` prop rendering a ring and full opacity; PlayerForm passes the prop based on `field.value.includes(pos)`. Not a blocker — fixed and approved.

## User Setup Required

None — no external service configuration required. Backend and frontend run locally.

## Next Phase Readiness

- All four ROST requirements (ROST-01 through ROST-04) are verified and complete
- DataTable + Dialog + TanStack Query pattern is established — Phase 2 (Tournament & Match Structure) should follow this exact pattern
- `frontend/src/types/player.ts` and `frontend/src/api/players.ts` are the canonical client-side contract for all future phases touching players
- No blockers for Phase 2

---
*Phase: 01-foundation*
*Completed: 2026-02-28*
