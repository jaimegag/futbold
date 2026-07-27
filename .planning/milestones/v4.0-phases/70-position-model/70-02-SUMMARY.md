---
phase: 70-position-model
plan: 02
subsystem: frontend
tags: [react, vitest, position-vocabulary, drift-guard]

# Dependency graph
requires: ["70-01-backend-position-vocabulary"]
provides:
  - "14-code frontend POSITIONS vocabulary (types/player.ts), single authoritative source"
  - "PositionBadge.POSITION_GROUP exported and covering all 14 codes"
  - "Frontend vitest drift guard (position.test.ts) sharing the canonical list with 70-01's backend PositionTest"
affects: [71-roster-redesign, tournament-form]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Single authoritative vocabulary array + downstream import (PlayerForm imports POSITIONS from types/player instead of duplicating it)"
    - "react-refresh/only-export-components disabled for a named-export constant co-located with a component, matching PlayerAvatar.tsx's PALETTE/initials precedent"
    - "Frontend cross-file vocabulary invariant gets a plain vitest membership/equality test, mirroring the backend's plain-JUnit5 approach — no codegen"

key-files:
  created:
    - frontend/src/types/position.test.ts
  modified:
    - frontend/src/types/player.ts
    - frontend/src/features/roster/PositionBadge.tsx
    - frontend/src/features/roster/PlayerForm.tsx

key-decisions:
  - "D-01 ordering applied exactly: GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST"
  - "D-02: LCB/RCB/LWB/RWB all join the existing blue `def` POSITION_GROUP — no new color/category"
  - "D-03: PlayerForm's duplicated local POSITIONS literal deleted; imports the single authoritative array from types/player.ts (option 2, per 70-PATTERNS.md recommendation)"
  - "POSITION_GROUP export required an eslint-disable-next-line react-refresh/only-export-components comment, following the exact precedent already established in PlayerAvatar.tsx for named-export constants co-located with a component"
  - "Drift guard non-vacuousness verified by temporarily removing LWB from POSITION_GROUP, observing the coverage test fail, then restoring — same verification technique used in 70-01's backend PositionTest"

patterns-established:
  - "Frontend cross-file vocabulary invariants get a plain vitest test asserting exact ordered equality against a canonical list shared verbatim with the backend's equivalent guard, not a generation step"

requirements-completed: [POS-02, POS-06]

# Metrics
duration: 6min
completed: 2026-07-18
---

# Phase 70 Plan 02: Frontend Position Vocabulary Centralization + Drift Guard Summary

**Centralized the frontend position vocabulary on `types/player.ts`'s `POSITIONS` array (now 14 codes including LWB/RWB/LCB/RCB), deleted the duplicated `PlayerForm` literal in favor of an import, mapped the new codes into `PositionBadge`'s blue `def` group, and added a vitest drift guard sharing its canonical 14-code list byte-for-byte with 70-01's backend `PositionTest`.**

## Performance

- **Duration:** 6 min
- **Completed:** 2026-07-18
- **Tasks:** 2
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- `POSITIONS` in `frontend/src/types/player.ts` now lists all 14 codes in the D-01 order: `GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST`
- `PositionBadge.tsx`'s `POSITION_GROUP` now exports and covers all 14 codes; LCB/RCB/LWB/RWB render with the existing blue `def` classes (no new color)
- `PlayerForm.tsx` no longer duplicates the position list — it imports `POSITIONS` from `@/types/player`, collapsing sync points 1+2 into one authoritative source (D-03)
- New `frontend/src/types/position.test.ts` proves (a) `POSITION_GROUP` covers every `POSITIONS` code, (b) `POSITIONS` equals the canonical 14-code list identical to 70-01's backend `PositionTest` EXPECTED array, and (c) `LWB`/`RWB` are present — verified non-vacuous by a live break/restore cycle
- Full frontend suite green: `npm run lint && npm run test && npm run build` — 149/149 tests pass, 0 lint errors, clean production build

## Task Commits

1. **Task 1: Widen POSITIONS, extend POSITION_GROUP, collapse the PlayerForm duplicate** - `187fd90` (feat)
2. **Task 2: Add the frontend vocabulary drift-guard test** - `70fcc79` (test)

## Files Created/Modified
- `frontend/src/types/player.ts` - `POSITIONS` widened from 10 to 14 codes, D-01 ordering
- `frontend/src/features/roster/PositionBadge.tsx` - `POSITION_GROUP` exported (with the `react-refresh` eslint-disable precedent from `PlayerAvatar.tsx`), LCB/RCB/LWB/RWB added to `def`; the defensive `?? 'mid'` fallback left in place unchanged
- `frontend/src/features/roster/PlayerForm.tsx` - local `POSITIONS` literal deleted, now imports from `@/types/player`
- `frontend/src/types/position.test.ts` - new drift-guard test (3 assertions: coverage, canonical-set equality, LWB/RWB regression anchor)

## Decisions Made
- Vocabulary ordering follows D-01 exactly, matching 70-01's backend enum ordering so the two canonical lists never diverge in intent.
- `POSITION_GROUP`'s lint error (`react-refresh/only-export-components`, triggered by exporting a non-component constant from a component file) was resolved with the same `// eslint-disable-next-line react-refresh/only-export-components` pattern already used for `PALETTE`/`initials` in `PlayerAvatar.tsx` — a pre-existing codebase convention, not a new pattern.
- The drift guard's canonical `EXPECTED` list is a literal array, not an import of `POSITIONS` itself, so a future accidental edit to `POSITIONS` genuinely fails the equality assertion rather than trivially matching itself.

## TDD Gate Compliance

Task 2 was marked `tdd="true"`, but — mirroring 70-01's own Task 2 precedent exactly — Task 1 (which lands the `POSITIONS`/`POSITION_GROUP` implementation this guard tests) was executed and committed first per the plan's own task split, so there was no genuine RED phase available when writing `position.test.ts` (the implementation already existed; the test passed on first run). Non-vacuousness was proven instead by temporarily removing `LWB: 'def'` from `POSITION_GROUP`, re-running `position.test.ts` and confirming the coverage assertion fails (`expected {...} to have property "LWB"`), then restoring the correct mapping and re-running the full green suite before committing. This satisfies the acceptance criterion ("temporarily removing an LWB entry ... would make it fail") without a literal RED commit — no `test(...)` commit precedes the `feat(...)` commit in git log for this plan, by design (same as 70-01).

## Deviations from Plan

None - plan executed exactly as written. The one small addition (the `eslint-disable-next-line react-refresh/only-export-components` comment on `POSITION_GROUP`) was required to keep `npm run lint` green after exporting the constant per the plan's own acceptance criteria (`export const POSITION_GROUP`); it follows an existing codebase convention verbatim (`PlayerAvatar.tsx`) rather than introducing a new pattern, so it is not tracked as a Rule 1-3 deviation — it's the same "make the export lint-clean" step any exported constant in a component file requires here.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All four historical position-vocabulary sync points are now closed: backend `Position.java` (70-01), frontend `types/player.ts` (this plan), `PlayerForm` (now imports, this plan), `PositionBadge.POSITION_GROUP` (this plan). Both the backend `PositionTest` and this plan's `position.test.ts` assert the identical canonical 14-code list — POS-06 is fully satisfied across all four sources.
- The 14-code vocabulary (including LWB/RWB) is ready for any 9v9-aware UI work in subsequent Phase 70 plans (actual-role derivation, roster indicator) and Phase 71 (roster redesign).
- No blockers for Phase 70's remaining plans.

---
*Phase: 70-position-model*
*Completed: 2026-07-18*

## Self-Check: PASSED

All 4 claimed files verified present on disk (`frontend/src/types/position.test.ts`, `frontend/src/types/player.ts`, `frontend/src/features/roster/PositionBadge.tsx`, `frontend/src/features/roster/PlayerForm.tsx`); both task commit hashes (187fd90, 70fcc79) verified present in git log.
