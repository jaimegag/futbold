---
phase: 85-ci-wiring-integrity
plan: 01
subsystem: testing
tags: [bash, ci, self-verification, test-infrastructure]

# Dependency graph
requires:
  - phase: 84-failsafe-binding-it-quarantine
    provides: shared _helpers.sh assert idiom and D-07 CI-wiring enforcement pattern this plan extends
provides:
  - "readme_assertion_count_for() and verify_own_assertion_count() in scripts/__tests__/_helpers.sh (D-01/D-02/D-03 mechanism)"
  - "SELF_CHECK_FAILED global, folded into the caller's existing FAIL_COUNT exit branch"
  - "identity-scrub.test.sh as the first proven call site (45 passed, 0 failed, self-count OK)"
  - "recorded RED/GREEN discrimination proof (off-by-one, missing figure, line-wrapped figure) for the 85-02 rollout to cite"
affects: [85-02, 85-03, 85-04, 85-05, 85-06]

actuals:
  tokens: 1127
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "In-process self-count check: a sourced helper compares live PASS_COUNT+FAIL_COUNT against a README figure at end of run, with a fail-closed all-digits regex guard and a zero-observed guard"
    - "Separate verdict flag (SELF_CHECK_FAILED) folded into an existing exit branch, rather than participating in the counters it verifies"

key-files:
  created: []
  modified:
    - scripts/__tests__/_helpers.sh
    - scripts/__tests__/identity-scrub.test.sh

key-decisions:
  - "Followed CONTEXT.md D-01/D-02/D-03 exactly: in-process comparison, no child process, no self-counting, one shared helper in _helpers.sh"
  - "Tracer feedback gate (Task 1) auto-approved without a human-facing checkpoint pause: the tracer's <verify> is a pure CLI check with no visual/judgment component, already proven green (HELPERS_OK) before Task 2 began"
  - "Task 3 produced no file diff (all three mutations were applied then reverted) — its output is evidentiary, recorded verbatim below, not a commit"

patterns-established:
  - "Any future suite's call site: verify_own_assertion_count \"<suite>.test.sh\" placed right after print_results, folded into `if [[ \"${FAIL_COUNT}\" -gt 0 || \"${SELF_CHECK_FAILED}\" -ne 0 ]]`"

requirements-completed: [TEST-12]

coverage:
  - id: D1
    description: "Shared self-count mechanism (readme_assertion_count_for, verify_own_assertion_count, SELF_CHECK_FAILED) lands in _helpers.sh per D-01/D-02/D-03, with no child process/sentinel and no counter self-increment"
    requirement: "TEST-12"
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/_helpers.sh acceptance-criteria greps (Task 1) — see verification block below"
        status: pass
    human_judgment: false
  - id: D2
    description: "identity-scrub.test.sh wired as the single tracer call site, unchanged 45 passed / 0 failed, prints self-count OK"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/identity-scrub.test.sh (Task 2)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Mechanism proven RED on an off-by-one README figure and on a missing figure, and proven to still parse csv-cleanup.test.sh's line-wrapped figure, tree clean after revert"
    requirement: "TEST-12"
    verification:
      - kind: integration
        ref: "Task 3 mutation A/B/C manual runs, recorded verbatim below"
        status: pass
    human_judgment: false

duration: ~15min
completed: 2026-08-29
status: complete
---

# Phase 85 Plan 01: Shared Self-Count Mechanism (Tracer) Summary

**In-process README-vs-live-count self-check landed in `_helpers.sh` and proven end-to-end on `identity-scrub.test.sh`, including adversarial RED-on-drift proof.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-29T01:46:00Z (approx, first edit)
- **Completed:** 2026-08-29T02:00:25Z
- **Tasks:** 3
- **Files modified:** 2 (`scripts/__tests__/_helpers.sh`, `scripts/__tests__/identity-scrub.test.sh`)

## Accomplishments
- `SELF_CHECK_FAILED=0` global added alongside `PASS_COUNT`/`FAIL_COUNT` in `_helpers.sh`, never assigned by the check itself (D-02)
- `readme_assertion_count_for()` moved into `_helpers.sh` verbatim (plus an optional second `readme-path` arg defaulting to `${SCRIPT_DIR}/README.md`), preserving both load-bearing behaviors: single-subsection scoping and the `tr '\n' ' '` line-join for wrapped figures
- `verify_own_assertion_count()` added: compares `PASS_COUNT + FAIL_COUNT` against the README figure in-process, with three fail-closed guards (empty/non-digit/multi-line figure, zero observed total, then the real comparison) — never touches the two counters, never calls an `assert_*` helper, never pipes into `grep -q`, always returns 0
- `identity-scrub.test.sh` wired as the first and only tracer call site: `verify_own_assertion_count "identity-scrub.test.sh"` after `print_results`, `SELF_CHECK_FAILED` folded into the existing `FAIL_COUNT`-based exit branch
- Mechanism adversarially proven RED on an off-by-one figure and on a missing figure, proven to still resolve a line-wrapped figure (`csv-cleanup.test.sh`), and proven to leave the tree byte-clean after revert

## Task 3 Evidence (verbatim, per plan's `<output>` requirement)

**Mutation A — off-by-one** (`**45 assertions.**` → `**46 assertions.**` in identity-scrub's README subsection):
```
Command: bash scripts/__tests__/identity-scrub.test.sh
Exit code: 1
Matched line:   SELF-COUNT DRIFT: identity-scrub.test.sh — observed 45, README says 46
```

**Mutation B — missing figure** (deleted the ` **45 assertions.**` sentence from identity-scrub's subsection, subsection otherwise intact):
```
Command: bash scripts/__tests__/identity-scrub.test.sh
Exit code: 1
Matched line:   SELF-COUNT DRIFT: identity-scrub.test.sh — no valid assertion figure found in README (got: '')
Unhandled bash errors in output: none (no "unbound variable", "command not found", or "syntax error")
```

**Mutation C — encoding / line-wrap regression check** (no mutation; direct invocation against `csv-cleanup.test.sh`'s wrapped `**13` / `assertions.**` subsection):
```
Command: readme_assertion_count_for "csv-cleanup.test.sh"  (from a shell sourcing _helpers.sh with SCRIPT_DIR=scripts/__tests__)
Result: 13
Exit code: 0
```

After every mutation was reverted: `git diff --exit-code -- scripts/__tests__/README.md` exited 0 (clean), and `bash scripts/__tests__/identity-scrub.test.sh` exited 0 with `self-count OK`.

## Task Commits

Each task with a file diff was committed atomically:

1. **Task 1: Add the shared self-count mechanism to `_helpers.sh`** - `18f96e2` (feat)
2. **Task 2: Wire `identity-scrub.test.sh` as the single tracer call site** - `542b09d` (feat)
3. **Task 3: Adversarial RED-on-drift proof, then revert to a clean tree** - no commit (produced no net file diff by design — all three mutations were reverted; evidence recorded above)

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified
- `scripts/__tests__/_helpers.sh` - gains `SELF_CHECK_FAILED`, `readme_assertion_count_for()`, `verify_own_assertion_count()`
- `scripts/__tests__/identity-scrub.test.sh` - one new call site + exit-branch condition extended with `SELF_CHECK_FAILED`

## Decisions Made
- Followed CONTEXT.md's D-01 (in-process, no child process/sentinel), D-02 (separate flag, no self-counting), and D-03 (one shared helper in `_helpers.sh`, one call site per suite) exactly as specified — no deviation from the illustrative shape in CONTEXT.md's `<specifics>`.
- Task 1's tracer feedback gate: the task's `<verify>` is a pure CLI check (syntax, mode, grep counts, `ci-wiring.test.sh` still green) with no visual or human-judgment component, and it had already printed `HELPERS_OK` before Task 2 began. Rather than pausing for a `checkpoint:human-verify` with nothing for a human to visually judge, this was treated as the auto-approved tracer-gate path (per this session's Auto Mode directive) and execution continued directly to Task 2.
- Task 3 intentionally produces no file diff — every mutation was applied, observed, and reverted per the plan's own protocol. The plan's `<output>` instruction ("record the three Task 3 outcomes verbatim ... no later plan re-derives it") is satisfied by the evidence block above rather than by a commit.

## Deviations from Plan

None - plan executed exactly as written. (The tracer-checkpoint handling above is a documented interpretation choice, not a scope deviation — Task 1's actual code and verification exactly match the plan's `<action>`/`<verify>`/`<acceptance_criteria>`.)

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `_helpers.sh` now owns the canonical `verify_own_assertion_count()` / `readme_assertion_count_for()` pair that plan 85-02 (and the remaining 10 call sites) will use — the call-site pattern (`verify_own_assertion_count "<suite>.test.sh"` after `print_results`, folded into the exit branch) is proven and ready to replicate mechanically across the other 11 suites documented in `85-PATTERNS.md`'s three tail shapes (uniform, single-bracket diagnostic, inlined-`Results:`).
- `ci-wiring.test.sh` is untouched by this plan (still 453 lines, still green at 52 passed/0 failed) — its `[D-14]` central loop and pinned `"52"` literal remain in place until plan 85-02 deletes them (D-03/D-06). `readme_assertion_count_for` now exists in two places (its canonical home in `_helpers.sh`, and its original local definition in `ci-wiring.test.sh` still using `${TESTS_README}`) — this is intentional and expected; `ci-wiring.test.sh`'s own local definition shadows the sourced one for the remainder of this plan cycle and is removed as part of the `[D-14]` block deletion in 85-02, not before.
- No blockers.

---
*Phase: 85-ci-wiring-integrity*
*Completed: 2026-08-29*

## Self-Check: PASSED

- FOUND: scripts/__tests__/_helpers.sh
- FOUND: scripts/__tests__/identity-scrub.test.sh
- FOUND: 18f96e2 (Task 1 commit)
- FOUND: 542b09d (Task 2 commit)
