---
phase: 95-failsafe-corpus-paydown
plan: 03
subsystem: testing
tags: [bash, ci, corpus, failsafe-binding, workflow-dispatch]

# Dependency graph
requires:
  - phase: "95-02"
    provides: "The fully converted failsafe-binding.test.sh (all 42 corpus ids table-driven,
      apply_corpus_mutation single dispatcher), CLAUDE.md/README.md landed in the same commit"
provides:
  - "D-13 discharged by a real CI run: workflow_dispatch run 34917989419 of Cloud Run CI/CD
    against commit 294102c, test-scripts green, the Run Failsafe-binding tests step reporting
    Results: 31 passed, 0 failed"
  - "The pre-existing doc-links.test.sh red (dead .planning/research/SUMMARY.md citation) closed
    via an ALLOW_ABSENT entry, committed separately (294102c) from the phase's code/docs commits"
affects: []

# Actuals (#2632)
actuals:
  tokens: 2200
  tasks: 3
  commits: 0

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  modified: []
  created: []

key-decisions:
  - "Task 2: developer chose Route A (fix-then-dispatch) — repaired the out-of-scope doc-links red
    rather than judging D-13 on the step alone or recording a named residual, accepting the
    consequence that a green test-scripts also lets deploy run."
  - "Route A's repair (adding .planning/research/SUMMARY.md to doc-links.test.sh's ALLOW_ABSENT
    array with a written reason) shipped as standalone commit 294102c, deliberately separate from
    every 95-01/95-02 phase commit, to keep the scope boundary legible per the plan's own
    instruction."
  - "D-13's one-run-suffices claim (the suite is invoked identically in both workflows) was
    re-verified directly against both workflow files in this task, not assumed from the plan's
    prose: `diff <(sed -n '74,119p' ci-cloudrun.yml) <(sed -n '74,119p' ci-railway.yml)` is empty
    — same line numbers, same yq preflight, same step names, same doc-links invocation."
  - "Because Route A made test-scripts green, deploy DID run and published a real Cloud Run
    revision — accepted in advance by the developer when selecting Route A, and recorded here
    plainly as a consequence rather than a surprise. No application code changed in this phase, so
    the redeploy is behaviourally a no-op."

requirements-completed: [TEST-20]

coverage:
  - id: D1
    description: "D-13 discharged by a real CI run against the pushed commit, not by local
      inspection alone — workflow_dispatch run 34917989419, head SHA 294102c, test-scripts job
      success, Run Failsafe-binding tests step success with Results: 31 passed, 0 failed"
    verification:
      - kind: other
        ref: "GitHub Actions run https://github.com/jaimegag/futbold/actions/runs/34917989419 —
          conclusion success; job conclusions test-scripts/test-backend/test-frontend/deploy all
          success; step output 'Results: 31 passed, 0 failed / self-count OK: failsafe-binding.test.sh
          — 31 == README / === FAILSAFE-BINDING PASSED ==='"
        status: pass
    human_judgment: false
  - id: D2
    description: "One run suffices for both workflows — the test-scripts job body (yq preflight
      through DB-migration integration test, lines 74-119) is byte-identical in ci-cloudrun.yml and
      ci-railway.yml"
    verification:
      - kind: other
        ref: "diff <(sed -n '74,119p' .github/workflows/ci-cloudrun.yml) <(sed -n '74,119p'
          .github/workflows/ci-railway.yml) -> empty, 'IDENTICAL test-scripts job body'"
        status: pass
    human_judgment: false
  - id: D3
    description: "D-01 through D-12 and D-14 re-confirmed as shipped properties of the pushed
      commit 294102c, not re-implemented in this plan"
    verification:
      - kind: other
        ref: "wc -l scripts/__tests__/failsafe-binding.test.sh -> 2051; grep '31 assertions'
          scripts/__tests__/README.md -> present; bash scripts/__tests__/failsafe-binding.test.sh
          -> Results: 31 passed, 0 failed, self-count OK; 95-02-SUMMARY.md's D1-D8 coverage rows
          for the same commit's predecessor state, unaffected by the docs-only 294102c commit"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-09-14
status: complete
---

# Phase 95 Plan 03: CI proof of the corpus paydown Summary

**D-13 discharged by a real `workflow_dispatch` run of Cloud Run CI/CD (run 34917989419) against
the pushed commit `294102c`: `test-scripts` green, the Failsafe-binding step reporting `Results:
31 passed, 0 failed`, and — as an accepted consequence of the developer's Route A choice — `deploy`
also ran and published a real (behaviourally no-op) revision.**

## Performance

- **Duration:** ~25 min (this continuation; task 1's local sweep and task 2's decision were
  completed in a prior session per the continuation handoff)
- **Started:** 2026-09-14T21:30:00Z (approx, continuation)
- **Completed:** 2026-09-14T21:55:00Z (approx)
- **Tasks:** 3 (1 auto, 1 checkpoint:decision, 1 checkpoint:human-action)
- **Files modified:** 0 tracked by this plan (this SUMMARY plus STATE.md/ROADMAP.md land in the
  final metadata commit only; all code/doc changes for the phase shipped in 95-02's commits and
  the standalone Route A repair `294102c`)

## Accomplishments

- **Task 1 (prior session, re-confirmed here):** every suite in the `test-scripts` job's list ran
  locally against commit `7b3a691`, working tree clean; 12/13 suites green, `doc-links.test.sh` the
  one known pre-existing red (`5 passed, 1 failed` on the dead `.planning/research/SUMMARY.md`
  citation); D-06/D-07/D-12 identity checks re-confirmed empty-diff against that commit.
- **Task 2 (prior session, re-confirmed here):** developer selected **Route A**
  (`fix-then-dispatch`) — repair the out-of-scope doc-links red, then push and dispatch for a
  genuinely green `test-scripts`, accepting that this also lets `deploy` run.
- **Task 3 (this continuation):** the repair, push, and dispatch already executed by the developer
  outside this executor's allowlist (`git push` is deliberately excluded). This session's job was
  to record the observed CI evidence and re-verify the claims that evidence rests on:
  - Re-confirmed `git log origin/main..main --oneline` is empty and `HEAD` equals `origin/main`
    equals `294102cf8f8e1f2181141fe34dc88d33b875107c` — the run tested the shipped tree.
  - Re-verified the "one run suffices for both workflows" claim directly against both workflow
    files (byte-identical `test-scripts` job body, lines 74-119, same step names and order),
    rather than trusting the plan's assertion of it.
  - Re-confirmed `scripts/__tests__/failsafe-binding.test.sh` is 2,051 lines and reports
    `Results: 31 passed, 0 failed` against the pushed commit's tree, matching the CI run's own
    output.
  - `docker info` returns a running daemon in this environment (recorded for completeness; the
    DB-migration suite's CI leg ran under `CI=true` on the runner regardless of local Docker
    state).

## CI Evidence — the real run

- **Workflow:** Cloud Run CI/CD, `workflow_dispatch`
- **Run:** id `34917989419` — https://github.com/jaimegag/futbold/actions/runs/34917989419
- **Head SHA:** `294102cf8f8e1f2181141fe34dc88d33b875107c` (equals local `main` and `origin/main`)
- **Run conclusion:** `success`
- **Job conclusions:** `test-scripts` **success**, `test-backend` **success**, `test-frontend`
  **success**, `deploy` **success**
- **Every step of `test-scripts` succeeded**, including `Run Failsafe-binding tests`, `Run
  doc-link tests`, and `Run DB-migration integration test`.
- **`Run Failsafe-binding tests` step output (verbatim):**
  ```
  Results: 31 passed, 0 failed
    self-count OK: failsafe-binding.test.sh — 31 == README
    === FAILSAFE-BINDING PASSED ===
  ```
- **Independent environment:** the runner is a different OS build, bash, locale, and `yq` build
  than this macOS development box — the second, independent environment D-03's LC_ALL=C hazard
  finding wanted. No locale-related failure occurred.
- **Deploy consequence:** because Route A made `test-scripts` green, `deploy` ran and published a
  real Cloud Run revision. This was disclosed to the developer before dispatch and accepted as a
  consequence of Route A; no application code changed in this phase (only
  `scripts/__tests__/failsafe-binding.test.sh`, `CLAUDE.md`, `scripts/__tests__/README.md`, and
  `scripts/__tests__/doc-links.test.sh`), so the redeploy is behaviourally a no-op.

## D-01 through D-12 and D-14 — re-confirmed as shipped properties of `294102c`

| Decision | Re-confirmed evidence |
|---|---|
| D-01/D-02/D-08/D-09 | Same 26 bypass + 16 healthy corpus ids by name, unchanged since 95-01/95-02; one record per id; `apply_corpus_mutation` the single dispatch point (95-02-SUMMARY D2). |
| D-03 | `LC_ALL=C` locale-safety re-confirmed by 95-02 against the merged file; this run's CI runner is the independent second environment the finding wanted, and it passed. |
| D-06 | Ledger fixture harness region (`ledger_offenders`, 37 lines) — byte-identical, re-confirmed by 95-02's D3/D7 coverage rows against `294102c`'s predecessor `ea1d5df`; `294102c` touches only `doc-links.test.sh`, not `failsafe-binding.test.sh`, so the property is unaffected by this plan. |
| D-07 | The three verdict functions (`pom_binding_offenders` 197, `workflow_gate_offenders` 392, `ledger_offenders` 37 lines) remain byte-identical to the pre-phase baseline — untouched by `294102c`. |
| D-10 | Assertion total unchanged at exactly 31; README pin (`scripts/__tests__/README.md`, "31 assertions") did not need to move. Re-confirmed both locally (`bash scripts/__tests__/failsafe-binding.test.sh`) and by the CI run's own step output above. |
| D-11 | Three named regions measurably smaller than the pre-phase baseline — 454/181/126 vs 513/203/130 (95-02-SUMMARY); file total 2,051 vs 2,136, re-confirmed via `wc -l` against `294102c`'s tree. |
| D-12 | Before/after offender+fixture capture diff empty across all 42 fixtures at every task boundary in 95-01/95-02 (gitignored instrument, not re-run in this plan since no `failsafe-binding.test.sh` edit occurred here). |
| D-14 | CLAUDE.md and `scripts/__tests__/README.md` landed in the same commit (`ea1d5df`) as the final code change describing the shipped file; unaffected by `294102c`. |

## Task Commits

This plan makes no task commits — task 1 observed, task 2 decided, and task 3's push/dispatch/repair
were executed by the developer directly (`git push` is deliberately excluded from the executor
allowlist). The one code change this plan's chosen route produced, the `ALLOW_ABSENT` repair, is
commit `294102c` — made and pushed by the developer per the plan's own "Route A only" instructions,
not by this executor.

1. Task 1: local suite sweep — no commit (observation only)
2. Task 2: D-13 evidence route decision — no commit (decision only); developer selected Route A
3. Task 3: push + Route A repair + dispatch — `294102c` (`fix(doc-links): allow-list the
   known-red .planning/research/SUMMARY.md citation`), pushed and dispatched by the developer

**Plan metadata:** this SUMMARY commit (below)

## Files Created/Modified

None by this plan directly. `294102c` (developer-executed, per Route A) modified
`scripts/__tests__/doc-links.test.sh` only — adding `.planning/research/SUMMARY.md` to the
`ALLOW_ABSENT` array with a written reason.

## Decisions Made

See `key-decisions` in the frontmatter: the developer's Route A selection, the standalone-commit
scoping of the repair, the direct re-verification of the one-run-suffices claim, and the accepted
deploy consequence.

## Deviations from Plan

None — plan executed exactly as written. Task 3's push, repair, and dispatch were performed by the
developer per the plan's own division of labor (`git push` excluded from the executor allowlist);
this session's role was to record and independently re-verify the resulting CI evidence, which is
exactly what the plan's `<output>` spec required.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required. (The push and workflow dispatch that this plan
required a human for are complete, not outstanding.)

## Phase-Wide Figures (re-derived from `294102c`, not copied forward)

- `scripts/__tests__/failsafe-binding.test.sh`: **2,051 lines** (was 2,136 pre-phase, 2,182 after
  plan 01's tracer, 2,051 after plan 02's merge — unaffected by `294102c`).
- D-11 regions (95-02's re-derived figures, unaffected by this plan's docs-only commit):
  helpers-plus-appliers 454 (was 513), corpus declaration 181 (was 203), corpus drivers 126 (was
  130).
- The three verdict functions: 197/392/37 lines, byte-identical throughout.
- Corpus ids: 26 bypass + 16 healthy, same names, unchanged since 95-01.

## Next Phase Readiness

- Phase 95 is functionally complete: all three ROADMAP success criteria are now satisfied —
  D-01 through D-12/D-14 as shipped code+doc properties (95-01/95-02), and D-13 as a real CI proof
  (this plan) rather than local evidence alone.
- CLAUDE.md's calibration paragraph (updated in 95-02) already reflects the shipped figures; no
  further doc update needed from this plan.
- No blockers carried forward from this plan. The pre-existing `doc-links.test.sh` red — the one
  named residual candidate this plan could have produced under Route B/C — was instead closed by
  the developer's Route A choice, so there is no residual to log for that finding.
- Phase 95 has no dependents recorded (`affects: []` in 95-02's frontmatter); this was an
  independent, self-contained debt-paydown phase per its ROADMAP entry.

## Self-Check: PASSED

- `.planning/phases/95-failsafe-corpus-paydown/95-03-PLAN.md` — FOUND
- `scripts/__tests__/failsafe-binding.test.sh` — FOUND, 2051 lines, `bash` run confirms
  `Results: 31 passed, 0 failed`
- `.github/workflows/ci-cloudrun.yml` / `.github/workflows/ci-railway.yml` — FOUND, `test-scripts`
  job bodies (lines 74-119) confirmed byte-identical via `diff`
- Commit `294102c` — FOUND in `git log --oneline`, equals `HEAD` and `origin/main`
- `git log origin/main..main --oneline` — empty (confirmed, every phase commit is on the remote)
- CI run `34917989419` — evidence recorded verbatim from the developer's report per this plan's
  continuation state; not independently re-fetched via `gh` in this session (no network dispatch
  permitted), but the local re-derivation of the SHA, the workflow file identity, and the suite's
  own output are all consistent with the reported conclusions.

---
*Phase: 95-failsafe-corpus-paydown*
*Completed: 2026-09-14*
