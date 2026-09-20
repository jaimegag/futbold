---
phase: 99-position-vocabulary-reorder
plan: 02
subsystem: stats
tags: [position-vocabulary, derived-lookup, test-fixture, drift-guard]

# Dependency graph
requires:
  - phase: 99-position-vocabulary-reorder
    provides: "99-01's canonical D-99-01 pitch order applied to POSITIONS (frontend/src/types/player.ts) — the source this plan derives columnRank from"
provides:
  - "columnRank() derived from POSITIONS.indexOf() instead of a hand-maintained COLUMN_RANK map (D-99-06), so the matrix and the picker cannot disagree by construction"
  - "Test E re-fixtured on the three codes that actually flip (D-99-07), with an observed fail-first RED proof against the pre-phase order"
affects: [99-04]

# Actuals (#2632)
actuals:
  tokens: 1590
  tasks: 2
  commits: 2
  plan_head_before: 5ccc7272

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Derived-vs-hand-maintained lookup: a Record<Position, number> compile-time exhaustiveness
       map given up in favor of POSITIONS.indexOf(), accepting the knowingly-named cost that a
       future vocabulary code silently inherits its slot instead of failing tsc (D-99-06)"
    - "Discriminating minutes fixtures: giving the code that was earlier under the OLD/pre-phase
       order the larger minutes value makes a re-fixtured order test fail against both a reverted
       permutation and a minutes-derived regression, rather than passing coincidentally"

key-files:
  created: []
  modified:
    - frontend/src/features/stats/PositionBreakdownTable.tsx
    - frontend/src/features/stats/PositionBreakdownTable.test.tsx

key-decisions:
  - "columnRank(position) now does POSITIONS.indexOf(position as Position), returning 99 on -1 —
     the T-90-21 unknown-code fallback is preserved exactly, just re-expressed as an index-miss
     instead of a `position in COLUMN_RANK` membership check."
  - "PITCH and its Record<Position, [number, number]> annotation were left untouched, per the
     plan's explicit instruction not to 'fix' it to match columnRank's new derived style — the two
     are deliberately different (PITCH locked by D-96-05/D-96-06)."
  - "Re-fixtured Test E's four behaviours as: Behaviour 1 = CDM/LM flip, Behaviour 2 = RM/LCM
     flip, Behaviour 3 = unmapped-code-renders-last (T-90-21), Behaviour 4 = ST/RW flip — covering
     all three D-99-07 flip pairs plus the T-90-21 case in the same four-behaviour shape the prior
     test used."
  - "Behaviour 3's unmapped code was deliberately given the LARGEST minutes value of the three
     fixture codes (95, vs RW 80 and GK 10) rather than the smallest, as the read_first
     PATTERNS.md worked example did. Giving it the smallest minutes only incidentally passes
     even under a wrong (minutes-derived) implementation, since a low-minutes item would trail
     regardless; giving it the largest is a strictly stronger proof that the fallback rank 99
     wins independent of minutes magnitude. Documented in-line rather than silently deviating."
  - "Minutes-value rule generalized to: give the code that was earlier under the OLD (pre-phase)
     order the larger minutes value. For all three D-99-07 flip pairs this is mathematically
     identical to 'give the code that ranks LATER under the canonical order the larger minutes
     value', since a flip pair is exactly two codes whose relative order swaps between the two
     orderings — so both readings of the plan's acceptance criterion select the same fixture data
     for these three pairs. Verified empirically by the fail-first proof going RED as expected."

requirements-completed: []  # POS-08 is shared across all four plans in this phase (D-99-01..D-99-10); not marked complete here — requirements.ready-ids reports not-ready pending sibling plans 99-03/99-04.

coverage:
  - id: D1
    description: "The stats matrix column rank is derived from POSITIONS rather than a second hand-maintained list, so the matrix and the picker cannot disagree by construction"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "extraction command: DUPLICATE-LIST-REMOVED ok (COLUMN_RANK absent from PositionBreakdownTable.tsx)"
        status: pass
      - kind: unit
        ref: "extraction command: DERIVED-AND-PITCH-KEPT ok (POSITIONS and PITCH both present)"
        status: pass
      - kind: unit
        ref: "cd frontend && npm run build (tsc -b && vite build) — proves POSITIONS is imported as a value, not only a type"
        status: pass
    human_judgment: false
  - id: D2
    description: "A position code outside the vocabulary still renders a column and sorts after every known code (T-90-21 preserved) — never NaN, never undefined"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#renders an unmapped position code as a matrix column and degrades safely in the pitch view"
        status: pass
      - kind: unit
        ref: "frontend/src/features/stats/PositionBreakdownTable.test.tsx#renders matrix columns in a static defense-to-offense order, independent of minutes magnitude (D-13) — Behaviour 3"
        status: pass
    human_judgment: false
  - id: D3
    description: "The re-fixtured Test E discriminates the D-99-01 permutation: it goes red when POSITIONS carries the pre-phase order"
    requirement: "POS-08"
    verification:
      - kind: unit
        ref: "manual fail-first proof: POSITIONS transiently reverted to pre-phase order, Test E observed RED (Behaviour 2 failed: expected ['Player','RM','LCM'], got ['Player','LCM','RM']), then git checkout -- restored the canonical order"
        status: pass
      - kind: unit
        ref: "extraction command: VOCAB-RESTORED-CANONICAL ok (content assertion on POSITIONS after restore)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full frontend gate green after the change — no regression introduced"
    verification:
      - kind: unit
        ref: "cd frontend && npm run lint && npm run test && npm run build (lint clean, 456/456 tests across 43 files, build clean)"
        status: pass
    human_judgment: false

# Metrics
duration: ~15min
completed: 2026-09-20
status: complete
---

# Phase 99 Plan 02: Derived Matrix Column Rank & Re-fixtured D-13 Test Summary

**`columnRank()` now derives from `POSITIONS.indexOf()` instead of a hand-maintained `COLUMN_RANK` map, and Test E is rebuilt on the three D-99-07 flip pairs with an observed fail-first RED proof against the pre-phase order.**

## Performance

- **Duration:** ~15 min
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- `columnRank(position: string): number` in `PositionBreakdownTable.tsx` now looks the code up via
  `POSITIONS.indexOf(position as Position)`, returning `99` on a `-1` miss — the hand-maintained
  `COLUMN_RANK: Record<Position, number>` constant is deleted entirely, closing the duplicate list
  ROADMAP criterion 2 named (D-99-06).
- `PITCH` and its `Record<Position, [number, number]>` compile-time exhaustiveness annotation are
  byte-unchanged; `presentPositions`' sort and its `localeCompare` tiebreak are byte-unchanged.
- Test E (`PositionBreakdownTable.test.tsx`) is rebuilt on the three codes that actually flip
  between the pre-phase and canonical orders (D-99-07): `CDM`/`LM`, `RM`/`LCM`, `ST`/`RW`. A
  dedicated behaviour still proves an unmapped code renders last (T-90-21), strengthened to give
  the unmapped code the LARGEST minutes of the three fixture codes rather than the smallest.
- The re-fixtured test was proven to discriminate the permutation, not merely asserted to: with
  `POSITIONS` transiently reverted to the pre-phase order, Test E went RED (Behaviour 2's RM/LCM
  assertion failed with `expected ['Player','RM','LCM'], got ['Player','LCM','RM']`); `git checkout
  --` then restored the canonical order, confirmed clean by both `git status` and a file-content
  assertion.
- Full frontend gate green: `lint` clean, `test` 456/456 across 43 files, `build` clean
  (2,377 modules).

## Task Commits

Each task was committed atomically:

1. **Task 1: Derive the matrix column rank from POSITIONS** - `6ff59049` (feat)
2. **Task 2: Re-fixture Test E on codes that actually flip** - `8d94826e` (test)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `frontend/src/features/stats/PositionBreakdownTable.tsx` - `columnRank()` re-implemented as a
  derivation over `POSITIONS`; `COLUMN_RANK` constant removed; a stale comment reference to
  `COLUMN_RANK` in the `presentPositions` block was also updated
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` - Test E's four behaviours
  re-fixtured on the three D-99-07 flip pairs plus a strengthened T-90-21 unmapped-code case

## Decisions Made

- **Generalized the "earlier-ranked code gets the larger minutes value" instruction to "earlier
  under the OLD (pre-phase) order."** For each of the three D-99-07 flip pairs this is
  mathematically identical to "later under the canonical order gets the larger value" — a flip
  pair is by definition two codes whose relative order swaps between the two orderings, so both
  readings select the same fixture data. Chose this reading because it is the only one under which
  the fail-first proof (revert to pre-phase order, expect RED) and the anti-minutes-regression
  property both hold; the literal "canonical-order-earlier gets larger minutes" reading would make
  the test pass unchanged under either a reverted permutation or a minutes-descending regression,
  defeating D-99-07's stated purpose. Verified empirically, not just reasoned: the fail-first proof
  produced the expected RED result.
- **Strengthened Behaviour 3's unmapped-code fixture** to give `UNMAPPED_CODE` the largest minutes
  value (95) rather than the smallest, unlike the `99-PATTERNS.md` worked example (which used 5).
  A small-minutes unmapped code would trail even under an incorrect minutes-derived
  implementation, so that shape doesn't actually prove the fallback rank wins on its own merits.
  Giving it the largest minutes is a strictly stronger, correctly discriminating proof of T-90-21.
- Committed directly to `main` (no feature branch), matching this project's explicit
  `git.branching_strategy: "none"` configuration and its entire commit history, including
  99-01's precedent.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed a stray `COLUMN_RANK` reference left in an unrelated comment**
- **Found during:** Task 1 (verify step `DUPLICATE-LIST-REMOVED ok`)
- **Issue:** The `presentPositions` derivation comment (`:279` pre-edit) referenced `COLUMN_RANK
  above` — a comment elsewhere in the file the task's `<action>` did not name, but which the
  task's own `<verify>` grep (`! grep -q 'COLUMN_RANK'`) correctly caught as a failure, since the
  deleted constant's name still appeared in the file.
- **Fix:** Reworded the comment to reference `columnRank above, derived from POSITIONS per
  D-99-06` instead, describing the actual current mechanism.
- **Files modified:** `frontend/src/features/stats/PositionBreakdownTable.tsx`
- **Verification:** Re-ran the verify grep; `DUPLICATE-LIST-REMOVED ok` printed.
- **Committed in:** `6ff59049` (part of Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 bug — stray stale comment reference caught by the task's own verify gate).
**Impact on plan:** Trivial, caught by the plan's own automated check before commit. No scope creep.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- The matrix's column ranking and Test E are now permutation-safe: any future vocabulary reorder
  automatically propagates to the matrix (D-99-06), and Test E will catch a regression to the
  pre-phase order or to a minutes-derived sort.
- `99-03` (backend `Set`→`List` roster-badge parity fix, Docker-backed IT) and `99-04` (real-browser
  verification across all five order-sensitive surfaces) are unblocked and can proceed per the
  phase's wave plan. `99-03` needs Docker for `mvn -B verify`; `99-04` needs local Postgres, the
  manager login, and must NOT run `scripts/seed-demo.sh` (D-99-10).
- POS-08 stays `Pending` in REQUIREMENTS.md until `99-03` and `99-04` also produce their own
  SUMMARY.md (shared-ID gate, per 99-01's precedent).

## Self-Check: PASSED

- `frontend/src/features/stats/PositionBreakdownTable.tsx` FOUND, `COLUMN_RANK` absent, `POSITIONS`
  and `PITCH` both present, `columnRank` derives via `POSITIONS.indexOf`.
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` FOUND, Test E asserts all three
  D-99-07 flip pairs (`CDM`/`LM`, `RM`/`LCM`, `ST`/`RW`) and the T-90-21 unmapped-code case.
- Commits `6ff59049` and `8d94826e` both FOUND in `git log --oneline --all`.
- Re-ran all plan-level `<verification>` commands: `cd frontend && npm run lint && npm run test &&
  npm run build` — all green (lint clean, 456/456 tests, build clean).
- `git status --short` confirmed silent for `frontend/src/types/player.ts` — no transient
  vocabulary revert left in the working tree.

---
*Phase: 99-position-vocabulary-reorder*
*Completed: 2026-09-20*
