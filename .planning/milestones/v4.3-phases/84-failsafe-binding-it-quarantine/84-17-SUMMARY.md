---
phase: 84-failsafe-binding-it-quarantine
plan: 17
subsystem: testing
tags: [bash, documentation, ci-guard, claim-audit, residuals]

# Dependency graph
requires:
  - phase: 84-16
    provides: "Closed Failsafe key-set rules (POM-PLUGIN-KEYSET/POM-CONFIG-KEYSET/POM-EXEC-KEYSET/
      POM-EXECUTION-KEYSET, POM-SKIP-PROPERTY) at 48/16 corpus sizes, plus the WR-07
      second-execution named residual this plan documents."
provides:
  - "scripts/__tests__/failsafe-binding.test.sh's [self] D-08 assertion label narrowed to what
     its regex actually checks (a literal, braced ${POM}/${WF}/${CI_CLOUDRUN}/${CI_RAILWAY}
     name-shaped match), with the gap to the property-shaped claim it used to make stated in the
     adjacent comment, the three legitimate fixture-derivation call sites named, and
     BYPASS_CORPUS/HEALTHY_CORPUS pointed to as the durable guarantee."
  - "CLAUDE.md's falsified self-discipline claim ('the category cannot be silently reintroduced
     by a future round') deleted and replaced with the accurate, bounded claim; every surviving
     claim in that section re-audited for a citation and a quoted results figure."
  - "Round-4 (84-14/84-15/84-16) property closures recorded in both CLAUDE.md and README.md, each
     with its adversarial proof citation and its stated boundary — including the deploy-condition
     rule's stated dependency on the set-equality rule."
  - "Seven named residuals recorded in both files: WR-07's second-execution diagnosis defect, the
     require_parser() hard major-version pin (WR-10), the self-discipline rule's un-attempted
     structural half, IN-01/IN-02's classifier reporting cosmetics, the third-party-action
     $GITHUB_ENV route, and the cascade surface beyond WF-ENV-CASCADE-CLOSED's scope
     (container.env and image-baked ENV named explicitly, cross-referenced from that rule's own
     shipped comment)."
  - "Refreshed D-01/D-02 cold-runner provenance caveat (both citations in CLAUDE.md) stating it
     now predates both round 3 (84-09..84-13) and round 4 (84-14..84-17) of commits."
affects: []

# Actuals (#2632)
actuals:
  tokens: 8300
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Delete-not-soften for falsified documentation claims (D-09/D-13 standard applied a third
       time): a claim without a recorded adversarial-mutation proof is removed outright, not
       reworded into something vaguer that could still be falsified next round."
    - "Scoped-claim-with-named-residual for a vendor configuration surface this project does not
       control: state the precondition the rule asserts (no container node) and name the
       falsifying case (container.env, image-baked ENV) as a residual, rather than writing an
       unscoped completeness claim a reviewer could falsify from the vendor's own documentation."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md
    - CLAUDE.md

key-decisions:
  - "Did not attempt to make the [self] D-08 self-discipline rule property-shaped (restricting it
     to the verdict functions' own line ranges) — explicitly out of scope per the plan's action
     text (a broader pattern would red on the suite's own legitimate fixture-derivation helpers),
     and carried forward as residual #3 rather than silently deferred."
  - "Kept WF-SKIP-FLAG's run-scalar half named in the README's workflow-rule paragraph even though
     WF-RUN-BODY (84-15) already subsumes it as a property — the suite's own code comment
     explicitly keeps the named rule for diagnosis specificity, so the README should describe the
     suite as shipped, not as a minimal non-redundant description would prefer."
  - "Wrote the container.env/image-baked-ENV residual as its own numbered entry in both files
     (rather than folding it into the general round-4 closure description) and cross-referenced it
     from WF-ENV-CASCADE-CLOSED's own shipped code comment, per the plan's explicit instruction
     that the boundary be recorded in both places — a boundary written in exactly one place reads
     as an unstated gap."
  - "requirements-completed lists TEST-07/TEST-08/TEST-09 per the plan's own `requirements`
     frontmatter (copied verbatim, per the summary template's contract), but
     `gsd_run query requirements.mark-complete` was deliberately NOT run — this plan's explicit
     prohibitions list forbids touching any REQUIREMENTS.md status, mirroring the same decision
     84-14/84-15/84-16 each recorded for the same reason."

patterns-established:
  - "Residuals-list-with-reasons as a required output of any gap-closure round, not an optional
     afterthought: naming every deliberately-unclosed finding with one line of reason is what
     lets the next reviewer distinguish a decision from an oversight, closing the exact gap that
     let three consecutive rounds each read as a fresh miss instead of a recorded trade-off."

requirements-completed: [TEST-07, TEST-08, TEST-09]

coverage:
  - id: D1
    description: "The [self] D-08 self-discipline assertion's label is narrowed to exactly what
      its regex checks (a literal, braced ${POM}/${WF}/${CI_CLOUDRUN}/${CI_RAILWAY} match on the
      same line as grep/awk/sed), the NAME-SHAPED-vs-property-shaped gap is stated in the adjacent
      comment, at least two of WR-04's reported-missed spellings are re-observed still missed, and
      the three legitimate fixture-derivation call sites (line_containing, pom_failsafe_bounds,
      wf_step_bounds) are confirmed present and confirmed to reach no verdict."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — Results: 30 passed, 0 failed both
          before and after the label/comment edit (count unchanged, confirmed side by side). Live
          regex re-test this session: 'grep -qF x ${POM}' (unquoted) MISSED, 'grep -qF x \"$POM\"'
          (unbraced) MISSED, 'grep -qF x \"backend/pom.xml\"' (literal path) MISSED — all three
          confirmed still passing the shipped assertion unnoticed, matching WR-04's report. `awk
          '/^pom_binding_offenders\\(\\)/,/^}/' scripts/__tests__/failsafe-binding.test.sh | grep
          -n 'line_containing\\|pom_failsafe_bounds\\|wf_step_bounds'` and the same for
          workflow_gate_offenders() both returned no matches, confirming none of the three helpers
          appear inside either verdict function."
        status: pass
    human_judgment: false
  - id: D2
    description: "CLAUDE.md's falsified self-discipline claim is deleted (not softened) and
      replaced with the accurate, bounded claim; the README's parallel claim about where text
      matching survives is corrected to scope the zero-count to the verdict path; every surviving
      claim in CLAUDE.md's failsafe-binding coverage list is confirmed to cite a named plan
      summary and a quoted results figure that exists in that file; the CLAIM-SCOPE check
      confirms neither file restores an unscoped completeness claim about GitHub's env cascade."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "grep -n 'cannot be silently reintroduced' CLAUDE.md scripts/__tests__/README.md —
          zero matches (phrase fully removed from both files). grep -n 'complete set\\|whole
          set\\|only set\\|exhaustive' CLAUDE.md scripts/__tests__/README.md — three hits, all
          non-violating: one negation ('not exhaustive', scoping the cascade claim), one accurate
          same-document claim about POM-CONFIG-KEYSET closing the Failsafe node's own key set
          (not GitHub's cascade surface), and one narrating-in-past-tense sentence describing the
          earlier draft's falsified claim as history, in order to reject it — mirroring the
          identical construction already shipped in WF-ENV-CASCADE-CLOSED's own code comment.
          bash scripts/__tests__/doc-links.test.sh — Results: 6 passed, 0 failed (both edited
          files' cited paths resolve)."
        status: pass
    human_judgment: false
  - id: D3
    description: "Round-4's three property closures (84-14 deploy-gate closure, 84-15 whole-body/
      env-closure/classifier pins, 84-16 pom keysets) are each recorded in both CLAUDE.md and
      README.md with a citation to the plan summary carrying its adversarial proof and a stated
      boundary; the deploy-condition claim records its dependency on the set-equality rule; the
      env-cascade claim is written scoped under the no-container precondition, never as an
      enumeration of GitHub's configuration surface."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "Manual inspection this session: CLAUDE.md's round-4 bullet cites
          84-14-SUMMARY.md/84-15-SUMMARY.md/84-16-SUMMARY.md by name next to each closure, each
          with its Results: 30 passed, 0 failed figure and the specific RED-on-mutation spellings
          from that plan's own coverage block; README.md's parallel prose does the same at the
          suite-documentation altitude. The deploy-condition sentence in both files states 'The
          second rule is complete only in company with the first.' The env-cascade sentence in
          both files states the no-container precondition and explicitly disclaims enumerating
          GitHub's surface beyond it."
        status: pass
    human_judgment: false
  - id: D4
    description: "Seven named residuals (WR-07 second-execution, WR-10 parser major-version pin,
      the self-discipline rule's structural half, IN-01, IN-02, the third-party-action
      $GITHUB_ENV route, and the WF-ENV-CASCADE-CLOSED cascade remainder naming container.env and
      image-baked ENV by name) are recorded in both files with one-line reasons, none of them a
      live bypass, and the container.env residual is cross-referenced from its rule's own shipped
      code comment."
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "grep -n 'container.env' CLAUDE.md scripts/__tests__/failsafe-binding.test.sh
          scripts/__tests__/README.md — present in all three files. Manual inspection confirmed
          all seven residuals are described as findings that fail closed or are explicitly out of
          this round's scope (per 84-16-SUMMARY.md's WR-07 note and 84-15-SUMMARY.md's stated
          boundaries), none reading as a live un-gate."
        status: pass
    human_judgment: false
  - id: D5
    description: "Final sweep: failsafe-binding.test.sh, ci-wiring.test.sh, doc-links.test.sh, and
      ci-classify-backend-failure.test.sh are each run and each Results: line is quoted verbatim,
      all green; the [D-14] parity line confirms failsafe-binding.test.sh's observed count matches
      README's quoted count; backend/pom.xml and both live workflow files are confirmed
      byte-identical to their pre-plan state; the ROADMAP Phase 84 checkbox and REQUIREMENTS.md
      TEST-07/08/09 statuses are confirmed unchanged by inspection."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — Results: 30 passed, 0 failed. bash
          scripts/__tests__/ci-wiring.test.sh — Results: 52 passed, 0 failed, including PASS:
          [D-14] failsafe-binding.test.sh: observed passed-assertion count matches README's quoted
          count. bash scripts/__tests__/doc-links.test.sh — Results: 6 passed, 0 failed. bash
          scripts/__tests__/ci-classify-backend-failure.test.sh — Results: 23 passed, 0 failed.
          git diff --exit-code -- backend/pom.xml .github/ — clean (exit 0). grep -n \"Phase 84\"
          .planning/ROADMAP.md still shows the unchecked '[ ]' phase checkbox. grep -n
          'TEST-07\\|TEST-08\\|TEST-09' .planning/REQUIREMENTS.md still shows 'Gaps Found' for all
          three."
        status: pass
    human_judgment: false

duration: ~55min
completed: 2026-08-28
status: complete
---

# Phase 84 Plan 17: Documentation Reconciliation and Round-4 Residuals Summary

**Deleted CLAUDE.md's third consecutive falsified claim ("the category cannot be silently
reintroduced by a future round") rather than softening it, narrowed the shipped self-discipline
assertion's label to the literal name-shaped regex it actually runs, recorded round 4's three
property closures with their adversarial proofs and stated boundaries in both CLAUDE.md and the
README, and named seven residuals — including `container.env` and image-baked `ENV` by name,
cross-referenced from the rule's own shipped code comment — so the next reviewer can tell a
decision from an oversight.**

## Performance

- **Duration:** ~55 min
- **Started:** 2026-08-27 (session start)
- **Completed:** 2026-08-28
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- **Task 1** — Narrowed the `[self] D-08` self-discipline assertion's label in
  `scripts/__tests__/failsafe-binding.test.sh` from an overclaim ("no text-matching utility …
  anywhere in this suite's non-comment source") to the accurate, bounded claim: it catches only
  the literal, braced `${POM}`/`${WF}`/`${CI_CLOUDRUN}`/`${CI_RAILWAY}` spelling on the same line
  as `grep`/`awk`/`sed`. Rewrote the adjacent comment to state the NAME-SHAPED-vs-property-shaped
  gap explicitly, re-tested three of WR-04's reported-missed spellings live (unquoted variable,
  unbraced variable, bare literal path — all three confirmed still missed by the shipped regex),
  and named the three legitimate fixture-derivation call sites (`line_containing()`,
  `pom_failsafe_bounds()`, `wf_step_bounds()`), confirming by direct inspection that none of them
  appear inside `pom_binding_offenders()` or `workflow_gate_offenders()`. Suite count held at
  30 passed, 0 failed before and after — a label and comment change, no logic change.
- **Task 2** — Replaced CLAUDE.md's falsified self-discipline sentence outright (not softened),
  updated the corpus-size claim from the stale "24/8" to the observed "48/16," added a new
  round-4 closures bullet documenting `WF-DEPLOY-NEEDS-CLOSED`/`WF-DEPLOY-UNCONDITIONAL` (84-14),
  `WF-RUN-BODY`/`WF-ENV-CLOSED`/`WF-ENV-CASCADE-CLOSED` (84-15), and the Failsafe key-set closures
  plus `POM-SKIP-PROPERTY` (84-16) — each with its adversarial-proof citation and stated boundary
  — and added a seven-item round-4 residuals list (WR-07's second-execution diagnosis defect,
  WR-10's parser major-version pin, the self-discipline rule's un-attempted structural half,
  IN-01, IN-02, the third-party-action `$GITHUB_ENV` route, and the `WF-ENV-CASCADE-CLOSED`
  cascade remainder naming `container.env` and image-baked `ENV` explicitly). Refreshed both
  CLAUDE.md citations of the D-01/D-02 cold-runner provenance to state it now predates round 3
  AND round 4 of commits. Made the parallel corrections in `scripts/__tests__/README.md`: fixed
  the "only text matching left … operates on a `run:` shell scalar" overclaim, added round-4 rule
  descriptions to the pom and workflow paragraphs, updated corpus sizes, and added the same
  seven-item residuals list at the suite-documentation altitude. Final sweep: all four DB-free
  suites green, `[D-14]` count parity holds, `backend/pom.xml` and both live workflow files
  confirmed byte-identical to their pre-plan state, and the ROADMAP Phase 84 checkbox /
  REQUIREMENTS.md TEST-07/08/09 statuses confirmed unchanged.

## Task Commits

1. **Task 1: Narrow the self-discipline assertion's label to what it checks, and say what carries
   the guarantee instead** - `3b9a35a` (test)
2. **Task 2: Reconcile CLAUDE.md and the README against this round's evidence, name every
   residual, and sweep every gate** - `6af474a` (docs)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — `[self] D-08` assertion label narrowed to its
  literal regex; adjacent comment rewritten to state the name-shaped/property-shaped gap and name
  the three legitimate fixture-derivation call sites.
- `CLAUDE.md` — falsified self-discipline claim deleted and replaced; corpus sizes updated to
  48/16; round-4 property closures recorded with citations and boundaries; seven-item residuals
  list added; D-01/D-02 provenance caveat refreshed at both citation sites.
- `scripts/__tests__/README.md` — text-matching-survival claim scoped to the verdict path; pom and
  workflow rule paragraphs extended with round-4 rules; corpus sizes updated to 48/16; matching
  seven-item residuals list added; deploy-condition completeness dependency stated.

## Decisions Made

See `key-decisions` in frontmatter. The most consequential: did not attempt to make the
self-discipline rule property-shaped this round (explicitly out of scope per the plan — a broader
pattern would red the suite's own legitimate fixture-derivation helpers), carrying it forward as a
named residual instead of silently deferring it.

## Deviations from Plan

None - plan executed exactly as written. One process note: an initial draft of the CLAUDE.md
D-01/D-02 provenance-refresh sentence was truncated mid-edit ("...has ever executed on a cold
runner; none of that code has been." with a dangling clause) — caught during the pre-commit
`git diff` review in this same session, before any commit, and fixed by removing the dangling
fragment. Not logged as a deviation since it never reached a commit.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required. No new package/tool dependency introduced;
`yq` and `perl` remain the suite's only prerequisites, unchanged from 84-11/84-14/84-15/84-16.

## Next Phase Readiness

- This is the final plan of Phase 84 (17/17). Per this plan's explicit prohibitions, the ROADMAP
  Phase 84 checkbox, ROADMAP Criterion 2, and REQUIREMENTS.md's TEST-07/TEST-08/TEST-09 statuses
  were NOT touched — confirmed unchanged at session end (`grep -n "Phase 84" .planning/ROADMAP.md`
  still shows `[ ]`; `grep -n "TEST-07\|TEST-08\|TEST-09" .planning/REQUIREMENTS.md` still shows
  `Gaps Found` for all three). Those transitions are the verifier's to make.
- `scripts/__tests__/failsafe-binding.test.sh` is GREEN at `Results: 30 passed, 0 failed`;
  `ci-wiring.test.sh` at `52 passed, 0 failed`; `doc-links.test.sh` at `6 passed, 0 failed`;
  `ci-classify-backend-failure.test.sh` at `23 passed, 0 failed`. `backend/pom.xml` and both live
  workflow files are byte-identical to their pre-plan state (`git diff --exit-code` clean).
- Every claim this round's documentation makes about the guard now traces to a named plan summary
  and a quoted results figure, and seven deliberately-unclosed findings are recorded with reasons
  rather than left implicit — the gap this phase's third and fourth consecutive documentation
  overclaim exists to close.

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `[ -f CLAUDE.md ]` — FOUND
- `git log --oneline --all | grep -q 3b9a35a` — FOUND
- `git log --oneline --all | grep -q 6af474a` — FOUND
- Live run in this session: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 30
  passed, 0 failed`
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 52 passed, 0 failed`
- `bash scripts/__tests__/doc-links.test.sh` → `Results: 6 passed, 0 failed`
- `bash scripts/__tests__/ci-classify-backend-failure.test.sh` → `Results: 23 passed, 0 failed`
- `git diff --exit-code -- backend/pom.xml .github/` — clean
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required)
- `grep -n "TEST-07\|TEST-08\|TEST-09" .planning/REQUIREMENTS.md` — still `Gaps Found` (unchanged)
- `git status --short` — only the pre-existing untracked `.planning/milestone.lock` (present
  before this plan started, unrelated to this plan's scope)

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-28*
