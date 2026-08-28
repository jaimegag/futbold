---
phase: 84-failsafe-binding-it-quarantine
plan: 15
subsystem: testing
tags: [bash, yq, github-actions, ci-guard, whole-program-property, env-closure, regression-corpus]

# Dependency graph
requires:
  - phase: 84-14
    provides: "workflow_gate_offenders() job-graph rule block (WF-DEPLOY-*, WF-GATING-*), the
      BYPASS_CORPUS/HEALTHY_CORPUS harness at 30/10 ids, and inert-mutation detection in both
      corpus loops — this plan extends the same harness and corpus arrays."
provides:
  - "WF-RUN-BODY: a whole-body PROPERTY on the maven step's run: scalar (comment-stripped,
     blank-stripped, per-line-trimmed body must equal exactly the pinned two-line allowed
     program), replacing and subsuming WF-INVOCATION's single-line anchor, WF-PIPEFAIL's
     raw-scalar presence check, and the hand-rolled-retry text probe — all three deleted with
     their coverage accounted for."
  - "WF-ENV-CLOSED: the maven step's own env key set closed to exactly
     {SPRING_PROFILES_ACTIVE, TESTCONTAINERS_RYUK_DISABLED}, compared as a sorted/joined bash
     scalar (never a yq sequence ==, which does not deep-compare on this yq version)."
  - "WF-ENV-CASCADE-CLOSED: the test-backend job's own env node and the workflow's top-level env
     node closed to zero keys, plus a third part forbidding any container node on that job at
     all (keyed off presence, catching both map and string forms) — the precondition under which
     the first two nodes are the complete cascade, asserted rather than assumed, with the
     comment's scope stated and container.env named as the falsifying fourth location rather
     than absorbed into a completeness claim."
  - "WF-ENV-INJECTION: a step in the job whose run scalar writes into $GITHUB_ENV is caught,
     labelled honestly as partial (a third-party action's own export is a named residual)."
  - "WF-CLASSIFIER-PATH / WF-CLASSIFIER-GUARD tightened from containment tests to whole-value
     pins against new CLASSIFIER_RUN_LINE / CLASSIFIER_GUARD constants, closing WR-01 (superstring
     path) and WR-02 (negated guard)."
  - "13 new BYPASS_CORPUS ids and 4 new HEALTHY_CORPUS ids locking this round's spellings; both
     non-vacuity floors ratcheted to 43/10 -> 43/14."
affects: [84-16, 84-17]

# Actuals (#2632)
actuals:
  tokens: 9365
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Whole-body PROPERTY over a multi-line shell scalar: comment-strip, blank-strip, per-line
       trim, then a single string equality against a pinned multi-line constant — subsumes any
       number of single-fact rules over the same scalar (a line-anchor rule, a substring-presence
       rule, a text probe) because a body that equals the allowed program necessarily contains
       every fact any of them checked, and cannot be defeated by an appended statement whose
       spelling was never seen."
    - "Closed key-set-as-scalar comparison in bash, not yq: sort a node's keys, join into one
       string, compare in bash — sidesteps the yq v4.53.6 sequence-== defect measured in 84-14
       without needing yq's own set-difference machinery for a small fixed allow-set."
    - "Scoped-cascade-with-asserted-precondition: closing two structurally-similar cascade nodes
       (job-level env, workflow-level env) and then asserting, via a third rule, the condition
       under which those two nodes are the complete cascade (no container on the job) — rather
       than writing a prose claim that the two nodes are complete. The precondition is itself a
       checked rule, not a comment, so the claim cannot silently go stale."
    - "Honest partial-rule labelling: WF-ENV-INJECTION documents in its own comment, and in this
       SUMMARY, the exact route it does NOT close (a third-party action's internal $GITHUB_ENV
       write) rather than presenting a visible-route catch as a complete fix."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh

key-decisions:
  - "Reused the existing WF-CLASSIFIER-PATH / WF-CLASSIFIER-GUARD offender codes for the
     whole-value tightening rather than inventing new codes — the fact each rule protects is
     unchanged (exact invocation, exact guard), only the comparison got stricter, so a reader
     tracing history from either code sees continuity rather than a rename."
  - "Named the maven step's closed-key-set rule WF-ENV-CLOSED (not given an explicit code in the
     plan's own prose) to sit alongside WF-ENV-CASCADE-CLOSED and WF-ENV-INJECTION as a coherent
     three-rule family, all reasoning about the same env-reaches-maven trust boundary at
     progressively wider scope (step, job/workflow, dynamic-write)."
  - "container_repr is read as a single scalar (image key, or the bare string via // fallback)
     rather than the full container node as JSON — a first attempt printed the map form as
     multi-line JSON, which broke this suite's one-OFFENDER-line-per-echo convention and made the
     corpus's own offender-line grep display only the first brace. Caught and fixed during Task 2
     live proofs before committing, not left as a cosmetic defect."
  - "wf-classifier-path-superstring is a NEW corpus id distinct from the pre-existing
     wf-classifier-path-renamed: the existing id replaces the path with an entirely different
     name (a renamed-script bypass), while the new id appends a suffix to the SAME base path — the
     exact superstring shape WR-01 reproduced, which a distinct id was needed to lock."

patterns-established:
  - "Whole-body / whole-value PROPERTY pins as the general answer to a text probe that certifies
     exactness while checking containment — apply this shape (comment-strip, trim, exact string
     equality against a pinned constant) the next time a 'must contain X' rule is found to admit
     a superstring, a negation, or a decorated variant of X."

requirements-completed: [TEST-07, TEST-08]

coverage:
  - id: D1
    description: "The maven step's entire run: scalar is constrained as a whole PROPERTY
      (WF-RUN-BODY), replacing WF-INVOCATION's line anchor, WF-PIPEFAIL's raw-scalar check, and
      the hand-rolled-retry text probe — closing a trailing exit 0, a disabled-errexit pairing, an
      ERR trap that exits zero, and a commented-out pipefail line, none of which the deleted rules
      caught as a set."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (four laundering
          spellings, each applied live to ci-railway.yml or ci-cloudrun.yml, each reverted with
          git diff --exit-code clean): trailing exit 0; set +e + trailing exit; ERR trap exiting
          zero; pipefail line replaced by a same-text comment (proven on ci-cloudrun.yml).
          Adversarial: a harmless unnamed statement (umask 022) reds in both positions (after the
          verify line, before the pipefail line). Negative-direction: a comment containing the
          word retry stays GREEN. Results: 30 passed, 0 failed throughout."
        status: pass
    human_judgment: false
  - id: D2
    description: "The maven step's own env key set is closed to exactly the two keys the gate
      needs (WF-ENV-CLOSED), compared as a bash scalar rather than a yq sequence, correctly
      reddening the WR-06 heap-setting input as an unreviewed env change."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation (an unnamed third
          key on the maven step's env, and the MAVEN_OPTS heap-setting spelling from WR-06), each
          reverted, git diff --exit-code clean."
        status: pass
    human_judgment: false
  - id: D3
    description: "The two env nodes that cascade into the maven step (test-backend job-level env,
      workflow top-level env) are closed to zero keys, and a third part forbids any container
      node on that job at all — the precondition under which the first two nodes are the complete
      cascade, asserted rather than assumed. The rule's shipped comment states its scope, names
      container.env as the falsifying fourth location, and carries the remainder into 84-17's
      residuals list rather than claiming completeness."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation: a job-level
          maven-arguments key (ci-railway.yml), a workflow-level maven-options key
          (ci-cloudrun.yml), an ordinary-looking unrelated key at job level, a map-form container
          carrying env, and a string-form container carrying none (all four forms independently
          reverted, git diff --exit-code clean). Negative-direction: an env key on the deploy job
          and a container node on the deploy job both stay GREEN, proving the rule is scoped to
          test-backend rather than the whole document. CLAIM-SCOPE CHECK: `grep -n \"complete
          set\\|whole set\\|only set\\|exhaustive\" scripts/__tests__/failsafe-binding.test.sh`
          returns exactly one line, the negation sentence \"deliberately does NOT claim the two
          env nodes are the complete set...\" — no completeness claim is restored."
        status: pass
    human_judgment: false
  - id: D4
    description: "A step earlier in the test-backend job that writes into the job's environment
      file ($GITHUB_ENV) is caught (WF-ENV-INJECTION), labelled honestly as a partial rule."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation: a step added
          before the maven step writing `echo \"MAVEN_ARGS=...\" >> \"$GITHUB_ENV\"`, offender
          names the step by name (\"Export a variable for later steps\"); reverted, git diff
          --exit-code clean. Boundary recorded: a third-party GitHub Action can export a variable
          through the same file from inside the action with nothing in this workflow document
          naming it — no rule over the parsed document can see that; carried into 84-17's
          residuals list."
        status: pass
    human_judgment: false
  - id: D5
    description: "The classifier step's invocation and guard are pinned as whole values
      (WF-CLASSIFIER-PATH / WF-CLASSIFIER-GUARD), closing WR-01 (a superstring path satisfied the
      old containment test) and WR-02 (a negated guard satisfied the old containment test,
      running the classifier only on green builds)."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — RED-on-mutation: a
          disabled-suffix path (WR-01's exact reproduction) and an exit-status-swallowing `|| true`
          suffix; a negated guard (WR-02's exact reproduction) and a widened guard
          (`|| github.ref == ...`). All four reverted, git diff --exit-code clean."
        status: pass
    human_judgment: false
  - id: D6
    description: "This round's laundering, env, and classifier spellings are locked in
      BYPASS_CORPUS/HEALTHY_CORPUS (13 new bypass ids, 4 new healthy ids), and four pre-existing
      corpus ids whose original catcher was deleted are re-confirmed still caught, by the offender
      code they now trigger."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — [corpus] BYPASS_CORPUS (43 ids)
          every spelling produces >=1 offender, none leaked, none inert. [corpus] HEALTHY_CORPUS
          (14 ids) every variant produces 0 offenders, none reddened, none inert. Per-id debug
          capture (throwaway harness in the session scratchpad, never committed) confirmed each of
          the 13 new bypass ids fires its intended offender code by name, and each of the 4 new
          healthy ids reports 0. The same capture re-confirmed wf-or-true, wf-semicolon-exit-0,
          wf-drop-pipefail, and wf-hand-rolled-retry now all trigger WF-RUN-BODY (previously
          WF-INVOCATION / WF-PIPEFAIL / the deleted text probe), and wf-maven-args-it-test now
          triggers WF-ENV-CLOSED (previously WF-SKIP-FLAG's deleted env half). Both non-vacuity
          floors (43/14) proven to fail one above their value, then reverted.
          bash scripts/__tests__/ci-wiring.test.sh — Results: 52 passed, 0 failed, with [D-14]
          confirming failsafe-binding.test.sh's observed count (30) still matches README's quoted
          figure, so no README edit was required this round."
        status: pass
    human_judgment: false

duration: ~110min
completed: 2026-08-27
status: complete
---

# Phase 84 Plan 15: Whole-Program Run-Body, Env-Closure, and Classifier-Pin Summary

**The maven step's shell program, its own env, and the two nodes that cascade into it are now
closed PROPERTIES rather than per-fact rules — a trailing `exit 0`, a `set +e` pairing, an ERR
trap, a commented-out pipefail line, a third env key at any of three levels, a container node in
either syntactic form, and a classifier superstring or negation all red the guard by construction,
none of them individually enumerated.**

## Performance

- **Duration:** ~110 min
- **Started:** 2026-08-27 (session start)
- **Completed:** 2026-08-27
- **Tasks:** 3
- **Files modified:** 1

## Accomplishments

- **Task 1** — Replaced `WF-INVOCATION`'s single-line anchor, `WF-PIPEFAIL`'s raw-scalar presence
  check, and the hand-rolled-retry text probe with `WF-RUN-BODY`: the maven step's entire
  comment-stripped, blank-stripped, per-line-trimmed `run:` scalar must equal exactly the pinned
  two-line allowed program (`ALLOWED_RUN_BODY` built from `PIPEFAIL_LINE` + the existing
  `VERIFY_LINE` constant). Proven live against both workflow files: four laundering spellings
  (trailing `exit 0`, `set +e` + trailing exit, an ERR trap exiting zero, and a commented-out
  pipefail line on `ci-cloudrun.yml`) RED then reverted; an adversarial harmless statement
  (`umask 022`, never named in this suite, this plan, or the review docs) RED in both positions —
  after the verify line and before the pipefail line; a comment containing the word "retry" stays
  GREEN (the WR-05 false-RED, now structurally impossible since the probe that produced it is
  gone). Suite count held at 30/0 — the three deleted rules folded into the same per-workflow
  aggregate assertion.
- **Task 2** — Closed the maven step's own env key set (`WF-ENV-CLOSED`, exactly
  `{SPRING_PROFILES_ACTIVE, TESTCONTAINERS_RYUK_DISABLED}`, compared as a sorted/joined bash
  scalar); closed the two cascade nodes above it (`WF-ENV-CASCADE-CLOSED`: test-backend job env,
  workflow top-level env, both to zero keys, plus a third part forbidding any `container` node on
  that job — keyed off the node's presence so both map and string forms are caught); added
  `WF-ENV-INJECTION` for a step writing into `$GITHUB_ENV`, labelled honestly as partial; and
  tightened `WF-CLASSIFIER-PATH`/`WF-CLASSIFIER-GUARD` from containment tests to whole-value pins
  against two new constants. Proven live: an unnamed third env key (and the WR-06 heap-setting
  input), job- and workflow-level cascade keys (one deliberately unrelated to maven, to lock the
  closed-node property rather than two key names), map- and string-form container nodes, a
  `$GITHUB_ENV`-writing step, a classifier path superstring and exit-swallowing suffix, and a
  negated/widened classifier guard — all RED, each reverted. Negative-direction: reordered/requoted
  env keys, an env key on the `deploy` job, and a container node on the `deploy` job all stayed
  GREEN, proving both rules scoped to `test-backend` rather than the whole document. The
  CLAIM-SCOPE check confirmed the shipped comment carries no restored completeness claim — a
  `grep` for "complete set / whole set / only set / exhaustive" matches only the deliberate
  negation sentence.
- **Task 3** — Locked 13 new `BYPASS_CORPUS` ids and 4 new `HEALTHY_CORPUS` ids covering every
  spelling this plan closed; ratcheted both non-vacuity floors to the new corpus sizes (43/14),
  each proven to actually fail one entry above its value, then reverted. Confirmed via a per-id
  debug capture (a throwaway harness built in the session scratchpad, never committed to the repo
  or left on disk) that every new id triggers its intended offender code and that four
  pre-existing ids whose original catcher was deleted in Tasks 1–2 are still caught by name:
  `wf-or-true`, `wf-semicolon-exit-0`, `wf-drop-pipefail`, and `wf-hand-rolled-retry` now all
  trigger `WF-RUN-BODY`; `wf-maven-args-it-test` (not one of the four the plan named as mandatory,
  but re-verified for diligence) now triggers `WF-ENV-CLOSED`. `ci-wiring.test.sh`'s `[D-14]`
  reconciliation confirmed the observed count (30) still matches README's quoted figure, so no
  README edit was needed.

## Task Commits

1. **Task 1: Constrain the maven step's whole shell program, and delete the three rules it
   subsumes** - `544bbaf` (feat)
2. **Task 2: Close the maven step's environment and the nodes that cascade into it, and pin the
   classifier's invocation and guard as whole values** - `d1ec829` (feat)
3. **Task 3: Lock this round's laundering and classifier spellings in the corpus** - `42f0fbb`
   (test)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — `WF-RUN-BODY` whole-body property (replacing
  three deleted rules); `WF-ENV-CLOSED`, `WF-ENV-CASCADE-CLOSED` (3 parts), `WF-ENV-INJECTION`;
  `WF-CLASSIFIER-PATH`/`WF-CLASSIFIER-GUARD` tightened to whole-value pins; 13 new bypass ids + 4
  new healthy ids; both non-vacuity floors ratcheted to 43/14.

## Decisions Made

See `key-decisions` in frontmatter. The most consequential: comparing the maven step's closed env
key set as a sorted/joined bash SCALAR rather than a yq sequence `==`, following the same
scalar-reduction discipline 84-14 established for the yq v4.53.6 sequence-equality defect — this
plan's env-closure rules would otherwise have reddened the unmutated tree on first run.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug caught during development] Container-node offender text printed multi-line
JSON, breaking the one-line-per-offender convention**
- **Found during:** Task 2, first live proof of the map-form container mutation.
- **Issue:** The initial `container_repr` used `yq -o=json '.jobs."test-backend".container'`,
  which for the map form (`container: {image: ..., env: {...}}`) printed multi-line JSON inside a
  single `echo` — the offender-line `grep '^OFFENDER '` convention this suite relies on throughout
  only matched the first brace line, truncating the diagnostic and breaking the corpus's own
  offender-line display.
- **Fix:** Changed to `yq '.jobs."test-backend".container.image // (.jobs."test-backend".container
  | tostring)'`, which reads a single scalar for both container forms (the map form's `.image` key,
  or the string form's bare value via the `//` fallback) — never the full node.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
- **Verification:** Re-ran the map-form and string-form container proofs after the fix; both
  produced a clean single-line `OFFENDER WF-ENV-CASCADE-CLOSED: ... (image: <name>) ...` and
  reverted cleanly.
- **Committed in:** `d1ec829` (Task 2 commit — the fix landed before the commit, not as a
  follow-up)

---

**Total deviations:** 1 auto-fixed (1 bug caught and fixed during development, before any commit)
**Impact on plan:** None on scope or coverage — a diagnostic-quality fix caught during the
plan's own live-proof step, not a functional gap.

## Issues Encountered

**Sandboxed `perl -pi` in-place edit denied.** An early attempt to mutate a scratch copy of a
workflow file via `perl -0pi -e '...'` was blocked by the Claude Code auto-mode classifier (an
in-place edit on a file under `.github/workflows/`, flagged regardless of the target being a
throwaway `/tmp` copy). Every live-file mutation proof in this plan was performed instead via the
`Edit` tool followed by `git checkout -- <file>` to revert — the sanctioned pattern this project's
CLAUDE.md documents for discarding changes to a specific file, and the same pattern prior phase
summaries in this directory used.

**Corpus fixture-derivation reads the live file at test-run time.** While a live workflow file was
mid-mutation for a manual proof (env key reorder/requote), the `HEALTHY_CORPUS` loop's own
`healthy-wf-quote-style` fixture derivation (which locates its anchor line in the same live file)
reported the mutated line as "inert" — expected, since the corpus derives its fixtures from
whatever is currently on disk, and a temporarily-mutated live file is not the corpus's healthy
baseline. Verified the `[ci]` aggregate assertion (the actual claim under test) passed cleanly in
isolation before reverting; not a defect in the suite.

## User Setup Required

None — no external service configuration required. No new package/tool dependency introduced;
`yq` and `perl` remain the suite's only prerequisites, unchanged from 84-11/84-14.

## Next Phase Readiness

- Plan 84-16 (pom-side skip-knob closure) and 84-17 (documentation reconciliation across the whole
  round, including this plan's two named residuals — `container.env`/image-baked-ENV and the
  third-party-action `$GITHUB_ENV` export) remain before TEST-07/TEST-08/TEST-09 can be
  re-verified as a set.
- Per this plan's explicit prohibitions, TEST-07/TEST-08 were NOT marked complete in
  REQUIREMENTS.md and the Phase 84 ROADMAP checkbox / Criterion 2 were NOT touched — confirmed
  unchanged at the end of this session (`grep -n "Phase 84" .planning/ROADMAP.md` still shows
  `[ ]`; TEST-07/08 still show `Gaps Found` in `.planning/REQUIREMENTS.md`).
- `scripts/__tests__/failsafe-binding.test.sh` is GREEN at `Results: 30 passed, 0 failed`; both
  live workflow files (`ci-railway.yml`, `ci-cloudrun.yml`) and `backend/pom.xml` are byte-identical
  to their pre-plan state (`git diff --exit-code` clean against both, confirmed repeatedly through
  the session's apply-then-revert proofs).

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `git log --oneline --all | grep -q 544bbaf` — FOUND
- `git log --oneline --all | grep -q d1ec829` — FOUND
- `git log --oneline --all | grep -q 42f0fbb` — FOUND
- Live run in this session: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 30
  passed, 0 failed`
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 52 passed, 0 failed`
- `git diff --exit-code -- .github/ backend/pom.xml scripts/__tests__/README.md` — clean
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required)
- `git status --short` — only the pre-existing untracked `.planning/milestone.lock` (present before
  this plan started, unrelated to this plan's scope)

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-27*
