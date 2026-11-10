---
phase: 85-ci-wiring-integrity
plan: 03
subsystem: testing
tags: [bash, ci, self-verification, test-infrastructure]

# Dependency graph
requires:
  - phase: 85-ci-wiring-integrity
    provides: "verify_own_assertion_count()/readme_assertion_count_for()/SELF_CHECK_FAILED in _helpers.sh (85-01), proven call-site pattern on identity-scrub.test.sh and ci-wiring.test.sh (85-01/85-02)"
provides:
  - "All nine remaining DB-free suites (ci-verify-backend-origin, confirm-target, deploy-cloudrun-resolution, seed-demo, csv-cleanup, db-import-local, ci-classify-backend-failure, doc-links, failsafe-binding) wired to the shared self-check"
  - "All three tail shapes (uniform print_results/if-else, inlined Results echo, single/double-bracket diagnostic-echo fallthrough) proven wired with the correct bracket fold per file"
affects: [85-04, 85-05, 85-06]

actuals:
  tokens: 1419
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Same call-site pattern from 85-01/85-02 replicated across all remaining tail shapes: verify_own_assertion_count \"<suite>.test.sh\" placed right where the suite's Results: line is emitted (print_results call or its inlined equivalent), folded into that suite's own existing FAIL_COUNT exit branch, preserving each file's pre-existing bracket style (single vs double)"

key-files:
  created: []
  modified:
    - scripts/__tests__/ci-verify-backend-origin.test.sh
    - scripts/__tests__/confirm-target.test.sh
    - scripts/__tests__/deploy-cloudrun-resolution.test.sh
    - scripts/__tests__/seed-demo.test.sh
    - scripts/__tests__/csv-cleanup.test.sh
    - scripts/__tests__/db-import-local.test.sh
    - scripts/__tests__/ci-classify-backend-failure.test.sh
    - scripts/__tests__/doc-links.test.sh
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Followed the plan's per-file placement and bracket-fold prescriptions exactly — no normalization of bracket style across files, no conversion of csv-cleanup.test.sh/db-import-local.test.sh onto print_results"
  - "For the three fallthrough suites, the call site was placed between print_results and the existing single-gate if, so a self-count drift now trips the same if that gates the '=== <NAME> PASSED ===' banner, rather than being silently absorbed by the fallthrough path"

patterns-established: []

requirements-completed: [TEST-12]

coverage:
  - id: D1
    description: "Four uniform-tail suites (ci-verify-backend-origin, confirm-target, deploy-cloudrun-resolution, seed-demo) wired with the shared self-check, unchanged counts 29/124/39/48"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/{ci-verify-backend-origin,confirm-target,deploy-cloudrun-resolution,seed-demo}.test.sh (Task 1)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Two inlined-Results suites (csv-cleanup, db-import-local) wired without converting them onto print_results, unchanged counts 13/4, line-wrapped README figure resolves correctly"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/{csv-cleanup,db-import-local}.test.sh (Task 2)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Three diagnostic-echo fallthrough suites (ci-classify-backend-failure, doc-links, failsafe-binding) wired with the correct bracket form per file, unchanged counts 23/6/33, self-count drift now gated by the existing if rather than falling through to the PASSED banner"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/{ci-classify-backend-failure,doc-links,failsafe-binding}.test.sh (Task 3)"
        status: pass
    human_judgment: false

duration: ~5min
completed: 2026-08-29
status: complete
---

# Phase 85 Plan 03: Wire Nine Remaining DB-Free Suites to the Shared Self-Check Summary

**All nine remaining DB-free bash test suites now call the same `verify_own_assertion_count` helper from `_helpers.sh`, across all three distinct tail shapes, with zero change to any reported assertion count.**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-08-29T02:09:04Z
- **Completed:** 2026-08-29T02:14:17Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments
- Four uniform-tail suites (`ci-verify-backend-origin.test.sh`, `confirm-target.test.sh`, `deploy-cloudrun-resolution.test.sh`, `seed-demo.test.sh`) each gained one `verify_own_assertion_count "<file>"` call site after `print_results`, folded into the double-bracket `FAIL_COUNT`/`SELF_CHECK_FAILED` exit condition — identical shape to the 85-01 tracer
- Two inlined-Results suites (`csv-cleanup.test.sh`, `db-import-local.test.sh`) gained the same call site placed right after their hand-rolled `echo "Results: ..."` line, without being converted onto `print_results`; `csv-cleanup.test.sh` specifically exercises the line-wrapped README-figure join
- Three diagnostic-echo fallthrough suites (`ci-classify-backend-failure.test.sh`, `failsafe-binding.test.sh` using single-bracket, `doc-links.test.sh` using double-bracket) had the check folded directly into the single `if` that gates their domain-specific diagnostic paragraph and `exit 1` — the only gate between the check and the `=== ... PASSED ===` fallthrough, so a drift now reds the suite instead of printing and continuing
- `failsafe-binding.test.sh`'s own `[self] D-08` self-discipline assertion re-confirmed green — the added line contains no `grep`/`awk`/`sed` and none of the four guarded path variables
- All nine suites run individually: exit 0, print their unchanged `Results:` line, and print a `self-count OK` line naming their own expected figure (29, 124, 39, 48, 13, 4, 23, 6, 33)
- `scripts/__tests__/README.md` untouched by this plan (`git diff --exit-code` clean)

## Task Commits

Each task was committed atomically:

1. **Task 1: Wire the four uniform-tail suites** - `efe8b8d` (feat)
2. **Task 2: Wire the two suites that inline their own Results echo** - `b56a6ff` (feat)
3. **Task 3: Wire the three diagnostic-echo fallthrough suites** - `1f842e0` (feat)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `scripts/__tests__/ci-verify-backend-origin.test.sh` - call site + double-bracket fold; 29/0
- `scripts/__tests__/confirm-target.test.sh` - call site + double-bracket fold; 124/0
- `scripts/__tests__/deploy-cloudrun-resolution.test.sh` - call site + double-bracket fold; 39/0
- `scripts/__tests__/seed-demo.test.sh` - call site + double-bracket fold; 48/0
- `scripts/__tests__/csv-cleanup.test.sh` - call site after inlined Results echo + double-bracket fold; 13/0
- `scripts/__tests__/db-import-local.test.sh` - call site after inlined Results echo + double-bracket fold; 4/0
- `scripts/__tests__/ci-classify-backend-failure.test.sh` - call site + single-bracket `||` fold; 23/0
- `scripts/__tests__/doc-links.test.sh` - call site + double-bracket fold; 6/0
- `scripts/__tests__/failsafe-binding.test.sh` - call site + single-bracket `||` fold; 33/0

## Observed Results Per Suite (as required by plan `<output>`)

| Suite | Results line | self-count OK line |
|---|---|---|
| `ci-verify-backend-origin.test.sh` | `Results: 29 passed, 0 failed` | `self-count OK: ci-verify-backend-origin.test.sh — 29 == README` |
| `confirm-target.test.sh` | `Results: 124 passed, 0 failed` | `self-count OK: confirm-target.test.sh — 124 == README` |
| `deploy-cloudrun-resolution.test.sh` | `Results: 39 passed, 0 failed` | `self-count OK: deploy-cloudrun-resolution.test.sh — 39 == README` |
| `seed-demo.test.sh` | `Results: 48 passed, 0 failed` | `self-count OK: seed-demo.test.sh — 48 == README` |
| `csv-cleanup.test.sh` | `Results: 13 passed, 0 failed` | `self-count OK: csv-cleanup.test.sh — 13 == README` |
| `db-import-local.test.sh` | `Results: 4 passed, 0 failed` | `self-count OK: db-import-local.test.sh — 4 == README` |
| `ci-classify-backend-failure.test.sh` | `Results: 23 passed, 0 failed` | `self-count OK: ci-classify-backend-failure.test.sh — 23 == README` |
| `doc-links.test.sh` | `Results: 6 passed, 0 failed` | `self-count OK: doc-links.test.sh — 6 == README` |
| `failsafe-binding.test.sh` | `Results: 33 passed, 0 failed` | `self-count OK: failsafe-binding.test.sh — 33 == README` |

## Decisions Made
- Followed the plan's per-file placement and bracket-fold prescriptions exactly, including preserving each file's pre-existing bracket style rather than normalizing — the plan explicitly called out that a gratuitous style change would cost review attention on files guarded by other suites.
- Did not convert `csv-cleanup.test.sh`/`db-import-local.test.sh` onto `print_results` — explicitly out of scope per the plan.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None. `failsafe-binding.test.sh` took ~40s as expected (documented in the plan as normal, not a hang) and was run via a backgrounded shell call to avoid the tool's 120s foreground timeout; it completed cleanly at exit 0.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All twelve `scripts/__tests__/*.test.sh` suites now carry the shared self-check (2 from 85-01/85-02's tracer work, plus these 9), across all three documented tail shapes.
- `scripts/__tests__/README.md` remains untouched by this plan, as required — its figures were all last set by 85-01/85-02 and re-verified true here via live runs.
- No blockers for 85-04/85-05/85-06.

---
*Phase: 85-ci-wiring-integrity*
*Completed: 2026-08-29*

## Self-Check: PASSED

- FOUND: scripts/__tests__/ci-verify-backend-origin.test.sh
- FOUND: scripts/__tests__/confirm-target.test.sh
- FOUND: scripts/__tests__/deploy-cloudrun-resolution.test.sh
- FOUND: scripts/__tests__/seed-demo.test.sh
- FOUND: scripts/__tests__/csv-cleanup.test.sh
- FOUND: scripts/__tests__/db-import-local.test.sh
- FOUND: scripts/__tests__/ci-classify-backend-failure.test.sh
- FOUND: scripts/__tests__/doc-links.test.sh
- FOUND: scripts/__tests__/failsafe-binding.test.sh
- FOUND: efe8b8d (Task 1 commit)
- FOUND: b56a6ff (Task 2 commit)
- FOUND: 1f842e0 (Task 3 commit)
