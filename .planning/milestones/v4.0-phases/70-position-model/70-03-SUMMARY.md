---
phase: 70-position-model
plan: 03
subsystem: ui
tags: [react, react-hook-form, zod, shadcn, tanstack-query]

# Dependency graph
requires:
  - phase: 70-01
    provides: "Backend squadSize on TournamentResponse/CreateTournamentRequest/UpdateTournamentRequest, server-side {7,9,11} validation"
provides:
  - "squadSize on frontend Tournament/CreateTournamentDto/UpdateTournamentDto types"
  - "Squad Size Select field in TournamentForm (7/9/11, default 9 on create, backfilled 7 on edit)"
affects: [71-roster-redesign]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Closed 3-value numeric enum modeled as a shadcn Select (not numeric Input), bound via onValueChange={(v) => field.onChange(Number(v))} / value={String(field.value)}"
    - "Zod z.union([z.literal(7), z.literal(9), z.literal(11)], { error }) for closed-set numeric validation (not z.coerce.number(), not a min/max range)"

key-files:
  created: []
  modified:
    - frontend/src/types/tournament.ts
    - frontend/src/features/tournament/TournamentForm.tsx

key-decisions:
  - "squadSize Select placed immediately after Game Duration, before DialogFooter, mirroring the format field's Select pattern exactly (not gameDuration's Input pattern) per D-05/UI-SPEC §3"
  - "Create default 9, edit-mode fallback 7 (asymmetric, intentional) — matches the mid-transition-to-9v9 default vs. legacy-row backfill semantics from D-04/D-05"
  - "Cast (editingTournament.squadSize ?? 7) as 7 | 9 | 11 in the edit-mode form.reset — Tournament.squadSize is number | null (DB-backed, unconstrained) while the Zod-inferred form field type is the literal union 7 | 9 | 11; TS cannot narrow a plain number automatically, so an explicit cast bridges the widened DB type to the closed-set form type"

patterns-established:
  - "Pattern: closed small numeric enums (2-3 fixed values) use a Select bound with Number(v)/String(field.value), validated with z.union([z.literal(...)]) — not z.coerce.number() (breaks RHF v5 FieldValues per CLAUDE.md) and not an Input with valueAsNumber (implies an open range)"

requirements-completed: [POS-01]

# Metrics
duration: 12min
completed: 2026-07-19
---

# Phase 70 Plan 03: Tournament Squad Size Selector Summary

**Squad Size Select (7/9/11) added to the tournament create/edit form, threading `squadSize` through the frontend TS types and submit payload to match the backend contract from plan 70-01.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-07-19T02:44:00Z
- **Completed:** 2026-07-19T02:56:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- `Tournament`/`CreateTournamentDto`/`UpdateTournamentDto` all carry `squadSize`, mirroring `gameDuration`'s shape exactly
- Tournament create/edit dialog now has a "Squad Size" `Select` with options "7 (7v7)", "9 (9v9)", "11 (11v11)" in ascending order
- New tournaments default to 9 (D-05, mid-transition to 9v9); editing a tournament pre-populates from its stored `squadSize`, falling back to 7 for legacy/pre-V13 rows
- `onSubmit` payload includes `squadSize` as a number; Zod's closed-set union blocks any value outside `{7,9,11}`
- Full frontend gate green: `npm run lint && npm run test && npm run build` — 156/156 tests pass, zero lint errors, clean production build

## Task Commits

Each task was committed atomically:

1. **Task 1: Add squadSize to tournament TS types** - `c733e4f` (feat)
2. **Task 2: Add the Squad Size Select field to TournamentForm** - `bc0fa6c` (feat)

**Plan metadata:** pending (docs: complete plan)

## Files Created/Modified
- `frontend/src/types/tournament.ts` - added `squadSize: number | null` to `Tournament`; `squadSize: number` to `CreateTournamentDto`/`UpdateTournamentDto`
- `frontend/src/features/tournament/TournamentForm.tsx` - Zod `squadSize` union validator; Select field (label "Squad Size") placed after Game Duration; create defaultValues/reset use `9`; edit-mode reset uses `editingTournament.squadSize ?? 7` (cast to the literal union); `onSubmit` dto includes `squadSize`

## Decisions Made
- Followed the plan's explicit instruction to model `squadSize` as a `Select` mirroring `format`, not an `Input` mirroring `gameDuration` — correct given it's a closed 3-value set, not an open numeric range.
- Kept the plan's asymmetric default (9 for new, 7 fallback for edit) exactly as specified — this is intentional business logic (D-04/D-05), not an inconsistency to "fix."
- Added an explicit `as 7 | 9 | 11` cast on the edit-mode reset value (see Deviations) rather than widening the Zod schema to `z.number()`, to preserve the closed-set validation the plan required.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Cast required for edit-mode form.reset squadSize value to satisfy the Zod-inferred literal union type**
- **Found during:** Task 2 (Squad Size Select field), during `npm run build` verification
- **Issue:** `Tournament.squadSize` is typed `number | null` (the DB-backed type, unconstrained per the entity), but the Zod schema's `z.union([z.literal(7), z.literal(9), z.literal(11)])` infers the form field type as the literal union `7 | 9 | 11`. `editingTournament.squadSize ?? 7` therefore has type `number`, which TypeScript correctly refuses to assign to `form.reset()`'s expected `7 | 9 | 11`. This is the same widen-vs-narrow gap that already exists structurally between any DB-typed field and a Zod literal-union form field — not something the plan anticipated in its interface notes.
- **Fix:** Added `as 7 | 9 | 11` to the edit-mode reset expression: `squadSize: (editingTournament.squadSize ?? 7) as 7 | 9 | 11`. The runtime value is always one of those three (guaranteed by backend `validateSquadSize` from plan 70-01, or the V13 backfill), so the cast is safe, not a type-safety hole.
- **Files modified:** `frontend/src/features/tournament/TournamentForm.tsx`
- **Verification:** `npm run build` (tsc -b) passes with zero errors; full `npm run lint && npm run test && npm run build` gate green afterward.
- **Committed in:** `bc0fa6c` (Task 2 commit)

**2. [Sequencing note, not a defect] Task 1's own build-verification step could not pass in isolation**
- **Found during:** Task 1 (types-only commit), running the plan's per-task `npm run build` verification
- **Issue:** The plan lists `npm run build` as Task 1's verification step, but `TournamentForm.tsx`'s existing `onSubmit` already spreads a `dto` object into `CreateTournamentDto`/`UpdateTournamentDto` — once those interfaces gained a *required* `squadSize: number` field (Task 1), the build fails until Task 2 also supplies `squadSize` in that dto. This is inherent coupling between the two tasks, not a bug in either change.
- **Fix:** Implemented both tasks' code changes first, ran the full verification (`lint && test && build`) once everything compiled, then split the already-verified changes into two separate atomic commits (types file only, then form file only) matching the plan's task boundaries. No functional change to either task's scope.
- **Files modified:** N/A (process-only; same two files as the plan specifies)
- **Verification:** Full gate green after both tasks landed; each commit's file set matches exactly what its task specifies.
- **Committed in:** `c733e4f` (Task 1), `bc0fa6c` (Task 2)

---

**Total deviations:** 1 auto-fixed (1 bug — type cast), 1 sequencing note (no code impact)
**Impact on plan:** Both are minor and expected given the tight coupling between a TS interface change and its sole consumer in the same plan. No scope creep; no architectural change.

## Issues Encountered
None beyond the deviations documented above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- POS-01 is now fully closed end-to-end: backend (`70-01`) validates and persists `squadSize`; frontend (`70-03`) lets managers pick it per tournament via the create/edit form.
- No blockers for the remaining Phase 70 plan (70-05) or Phase 71 (roster redesign), which may surface `squadSize` read-only on tournament header/list views at its own discretion (per 70-CONTEXT.md, not a hard requirement).

---
*Phase: 70-position-model*
*Completed: 2026-07-19*

## Self-Check: PASSED

Both claimed files verified present on disk; both claimed commit hashes (c733e4f, bc0fa6c) verified present in git log.
