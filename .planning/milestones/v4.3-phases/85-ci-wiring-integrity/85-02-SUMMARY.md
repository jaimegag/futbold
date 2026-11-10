---
phase: 85-ci-wiring-integrity
plan: 02
subsystem: testing
tags: [bash, ci, self-verification, test-infrastructure]

# Dependency graph
requires:
  - phase: 85-ci-wiring-integrity
    provides: "verify_own_assertion_count()/readme_assertion_count_for()/SELF_CHECK_FAILED in _helpers.sh (85-01)"
provides:
  - "ci-wiring.test.sh reshaped: [D-14] central re-run loop deleted in full, replaced with the same per-suite self-check every other suite uses"
  - "README figure for ci-wiring.test.sh set from an observed run (40), not a predicted or hand-pinned literal"
  - "ci-wiring.test.sh runtime dropped from ~28.6s to ~1.8s"
affects: [85-03, 85-04, 85-05, 85-06]

actuals:
  tokens: 4200
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Per-suite self-check is now uniform across ci-wiring.test.sh and identity-scrub.test.sh (85-01) — same call-site shape, same exit-branch fold"

key-files:
  created: []
  modified:
    - scripts/__tests__/ci-wiring.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Followed CONTEXT.md D-03/D-04/D-05/D-06 exactly: full deletion of the [D-14] block, no compensating central check, bare README number, no pinned literal re-added"
  - "Observed count matched the corrected D-03 prediction (40) exactly — no third-value halt was needed"

patterns-established: []

requirements-completed: [TEST-12]

coverage:
  - id: D1
    description: "The [D-14] block (header comment, DBFREE_SUITES computation + non-vacuity guard, relocated readme_assertion_count_for, the ten-suite RUN loop, and the pinned-literal 52 self-check with its KNOWN LIMITATION comment) is deleted in full from ci-wiring.test.sh; [D-07], [D-11], [D-13] survive intact"
    requirement: "TEST-12"
    verification:
      - kind: unit
        ref: "Task 1 acceptance-criteria greps (bash -n, D-14/DBFREE/CIWIRING_README_COUNT/KNOWN LIMITATION counts, TESTS_README=3, both non-vacuity guards, exec-bit assertion, call-site count, D-13 byte-diff)"
        status: pass
    human_judgment: false
  - id: D2
    description: "No compensating central check added (D-04) — ci-wiring.test.sh calls verify_own_assertion_count once, same as every other suite"
    requirement: "TEST-12"
    verification:
      - kind: unit
        ref: "grep -c 'verify_own_assertion_count \"ci-wiring.test.sh\"' scripts/__tests__/ci-wiring.test.sh == 1"
        status: pass
    human_judgment: false
  - id: D3
    description: "README figure for ci-wiring.test.sh set from a real run (40), not a predicted number, and stays a bare number (D-05); the preamble documents the new mechanism"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/ci-wiring.test.sh — Results: 40 passed, 0 failed; self-count OK: ci-wiring.test.sh — 40 == README"
        status: pass
    human_judgment: false
  - id: D4
    description: "ci-wiring.test.sh is shorter than its 453-line start (D-09) and runs in well under three seconds; directory total stays under the 6,019-line ceiling"
    requirement: "TEST-12"
    verification:
      - kind: unit
        ref: "wc -l scripts/__tests__/ci-wiring.test.sh (355) and wc -l scripts/__tests__/*.sh (5,986 total)"
        status: pass
    human_judgment: false

duration: ~10min
completed: 2026-08-29
status: complete
---

# Phase 85 Plan 02: Delete [D-14], Wire ci-wiring.test.sh to Self-Check Summary

**Deleted the 98-line central `[D-14]` re-run loop from `ci-wiring.test.sh` (52 → 40 assertions, ~28.6s → ~1.8s), replaced it with one `verify_own_assertion_count` call site, and set the README figure from the observed run.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-08-29T02:02Z (approx, immediately after 85-01)
- **Completed:** 2026-08-29T02:12Z (approx)
- **Tasks:** 2
- **Files modified:** 2 (`scripts/__tests__/ci-wiring.test.sh`, `scripts/__tests__/README.md`)

## Accomplishments
- Deleted lines 270-367 (98 lines) of `ci-wiring.test.sh` in full: the `[D-14]` header comment, the `DBFREE_SUITES`/`DBFREE_SUITE_COUNT` computation and its own non-vacuity guard, the local `readme_assertion_count_for` definition (already relocated to `_helpers.sh` in 85-01), the ten-suite dynamic RUN loop, and the pinned-literal `52` self-check with its `KNOWN LIMITATION` comment block
- Added `verify_own_assertion_count "ci-wiring.test.sh"` after the existing `print_results` call, folded `SELF_CHECK_FAILED` into the exit branch — identical pattern to `identity-scrub.test.sh` from 85-01
- `[D-07]` (both non-vacuity guards, exec-bit check), `[D-11]` (README coverage), and `[D-13]` (deploy-gate contract) all verified byte-intact — the `[D-13]` block differs from its pre-plan `HEAD` copy only by the two added tail lines
- `ci-wiring.test.sh` real post-deletion count is **40 passed, 0 failed** — exactly matching the corrected D-03 prediction (52 − 12 = 40), not the earlier measurement-artifact 42; no third-value halt was needed
- `README.md`'s figure updated from `**52 assertions.**` to `**40 assertions.**` (bare number, D-05), plus a short preamble addition documenting the per-suite self-check mechanism
- **Wall clock: ~1.8s** (pre-phase baseline ~28.6s) — the ~28s the deleted loop cost is gone
- `wc -l scripts/__tests__/ci-wiring.test.sh` = **355** (< 453, D-09); directory total = **5,986** lines (< 6,019 ceiling)
- `identity-scrub.test.sh` re-confirmed unaffected: 45 passed, 0 failed, `self-count OK`

## Task Commits

Each task was committed atomically:

1. **Task 1: Delete the [D-14] block and wire ci-wiring.test.sh to the shared self-check** - `6d85acd` (refactor)
2. **Task 2: Set the README figure from a real run and prove the file shrank** - `eae5e4e` (docs)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `scripts/__tests__/ci-wiring.test.sh` - `[D-14]` block deleted (98 lines), one `verify_own_assertion_count` call site added; 453 → 355 lines
- `scripts/__tests__/README.md` - ci-wiring's assertion figure 52 → 40; preamble documents the per-suite self-check mechanism

## Decisions Made
- Followed CONTEXT.md's D-03 (full deletion, not partial), D-04 (no compensating central check), D-05 (bare README number), and D-06 (delete the pinned literal and its comment, don't keep it alongside) exactly as specified.
- The observed count (40) matched the corrected D-03 prediction exactly on the first run — the plan's "halt on any third value" branch was never triggered.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The per-suite self-check pattern is now proven on two suites (`identity-scrub.test.sh` from 85-01, `ci-wiring.test.sh` from this plan) across both uniform-tail shapes it needs to cover. Ready for the remaining 10 call sites (85-03/85-04) to replicate mechanically per `85-PATTERNS.md`'s three documented tail shapes.
- `db-migration.integration.test.sh`'s README count (the second named residual in `80-VALIDATION.md`) now closes from its own side once its plan lands — the DB-free suite stays DB-free, per D-03's stated consequence.
- No blockers.

---
*Phase: 85-ci-wiring-integrity*
*Completed: 2026-08-29*

## Self-Check: PASSED

- FOUND: scripts/__tests__/ci-wiring.test.sh
- FOUND: scripts/__tests__/README.md
- FOUND: 6d85acd (Task 1 commit)
- FOUND: eae5e4e (Task 2 commit)
