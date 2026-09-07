---
phase: 89-guard-right-sizing-corpus-precision-proportionality
plan: 02
subsystem: testing
tags: [bash, ci-guard, failsafe-binding, corpus-testing, guard-right-sizing]

requires:
  - phase: 89-guard-right-sizing-corpus-precision-proportionality (plan 01)
    provides: "expected_offenders() and the measured 48-id -> 26-distinct-signature mapping this
      plan's retirement predicate consumes verbatim"
provides:
  - "BYPASS_CORPUS reduced 48 -> 26 ids, one id per distinct declared offender signature,
    mechanically verified (zero rule-signature coverage lost — both before and after sets
    derived and diffed, not asserted)"
  - "BYPASS_NONVACUITY_FLOOR converted from a >= 48 ratchet to an == 26 exact pin (D-89-08)"
  - "The name-shaped [self] D-08 self-discipline assertion deleted (D-89-19); README pinned
    assertion figure moved 33 -> 31 in the same commit (D-89-20)"
affects: [89-03-proportionality-doc-reconciliation]

actuals:
  tokens: 9057
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Mechanical id-retirement verification: parse expected_offenders() into an
      id -> sorted-code-tuple mapping before AND after the edit, diff the two SETS of distinct
      tuples, and require empty symmetric difference — never assert 'no coverage lost' by
      inspection alone."
    - "Split a single shared 'both floors' comment into two independent comment blocks (one per
      constant) so a targeted diff check ('no diff line touches HEALTHY_/healthy-') can prove the
      untouched half is untouched, while the changed half still gets full prose explaining the new
      behavior."

key-files:
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Applied the operator's checkpoint decision verbatim: 'Approve as measured.' No amendments, no
    survivor overrides, no subset exceptions. See 'Checkpoint Resolution' below for the full
    approved table, recorded per the plan's own output spec since D-89-09 deliberately keeps the
    retired-id list out of the code."
  - "README's floor-comment rewrite kept the ORIGINAL 'Non-vacuity floors — the CURRENT SIZES of
    both corpora...' comment text byte-identical, relocated to sit only above
    HEALTHY_NONVACUITY_FLOOR, with a new, separate comment added above BYPASS_NONVACUITY_FLOOR.
    This was necessary to satisfy the plan's own HEALTHY-UNTOUCHED-OK verify gate (a diff-based
    check that no line touching 'HEALTHY_' or 'healthy-' changed) while still fully documenting
    the D-89-08 exact-pin behavior for the bypass side — a single shared paragraph covering both
    floors could not do both at once."
  - "README's hardcoded bypass-corpus size ('48 ids') was reworded rather than updated to a new
    number ('one id per distinct rule signature, by construction as of 89-02') — the plan offered
    both options and reworded was chosen to avoid introducing a second count-drift surface on
    every future rule-signature reduction."

requirements-completed: [TEST-17]

coverage:
  - id: D1
    description: "BYPASS_CORPUS reduced 48 -> 26 ids per the operator-approved retirement table,
      with BYPASS_CORPUS, apply_bypass_mutation() and expected_offenders() all edited together for
      every retired id (D-89-06/D-89-07)"
    requirement: "TEST-17"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh (Results: 31 passed, 0 failed; self-count OK)"
        status: pass
      - kind: other
        ref: "/bin/bash scripts/__tests__/failsafe-binding.test.sh (bash 3.2.57, green)"
        status: pass
      - kind: other
        ref: "CORPUS-TRIPLE-ALIGNED structural check: array size == expected_offenders() branch
          count == floor value == 26, all < 48"
        status: pass
      - kind: other
        ref: "Mechanical before/after signature-set diff (Python, ad hoc): 48 ids -> 26 distinct
          signatures BEFORE the reduction, 26 ids -> 26 distinct signatures AFTER, symmetric
          difference empty"
        status: pass
    human_judgment: false
  - id: D2
    description: "BYPASS_NONVACUITY_FLOOR converted from >= 48 to == 26, an exact pin that reds on
      growth as well as shrinkage (D-89-08); HEALTHY_CORPUS/HEALTHY_NONVACUITY_FLOOR left
      byte-unchanged (D-89-10)"
    requirement: "TEST-17"
    verification:
      - kind: other
        ref: "FLOOR-PIN-OK structural check: bypass floor block contains no '-ge', healthy floor
          block still contains 'HEALTHY_CORPUS_SIZE ... -ge'"
        status: pass
      - kind: other
        ref: "HEALTHY-UNTOUCHED-OK: HEALTHY_CORPUS still carries exactly 16 ids; targeted diff
          check finds zero changed lines matching 'healthy-' or 'HEALTHY_'"
        status: pass
    human_judgment: false
  - id: D3
    description: "The [self] D-08 self-discipline block deleted with no remnant variable or label;
      the three explicitly-retained fixture-derivation helpers (line_containing(),
      pom_failsafe_bounds(), wf_step_bounds()) left intact; README's pinned assertion figure moved
      33 -> 31 in the SAME commit as the deletion (D-89-19/D-89-20)"
    requirement: "TEST-17"
    verification:
      - kind: other
        ref: "BLOCK-DELETED-OK: zero occurrences of SELF_SRC, TEXT_MATCH_ON_STRUCTURED_SUBJECT, or
          the literal string '[self]' remain in the suite"
        status: pass
      - kind: other
        ref: "KEEPLIST-INTACT: all three retained helpers still defined; git diff shows none of
          their definition lines removed"
        status: pass
      - kind: other
        ref: "README-PIN-MOVED: observed 'Results: 31 passed, 0 failed' equals the parsed README
          figure (31), which is below the pre-deletion 33"
        status: pass
      - kind: other
        ref: "SAME-COMMIT-PAIR-OK (C locale): git diff --name-only == exactly
          scripts/__tests__/README.md and scripts/__tests__/failsafe-binding.test.sh"
        status: pass
    human_judgment: false
  - id: D4
    description: "Suite net smaller than the phase's own starting point (2282 lines at Plan 01's
      start); ci-wiring.test.sh and doc-links.test.sh unaffected"
    requirement: "TEST-17"
    verification:
      - kind: other
        ref: "NET-SHRINK-OK: wc -l on the suite is 2134, strictly less than 2282"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh (Results: 41 passed, 0 failed; self-count OK)"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh (Results: 6 passed, 0 failed; self-count OK)"
        status: pass
    human_judgment: false

duration: ~35min (continuation from an operator-resolved checkpoint; excludes the prior
  executor's checkpoint-presentation time)
completed: 2026-09-02
status: complete
---

# Phase 89 Plan 02: Guard Right-Sizing — Corpus Reduction Summary

**`BYPASS_CORPUS` cut from 48 ids to 26 (one id per distinct rule signature, mechanically proven
lossless) and its non-vacuity floor converted from a `>=` ratchet to an `==` exact pin; the
name-shaped `[self]` D-08 self-discipline check deleted and the README assertion-count pin (33 ->
31) moved in the same commit.**

## Performance

- **Duration:** ~35 min (continuation agent; checkpoint already resolved on entry)
- **Started:** 2026-09-02 (continuation, resuming after operator checkpoint approval)
- **Completed:** 2026-09-02T23:34:51Z
- **Tasks:** 2 code tasks (Task 1 checkpoint was resolved before this agent was spawned and
  produced no artifact)
- **Files modified:** 2 (`scripts/__tests__/failsafe-binding.test.sh`,
  `scripts/__tests__/README.md`)

## Checkpoint Resolution

**Checkpoint type:** decision — "Checkpoint: confirm the corpus reduction before any id is
deleted"

**Operator response: APPROVE AS MEASURED.** The operator approved the retirement exactly as
proposed. No amendments, no survivor overrides, no subset exceptions.

**Approved parameters:**
- Retire **22** ids; the corpus goes **48 -> 26**, one id per distinct declared offender
  signature.
- `BYPASS_NONVACUITY_FLOOR` becomes an **exact equality pin at 26** (`==`, not `>=`). It was 48
  with `>=`.
- `HEALTHY_CORPUS` (16 ids) and its floor are **untouched** (D-89-10).
- Survivor per group = the alphabetically-first id, no other criterion.

**Approved retirement table (survivor -> retirements):**

| Signature | Survivor (KEEP) | Retire |
|---|---|---|
| `WF-RUN-BODY` | `wf-drop-pipefail` | `wf-hand-rolled-retry`, `wf-or-true`, `wf-pipefail-commented`, `wf-run-body-err-trap`, `wf-run-body-set-plus-e`, `wf-run-body-trailing-exit`, `wf-semicolon-exit-0` |
| `WF-ENV-CASCADE-CLOSED` | `wf-container-map-form` | `wf-container-string-form`, `wf-env-cascade-job-level`, `wf-env-cascade-job-unrelated-key`, `wf-env-cascade-workflow-level` |
| `POM-MEMBERSHIP` | `pom-relocate-bare` | `pom-relocate-into-profile`, `pom-relocate-multiline-comment`, `pom-relocate-trailing-comment` |
| `WF-RUN-BODY,WF-SKIP-FLAG` | `wf-maven-test-skip` | `wf-skipITs` |
| `WF-ENV-CLOSED` | `wf-env-extra-key` | `wf-maven-args-it-test` |
| `WF-DEPLOY-UNCONDITIONAL` | `wf-deploy-if-always` | `wf-deploy-if-status-alternation` |
| `WF-DEPLOY-NEEDS-BACKEND,WF-DEPLOY-NEEDS-CLOSED` | `wf-deploy-drops-test-backend` | `wf-deploy-needs-emptied` |
| `WF-CLASSIFIER-PATH` | `wf-classifier-path-renamed` | `wf-classifier-path-superstring` |
| `WF-CLASSIFIER-GUARD` | `wf-classifier-guard-negated` | `wf-if-failure-relocated` |
| `POM-EXEC-CONFIG,POM-EXECUTION-KEYSET,POM-SKIP-PROPERTY` | `pom-exec-configuration-attributed` | `pom-exec-configuration-bare` |
| `POM-CONFIG-KEYSET,POM-SKIP-PROPERTY` | `pom-config-ignore-failures` | `pom-config-skip-knob` |

The 15 single-member signatures (`POM-CONFIG-KEYSET`, `POM-CONFIG-KEYSET,POM-RERUN`,
`POM-CONFIG-KEYSET,POM-SKIP-HATCH`, `POM-DECL-UNIQUE`, `POM-FAILIFNOTESTS`, `POM-GOAL-VERIFY`,
`POM-LOCAL-VERSION,POM-PLUGIN-KEYSET`, `POM-PLUGIN-KEYSET`, `POM-SKIP-PROPERTY`,
`WF-CLASSIFIER-ORDER`, `WF-DEPLOY-NEEDS-CLOSED`, `WF-ENV-CASCADE-CLOSED,WF-ENV-CLOSED,WF-REAPER-SCOPE`,
`WF-ENV-INJECTION`, `WF-GATING-CONTINUE-ON-ERROR`, `WF-SHELL`) were untouched — their sole id
stays.

Before implementing, this executor independently re-derived the grouping by reading the live
`BYPASS_CORPUS`, `apply_bypass_mutation()` and `expected_offenders()` directly (not from any prior
document) and confirmed it matched the operator-approved table in every respect: 48 ids, 26
distinct signatures, the same 11 multi-member groups with the same survivors, the same 22
retirements.

## Accomplishments

- `BYPASS_CORPUS` reduced from 48 to 26 ids per the table above. All three of the array, its
  `apply_bypass_mutation()` case, and its `expected_offenders()` branch were removed together for
  every retired id — verified mechanically (a script that removes case blocks by id and asserts
  exactly 2 occurrences removed per id, one from each function, never 0 or 1).
- `BYPASS_NONVACUITY_FLOOR` changed from `48` compared with `-ge` to `26` compared with `-eq`
  (D-89-08) — an exact pin that reds on silent growth as well as silent emptying.
- New D-89-09 block comment above `BYPASS_CORPUS` states the reduction rule and the count (22
  spellings retired 2026-09-02, one id per rule signature by construction, a new id warranted only
  for a new rule signature or an accident-class regression) without listing the retired ids —
  git history and this SUMMARY carry that list.
- `HEALTHY_CORPUS` (16 ids), its `>=` floor comparison, and its driver loop left byte-unchanged
  (D-89-10) — proven via a diff scoped to lines matching `healthy-`/`HEALTHY_`, which is empty.
- The `[self]` D-08 self-discipline block deleted in full: its banner comment, `SELF_SRC`/
  `SELF_SRC_NO_COMMENTS` variables, non-vacuity-floor branch, and final `assert_eq` — 57 lines
  removed, 2 counted assertions gone. The blank-line separator before `print_results` and the
  three explicitly-retained fixture-derivation helpers (`line_containing()`,
  `pom_failsafe_bounds()`, `wf_step_bounds()`) survive untouched.
- `scripts/__tests__/README.md`'s pinned assertion figure moved 33 -> 31 in the same commit as the
  deletion, satisfying `verify_own_assertion_count`'s same-commit constraint. The paragraph
  describing the deleted assertion was removed and the surrounding prose rewritten so
  `BYPASS_CORPUS`/`HEALTHY_CORPUS` read as the sole durable guarantee. The hardcoded "48 ids"
  bypass-corpus size was reworded to avoid a count that drifts on every future reduction.
- Mechanically proven, not asserted: the set of 26 distinct declared offender signatures in
  `expected_offenders()` is IDENTICAL before and after the reduction (derived from the function's
  own text at both points, symmetric set difference empty).

## Task Commits

Each task was committed atomically:

1. **Task 1: Retire the measured duplicate ids, exact-pin the floor, record the rule** - `541e63a` (feat)
2. **Task 2: Delete the D-08 self-discipline block and move the README figure in the same commit** - `9e6ba56` (fix)

**Plan metadata:** committed separately below.

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — `BYPASS_CORPUS` 48 -> 26 ids;
  `apply_bypass_mutation()` and `expected_offenders()` cases removed in lockstep for every
  retired id; `BYPASS_NONVACUITY_FLOOR` 48/`-ge` -> 26/`-eq`; new D-89-09 block comment; `[self]`
  D-08 self-discipline block deleted (57 lines, 2 assertions). Net: 2282 -> 2134 lines (measuring
  from the phase's own starting point at Plan 01's start).
- `scripts/__tests__/README.md` — pinned assertion figure for this suite moved 33 -> 31; the
  paragraph describing the retired `[self]` assertion removed and surrounding prose rewritten;
  hardcoded bypass-corpus size reworded away from a drifting count; the shared non-vacuity-floor
  comment (in the suite itself, not README) split so the bypass-only exact-pin explanation and the
  byte-preserved healthy-floor explanation are independent paragraphs.

## Decisions Made

See `key-decisions` in frontmatter. Summary: applied the operator's "Approve as measured"
checkpoint decision verbatim (no amendments); split a previously-shared "both floors" comment into
two independent blocks to satisfy the plan's own HEALTHY-UNTOUCHED-OK diff-based verify gate
while still fully documenting the new bypass-side behavior; reworded (rather than updated) the
README's hardcoded bypass-corpus size to avoid a second count-drift surface.

## Deviations from Plan

None - plan executed exactly as written. The one operator-facing choice (survivor per rule
signature = alphabetically-first id) was pre-decided by the checkpoint resolution provided to this
agent, not made ad hoc during execution.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- TEST-17 marked `Complete` in `.planning/REQUIREMENTS.md`.
- Plan 03 (per-file proportionality doc reconciliation, TEST-18/TEST-19) is unblocked — this plan
  touched no file it depends on beyond the now-reduced `failsafe-binding.test.sh` line count,
  which Plan 03's CLAUDE.md calibration-rule rewrite will cite.
- Suite green at 31 assertions, self-count OK, under both `bash` and `/bin/bash` 3.2.57.
  `ci-wiring.test.sh` (41/41) and `doc-links.test.sh` (6/6) re-verified green — neither sibling
  suite was disturbed.
- `scripts/__tests__/failsafe-binding.test.sh` is now 2134 lines, down from the 2282 it carried at
  the start of this phase (Plan 01) — a net reduction of 148 lines even after Plan 01 added
  `expected_offenders()` (132 lines) and the WR-01 fix. The corpus-precision + reduction work
  together removed more than it added.

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `git log --oneline --all --grep="(89-02)"` returns 2 commits (`541e63a`, `9e6ba56`)
- All plan-level `<verification>` commands re-run and green: `failsafe-binding.test.sh` (bash and
  `/bin/bash`), `ci-wiring.test.sh`, `doc-links.test.sh`
- `git status --porcelain -- scripts/` clean; no untracked repo-root `scratchpad/`; all scratch
  files created during this plan (a Python retirement script and two throwaway copies) were
  written to the session scratchpad and deleted before this SUMMARY was written

---
*Phase: 89-guard-right-sizing-corpus-precision-proportionality*
*Completed: 2026-09-02*
