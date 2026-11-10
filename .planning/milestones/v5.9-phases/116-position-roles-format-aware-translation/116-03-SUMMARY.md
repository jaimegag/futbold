---
phase: 116-position-roles-format-aware-translation
plan: 03
subsystem: ui
tags: [position-vocabulary, enum-order, position-group, pitch-geometry, vitest, junit5]

requires:
  - phase: 99-position-order
    provides: D-99-01 lockstep vocabulary order and the POSITIONS-derived matrix rank (D-99-06)
provides:
  - Canonical order GK ... RCM, LW, ST, RW in Position.java, POSITIONS and both drift guards (D-116-11)
  - LW and RW in the forward ('fwd') group everywhere POSITION_GROUP drives colour (D-116-09)
  - PITCH front-three arc, LW and RW at y 18 (D-116-10)
affects: [116-04]

actuals:
  tokens: 2441
  tasks: 2
  commits: 2
plan_head_before: 7fa57bad603a8a8ab9b6b952a2584e9552410fe0
plan_head_after: e6cacfdf5cd59ea371c000011540fdec44d627eb

tech-stack:
  added: []
  patterns:
    - "Order and colour stay derived: every ordered surface reads POSITIONS/the enum, every coloured surface reads POSITION_GROUP; changing the two maps changes all surfaces"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/player/Position.java
    - backend/src/test/java/com/futbold/player/PositionTest.java
    - frontend/src/types/player.ts
    - frontend/src/types/position.test.ts
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx
    - frontend/src/features/roster/PositionBadge.tsx
    - frontend/src/features/stats/PositionBreakdownTable.tsx

key-decisions:
  - "D-116-11: the forward line is banded, so the canonical order ends LW, ST, RW in all four lockstep lists"
  - "D-116-09: LW and RW join the existing red forward group; no fifth group, no new colour, GROUP_CLASSES/GROUP_RGB/DOT_ALPHA untouched"
  - "D-116-10: LW/RW pitch y moved 24 to 18 (above LCM/RCM at 31, below ST at 14); presentational, Plan 04 may nudge it"

requirements-completed: [POS-09]

coverage:
  - id: D1
    description: "Forward line reads LW, ST, RW in the backend enum, frontend POSITIONS and the rendered matrix header"
    requirement: POS-09
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/player/PositionTest.java#positionValues_matchCanonicalSixteenCodeVocabulary"
        status: pass
      - kind: unit
        ref: "frontend/src/types/position.test.ts#POSITIONS equals the canonical 16-code vocabulary shared with the backend guard"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#renders matrix columns in a static defense-to-offense order, independent of minutes magnitude (D-13)"
        status: pass
    human_judgment: false
  - id: D2
    description: "LW and RW resolve to the forward group; LM and RM stay midfield; pitch dots for LW/RW carry the forward RGB"
    requirement: POS-09
    verification:
      - kind: unit
        ref: "frontend/src/types/position.test.ts#LW and RW are forwards; LM and RM stay midfield (D-116-09)"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#fills LW and RW pitch dots with the forward group colour, not midfield (D-116-09)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Real-browser colour, order and no-overlap of the LW/RW dots at the 168px card and desktop width"
    requirement: POS-09
    human_judgment: true
    rationale: "jsdom cannot observe colour or layout; the real-browser check is Plan 04"

duration: 8 min
completed: 2026-10-06
status: complete
---

# Phase 116 Plan 03: Forward-line order, colour group and pitch arc Summary

**LW and RW now read as forwards: canonical order ends LW, ST, RW in the enum, POSITIONS and both drift guards, POSITION_GROUP maps them to the red forward group, and the pitch arcs the wingers up to y 18.**

## Performance

- **Duration:** 8 min
- **Tasks:** 2 (1 tracer, 1 auto, both TDD)
- **Files modified:** 7

## Accomplishments

- Order moved in lockstep across `Position.java`, `PositionTest.EXPECTED`, `POSITIONS` and `position.test.ts EXPECTED`; the matrix header follows with no component edit (it derives from `POSITIONS.indexOf`). Comments now cite D-116-11 and say the forward line is banded too.
- `POSITION_GROUP`: LW and RW to `'fwd'`; ST stays `'fwd'`; LM and RM stay `'mid'`. The `?? 'mid'` unknown-code fallback is unchanged.
- `PITCH`: LW `[16, 18]`, RW `[84, 18]`; no other coordinate changed. No geometry test added (D-99-08).

## Task Commits

1. **Task 1 (tracer): forward line reads LW, ST, RW** - `80b3ff5c` (feat)
2. **Task 2: LW/RW forward group and pitch arc** - `e6cacfdf` (feat)

Both tasks are single-commit per the plan's own shape (RED edits and GREEN edits land in one task commit), so the TDD gate commit pattern `test(...)` then `feat(...)` is not present; RED was proven by run, recorded below.

## RED / GREEN evidence

**Task 1 RED** (guards and Test E moved first, sources untouched):
- `PositionTest#positionValues_matchCanonicalSixteenCodeVocabulary` failed on the order (`Tests run: 3, Failures: 1`, BUILD FAILURE).
- `position.test.ts` "POSITIONS equals the canonical 16-code vocabulary shared with the backend guard" failed.
- `PositionBreakdownTable.test.tsx` Test E (D-13) failed on behaviour 4 (expected Player, GK, ST, RW).
- vitest: `Test Files 2 failed (2)`, `Tests 2 failed | 19 passed (21)`.

**Task 1 GREEN:** `LOCKSTEP_OK`, `POSITION_TEST_OK` (`Tests run: 3, Failures: 0, Errors: 0, Skipped: 0`), vitest `Test Files 2 passed (2)`, `Tests 21 passed (21)`.

**Task 2 RED:** both new tests failed as intended: `expected 'mid' to be 'fwd'` (position.test.ts) and `expected 'rgba(22, 163, 74, 0.55)' to contain '220, 38, 38'` (Test F3, midfield green on the LW dot). vitest: `Test Files 2 failed (2)`, `Tests 2 failed | 21 passed (23)`.

**Task 2 GREEN:**
- `GATE_OK` equivalent: `npm run lint` clean, `npm run test` -> `Test Files 46 passed (46)`, `Tests 592 passed (592)`, `npm run build` -> built. The serial retry did NOT fire (the parallel run was green first time).
- `BACKEND_UNIT_OK`: `mvn -B test` -> `Tests run: 131, Failures: 0, Errors: 0, Skipped: 0`, BUILD SUCCESS.
- `INVARIANTS_OK` with `coord_changes=+LW +RW -LW -RW`; only `PositionBadge.tsx` declares `LW: 'fwd'`.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. The ITs (`mvn -B verify`) were not run; the plan scopes backend verification to `mvn -B test` and no IT-backed behaviour changed.

## Known Stubs

None.

## Threat Flags

None. No input, endpoint, storage or auth path touched. T-116-08 (vocabulary drift) mitigated by the four-file lockstep check; T-116-09 (group/colour regression) mitigated by INVARIANTS_OK and the new fwd tests.

## Awaiting Plan 04

Colour and layout are NOT proven here (jsdom has no layout engine). Plan 04's real-browser check owns: LW/RW render red on badges, chips and pitch dots; matrix header order GK ... ST, RW; and no dot overlap at the 168px card and desktop width. Plan 04 may nudge LW/RW y by a point or two (D-116-10 discretion), keeping them above LCM/RCM, below ST and mirrored.

## Next Phase Readiness

Plan 116-01 and 116-04 remain. The PITCH header comment still says "copied verbatim" from the gitignored sketch reference; the added sentence records the y change.

## Self-Check: PASSED

- Commits `80b3ff5c` and `e6cacfdf` exist on main.
- All 7 modified files exist and are committed; `git status --short` was clean after the Task 2 commit.
