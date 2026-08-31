---
phase: 85-ci-wiring-integrity
plan: 05
subsystem: testing
tags: [bash, ci, self-verification, test-infrastructure, adversarial-proof]

# Dependency graph
requires:
  - phase: 85-ci-wiring-integrity
    provides: "ci-wiring.test.sh reshaped and [D-07]/[D-11] blocks intact after the [D-14] deletion (85-02-SUMMARY.md); all 12 suites wired to the shared self-check (85-03, 85-04)"
provides:
  - "Adversarial (mutate/observe-RED/revert) proof that TEST-10's on-disk-vs-invoked set equality [D-07(1)] and the README-coverage check [D-11] both fail loudly on a present-but-unwired suite, instead of the claim being inherited from a green run"
  - "Adversarial proof that TEST-11's executability check [D-07(2)] fails loudly on a missing exec bit"
  - "Confirmed non-decision: the [D-07(2)] exec-bit check remains filesystem-mode (bash -x), not strengthened to a git index-mode assertion (D-08)"
affects: [85-06]

actuals:
  tokens: 6500
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Mutate / observe RED / revert adversarial proof protocol — same pattern Phase 84's verifier used, applied here to TEST-10/TEST-11 instead of re-deriving a claim from a green run"

key-files:
  created: []
  modified: []

key-decisions:
  - "Both mutations applied directly against the live tree (no fixture harness needed — the probe file and the chmod are each self-contained, reversible, and observed in place) rather than building a mktemp-copy harness; this plan's own acceptance criteria (git status --porcelain, git diff --exit-code) are the revert proof"
  - "D-08 confirmed as a deliberate non-change: the exec-bit check stays a bash -x filesystem test; no update-index/ls-files assertion added (grep -c for both returns 0)"
  - "No compensating check or plan deviation was needed — both mutations reproduced exactly the RED behavior the plan's acceptance criteria predicted, first try"

patterns-established: []

requirements-completed: [TEST-10, TEST-11]

coverage:
  - id: D1
    description: "Mutation 1 (Task 1): a present-but-unwired *.test.sh suite makes ci-wiring.test.sh exit 1, failing [D-07(1)]'s railway and cloudrun set-equality assertions by name and [D-11]'s README-coverage assertion by name, with the total passed+failed count unchanged (self-count OK still prints) — then the probe is removed and the tree proven clean"
    requirement: "TEST-10"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/ci-wiring.test.sh with scripts/__tests__/zz-orphan-probe.test.sh present — exit 1, three named FAIL lines, Undocumented suite line; post-removal git status --porcelain scripts/__tests__/ empty and re-run exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "Mutation 2 (Task 2): chmod -x on a wired suite (identity-scrub.test.sh) makes ci-wiring.test.sh exit 1, failing [D-07(2)]'s executability assertion by name with the offending filename echoed — then the exec bit is restored and the whole-repo tree proven clean via git diff --exit-code"
    requirement: "TEST-11"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/ci-wiring.test.sh with identity-scrub.test.sh at mode 644 — exit 1, [D-07] executability FAIL line, Not executable: identity-scrub.test.sh line; post-restore test -x + git diff --exit-code + re-run exit 0"
        status: pass
    human_judgment: false

duration: ~15min
completed: 2026-08-29
status: complete
---

# Phase 85 Plan 05: Adversarial Proof of TEST-10/TEST-11 Summary

**Two live mutations (an unwired probe suite, a stripped exec bit) each drove `ci-wiring.test.sh` to exit 1 with the exact predicted `FAIL:` lines, then were fully reverted — replacing the inherited "already satisfied" claim in REQUIREMENTS.md with a real RED/GREEN observation.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-29 (immediately following 85-04)
- **Completed:** 2026-08-29
- **Tasks:** 2
- **Files modified:** 0 permanent (1 file transiently mode-toggled and restored; 1 throwaway file created and deleted)

## Accomplishments

- **Mutation 1 (Task 1) — unwired suite.** Created `scripts/__tests__/zz-orphan-probe.test.sh` (executable, trivial `exit 0` body, never added to either workflow, never added to README.md). Ran `bash scripts/__tests__/ci-wiring.test.sh`:
  - **Exit code: 1**
  - `FAIL: [D-07] on-disk *.test.sh set matches ci-railway.yml's invoked suite set` (with `expected`/`actual` diff showing `zz-orphan-probe.test.sh` present only on the expected side)
  - `FAIL: [D-07] on-disk *.test.sh set matches ci-cloudrun.yml's invoked suite set` (same shape)
  - `FAIL: [D-11] every discovered *.test.sh filename appears in scripts/__tests__/README.md`
  - `Undocumented suite (filename not found in README.md): zz-orphan-probe.test.sh`
  - `Results: 37 passed, 3 failed` — same **40** total as the 85-02 clean baseline (`40 passed, 0 failed`), confirming the redistribution-not-loss behavior `verify_own_assertion_count` depends on
  - `self-count OK: ci-wiring.test.sh — 40 == README` still printed under the mutation — the self-check compares `PASS_COUNT + FAIL_COUNT` (37+3=40) against the README's 40, so a failing unrelated assertion cannot misfire it
  - Removed the probe. `test ! -e scripts/__tests__/zz-orphan-probe.test.sh` succeeded. `git status --porcelain scripts/__tests__/` produced no output (no `??` line). Re-run: `Results: 40 passed, 0 failed`, exit 0. `grep -c 'zz-orphan-probe' scripts/__tests__/README.md` and both workflow files: 0 — no trace left anywhere.

- **Mutation 2 (Task 2) — missing exec bit.** `chmod -x scripts/__tests__/identity-scrub.test.sh`, then ran `bash scripts/__tests__/ci-wiring.test.sh`:
  - **Exit code: 1**
  - `FAIL: [D-07] every discovered *.test.sh suite is executable`
  - `Not executable: identity-scrub.test.sh`
  - `Results: 39 passed, 1 failed` (39+1=40, same total again), `self-count OK: ci-wiring.test.sh — 40 == README` still printed
  - Restored `chmod +x scripts/__tests__/identity-scrub.test.sh`. `test -x scripts/__tests__/identity-scrub.test.sh` succeeded. `git diff --exit-code` exited 0 across the whole repo (git tracks the exec bit as part of the tree, so a lingering mode change would have shown as a diff — it did not). Re-run: `Results: 40 passed, 0 failed`, exit 0.
  - `test ! -x scripts/__tests__/_helpers.sh` succeeded — `_helpers.sh` was never touched, staying mode 644 as `[D-07(3)]` requires.
  - **D-08 confirmed as a deliberate non-change, not an oversight:** `grep -c 'update-index' scripts/__tests__/ci-wiring.test.sh` → `0`; `grep -c 'ls-files' scripts/__tests__/ci-wiring.test.sh` → `0`. The exec-bit check remains the `bash -x` filesystem test. Reasoning (from CONTEXT.md D-08, re-confirmed here): the two modes (filesystem vs. git index) disagree only in directions that already fail loudly on one side or the other — index 755 with local 644 reds locally (this mutation); index 644 with local 755 reds in CI once `actions/checkout@v5` sets the filesystem mode from the index. Nothing slips through both, so an index-mode assertion would catch nothing new while adding a git dependency to a suite that currently has none.

- **Final tree state:** `git status --porcelain` shows only the pre-existing, unrelated `.planning/milestone.lock` (an orchestrator artifact not created by or owned by this plan — left untouched per the execution context's explicit instruction). `git diff --exit-code` exits 0. No file under `scripts/__tests__/` is untracked. `bash scripts/__tests__/ci-wiring.test.sh` exits 0 with `Results: 40 passed, 0 failed`.

- **No commits were needed for either task.** Per the plan's own framing ("This plan makes no permanent change to any tracked file"), both mutations were applied, observed, and fully reverted in place — there is nothing to stage or commit beyond this SUMMARY and the standard STATE/ROADMAP/REQUIREMENTS metadata update.

## Task Commits

Neither task produced a source commit — both mutations were transient by design (see plan's `<artifacts_this_phase_produces>` note) and were fully reverted before the task completed. No tracked file differs from the pre-plan `HEAD`.

**Plan metadata:** committed alongside this SUMMARY.

## Files Created/Modified

- None permanently. `scripts/__tests__/zz-orphan-probe.test.sh` was created and deleted within Task 1 (never committed). `scripts/__tests__/identity-scrub.test.sh` had its exec bit stripped and restored within Task 2 (`git diff --exit-code` confirms zero net change).

## Decisions Made

- Applied both mutations directly against the live working tree rather than building a mktemp-copy fixture harness — each mutation is self-contained, cheaply reversible, and the plan's own acceptance criteria (`git status --porcelain`, `git diff --exit-code`) already serve as the revert proof. A fixture harness (as Phase 84's `BYPASS_CORPUS` uses) would be disproportionate per CLAUDE.md's calibration rule 3 for a two-mutation, non-recurring adversarial check.
- Confirmed D-08's non-strengthening decision by direct `grep -c` rather than by inspection alone — the acceptance criteria required a concrete zero-count check, not just "we didn't add it."

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. Both mutations reproduced exactly the RED behavior predicted by the plan's acceptance criteria on the first attempt — no debugging, no unexpected FAIL/PASS lines, no need for a second mutation attempt.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- TEST-10 and TEST-11 are now proven by mutation, not inherited from `REQUIREMENTS.md`'s "already satisfied (standing criterion)" note. Plan 85-06 can cite this SUMMARY's verbatim evidence directly when closing the two folded todos (`2026-08-02-orphaned-bash-test-files-not-in-ci.md` and `2026-08-08-new-test-suites-missing-exec-bit.md`) rather than re-deriving the proof.
- The working tree is byte- and mode-clean; `ci-wiring.test.sh` is back to its 85-02/85-03/85-04 steady state (40 passed, 0 failed, self-count OK).
- No blockers.

---
*Phase: 85-ci-wiring-integrity*
*Completed: 2026-08-29*

## Self-Check: PASSED

- FOUND: scripts/__tests__/ci-wiring.test.sh (verified green, 40 passed / 0 failed, post both mutations reverted)
- FOUND: scripts/__tests__/identity-scrub.test.sh (verified executable, mode restored)
- CONFIRMED: git status --porcelain shows no untracked file under scripts/__tests__/
- CONFIRMED: git diff --exit-code exits 0 across the whole repo
