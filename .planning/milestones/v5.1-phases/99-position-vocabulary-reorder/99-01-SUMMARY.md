---
phase: 99-position-vocabulary-reorder
plan: 01
subsystem: player
tags: [position-vocabulary, enum, drift-guard, documentation]

# Dependency graph
requires:
  - phase: 96-position-vocabulary-import-translation
    provides: The 16-code position vocabulary (LCM/RCM added), both vocabulary sources, both drift guards
provides:
  - Canonical pitch order (D-99-01) applied to POSITIONS and the Position enum
  - Both drift guards moved in lockstep, kept byte-for-byte identical
  - Written D-96-07 supersession pointer in 96-CONTEXT.md
affects: [99-02, 99-03, 99-04, roster, stats, player-detail, player-view, match]

# Actuals (#2632)
actuals:
  tokens: 3800
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "One-edit-mirrored-four-times: a shared closed vocabulary duplicated across two stacks, each pinned by an independent byte-identical drift guard — reorder all four in the same commit"
    - "Documentation drift is recorded via an append-only supersession pointer, never a silent rewrite of the superseded decision's original text"

key-files:
  created: []
  modified:
    - frontend/src/types/player.ts
    - backend/src/main/java/com/futbold/player/Position.java
    - frontend/src/types/position.test.ts
    - backend/src/test/java/com/futbold/player/PositionTest.java
    - .planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md

key-decisions:
  - "Applied D-99-01's canonical order (GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST) identically to POSITIONS and the Position enum's ordinal sequence, since enum-ordinal .sorted() call sites elsewhere consume declaration order directly."
  - "Kept both EXPECTED drift-guard lists byte-for-byte identical to each other, verified by a live diff rather than by inspection."
  - "Recorded the D-96-07 supersession as an append-only pointer rather than rewriting the original bullet, per the project's documentation-drift norm."

requirements-completed: []  # POS-08 is shared across all four plans in this phase (D-99-01..D-99-10); not marked complete here — requirements.ready-ids reported 0/1 ready pending sibling plans 99-02/99-03/99-04.

coverage:
  - id: D1
    description: "POSITIONS (frontend) and the Position enum (backend) both carry the canonical D-99-01 pitch order, in the same sequence"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "extraction command: POSITIONS-CANONICAL ok"
        status: pass
      - kind: unit
        ref: "extraction command: ENUM-CANONICAL ok"
        status: pass
      - kind: unit
        ref: "backend/src/test/java/com/futbold/player/PositionTest.java#positionValues_matchCanonicalSixteenCodeVocabulary"
        status: pass
      - kind: unit
        ref: "frontend/src/types/position.test.ts#POSITIONS equals the canonical 16-code vocabulary shared with the backend guard"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both drift guards' EXPECTED lists remain byte-for-byte identical to each other"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "extraction command: GUARDS-BYTE-IDENTICAL ok (diff of both EXPECTED lists)"
        status: pass
    human_judgment: false
  - id: D3
    description: "D-96-07 carries a written SUPERSEDED-by-Phase-99 pointer in 96-CONTEXT.md, with its original text (both sequences) left intact"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "extraction command: SUPERSESSION-RECORDED ok"
        status: pass
      - kind: unit
        ref: "extraction command: ORIGINAL-TEXT-INTACT ok"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full backend and frontend gates green after the reorder — no regression introduced by the permutation"
    verification:
      - kind: unit
        ref: "cd backend && mvn -B test (76/76 pass)"
        status: pass
      - kind: unit
        ref: "cd frontend && npm run lint && npm run test (456/456) && npm run build"
        status: pass
    human_judgment: false

# Metrics
duration: ~15min
completed: 2026-09-20
status: complete
---

# Phase 99 Plan 01: Canonical Vocabulary Reorder Tracer Summary

**Permuted the 16-code position vocabulary to the D-99-01 pitch order across both stacks and both drift guards in one mirrored edit, and recorded the D-96-07 supersession in writing.**

## Performance

- **Duration:** ~15 min
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments
- `POSITIONS` (`frontend/src/types/player.ts`) and the `Position` enum
  (`backend/.../player/Position.java`) both carry the canonical order
  `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` — identical sequence,
  identical membership (same 16 codes, nothing added or removed).
- Both drift guards' `EXPECTED` lists moved in lockstep and remain byte-for-byte identical to
  each other, verified by a live `diff`, not by inspection.
- `PositionTest.java`'s vocabulary javadoc now cites D-99-01 ordering and points at
  `96-CONTEXT.md` for the superseded decision, per D-99-09.
- A one-line rationale comment recording the D-99-03 pitch-geometry derivation (y descending,
  back line banded into one row, then x ascending) was added above both vocabulary sources.
- `96-CONTEXT.md`'s D-96-07 bullet gained an append-only `SUPERSEDED by Phase 99 (D-99-01)`
  pointer; its original text (both order sequences, its Reversibility note) is unmodified.
- Full project gates green: backend `mvn -B test` 76/76, frontend `npm run lint && npm run test
  && npm run build` — 456/456 tests across 43 files, clean lint, clean type-check/build.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end canonical reorder — one order through both stacks and both guards** -
   `f6681c2e` (feat)
2. **Task 2: Record the D-96-07 supersession in writing** - `6fb20e1b` (docs)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `frontend/src/types/player.ts` - `POSITIONS` reordered to D-99-01 canonical order, with a
  rationale comment
- `backend/src/main/java/com/futbold/player/Position.java` - enum body reordered to the same
  sequence (ordinal order), with a rationale comment
- `frontend/src/types/position.test.ts` - `EXPECTED` moved in lockstep
- `backend/src/test/java/com/futbold/player/PositionTest.java` - `EXPECTED` moved in lockstep;
  javadoc citation corrected from D-96-07 to D-99-01/96-CONTEXT.md
- `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` - D-96-07 bullet
  gained an append-only supersession pointer

## Decisions Made
- Task 1 is a `type="tracer"` task. Its `<verify>` block carries only `<automated>` checks (no
  `<human-check>`), and this project's `workflow.human_verify_mode` defaults to `end-of-phase`
  (not overridden in `.planning/config.json`) with `workflow._auto_chain_active: false`. Per the
  tracer feedback gate's precedence chain (checkpoints.md #3299, row 3), this combination
  re-runs the automated verify and continues straight to expansion (Task 2) on success — no
  checkpoint synthesized. All five automated verify commands for Task 1 passed before Task 2
  began, satisfying that gate.
- Committed directly to `main` (no feature branch), matching this project's explicit
  `git.branching_strategy: "none"` configuration and its entire commit history.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both vocabulary sources and both drift guards now carry the canonical D-99-01 order, providing
  the input 99-02 (`COLUMN_RANK` derivation + roster HashSet fix) and 99-03
  (`PlayerService`/`PlayerDto` Set→List fix, Docker-backed IT) depend on.
- D-96-07's written supersession satisfies ROADMAP criterion 4 for this plan's slice; no
  blockers for 99-02/99-03, which can now run in parallel per the phase's wave plan.
- POS-08 stays `Pending` in REQUIREMENTS.md until 99-02, 99-03, and 99-04 all produce their own
  SUMMARY.md (shared-ID gate, `requirements.ready-ids` reported 0/1 ready as of this plan).

## Self-Check: PASSED

- `frontend/src/types/player.ts` FOUND, contains canonical `POSITIONS` order (verified by
  extraction).
- `backend/src/main/java/com/futbold/player/Position.java` FOUND, contains canonical enum order.
- `frontend/src/types/position.test.ts` FOUND, `EXPECTED` matches canonical order.
- `backend/src/test/java/com/futbold/player/PositionTest.java` FOUND, `EXPECTED` matches
  canonical order, javadoc cites D-99-01.
- `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` FOUND, contains
  `SUPERSEDED by Phase 99` pointer and both original D-96-07 sequences intact.
- Commits `f6681c2e` and `6fb20e1b` both FOUND in `git log --oneline --all`.
- Re-ran all plan-level `<verification>` commands: all pass (see Accomplishments).

---
*Phase: 99-position-vocabulary-reorder*
*Completed: 2026-09-20*
