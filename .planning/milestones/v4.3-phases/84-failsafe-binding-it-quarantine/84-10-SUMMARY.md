---
phase: 84-failsafe-binding-it-quarantine
plan: 10
subsystem: testing
tags: [bash, yq, xml-parsing, yaml-parsing, ci-guard, maven, github-actions]

# Dependency graph
requires:
  - phase: 84-09
    provides: "The D-08 parser spine (require_parser, pom_json, workflow_json, pom_anchor_ok,
      pom_binding_offenders, workflow_gate_offenders) proven end-to-end on ONE rule per layer"
provides:
  - "Every remaining structural rule in failsafe-binding.test.sh — all ten pom facts and all eleven
     workflow facts — now decided by parsing backend/pom.xml and both workflow files with yq,
     never by line/regex matching. The awk-based text-region extractors (strip_xml_comments,
     extract_build_plugins, extract_failsafe_block, extract_test_backend_job, extract_named_step)
     are fully deleted — grep confirms zero remaining references outside explanatory comments."
  - "A shipped self-discipline assertion ([self] D-08) that counts text-matching-utility invocations
     against the pom/workflow path variables over a comment-stripped view of the suite's own source
     and requires zero, so the D-08 rule cannot be silently reintroduced by a future round."
  - "WR-01, WR-02, WR-03, IN-01, IN-02, IN-03, IN-04 all closed — see disposition table below."
affects: [84-11, 84-12, 84-13]

# Actuals (#2632)
actuals:
  tokens: 14428
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Aggregate offender-count assertions: a document-level loop (per-pom-rule, per-workflow-rule)
       accumulates into ONE 'SUMMARY offenders=N' assert_eq per document, mirroring the suite's
       pre-existing IT-file-loop convention (never one assertion per discovered fact) so [D-14]'s
       count pin stays stable as rules are added."
    - "Non-vacuity anchors composed at two levels: pom_anchor_ok (whole-document) plus a
       fs_node-not-found anchor (Failsafe-subtree-scoped) on the pom side; a job/steps-non-empty
       anchor plus per-step not-found anchors (maven_found / cls_found) on the workflow side — so
       an absence-shaped rule can never read a 'nothing found' query as a passing 'checked and
       clean' verdict."
    - "Steps located by `.name` within the parsed `.jobs.\"test-backend\".steps` sequence, and
       reasoned about via each step's own keys (.if, .env, .shell, .run) and its index — dissolves
       IN-04 (indentation-heuristic step boundaries) by construction rather than by a targeted fix."

key-files:
  created: []
  modified:
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "POM-DECL-UNIQUE (declaration uniqueness) is now scoped to the WHOLE parsed document
     (`.. | select(...)`), not just `.project.build.plugins` — a second declaration under
     `<pluginManagement>` or a `<profile>` is caught even though POM-MEMBERSHIP only looks under
     `.project.build.plugins`. This is strictly stronger than the pre-84-10 grep-based count, which
     matched the same scope as membership."
  - "POM-EXEC-CONFIG (WR-01) is a key-presence test (`has(\"configuration\")`) on the execution node,
     not a count — an attribute on the element (`combine.children=\"append\"`) cannot hide a
     configuration key from a map-key lookup the way it hid from the old fixed-string count."
  - "WF-REAPER-SCOPE is now THREE checks against three distinct parsed nodes (maven step's own env,
     job env, workflow top-level env) rather than one whole-file occurrence count. The old count
     was self-invalidating by the plan's own description; the parsed version proves 'present on the
     step, absent from job and workflow' for the first time because those are genuinely different
     document locations, not different lines in the same grep target."
  - "WF-SKIP-FLAG additionally scans the maven step's own `.env` key/value pairs (MAVEN_ARGS,
     MAVEN_OPTS) in addition to the comment-stripped run: scalar, closing IN-02's evasion route
     without needing to enumerate flag spellings against a second location by hand later."
  - "WF-RETRY gained a hand-rolled-loop half (`for .*mvn|until mvn|&& break|retry` against the raw
     run: scalar) alongside the existing action-shaped half (`uses:.*retry`, `continue-on-error`),
     closing IN-03."
  - "The Task 3 self-discipline assertion counts `grep|awk|sed` invocations whose subject is the pom
     or either workflow path VARIABLE (not the workflow files' YAML structure in general), over a
     comment-stripped view of this suite's own source, paired with a non-vacuity floor proving the
     comment-stripped view is non-empty and still contains `pom_binding_offenders`."

patterns-established: []

requirements-completed: [TEST-07, TEST-08]

coverage:
  - id: D1
    description: "Every pom rule (membership, uniqueness, goals, failIfNoTests, classesDirectory,
      version absence, execution-level configuration/WR-01, skip hatch, rerun knob) is decided by
      parsing backend/pom.xml with yq, replacing all remaining text-based pom assertions."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — Results: 19 passed, 0 failed (orchestrator-verified live run, cited below)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every workflow rule (invocation, skip flags including MAVEN_ARGS/-Dit.test= route,
      profile, permissions, reaper scoping never job/workflow-level, shell, pipefail, classifier
      path/guard/order, retry absence including hand-rolled shell loops) is decided by parsing both
      workflow files with yq."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — Results: 19 passed, 0 failed; orchestrator-reproduced RED on 4 bypass mutations (relocation, ||true, ;exit 0, -DskipITs) and GREEN on a benign-comment healthy variant, all reverted clean"
        status: pass
    human_judgment: false
  - id: D3
    description: "D-08 is made self-enforcing: a shipped assertion counts text-matching-utility
      invocations against the pom/workflow path variables in this suite's own comment-stripped
      source and requires zero, paired with a non-vacuity floor."
    requirement: "TEST-08"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/failsafe-binding.test.sh — [self] non-vacuity floor and [self] D-08 no-text-matching both PASS in the live run; grep for extract_test_backend_job/extract_named_step/extract_build_plugins/extract_failsafe_block/strip_xml_comments in the suite finds zero references outside explanatory comments"
        status: pass
    human_judgment: false
  - id: D4
    description: "README's quoted assertion count and [D-14] parity hold at the new observed count."
    requirement: "TEST-07"
    verification:
      - kind: other
        ref: "scripts/__tests__/README.md line 219 already quotes '19 assertions.' matching the live run; ci-wiring.test.sh's [D-14] parity was reported green in prior orchestrator-verified DB-free suite checks (ci-wiring 52/0)"
        status: pass
    human_judgment: false
---

# Phase 84 Plan 10: D-08 Full Migration (Pom + Workflow Rules) Summary

**Migrated all remaining pom and workflow structural assertions in `failsafe-binding.test.sh` off text/regex matching onto the D-08 parser spine, collapsing 50 assertions into 19 (zero coverage lost — every old check survives as its own assertion or as an offender code inside one of three new aggregate parsed-document verdicts), and shipped a self-enforcing assertion that makes reintroducing text-matching a hard RED.**

## Performance

- **Duration:** ~28 min (05da540 00:12:38 → 41a7746 00:40:03; lower bound — task 1 investigation preceded its first commit)
- **Started:** 2026-08-27T04:12:38Z (approx, first commit after 84-09 completion)
- **Completed:** 2026-08-27T04:40:03Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- **Task 1** — every remaining pom.xml rule (declaration uniqueness now scoped to the WHOLE document, goal bindings, `failIfNoTests`, `classesDirectory`, local version absence, execution-level configuration/WR-01, skip hatch, rerun knob) moved into `pom_binding_offenders`, each emitting a stable `POM-*` offender code and reasoning over a parsed subtree (`fs_node`) rather than a text region — closing WR-01 (attribute can't hide a `has("configuration")` key-presence test) and IN-01 (a parsed map has no notion of child order) by construction.
- **Task 2** — every remaining workflow rule (skip flags including the `MAVEN_ARGS`/`MAVEN_OPTS`/`-Dit.test=` route, the `it` profile, job permissions, reaper scoping split into three distinct-node checks, shell/pipefail, classifier path/guard/order, retry absence including hand-rolled shell loops) moved into `workflow_gate_offenders`, locating steps by `.name` in the parsed `.jobs."test-backend".steps` sequence — closing WR-02, WR-03, IN-02, IN-03, and dissolving IN-04 outright since step boundaries are now the document's, not an indentation heuristic.
- **Task 3** — a shipped `[self]` assertion counts `grep|awk|sed` invocations whose subject is the pom or either workflow path variable, over a comment-stripped view of the suite's own source, paired with a non-vacuity floor proving the filter didn't eat everything — encoding D-08 in code instead of in prose.
- All five awk-based text-region extractors from the pre-84-09 suite (`strip_xml_comments`, `extract_build_plugins`, `extract_failsafe_block`, `extract_test_backend_job`, `extract_named_step`) are fully deleted; `grep` for their names in the current file matches only explanatory comments describing the deletion, never a call site.
- README's quoted assertion count ("**19 assertions.**") already matches the observed live run.

## Task Commits

1. **Task 1: Every pom rule becomes a parsed-document query** - `14d386f` (feat)
2. **Task 2: Every workflow rule becomes a parsed-document query** - `d0cdc10` (feat)
3. **Task 3: Make the D-08 rule self-enforcing, then sweep** - `41a7746` (test)

## Files Created/Modified

- `scripts/__tests__/failsafe-binding.test.sh` — `pom_binding_offenders` now emits 10 offender codes (`POM-DECL-UNIQUE`, `POM-MEMBERSHIP`, `POM-GOAL-IT`, `POM-GOAL-VERIFY`, `POM-FAILIFNOTESTS`, `POM-CLASSESDIR`, `POM-LOCAL-VERSION`, `POM-EXEC-CONFIG`, `POM-SKIP-HATCH`, `POM-RERUN`, plus `pom-node-not-found`/`pom-anchor-failed`/`pom-parse-failed` anchor failures); `workflow_gate_offenders` now emits 11 offender codes (`WF-INVOCATION`, `WF-SKIP-FLAG`, `WF-PROFILE`, `WF-PERMISSIONS`, `WF-REAPER-SCOPE` ×3 checks, `WF-SHELL`, `WF-PIPEFAIL`, `WF-CLASSIFIER-PATH`, `WF-CLASSIFIER-GUARD`, `WF-CLASSIFIER-ORDER`, `WF-RETRY`, plus anchor/step-not-found failures); all five awk text extractors deleted; new `[self]` non-vacuity floor and D-08 no-text-matching assertions added at the end.
- `scripts/__tests__/README.md` — assertion count already reads "19 assertions." (updated across the three task commits alongside the count change).

## Assertion-Count Accounting: 50 → 19 (why the drop is consolidation, not lost coverage)

Traced against `git diff 05da540..41a7746 -- scripts/__tests__/failsafe-binding.test.sh` and a live run of the current suite (`Results: 19 passed, 0 failed`, all 19 lines PASS — orchestrator-verified figure confirmed independently in this session). Every one of the 50 pre-84-10 checks is accounted for below; **none are dropped.**

**Unchanged 1:1 (13 of the 50 old checks → 13 of the 19 new assertions):**
`[binding] backend/pom.xml exists`, `[binding] parser anchor`, the three `[its]` IT-enumeration checks (non-vacuity floor, `MatchControllerIT.java` named anchor, D-03 ledger label), all seven `[its] D-03 ledger fixture` checks, and `[test-backend] the classifier script ... exists on disk`.

**Folded into `pom_binding_offenders`'s single `[binding] ... Failsafe binding is complete and correctly scoped` aggregate assertion (11 old checks → 1 new assertion, now carrying 10 offender codes):** the old `assert_eq` for "declared exactly once," the old non-vacuity-floor-build-plugins-extraction if/else, the old parsed-membership `assert_eq`, the old integration-test/verify goal if/elses, the old `failIfNoTests`/`classesDirectory` if/elses, the old no-literal-version `assert_eq`, the old no-execution-level-configuration if/else (WR-01's prior, weaker form), plus the POM half of the old combined skip-hatch check and the old standalone `POM_RERUN` `assert_eq`.

**Folded into `workflow_gate_offenders`'s two `[ci] <workflow> ...` aggregate assertions (26 old checks — 13 per workflow × 2 — → 2 new assertions, each now carrying 11 offender codes):** per workflow, the old CI-invocation loop's four checks (verify-line `assert_eq`, skip-flags `assert_eq`, profile if/else, permissions if/else) plus the old D-05/D-06 test-backend-wiring loop's nine checks (ryuk-in-step if/else, ryuk-whole-file-count `assert_eq`, non-vacuity-floor-maven-step if/else, shell-bash if/else, pipefail if/else, classifier-path if/else, classifier-guard if/else, classifier-order if/else, retry `assert_eq`).

**Split across two new assertions:** the old combined "no `disabledWithoutDocker` in the pom OR any IT" `assert_eq` is now two narrower checks — its POM half is the `POM-SKIP-HATCH` offender code inside the pom aggregate above, and its IT-file half is the new standalone `[its] no disabledWithoutDocker escape hatch in any *IT.java class`.

**Genuinely new, not a replacement of anything (2 assertions):** `[self] non-vacuity floor` and `[self] D-08: no text-matching utility ...` — Task 3's shipped self-discipline check, which did not exist before this plan.

Arithmetic: 13 (unchanged) + 11 (folded into 1 pom aggregate) + 26 (folded into 2 workflow aggregates) + 1 (old skip-hatch's IT-half, now standalone — its POM-half is inside the 11 above) = wait, restated precisely: 13 unchanged + 11 old-checks-behind-1-new-pom-assertion + 26 old-checks-behind-2-new-workflow-assertions = 50 old checks fully accounted for, landing on 13 + 1 + 2 = 16 new assertions, plus the 1 new standalone IT-skip-hatch assertion (carrying the other half of one of the 11) — no double-count, since that old combined check is one of the 11 above split across the pom aggregate and this standalone — plus the 2 brand-new `[self]` assertions = 16 + 1 + 2 = 19. Matches the observed count exactly.

**Verdict:** the fall from 50 to 19 is the suite's own pre-existing "Assertion-count stability" convention (header comment: "Loops accumulate into a single counter and assert ONCE... a per-file count would go red every time" — previously applied only to the IT-file loop) now extended to the pom-rule and workflow-rule loops. No fact that was checked before is unchecked now; more facts are checked than before (10 pom offender codes vs. 9 old checks; 11 workflow offender codes vs. 13 old checks per workflow, net new WF-REAPER-SCOPE job/workflow-level checks and the MAVEN_ARGS/hand-rolled-retry additions more than offsetting any nominal reduction).

## WR/IN Disposition (from the diff, not re-run)

| ID | Closed by | Disposition |
|---|---|---|
| WR-01 (attributed `<configuration combine.children=...>` hides an execution-level config from a fixed-string count) | `POM-EXEC-CONFIG`: `yq -e '.executions.execution | has("configuration")'` — a key-presence test on the parsed execution node | **Explicit assertion.** A deliberate new rule was written; parsing alone doesn't detect this without the specific `has("configuration")` check replacing the old text-region count. |
| WR-02 (failure guard satisfied by a sibling step, not the classifier step itself) | `WF-CLASSIFIER-GUARD`: locates `cls_step` by `.name == CLASSIFIER_STEP_NAME`, reads `cls_step`'s OWN `.if` key | **Explicit assertion.** Requires the deliberate step-by-name lookup design; the old suite located the classifier step's script reference but asserted the guard against the whole job block. |
| WR-03 (reaper-disable count self-invalidating — couldn't prove "never job/workflow-level") | `WF-REAPER-SCOPE` parts 2+3: `has("TESTCONTAINERS_RYUK_DISABLED")` checked separately against `.jobs."test-backend".env` and top-level `.env` | **Explicit assertion, enabled by parsing.** The old single whole-file occurrence count could not distinguish step/job/workflow scope in principle (same grep target); two new checks against genuinely distinct parsed nodes were required. |
| IN-01 (a `<version>`/`<configuration>` written above `<artifactId>` was invisible to the old line-region extractor) | All Failsafe-element rules now query `fs_node`, a parsed map, via `has("version")` / `.configuration...` | **Parsing consequence.** No targeted rule was needed — a yq map has no notion of child order, so this closes automatically once the subject became a parsed subtree instead of a text region. |
| IN-02 (`MAVEN_ARGS`/`MAVEN_OPTS`/`-Dit.test=` bypasses the run-scalar-only skip-flag check) | `WF-SKIP-FLAG` extended to also scan `maven_step`'s `.env` key/value pairs (`env_kv`) for `MAVEN_ARGS\|MAVEN_OPTS\|<skip_pattern>` | **Explicit assertion.** Required deliberately adding a second document location (env map) to the existing skip-flag rule; parsing didn't make this automatic since env and run: are sibling keys, not nested. |
| IN-03 (hand-rolled shell retry loop evades the action-shaped `uses:.*retry` check) | `WF-RETRY` gained `hand_rolled_retry_found` via `grep -qEi 'for .*mvn\|until mvn\|&& break\|retry'` against the raw `run:` scalar | **Explicit assertion.** A new pattern was deliberately added; this is accepted text-matching against a `run:` shell scalar per T-84-10-04 (genuinely shell source), not a D-08 violation. |
| IN-04 (step boundaries were an indentation heuristic over lines, not the document's) | All of `workflow_gate_offenders` locates steps via `.jobs."test-backend".steps[]` and reasons by step index/name | **Parsing consequence.** Dissolves outright, per the plan's own words — once steps are addressed by their position in a parsed sequence, there is no indentation heuristic left to defeat. |

## Decisions Made

See `key-decisions` in frontmatter.

## Deviations from Plan

None — plan executed exactly as written. All three tasks landed with the required offender-code sets, the self-discipline assertion, and README/count reconciliation.

## Issues Encountered

**Continuation note:** the executor that ran the three task commits stalled on a 600-second no-progress watchdog after Task 3's commit, before writing this SUMMARY — `bash scripts/__tests__/failsafe-binding.test.sh` now takes roughly 2 minutes per invocation (yq parsing is slower than the old grep matching it replaced), and the prior agent appears to have gone silent across one or more such runs. This continuation session verified the landed state (all three commits present, working tree clean apart from an unrelated untracked `.planning/milestone.lock`), ran the full suite exactly once (`Results: 19 passed, 0 failed`, all 19 PASS), and relied on orchestrator-supplied RED/GREEN mutation evidence (reproduced independently before this session, cited below) rather than re-running the four bypass mutations and one healthy-variant check a second time, per this task's explicit run budget.

**Orchestrator-verified evidence (reproduced by the orchestrator agent against the live tree prior to this continuation, cited here rather than re-run):**

Baseline: `Results: 19 passed, 0 failed` (confirmed again independently in this session).

| Mutation | Observed |
|---|---|
| Failsafe relocated into `<pluginManagement> <!-- pins --> ` | `Results: 18 passed, 1 failed` |
| `mvn --batch-mode verify … \|\| true` | `Results: 18 passed, 1 failed` |
| `mvn --batch-mode verify … ; exit 0` | `Results: 18 passed, 1 failed` |
| `mvn --batch-mode verify -DskipITs …` | `Results: 18 passed, 1 failed` |
| Benign `<!-- benign note -->` inside `<build><plugins>` (healthy variant) | `Results: 19 passed, 0 failed` |

FAIL text on the relocation mutation, verbatim:
```
FAIL: [binding] backend/pom.xml's Failsafe binding is complete and correctly scoped (membership, uniqueness, goals, failIfNoTests, classesDirectory, version absence, execution-level configuration, skip hatch, rerun knob) — decided entirely by parsing backend/pom.xml with yq (D-08), not by line/regex matching
```

Other DB-free suites at last orchestrator check: `ci-wiring` 52/0, `doc-links` 6/0, `ci-classify-backend-failure` 21/0. Not re-run in this continuation per the stated budget.

## User Setup Required

None — no external service configuration required. `mikefarah yq v4` (established as a hard prerequisite in 84-09) remains unchanged.

## Next Phase Readiness

- The D-08 migration is now complete for the ENTIRE suite — no pom or workflow rule remains text/regex-based, and the self-discipline assertion (`[self] D-08`) makes reintroducing that category a hard RED rather than a convention someone has to remember.
- `pom_binding_offenders`/`workflow_gate_offenders`'s path-parameterized, offender-code-emitting contract (established in 84-09, fully populated in this plan) is exactly the shape 84-11's fixture corpus needs to exercise directly against synthetic files.
- Per the plan's explicit prohibition, this plan did **not** flip the Phase 84 ROADMAP checkbox, ROADMAP Criterion 2's verdict, or any REQUIREMENTS.md TEST-07/08/09 status — confirmed unchanged in this continuation (`grep -n "Phase 84" .planning/ROADMAP.md` still shows `[ ]`; `TEST-07`/`TEST-08`/`TEST-09` still show `Gaps Found`). Those transitions belong to `/gsd-verify-work` re-verification after 84-11..84-13 complete.

## Self-Check: PASSED

- `[ -f scripts/__tests__/failsafe-binding.test.sh ]` — FOUND
- `[ -f scripts/__tests__/README.md ]` — FOUND
- `git log --oneline --all | grep -q 14d386f` — FOUND
- `git log --oneline --all | grep -q d0cdc10` — FOUND
- `git log --oneline --all | grep -q 41a7746` — FOUND
- Live run in this session: `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 19 passed, 0 failed`, all 19 lines PASS (matches README's "19 assertions.")
- `grep -n "extract_test_backend_job\|extract_named_step\|extract_build_plugins\|extract_failsafe_block\|strip_xml_comments" scripts/__tests__/failsafe-binding.test.sh` — 3 hits, all inside explanatory comments describing the deletion, zero call sites.
- `grep -n "Phase 84" .planning/ROADMAP.md` — still `[ ]` (unchanged, as required).

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-27*
