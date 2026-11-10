---
phase: 51-cup-penalty-shootouts
plan: 05
subsystem: ui
tags: [react, zod, tanstack-query, rhf, vitest]

requires:
  - phase: 51-cup-penalty-shootouts/51-01..04
    provides: penalty score entry, bracket, backend score persistence

provides:
  - useUpdateScore invalidates ['bracket', tournamentId] on success (G1)
  - NaN-strip preprocess on penalty fields — empty input maps to undefined, not NaN type error (G2)
  - Penalty revert path: cleared penalty fields send null/null to backend (G3)
  - MatchTable intertwined penalty notation "1 (3) : 1 (2)" (G4)

affects: [cup-bracket-verification, 51-07-human-verify]

tech-stack:
  added: []
  patterns:
    - "z.union([z.number(), z.nan()]).optional().transform() for NaN-safe penalty fields with valueAsNumber"
    - "useForm<InputType, unknown, OutputType> to separate RHF field type from post-transform submit type"
    - "Mirror useUpdateMatch pattern: optional tournamentId in mutation variables, bracket invalidation in onSuccess"

key-files:
  created: []
  modified:
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchTable.test.tsx

key-decisions:
  - "NaN-strip via z.union([z.number(), z.nan()]).optional().transform() — keeps z.number()+valueAsNumber per CLAUDE.md, avoids z.coerce"
  - "useForm<ScoreFormInput, unknown, ScoreFormValues> to correctly type raw RHF values (may be NaN) vs post-transform submit values"
  - "Penalty parens shown only when BOTH penaltyFor and penaltyAgainst are non-null (mirrors existing condition)"

requirements-completed: [CUP-01, CUP-04]

duration: 18min
completed: 2026-06-23
---

# Phase 51 Plan 05: Gap Closure (G1/G2/G3/G4) Summary

**Bracket cache-invalidation on score save, NaN-safe empty penalty validation, revert path via null/null, and intertwined "1 (3) : 1 (2)" notation in MatchTable**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-06-23T13:30:00Z
- **Completed:** 2026-06-23T13:37:00Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- G1: `useUpdateScore` now invalidates `['bracket', tournamentId]` on success (mirrors `useUpdateMatch`); `MatchDetailPage` passes `match.tournamentId` into `mutate()` — bracket view refreshes immediately after any score save
- G2/G3: Empty penalty inputs no longer produce "expected number, received NaN"; `z.union([z.number(), z.nan()]).optional().transform()` strips NaN to `undefined` before Zod validation; clearing both fields sends `null/null` explicitly, reverting penalties in the backend
- G4: `MatchTable` score cell renders intertwined per-team notation `${goalsFor} (${penaltyFor}) : ${goalsAgainst} (${penaltyAgainst})` per UI-SPEC D-06; vitest assertion added and passes

## Task Commits

1. **Task 1: Invalidate bracket cache on score save (G1)** - `53e879e` (feat)
2. **Task 2: NaN-strip penalty fields + revert path (G2, G3)** - `4b95c82` (fix)
3. **Task 3: Intertwined penalty notation in MatchTable (G4)** - `bdead2a` (feat)

## Files Created/Modified

- `frontend/src/features/match/useMatchMutations.ts` — `useUpdateScore` accepts optional `tournamentId`, invalidates `['bracket', tournamentId]` in `onSuccess`
- `frontend/src/features/match/MatchDetailPage.tsx` — NaN-strip `penaltyField` schema with `z.union` + transform; `useForm<ScoreFormInput, unknown, ScoreFormValues>` type split; `onSaveScore` passes `tournamentId` and sends `penaltyFor ?? null`
- `frontend/src/features/match/MatchTable.tsx` — score cell uses intertwined per-team format
- `frontend/src/features/match/MatchTable.test.tsx` — `makeMatch` factory adds `penaltyFor/penaltyAgainst` defaults; new test asserts "1 (3) : 1 (2)" renders and old suffix form does not

## Decisions Made

- **NaN-strip approach:** Used `z.union([z.number().int().min(0), z.nan()]).optional().transform()` rather than `z.preprocess()` (which makes the input type `unknown` and breaks RHF's TypeScript inference) or `z.coerce` (prohibited by CLAUDE.md). The union accepts NaN explicitly then the transform maps it to `undefined`.
- **Dual-type form:** `useForm<ScoreFormInput, unknown, ScoreFormValues>` separates the RHF-owned field type (may be `NaN`) from the post-transform submit type (`number | undefined`). This is the correct Zod v4 + RHF v5 pattern when a transform changes the shape.
- **Bracket invalidation placement:** Hook-level `onSuccess` rather than per-call callback, so all save paths (regulation edit, penalty save, revert) refresh the bracket consistently (D-06/G1).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] TypeScript error from z.preprocess making input type `unknown`**
- **Found during:** Task 2 (NaN-strip implementation)
- **Issue:** `z.preprocess((v) => ..., z.number().optional())` makes the schema input type `unknown`, which causes `useForm<ScoreFormValues>` and `handleSubmit` to fail TypeScript compilation (`Resolver` type mismatch)
- **Fix:** Switched to `z.union([z.number(), z.nan()]).optional().transform()` + dual-type `useForm<ScoreFormInput, unknown, ScoreFormValues>` — cleanly separates input and output types without making the input `unknown`
- **Files modified:** `frontend/src/features/match/MatchDetailPage.tsx`
- **Verification:** `npm run build` (tsc) passes with zero errors
- **Committed in:** `4b95c82` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — TypeScript type error from first NaN-strip approach)
**Impact on plan:** Required approach change to the NaN-strip schema field — final behavior matches plan spec exactly. No scope creep.

## Issues Encountered

- First attempt at NaN-strip via `z.preprocess` caused TypeScript `Resolver` type mismatch in `useForm`. Resolved by using `z.union` + `transform` with dual-type form generics — a cleaner pattern that does not widen the input type to `unknown`.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- All four G1–G4 gaps closed; frontend gate (lint + 36 vitest tests + build) green
- Ready for Plan 51-07 human-verify UAT re-run on the fixed surfaces
- Remaining UAT gaps G5/G6 (bracket placeholder text, Save-disabled guard) are in a separate plan (51-06)

---

*Phase: 51-cup-penalty-shootouts*
*Completed: 2026-06-23*
