---
phase: 84-failsafe-binding-it-quarantine
plan: 14
subsystem: testing
tags: [bash, yq, github-actions, ci-guard, job-graph, deploy-gate, regression-corpus]

# Dependency graph
requires:
  - phase: 84-11
    provides: "BYPASS_CORPUS/HEALTHY_CORPUS harness — the corpus loops, apply_bypass_mutation()/
      apply_healthy_mutation() dispatchers, and non-vacuity-floor pattern this plan extends with
      six new bypass ids, two new healthy ids, and an inert-mutation check in both loops."
provides:
  - "workflow_gate_offenders() job-graph rule block: WF-DEPLOY-ANCHOR (non-vacuity floor),
     WF-DEPLOY-NEEDS-CLOSED (the deploy job's needs: array, as a set, must equal every other job
     key in the file), WF-DEPLOY-UNCONDITIONAL (the deploy job may carry no if: key at all),
     WF-DEPLOY-NEEDS-BACKEND (named test-backend membership, kept for diagnosis), and
     WF-GATING-CONTINUE-ON-ERROR (closed over every job in the deploy dependency array)."
  - "Inert-mutation detection in both BYPASS_CORPUS/HEALTHY_CORPUS loops: a fixture
     byte-identical to its source is now named in its own assertion instead of silently reading
     as a bypass 'leak' or a healthy 'pass'. healthy-baseline routed through its own dedicated
     subject value ('baseline') so the check carries no exception clause."
  - "Both corpus non-vacuity floors ratcheted to the corpora's current sizes (30/10) instead of
     the plan's original stated minimums (18/6), per WR-09."
  - "Six new BYPASS_CORPUS ids (wf-deploy-drops-test-backend, wf-deploy-needs-emptied,
     wf-new-ungated-job, wf-job-continue-on-error, wf-deploy-if-always,
     wf-deploy-if-status-alternation) and two new HEALTHY_CORPUS ids
     (healthy-wf-needs-reordered, healthy-wf-nondeploy-if) locking this round's spellings."
  - "README's failsafe-binding.test.sh subsection reconciled to the observed 30-assertion count,
     with one sentence describing the deploy-gate-as-closed-property fact the suite now proves."
affects: [84-15, 84-16, 84-17]

# Actuals (#2632)
actuals:
  tokens: 5800
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Job-graph closed-property rule: rather than enumerating forbidden shapes (a forbidden
       condition value, a named job that must be present), the rule computes a SET DIFFERENCE
       between two lists read from the parsed document (the file's own job keys minus 'deploy',
       vs. the deploy job's needs: array, both sorted/unique) and requires the symmetric
       difference's length to be zero — catching any job added, renamed, or dropped without
       enumerating a single name. Paired with a companion absence rule (no if: key on the one job
       whose condition could reach the gate) whose completeness argument depends explicitly on the
       first rule leaving no intermediate gating job."
    - "Scalar reduction for yq v4 sequence comparison: measured live that mikefarah yq v4.53.6's
       `==` operator does NOT deep-compare two sequences (two byte-identical arrays compare
       false), so every set-equality check in this plan is expressed as a subtract-then-length
       (`[(a - b), (b - a)] | flatten | length`) rather than a direct `a == b`, mirroring the
       existing POM-SKIP-HATCH/POM-RERUN whole-document rules' own reduction to a length compared
       against zero."
    - "Inert-mutation detection as a first-class corpus outcome, distinct from leaked/reddened: a
       `cmp -s` byte-identity check runs immediately after each mutation is applied and before its
       verdict is computed, routing an id into its own INERT list (asserted empty, separately from
       LEAKED/REDDENED) rather than letting an anchor that silently stopped resolving read as
       either a false pass or an ambiguous leak."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Used the subtract-then-length scalar reduction (`[(a - b), (b - a)] | flatten | length`),
     not the sort-then-join-then-string-compare alternative the plan also offered — chosen because
     it is the closer match to the two existing whole-document rules in this file (POM-SKIP-HATCH/
     POM-RERUN), which already reduce a structural question to a length compared against zero, per
     the plan's own stated preference for consistency with existing house style."
  - "WF-DEPLOY-ANCHOR's stated fixture ('a document carrying only a deploy job') could not be
     built literally: the function's PRE-EXISTING non-vacuity anchor (wf-job-anchor-failed)
     returns early on any document lacking a test-backend job with a non-empty steps sequence, so
     a truly single-job document trips that earlier gate, not WF-DEPLOY-ANCHOR. The practical
     vacuity-floor proof pairs a minimal test-backend job (satisfying the pre-existing anchor) with
     only a deploy job — two jobs total, still well under the floor of four — which does reach and
     trigger WF-DEPLOY-ANCHOR. Recorded here rather than silently substituted, since the plan's
     acceptance criterion named a specific fixture shape."
  - "Did not modify ci-wiring.test.sh, backend/pom.xml, or either live workflow file — confirmed
     during planning and re-confirmed live in this session that all five new rules pass on the
     unmutated tree today. Per the plan, Phase 85's ci-wiring.test.sh deploy-dependency assertions
     are out of scope for this plan; touching that file would have moved a second suite's
     assertion count in the same commit."
  - "Did NOT run gsd-tools query requirements.mark-complete for TEST-07/TEST-08, and did NOT run
     any ROADMAP phase-checkbox or Criterion-2 transition, per this plan's explicit prohibitions
     list. The standard workflow's requirements.ready-ids gate would independently have produced
     the same no-op today (84-15/84-16/84-17, siblings declaring the same requirement IDs, have no
     SUMMARY.md yet), but the prohibition was honored directly rather than relying on that gate."

patterns-established:
  - "Deploy-gate-as-closed-property pattern for future job-graph guards: a paired set-equality
     rule (every job named) plus a companion no-condition rule on the one job the set-equality
     rule makes exclusively load-bearing, with the second rule's own comment stating explicitly
     that its completeness depends on the first — so a later reader cannot delete either half as
     'redundant' without re-deriving why they are a pair."

requirements-completed: [TEST-07, TEST-08]

coverage:
  - id: D1
    description: "The deploy job's dependency array is asserted as a closed property of the job
      graph (WF-DEPLOY-NEEDS-CLOSED) with a non-vacuity floor (WF-DEPLOY-ANCHOR), a named
      diagnostic (WF-DEPLOY-NEEDS-BACKEND), and a no-condition companion rule
      (WF-DEPLOY-UNCONDITIONAL) proven complete by construction against WF-DEPLOY-NEEDS-CLOSED —
      closing CR-05, the third-consecutive-round finding that nothing in this repository asserted
      the deploy job depends on test-backend."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (test-backend
          dropped from deploy.needs, both workflow files independently), RED-on-mutation (an
          unnamed job added, not wired into deploy.needs — the adversarial property proof), GREEN
          on a reordered dependency array (negative-direction proof); each apply-then-revert with
          git diff --exit-code clean. Live run this session: Results: 30 passed, 0 failed."
        status: pass
    human_judgment: false
  - id: D2
    description: "The deploy job's own if: condition is forbidden outright (WF-DEPLOY-UNCONDITIONAL),
      closing the round-4 finding that an always-shaped or status-check-alternation condition on
      the deploy job could let it run over a failing dependency while the needs: array stays
      intact — proven against two condition shapes named nowhere in this plan or the review, and
      proven silent on a condition placed on a non-gating job."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (always-shaped
          condition on both workflow files), adversarial RED (negated-cancellation condition,
          status-check-alternation condition — neither named in this plan or 84-REVIEW-GAPS2.md),
          GREEN on a condition placed on test-frontend (a non-gating job, negative-direction
          proof); each apply-then-revert with git diff --exit-code clean."
        status: pass
    human_judgment: false
  - id: D3
    description: "Job-level continue-on-error is caught across every job in the deploy dependency
      array (WF-GATING-CONTINUE-ON-ERROR), not only the test-backend steps sequence — closing
      CR-04, proven against a gating job (test-frontend) no other rule in this suite names."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (job-level
          continue-on-error added to test-frontend), reverted, git diff --exit-code clean."
        status: pass
    human_judgment: false
  - id: D4
    description: "The six new job-graph bypass spellings and two healthy variants are locked in
      BYPASS_CORPUS/HEALTHY_CORPUS, each independently confirmed to trigger its intended offender
      code (or zero offenders, for the healthy pair) via a temporary per-id debug capture."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — [corpus] every bypass spelling in
          BYPASS_CORPUS (30 ids) produces at least one offender ... a leaked id would be named
          here: none — PASS. [corpus] every healthy variant in HEALTHY_CORPUS (10 ids) produces
          ZERO offenders ... a reddened id would be named here: none — PASS. Live per-id debug
          capture this session confirmed each of the 6 new bypass ids fires its intended
          WF-DEPLOY-* / WF-GATING-* offender code by name, and both new healthy ids report 0."
        status: pass
    human_judgment: false
  - id: D5
    description: "A corpus mutation that silently did nothing (a moved anchor degrading to a
      byte-identical copy) is now named in its own assertion on both corpus sides instead of
      reading as a false leak/pass — proven non-vacuous by stubbing an existing mutation branch to
      a plain copy and observing the named RED, not counted as leaked."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "Stubbed wf-drop-pipefail's mutation body to `cp \"${src}\" \"${dst}\"` — Results: 29
          passed, 1 failed, FAIL: [corpus] no bypass mutation ... an inert id would be named here:
          wf-drop-pipefail, while [corpus] every bypass spelling ... a leaked id would be named
          here: none stayed PASS (proving it was NOT double-counted as leaked). Reverted; Results:
          30 passed, 0 failed; git diff --exit-code clean."
        status: pass
    human_judgment: false
  - id: D6
    description: "Both non-vacuity floors (30/10) are proven to actually fail below their current
      values, not merely asserted as documentation."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "BYPASS_NONVACUITY_FLOOR bumped to 31 (above the 30-id corpus): FAIL: [corpus]
          non-vacuity floor — BYPASS_CORPUS carries only 30 id(s), below the floor of 31.
          HEALTHY_NONVACUITY_FLOOR bumped to 11 (above the 10-id corpus): FAIL: [corpus]
          non-vacuity floor — HEALTHY_CORPUS carries only 10 id(s), below the floor of 11. Both
          reverted; Results: 30 passed, 0 failed; git diff --exit-code clean."
        status: pass
    human_judgment: false
  - id: D7
    description: "README's quoted assertion count reconciled with the observed Results line, and
      ci-wiring.test.sh's [D-14] parity check confirmed passing for this suite specifically, with
      no other suite's count moved by this plan."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — Results: 30 passed, 0 failed
          (README now quotes 30). bash scripts/__tests__/ci-wiring.test.sh — Results: 52 passed,
          0 failed (unchanged), with '[D-14] failsafe-binding.test.sh: observed passed-assertion
          count matches README's quoted count' — PASS. bash
          scripts/__tests__/ci-classify-backend-failure.test.sh — Results: 23 passed, 0 failed
          (unchanged). bash scripts/__tests__/doc-links.test.sh — Results: 6 passed, 0 failed
          (unchanged). grep -n \"Phase 84\" .planning/ROADMAP.md still shows [ ]; TEST-07/08/09
          still show Gaps Found in .planning/REQUIREMENTS.md."
        status: pass
    human_judgment: false

duration: ~40min
completed: 2026-08-28
status: complete
---

# Phase 84 Plan 14: Deploy-Gate Job-Graph Closure Summary

**The deploy job's `needs:` array is asserted as a closed set-equality property of the workflow
job graph (not a named list), paired with a no-condition rule proven complete against it — closing
CR-05, the third-consecutive-round finding that nothing in this repository asserted the deploy job
actually depends on `test-backend`.**

## Performance

- **Duration:** ~40 min
- **Started:** 2026-08-27T~21:15:00-04:00 (estimated)
- **Completed:** 2026-08-27T21:52:21-04:00
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- **Task 1** — Added a job-graph rule block to `workflow_gate_offenders()`: `WF-DEPLOY-ANCHOR`
  (non-vacuity floor: a deploy job backed by ≥4 total jobs), `WF-DEPLOY-NEEDS-CLOSED` (the deploy
  job's `needs:` array, as a set, must equal every other job key in the file — computed via a
  subtract-then-length scalar reduction, since mikefarah yq v4.53.6 does not deep-compare
  sequences with `==`), `WF-DEPLOY-UNCONDITIONAL` (the deploy job may carry no `if:` key at all,
  proven complete because `WF-DEPLOY-NEEDS-CLOSED` leaves no intermediate gating job whose
  condition could launder a failure through), `WF-DEPLOY-NEEDS-BACKEND` (named diagnostic,
  strictly redundant, kept for readability), and `WF-GATING-CONTINUE-ON-ERROR` (closed over every
  job in the deploy dependency array, not only the `test-backend` steps sequence). Proven live on
  both `ci-railway.yml` and `ci-cloudrun.yml`: RED-on-mutation for the exact CR-05 one-token edit,
  job-level `continue-on-error`, and an always-shaped deploy condition; adversarial RED against an
  unnamed job, a negated-cancellation condition, and a status-check-alternation condition (none
  named in this plan or the review); negative-direction GREEN on a reordered dependency array and
  a condition on a non-gating job. Suite count held at 28/0 — the new rules fold into the existing
  per-workflow aggregate assertion.
- **Task 2** — Locked this round's spellings into the corpus: 6 new `BYPASS_CORPUS` ids
  (`wf-deploy-drops-test-backend`, `wf-deploy-needs-emptied`, `wf-new-ungated-job`,
  `wf-job-continue-on-error`, `wf-deploy-if-always`, `wf-deploy-if-status-alternation`) and 2 new
  `HEALTHY_CORPUS` ids (`healthy-wf-needs-reordered`, `healthy-wf-nondeploy-if`). Added
  inert-mutation detection to both corpus loops (WR-03): a fixture byte-identical to its source is
  now named in its own assertion rather than silently reading as a leak or a pass.
  `healthy-baseline` was given its own dedicated subject value (`baseline`) instead of an
  exception clause, since its mutation IS a deliberate byte-identical copy. Both non-vacuity
  floors ratcheted to the corpora's current sizes (30/10, WR-09). Suite moved from 28/0 to 30/0
  (the two new inert-check assertions).
- **Task 3** — Reconciled `README.md`'s quoted assertion count (28 → 30) and added one sentence
  describing the deploy-gate-as-closed-property fact the suite now proves. Confirmed
  `ci-wiring.test.sh`'s `[D-14]` reconciliation passes for `failsafe-binding.test.sh` specifically,
  with its own count unchanged at 52/0. Re-ran `ci-classify-backend-failure.test.sh` (23/0) and
  `doc-links.test.sh` (6/0) unchanged. Confirmed the ROADMAP Phase 84 checkbox and
  REQUIREMENTS.md TEST-07/08/09 statuses untouched.

## Task Commits

1. **Task 1: The deploy gate is a closed property of the job graph, proven end-to-end on both
   workflows** - `2be65df` (feat)
2. **Task 2: Lock this round's job-graph spellings in the corpus, and stop a mutation that does
   nothing from counting as a pass** - `7add918` (feat)
3. **Task 3: Reconcile the assertion count with the README and the runtime parity check** -
   `aa24450` (docs)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — job-graph rule block (5 offender codes) in
  `workflow_gate_offenders()`; 6 new bypass ids + 2 new healthy ids; inert-mutation detection in
  both corpus loops; both non-vacuity floors ratcheted to 30/10.
- `scripts/__tests__/README.md` — assertion count reconciled to 30; one sentence added describing
  the deploy-gate closed-property fact; corpus sizes updated to 30/10; assertion-count-per-corpus
  note updated from FOUR to SIX.

## Decisions Made

See `key-decisions` in frontmatter. The most consequential: used the subtract-then-length scalar
reduction for every set-equality comparison (`[(a - b), (b - a)] | flatten | length`), after
independently measuring that mikefarah yq v4.53.6's `==` operator does NOT deep-compare sequences
— two byte-identical job-key arrays compared `false` in a direct test against the live
`ci-railway.yml`, which would have reddened this rule on the unmutated tree had it shipped as a
direct `==`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug avoided during development] WF-DEPLOY-ANCHOR's literal fixture shape is
unreachable due to a pre-existing anchor**
- **Found during:** Task 1, while constructing the vacuity-floor proof fixture.
- **Issue:** The plan's acceptance criterion calls for "a constructed workflow document carrying
  only a deploy job." `workflow_gate_offenders()` already has an EARLIER non-vacuity anchor
  (`wf-job-anchor-failed`) that returns immediately on any document lacking a `test-backend` job
  with a non-empty steps sequence. A literal single-job (deploy-only) document therefore never
  reaches `WF-DEPLOY-ANCHOR` at all — it hits the pre-existing anchor first, with a different
  offender code.
- **Fix:** No code change was needed (this is existing, correct behavior — an even earlier
  vacuity floor doing its job). The proof fixture was built as a minimal two-job document
  (`test-backend` + `deploy`, no other jobs) so it passes the pre-existing anchor and reaches the
  new `WF-DEPLOY-ANCHOR` rule, which does fire (job count 2 < floor of 4).
- **Files modified:** None — this was a proof-construction adjustment, not a code change.
- **Verification:** `DEBUG_VACUITY_FLOOR=1 bash scripts/__tests__/failsafe-binding.test.sh`
  against the two-job fixture produced `OFFENDER WF-DEPLOY-ANCHOR: ... found 2 job(s), deploy
  present=true` among other unrelated offenders from the intentionally minimal fixture, confirming
  the floor fires as designed.

---

**Total deviations:** 0 code deviations — 1 proof-construction note recorded above because it
affects how a reader should interpret the "carrying only a deploy job" acceptance-criterion
language literally versus in practice.
**Impact on plan:** None on scope; the floor's behavior is exactly as specified, reached via a
slightly different fixture shape than the criterion's literal wording, for a reason inherent to
the function's own pre-existing structure (not something this plan could or should change).

## Issues Encountered

**Suite runtime under concurrent system load.** Individual `bash
scripts/__tests__/failsafe-binding.test.sh` invocations during this session ranged from ~13s
(isolated) to ~50s (under observed system load), consistent with 84-11-SUMMARY's documented
finding that subprocess fork/exec latency on this development machine scales sharply with
concurrent load, not with this suite's own logic. One chained multi-command Bash call that ran
several mutation-revert-rerun cycles in sequence hit the harness's 2-minute timeout mid-run; all
subsequent proof steps were run as individually-timed, generously-timed-out Bash calls instead,
with no impact on correctness — every acceptance-criterion proof in this SUMMARY was captured from
a completed, non-timed-out run.

## User Setup Required

None — no external service configuration required. No new package/tool dependency introduced;
`yq` and `perl` remain the suite's only prerequisites, unchanged from 84-11.

## Next Phase Readiness

- Plans 84-15 (whole-body run/env-cascade closure), 84-16 (pom-side skip-knob closure), and 84-17
  (documentation reconciliation across the whole round) remain to close the rest of round 4's
  findings before TEST-07/TEST-08/TEST-09 can be re-verified as a set.
- Per this plan's explicit prohibitions, TEST-07/TEST-08 were NOT marked complete in
  REQUIREMENTS.md and the Phase 84 ROADMAP checkbox / Criterion 2 were NOT touched — confirmed
  unchanged at the end of this session (`grep -n "Phase 84" .planning/ROADMAP.md` still shows
  `[ ]`; TEST-07/08/09 still show `Gaps Found` in `.planning/REQUIREMENTS.md`).
- `scripts/__tests__/failsafe-binding.test.sh` is GREEN at `Results: 30 passed, 0 failed`; both
  live workflow files (`ci-railway.yml`, `ci-cloudrun.yml`) and `backend/pom.xml` are byte-identical
  to their pre-plan state (`git diff --exit-code` clean against both, confirmed repeatedly through
  the session's apply-then-revert proofs).

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `git log --oneline --all | grep -q 2be65df` — FOUND
- `git log --oneline --all | grep -q 7add918` — FOUND
- `git log --oneline --all | grep -q aa24450` — FOUND
- Live run in this session: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 30
  passed, 0 failed`
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 52 passed, 0 failed`
- `bash scripts/__tests__/ci-classify-backend-failure.test.sh` → `Results: 23 passed, 0 failed`
- `bash scripts/__tests__/doc-links.test.sh` → `Results: 6 passed, 0 failed`
- `git diff --exit-code -- .github/ backend/pom.xml` — clean
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required)
- `git status --short` — only the pre-existing untracked `.planning/milestone.lock` and the
  pre-existing (not-this-plan's) uncommitted `.planning/STATE.md` drift, both present before this
  plan started

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-28*
