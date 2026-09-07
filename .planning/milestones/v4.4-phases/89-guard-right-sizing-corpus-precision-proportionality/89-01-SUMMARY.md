---
phase: 89-guard-right-sizing-corpus-precision-proportionality
plan: 01
subsystem: testing
tags: [bash, yq, mikefarah-yq, ci-guard, failsafe-binding, corpus-testing]

requires:
  - phase: 88-guard-portability-yq-v5-escape-hatch
    provides: capability-probed require_parser() (D-88-01/D-88-02) that this plan's expected_offenders()
      sits beside and whose FATAL diagnostics WR-01 (Task 2) improves
provides:
  - "expected_offenders(): a case dispatch declaring the EXACT offender-code set each of the 48
    BYPASS_CORPUS ids must produce, measured against the shipped verdict functions rather than
    predicted or copied from a document"
  - "Rewritten bypass driver comparison: exact-set equality (sort -u normalised, order- and
    repeat-invariant) replacing the old at-least-one-offender check"
  - "The measured 48-id -> 26-distinct-signature mapping, the retirement predicate Plan 02 consumes"
  - "WR-01 fixed: require_parser()'s capability-probe FATAL branch now surfaces both probe stderr
    captures, corrected per the two defects named in D-89-18"
  - "89-VERIFICATION.md: real captured D-89-05 negative-control evidence (red run + green re-run)"
affects: [89-02-reduction, 89-03-proportionality-doc-reconciliation]

actuals:
  tokens: 4413
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "mktemp-sandbox measurement discipline: never predict or hand-derive a mapping between a
      corpus id and its shipped verdict, run the real function in a throwaway sandbox and capture
      the real output — reused identically for Step A (measurement) and Task 3 (negative control)"
    - "sort -u normalisation before any set-equality comparison in bash 3.2, to make emission order
      and repeat-count irrelevant to a correctness assertion"

key-files:
  created:
    - .planning/phases/89-guard-right-sizing-corpus-precision-proportionality/89-VERIFICATION.md
  modified:
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Measured (not assumed) the 48-id-to-offender mapping in a throwaway mktemp sandbox derived
    from the live suite, per Step A's instructions — never predicted or copied from CONTEXT.md's
    own cross-check numbers."
  - "26 distinct rule signatures across 48 ids, exactly matching the origin todo's 2026-08-31
    48-to-26 figure and the planner's own 2026-09-02 re-derivation cited in the plan."
  - "Reconciled, not contradicted, the todo's 'seventeen ids testing three rules' sub-claim: it
    describes only the THREE LARGEST duplication clusters (WF-RUN-BODY 8 ids, WF-ENV-CASCADE-CLOSED
    5 ids, POM-MEMBERSHIP 4 ids = 17 ids, retiring 14), not the full-corpus retirement count. The
    remaining eight 2-member clusters contribute 8 more retirements, for a total of 22 (48 - 26) —
    both source figures are correct read as different scopes, not disagreeing measurements."
  - "wf-ryuk-job-level empirically confirmed to fire WF-REAPER-SCOPE, WF-ENV-CLOSED, WF-REAPER-SCOPE,
    WF-ENV-CASCADE-CLOSED in that exact order (one code twice, not sorted) — the TEST-16 ordering
    edge the plan's must_haves named, now measured rather than argued."
  - "[Rule 1 - Bug] The awk-redirect-then-mv technique used to insert expected_offenders() into the
    live file (Task 1 Step B) silently dropped the suite's 755 exec bit. Caught immediately via
    git's own mode-change diff line after the Task 1 commit; fixed in a dedicated follow-up commit
    before proceeding to Task 2, since ci-wiring.test.sh's [D-07] block asserts every suite in this
    directory stays executable."

requirements-completed: [TEST-16]

coverage:
  - id: D1
    description: "expected_offenders() declares the exact offender-code set for all 48 BYPASS_CORPUS
      ids, with a loud FATAL/exit-2 default for any undeclared id, using only bash-3.2-safe
      vocabulary"
    requirement: "TEST-16"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh (Results: 33 passed, 0 failed; self-count OK)"
        status: pass
      - kind: other
        ref: "/bin/bash scripts/__tests__/failsafe-binding.test.sh (bash 3.2.57, green)"
        status: pass
      - kind: other
        ref: "grep-based structural check: 48 comment-excluded id branches + exit-2 default present (EXPECTED-OFFENDERS-OK)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Bypass driver loop replaced with exact-set equality (BYPASS_MISMATCHED), sort -u
      normalised on both sides — order- and repeat-invariant, proven on wf-ryuk-job-level"
    requirement: "TEST-16"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — wf-ryuk-job-level (repeat/order-sensitive id) among 48 passing bypass ids"
        status: pass
    human_judgment: false
  - id: D3
    description: "require_parser() WR-01 fix: capability-probe FATAL branch surfaces both probe
      stderr captures, captured inside the failure branch, printed unconditionally with :-<none>
      defaults — neither of the review's own two named defects reintroduced"
    verification:
      - kind: other
        ref: "grep-based shape check (WR01-SHAPE-OK): captures inside the if-branch, no test-and-echo compound, both :-<none> defaults present"
        status: pass
      - kind: other
        ref: "stub-yq run (PATH override, failing yq): FATAL block contains both probe stderr lines and the 'Pin a known-good mikefarah build' recovery hint"
        status: pass
    human_judgment: false
  - id: D4
    description: "D-89-05 one-off negative control recorded in 89-VERIFICATION.md: a mis-declared
      id (pom-drop-verify-goal declaring POM-GOAL-IT instead of the code it actually fires,
      POM-GOAL-VERIFY) reds the suite and names itself in the mismatch list; reverted and re-run
      green to attribute the red to the mis-declaration"
    verification:
      - kind: other
        ref: "89-VERIFICATION.md — real captured red run (Results: 32 passed, 1 failed) and green re-run (Results: 33 passed, 0 failed)"
        status: pass
    human_judgment: false

duration: 27min
completed: 2026-09-02
status: complete
---

# Phase 89 Plan 01: Corpus Precision — Exact-Set Offender Assertion Summary

**Every BYPASS_CORPUS id now declares the exact offender-code set its mutation must produce —
measured live against the shipped verdict functions in a throwaway sandbox — and the driver asserts
that exact set, order- and repeat-invariant, replacing the old at-least-one-offender check that let
an id pass by tripping a rule it never targeted.**

## Performance

- **Duration:** 27 min
- **Started:** 2026-09-02T22:21:11Z
- **Completed:** 2026-09-02T22:48:00Z
- **Tasks:** 3 (+ 1 auto-fixed deviation commit)
- **Files modified:** 2 (1 created, 1 modified)

## Accomplishments

- `expected_offenders()` — a third instance of the file's FATAL-default case-dispatch idiom
  (alongside `bypass_subject()`/`healthy_subject()`), declaring the exact expected offender-code set
  for all 48 `BYPASS_CORPUS` ids, measured (never predicted) by running the shipped
  `pom_binding_offenders()`/`workflow_gate_offenders()` against every corpus fixture in a throwaway
  `mktemp` sandbox.
- The bypass driver loop's `BYPASS_LEAKED`/at-least-one check replaced by `BYPASS_MISMATCHED`, an
  exact-set comparison normalised with `sort -u` on both the fired and declared sides — proven
  order- and repeat-invariant on the one id known to emit a duplicate code
  (`wf-ryuk-job-level`, which fires `WF-REAPER-SCOPE` twice from two distinct call sites).
- WR-01 (folded from Phase 88) closed: `require_parser()`'s capability-probe FATAL branch now
  surfaces both probe stderr captures, implementing the review's fix while correcting the two
  defects in the review's own suggested patch (D-89-18).
- `89-VERIFICATION.md` created carrying real captured D-89-05 negative-control evidence — a
  mis-declared id reds the suite by name, reverting makes it green again.
- The measured mapping — 48 ids, 26 distinct rule signatures — is recorded below for Plan 02.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end exact-set assertion for the full bypass corpus** - `d73ac34` (feat)
   - Deviation follow-up: **`586ee37`** (fix) — restored the 755 exec bit an `awk`-redirect-then-`mv`
     edit technique silently dropped (Rule 1 auto-fix, caught via git's own mode-change diff output
     immediately after the task commit).
2. **Task 2: WR-01 — surface both probe stderr captures in the capability-probe FATAL branch** - `62c35ba` (fix)
3. **Task 3: Negative control — prove the per-id assertion is load-bearing** - `2414884` (docs)

**Plan metadata:** committed separately below.

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` - Added `expected_offenders()` (48 branches +
  FATAL default); rewrote the bypass driver comparison to exact-set equality; patched
  `require_parser()`'s capability-probe FATAL branch to surface both probe stderr captures
- `.planning/phases/89-guard-right-sizing-corpus-precision-proportionality/89-VERIFICATION.md` -
  New: real captured D-89-05 negative-control evidence (red run + green re-run), with a
  standing note that later phase verification should append rather than overwrite it

## Measured Mapping (for Plan 02's retirement predicate)

Measured 2026-09-02 in a throwaway `mktemp` sandbox against the shipped verdict functions.
**48 ids -> 26 distinct rule signatures.** Signatures with more than one id are the retirement
candidates D-89-06's mechanical predicate (identical expected set -> keep one, retire the rest)
applies to in Plan 02; single-member signatures are not touched.

| Distinct signature (sorted codes) | ids sharing it |
|---|---|
| `POM-CONFIG-KEYSET` | pom-config-argline-key |
| `POM-CONFIG-KEYSET,POM-RERUN` | pom-rerun-knob |
| `POM-CONFIG-KEYSET,POM-SKIP-HATCH` | pom-skip-hatch |
| `POM-CONFIG-KEYSET,POM-SKIP-PROPERTY` | pom-config-ignore-failures, pom-config-skip-knob |
| `POM-DECL-UNIQUE` | pom-second-declaration |
| `POM-EXEC-CONFIG,POM-EXECUTION-KEYSET,POM-SKIP-PROPERTY` | pom-exec-configuration-attributed, pom-exec-configuration-bare |
| `POM-FAILIFNOTESTS` | pom-failIfNoTests-false |
| `POM-GOAL-VERIFY` | pom-drop-verify-goal |
| `POM-LOCAL-VERSION,POM-PLUGIN-KEYSET` | pom-version-above-artifactid |
| `POM-MEMBERSHIP` | pom-relocate-bare, pom-relocate-into-profile, pom-relocate-multiline-comment, pom-relocate-trailing-comment |
| `POM-PLUGIN-KEYSET` | pom-plugin-inherited-key |
| `POM-SKIP-PROPERTY` | pom-skip-maven-property |
| `WF-CLASSIFIER-GUARD` | wf-classifier-guard-negated, wf-if-failure-relocated |
| `WF-CLASSIFIER-ORDER` | wf-classifier-before-maven |
| `WF-CLASSIFIER-PATH` | wf-classifier-path-renamed, wf-classifier-path-superstring |
| `WF-DEPLOY-NEEDS-BACKEND,WF-DEPLOY-NEEDS-CLOSED` | wf-deploy-drops-test-backend, wf-deploy-needs-emptied |
| `WF-DEPLOY-NEEDS-CLOSED` | wf-new-ungated-job |
| `WF-DEPLOY-UNCONDITIONAL` | wf-deploy-if-always, wf-deploy-if-status-alternation |
| `WF-ENV-CASCADE-CLOSED` | wf-container-map-form, wf-container-string-form, wf-env-cascade-job-level, wf-env-cascade-job-unrelated-key, wf-env-cascade-workflow-level |
| `WF-ENV-CASCADE-CLOSED,WF-ENV-CLOSED,WF-REAPER-SCOPE` | wf-ryuk-job-level |
| `WF-ENV-CLOSED` | wf-env-extra-key, wf-maven-args-it-test |
| `WF-ENV-INJECTION` | wf-env-injection |
| `WF-GATING-CONTINUE-ON-ERROR` | wf-job-continue-on-error |
| `WF-RUN-BODY` | wf-drop-pipefail, wf-hand-rolled-retry, wf-or-true, wf-pipefail-commented, wf-run-body-err-trap, wf-run-body-set-plus-e, wf-run-body-trailing-exit, wf-semicolon-exit-0 |
| `WF-RUN-BODY,WF-SKIP-FLAG` | wf-maven-test-skip, wf-skipITs |
| `WF-SHELL` | wf-drop-shell-bash |

**Reconciling the two source figures (see key-decisions):** the origin todo's "48 -> 26 signatures"
headline matches this measurement exactly. Its separate "seventeen ids testing three rules"
sub-claim also reconciles: it names only the three LARGEST duplication clusters —
`WF-RUN-BODY` (8 ids), `WF-ENV-CASCADE-CLOSED` (5 ids), `POM-MEMBERSHIP` (4 ids) — 17 ids total,
retiring 14 (17 - 3 kept). The remaining eight 2-member clusters contribute 8 further retirements,
for the full-corpus total of 22 (48 - 26). Both figures are correct at their stated scope; neither
needed correcting.

## Decisions Made

See `key-decisions` in frontmatter. Summary: the mapping was measured, never predicted; the two
source-document retirement figures (48->26 total, "17 ids / 3 rules") reconcile as different scopes
rather than disagreeing; `wf-ryuk-job-level`'s order/repeat behavior was empirically confirmed
exactly as the plan's must_haves described it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Restored the suite's exec bit after an Edit-via-mv technique dropped it**
- **Found during:** Task 1 (immediately after the task commit, via git's own mode-change diff output)
- **Issue:** Task 1's Step B insertion used `awk ... > "$F.new" && mv "$F.new" "$F"` to splice
  `expected_offenders()` into the live file (chosen over the `Edit` tool because the function body
  contains characters — em dashes, nested quotes — that made an exact-match `old_string`/`new_string`
  block error-prone at this size). `mv` from a freshly-created file does not preserve the source
  file's mode bits, so the suite's `755` exec bit silently became `644`.
- **Fix:** `chmod 755 scripts/__tests__/failsafe-binding.test.sh`, verified with `ls -la`.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh` (mode only, no content change)
- **Verification:** `git diff --stat` showed `0 insertions/deletions`, confirming a mode-only
  change; `bash scripts/__tests__/failsafe-binding.test.sh` re-run green (33 passed, 0 failed)
- **Committed in:** `586ee37`

---

**Total deviations:** 1 auto-fixed (1 Rule 1 bug).
**Impact on plan:** Caught and fixed within the same task before Task 2 began; no scope creep, no
change to any assertion or verdict logic. `ci-wiring.test.sh`'s `[D-07]` block (which asserts every
suite in `scripts/__tests__/` stays executable) would have caught this on the next CI push had it
gone unnoticed — fixed proactively instead.

## Issues Encountered

None beyond the deviation above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 02 (the reduction) has its retirement predicate ready: the 26-distinct-signature table above,
  measured rather than argued, satisfying D-89-07's ordering requirement (D-89-01 landed before any
  id is retired).
- The suite is green at 33 assertions, self-count OK, under both `bash` and `/bin/bash` 3.2.57.
  `ci-wiring.test.sh` (41/41) and `doc-links.test.sh` (6/6) also re-verified green — neither sibling
  suite was disturbed.
- Zero corpus ids retired in this plan, per the plan's own success criteria.
- `.planning/phases/89-guard-right-sizing-corpus-precision-proportionality/89-VERIFICATION.md` is
  new — Plan 02/03 or later phase verification should APPEND to it, never overwrite.

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f .planning/phases/89-guard-right-sizing-corpus-precision-proportionality/89-VERIFICATION.md ]` — FOUND
- `git log --oneline --all --grep="89-01"` returns 4 commits (`d73ac34`, `586ee37`, `62c35ba`, `2414884`)
- All plan-level `<verification>` commands re-run and green: `failsafe-binding.test.sh` (bash and
  `/bin/bash`), `ci-wiring.test.sh`, `doc-links.test.sh`
- `git status --porcelain -- scripts/` clean; no untracked repo-root `scratchpad/`

---
*Phase: 89-guard-right-sizing-corpus-precision-proportionality*
*Completed: 2026-09-02*
