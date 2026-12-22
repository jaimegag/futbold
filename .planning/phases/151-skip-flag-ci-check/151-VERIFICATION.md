---
phase: 151-skip-flag-ci-check
verified: 2026-12-20T20:52:55Z
status: passed
score: 23/24 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/phases/151-skip-flag-ci-check/151-01-PLAN.md
  - .planning/phases/151-skip-flag-ci-check/151-01-SUMMARY.md
  - .planning/phases/151-skip-flag-ci-check/151-02-PLAN.md
  - .planning/phases/151-skip-flag-ci-check/151-02-SUMMARY.md
  - .planning/phases/151-skip-flag-ci-check/151-CONTEXT.md
  - .planning/phases/151-skip-flag-ci-check/151-REVIEW-DISPOSITION.md
  - CLAUDE.md
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-check-maven-config.test.sh
  - scripts/__tests__/ci-verify-backend-origin.test.sh
  - scripts/__tests__/confirm-target.test.sh
  - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  - scripts/ci-check-maven-config.sh
covered_digest: "v4:sha256:9a6af63f42d9948771a51b332b711c4e29d0fa80fb08ac0952d212e1c9d985e6"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "D-01 / D-08: in both workflows, test-backend step index 1 is Check backend/.mvn for test-skipping flags (shell: bash, working-directory, run, no if, no continue-on-error)"
    reason: "shell: bash dropped because failsafe-binding's wf-drop-shell-bash corpus mutation removes the first `shell: bash` in the file; keeping it reds SC3/D-03, which forbids editing the suite. The run: calls bash explicitly, so the key is redundant; the step ran green on run 50675918368"
    accepted_by: "operator"
    accepted_at: "2026-12-22T00:00:00Z"
human_verification:
  - test: "Decide whether to accept the missing `shell: bash` on the new test-backend step (Plan 01 must-have D-01/D-08). If you accept it, add the override below to this frontmatter."
    expected: "Override accepted, or a decision that the clause must hold (no fix exists that keeps failsafe-binding green without editing the suite, which D-03 forbids)"
    why_human: "The must-have text names `shell: bash` and the step does not carry it. The plan's own step 6 says to fix the step, never the suite, when failsafe-binding goes red. Which of the two plan clauses wins is a human call. The goal does not depend on it: the `run:` calls `bash` explicitly, and the step ran green on a real runner."
  - test: "Confirm the seven judgment-tier prohibitions (151-01: 4, 151-02: 3), using the LLM-judge verdicts in the Prohibitions table"
    expected: "Each prohibition held (all seven verdicts below read HELD, with evidence)"
    why_human: "These are judgment-tier prohibitions with no wired enforcement. The verifier's verdict on them is not authoritative, so each needs a human sign-off."
---

# Phase 151: Skip-Flag CI Check Verification Report

**Phase Goal:** A test-skipping flag written into a `maven.config` file in `backend/.mvn/` turns CI red instead of quietly turning `verify` into a green run over zero tests, so a change merged from outside, or a hurried edit, cannot hide a skipped suite.
**Verified:** 2026-12-20T20:52:55Z
**Status:** human_needed (one override decision, plus seven judgment-tier prohibitions to confirm; no gaps)
**Re-verification:** No, initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: with a skip flag in a `maven.config` in `backend/.mvn/`, `test-backend` in both workflows fails, naming the file and the flag. A flag-free or absent file leaves the job unchanged | ✓ VERIFIED | The script exits 1 and names the file and flag. Probes: `-Dmaven.test.skip=true`, `-dskiptests`, `-DskipITs=true`, `-Dtest=Foo` and `-Dsurefire.failIfNoSpecifiedTests=false` each give rc=1 and a `<dir>/maven.config: <token>` line; `--batch-mode` and `-T 1C` give rc=0. In both workflows the step is at test-backend index 1 (STEP_ORDER_OK). The step has no `if:` or `continue-on-error`, the job has no `continue-on-error`, and `deploy.needs` is `[test-backend, test-frontend, test-scripts, security-scan]` with no `if:`. Green path on a runner: run 50675918368, where the step succeeded and the job was otherwise unchanged (BUILD SUCCESS, 130 ITs, 0 skipped). The red path was not run on a runner, deliberately (D-09). A non-zero `run:` failing the step is platform semantics; the repo-side transition (flag to exit 1) is behaviourally tested. |
| 2 | SC2: one regression test, red on a skip flag, green on the committed tree, red-checked. No other new test or guard suite | ✓ VERIFIED | `git diff --name-status 0705097b HEAD -- scripts/__tests__` adds only `ci-check-maven-config.test.sh`. The other three suite edits are the IN-01 helper fix, a found defect under rule 2(b), and their assertion counts are unchanged at 29, 155 and 41. I re-ran the red-check: against an always-exit-0 stub the suite gives 5 passed, 19 failed, and against the pre-fix script from f1033704 it gives 22 passed, 2 failed (cases 8 and 9). Green at HEAD: 24 passed, 0 failed. |
| 3 | SC3: failsafe-binding is green on the commit that changes the workflows, and a Cloud Run CI/CD run dispatched on the pushed commit is green through test-backend | ✓ VERIFIED | `gh run view 50675918368` returns `Cloud Run CI/CD\|workflow_dispatch\|f1033704…\|success\|attempt 2\|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`. `origin/main` = `local/151/pushed_sha.txt` = f1033704. The runner's test-scripts log has `self-count OK: failsafe-binding.test.sh — 31 == README`. Locally at HEAD, failsafe-binding gives 31 passed and `=== FAILSAFE-BINDING PASSED ===`. The workflows have not changed since f1033704 (`git diff --stat f1033704 HEAD` lists no workflow file). |
| 4 | SC4: CLAUDE.md's cannot-cover item 4 is retired, and IN-03 reads closed wherever a live doc carried it as a named residual | ✓ VERIFIED | The CLAUDE.md list now holds items 1–3 only (lines 150/153/159); `Phase 146 IN-03` gives 0 hits. Line 163 names the script and its suite. PROJECT.md:115 reads "was a named residual until v7.0 Phase 151 closed it", and the Validated line is at :1154. The only remaining "named residual" wording is MILESTONES.md:32, a historical record kept unedited by D-11. Doc-links in a clean worktree of HEAD gives 7 passed, 0 failed. |
| 5 | `-DskipTests` in maven.config: exit 1 and `<dir>/maven.config: -DskipTests` | ✓ VERIFIED | Suite case 1, plus the Plan 02 clean-checkout probe |
| 6 | D-05: jvm.config `-DskipTests=true` exits 1 and reports only that file | ✓ VERIFIED | Suite case 3. Direct probe: `-Xmx1g -DskipTests=true` reports `jvm.config: -DskipTests=true`, rc=1 |
| 7 | D-04: shape match; `-T`, `1C` and `-Xmx1g` are never reported | ✓ VERIFIED | Suite case 4 checks exact lines and a line count of 3 |
| 8 | Edge adjacency: one line per offending file, and a file's tokens share its line | ✓ VERIFIED | Suite case 4 |
| 9 | Edge ordering: maven.config first, jvm.config second, tokens in file order | ✓ VERIFIED | Suite case 4, lines 1 and 2 exact |
| 10 | Edge empty: absent, 0-byte and clean files pass with the exact PASSED line | ✓ VERIFIED | Suite cases 5 and 6. The runner log carries `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)` |
| 11 | D-01 fail-closed: missing dir, extra args, unreadable file or grep error exit 2; the default path does not depend on cwd | ✓ VERIFIED | Case 7 (missing dir). Probes: `a b` gives rc=2 (usage); a chmod-000 file gives rc=2 (`cannot read`). A no-argument run from `/` prints PASSED (also in ubuntu:24.04). In non-comment lines, `\|\| true`, `2>/dev/null` and `mapfile/readarray/declare -A` each count 0. The grep-error branch is code-read only (rc not 0 or 1 exits 2) |
| 12 | D-01/D-08: in both workflows, step 1 of test-backend is the check step (`shell: bash`, `working-directory: ${{ github.workspace }}`, `run: bash scripts/ci-check-maven-config.sh`, no `if:`/`continue-on-error`), after checkout and before `Set up JDK 21`, with identical text, and STEP_ORDER_OK | ? UNCERTAIN | Every clause holds except `shell: bash`, which is absent in both workflows. That deviation is recorded in 151-01-SUMMARY (failsafe-binding's `wf-drop-shell-bash` corpus mutation removes the first `shell: bash` in the file, so the new step's copy made the mutation a no-op and the suite red). STEP_ORDER_OK re-run at HEAD, output below. Goal impact: none. The `run:` invokes `bash` explicitly, any default shell propagates its exit code, and the step ran green on the runner. Human decision requested; override suggested below |
| 13 | D-02: the maven step parses identically to 0705097b in both workflows | ✓ VERIFIED | `MAVEN_STEP_UNCHANGED` re-run at HEAD |
| 14 | D-03: failsafe-binding and ci-wiring are green and unedited since 0705097b | ✓ VERIFIED | `git diff --stat 0705097b HEAD` on both files is empty; they give 31/31 and 41/41 at HEAD |
| 15 | D-07: the one suite is 100755, uses only mktemp fixtures, covers the five D-07 cases, is wired into test-scripts in both workflows, matches its README figure, and is red-checked with the result quoted in the SUMMARY | ✓ VERIFIED | `git ls-files -s` shows 100755 for both files. `git ls-files backend/.mvn` lists only the wrapper properties. Both workflows invoke the suite, with identical 14-suite lists. The README figure is `**24 assertions.**`, matching `self-count OK … 24 == README`. 151-01-SUMMARY quotes the red-check (it read 21 then; the fix added cases 8 and 9) |
| 16 | D-10: CLAUDE.md keeps items 1–3, one sentence names the script and its test, and doc-links is green in a clean checkout | ✓ VERIFIED | See truth 4 |
| 17 | D-11 (first half): PROJECT.md v6.6 bullet reads IN-03 closed; the historical records are byte-identical to 0705097b | ✓ VERIFIED | `git diff --quiet 0705097b HEAD` over MILESTONES.md, v6.6-MILESTONE-AUDIT.md and 146-REVIEW-DISPOSITION.md exits 0 |
| 18 | Pre-push: all 14 test-scripts suites pass in a throwaway worktree; the check gives 1 on a fixture and 0 on the tree | ✓ VERIFIED | 151-02-SUMMARY records it for f1033704. I re-ran all 14 in a clean worktree of HEAD (72669ece), all green; db-migration.integration ran against Docker, 72/0 |
| 19 | Interactive push (fast-forward) and one dispatch; pushed_sha saved and in the SUMMARY | ✓ VERIFIED | `local/151/pushed_sha.txt` = origin/main = f1033704. 4522e61d is an ancestor of f1033704 (FF). 151-02-SUMMARY line 64 has the `pushed_sha:` line. Only one ci-cloudrun dispatch exists after the morning's f6e59087 run |
| 20 | Run conclusions: test-backend and test-scripts success, quoted in the SUMMARY | ✓ VERIFIED | See truth 3 |
| 21 | On the runner, the check step precedes the maven step, with the PASSED line and BUILD SUCCESS | ✓ VERIFIED | Steps: `Run actions/checkout@v5=success \| Check backend/.mvn for test-skipping flags=success \| Set up JDK 21=success \| Run backend unit + Testcontainers ITs=success`. Both lines are in `local/151/151-02-test-backend.log` |
| 22 | On the runner, test-scripts carries both self-count OK lines | ✓ VERIFIED | `self-count OK: ci-check-maven-config.test.sh — 21 == README` and `failsafe-binding.test.sh — 31 == README` |
| 23 | D-08/D-09: no ci-railway run for the pushed sha, and no deliberately red run | ✓ VERIFIED | `gh run list --workflow=ci-railway.yml`: 0 runs for f1033704. The only dispatch on that sha is the green 50675918368 |
| 24 | D-11 (second half), plus the interrupted-run edge: the Active checkbox is gone, the Validated line ends `— v7.0 Phase 151 (TEST-31)`, and reds are handled per rule | ✓ VERIFIED | `^- \[ \] CI fails on a test-skipping` gives 0 hits; PROJECT.md:1154 ends with the required suffix and cites `f1033704`. The attempt-1 red was in `deploy`, a Maven Central 404 during the image build, after all four gates passed. It was re-run once on the same run and sha with no file changed, and recorded as infrastructure plus a named residual |

**Score:** 23/24 truths verified (0 present, behavior-unverified; 1 uncertain, human decision)

### D-08 record: STEP_ORDER_OK re-run against HEAD (72669ece)

```
STEP_ORDER_OK
-- .github/workflows/ci-cloudrun.yml
actions/checkout@v5|Check backend/.mvn for test-skipping flags|bash scripts/ci-check-maven-config.sh|${{ github.workspace }}|Set up JDK 21|false
-- .github/workflows/ci-railway.yml
actions/checkout@v5|Check backend/.mvn for test-skipping flags|bash scripts/ci-check-maven-config.sh|${{ github.workspace }}|Set up JDK 21|false
```

Both test-backend step lists, in order: `actions/checkout@v5`, `Check backend/.mvn for test-skipping flags`, `Set up JDK 21`,
`Run backend unit + Testcontainers ITs`, `Classify backend test failure (infrastructure vs assertion)`. The step bodies are
identical: comment, `name`, `working-directory: ${{ github.workspace }}`, `run: bash scripts/ci-check-maven-config.sh`.

### Override suggestion (truth 12)

**This looks intentional.** The plan's step 6 ("fix the step, never the suite") resolved the conflict, and the clause is
redundant for the goal. To accept it, add this to the frontmatter:

```yaml
overrides:
  - must_have: "D-01 / D-08: in both workflows, test-backend step index 1 is Check backend/.mvn for test-skipping flags (shell: bash, working-directory, run, no if, no continue-on-error)"
    reason: "shell: bash dropped because failsafe-binding's wf-drop-shell-bash corpus mutation removes the first `shell: bash` in the file; keeping it reds SC3/D-03, which forbids editing the suite. The run: calls bash explicitly, so the key is redundant; the step ran green on run 50675918368"
    accepted_by: "<operator>"
    accepted_at: "<ISO timestamp>"
```

### Post-review fix (bab25d2a): not CI-run, covered locally

bab25d2a (unpushed) changed the script (header prose, keeping `/` as `/`, `${MVN_DIR%/}` joins, `grep -a`), the suite
(cases 8 and 9, which take it from 21 to 24 assertions), the README figure and the `assert_not_contains` helper in three other suites.
Workflows are unchanged since f1033704. On the default no-argument path CI takes, `${MVN_DIR%/}` is a no-op.
The only new runtime behavior is `-a`. Evidence:
- **ubuntu:24.04 container, GNU bash 5.2.21 and GNU grep 3.11** (the bash 5 and GNU grep path CI uses, repo mounted read-only,
  `--network none`): ci-check-maven-config 24/0 with `self-count OK … 24 == README`; the no-argument run from `/` printed the exact
  PASSED line; ci-verify-backend-origin 29/0, confirm-target 155/0, deploy-cloudrun-resolution 41/0.
- **macOS bash 3.2**: all 14 test-scripts suites are green in a clean worktree of HEAD.

My judgment is that this coverage is adequate and no separate dispatch is needed before closing. The next push and dispatch
(Phase 152, or the milestone close) runs this commit on a real runner anyway. Treat a red there as a found defect.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/ci-check-maven-config.sh` | fail-closed check, exit 0/1/2 | ✓ VERIFIED | 111 lines, 100755, `MAVEN CONFIG CHECK: PASSED` literal; invoked by both workflows and by the suite |
| `scripts/__tests__/ci-check-maven-config.test.sh` | the one suite, mktemp only | ✓ VERIFIED | 100755, `verify_own_assertion_count "ci-check-maven-config.test.sh"`, 24 assertions; wired in both test-scripts jobs |
| `scripts/__tests__/README.md` | subsection with `**N assertions.**` | ✓ VERIFIED | `**24 assertions.**`, self-count OK |
| `.github/workflows/ci-cloudrun.yml` | check step and suite step | ✓ VERIFIED | one `run: bash scripts/ci-check-maven-config.sh`, one suite invocation |
| `.github/workflows/ci-railway.yml` | the identical steps | ✓ VERIFIED | same text (yq read above); same suite list (diffed) |
| `CLAUDE.md` | item 4 retired; one sentence | ✓ VERIFIED | line 163 |
| `.planning/PROJECT.md` | IN-03 closed; Validated line | ✓ VERIFIED | :115, :1154 |
| `151-02-SUMMARY.md` | pushed_sha, run, conclusions, PASSED, self-count, completion fields | ✓ VERIFIED | all present; `requirements-completed: [TEST-31]`, key-files, key-decisions, actuals, 40-hex `plan_head_after` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| ci-cloudrun.yml test-backend | ci-check-maven-config.sh | step index 1; deploy needs test-backend | WIRED | ran green on 50675918368 |
| ci-railway.yml test-backend | ci-check-maven-config.sh | same step, same text | WIRED | yq read (D-08); not dispatched, by design |
| suite | script | `SUBJECT="${REPO_ROOT}/scripts/ci-check-maven-config.sh"` | WIRED | the stub red-check proves the suite runs the real subject |
| suite | README | `verify_own_assertion_count` | WIRED | `24 == README` |
| ci-cloudrun.yml test-scripts | suite | `Run maven-config check tests` | WIRED | ran on the runner (`21 == README` at f1033704) |
| deploy | the four gate jobs | `needs: [test-backend, test-frontend, test-scripts, security-scan]` | WIRED | no `if:` on deploy |

### Data-Flow Trace (Level 4)

Not applicable: there is no rendered dynamic data. The data path is file content → `grep -aoiE` → the output line and exit code, and the suite traces it end to end.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| D-04 shapes red, harmless tokens green | the script on scratch fixtures (7 contents) | 5 rc=1 naming the token, 2 rc=0 PASSED | ✓ PASS |
| jvm.config red | fixture `-Xmx1g -DskipTests=true` | rc=1, `jvm.config: -DskipTests=true` | ✓ PASS |
| Fail-closed | `a b`, chmod-000 file | rc=2 usage, rc=2 cannot read | ✓ PASS |
| Suite under bash 5 + GNU grep | ubuntu:24.04 container | 24 passed, 0 failed | ✓ PASS |
| Red-check | suite vs stub; suite vs f1033704 script | 5/19; 22/2 | ✓ PASS (bites) |
| All CI script suites | 14 suites, clean worktree of HEAD | all green | ✓ PASS |

### Probe Execution

None declared. The phase has no `scripts/*/tests/probe-*.sh` and no PLAN cites one.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TEST-31 | 151-01, 151-02 | test-backend in both workflows fails on a skip flag in `backend/.mvn/maven.config`, one regression test, item 4 retired, IN-03 closed | ✓ SATISFIED | truths 1–4. REQUIREMENTS.md still reads `[ ]` / `Pending`, which is expected until `phase.complete` flips it |

No orphaned requirements: TEST-31 is the only ID REQUIREMENTS.md maps to Phase 151.

### Prohibitions (judgment tier; LLM-judge verdicts, not authoritative, flagged for human confirmation)

| # | Prohibition | Verdict | Evidence |
|---|-------------|---------|----------|
| 01-1 | No new failsafe-binding rule or corpus id, no ci-wiring D-13 extension, no test or guard beyond the one suite | HELD | both suites are byte-identical to 0705097b. The only added test file is the one suite. The helper edits to three suites are the IN-01 defect fix, with counts unchanged |
| 01-2 | The check is not soft | HELD | no `if:` or `continue-on-error` on the step or job. Every error path exits 2 (probed). No `\|\| true` or `2>/dev/null` on the decision path |
| 01-3 | No committed fixture or evidence; no repo-root scratch | HELD | `git ls-files backend/.mvn` lists 1 file; `git ls-files local/151` lists 0; no `scratchpad/` at the root |
| 01-4 | MILESTONES.md, v6.6 audit and 146 disposition unedited | HELD | `git diff --quiet 0705097b HEAD` exits 0 |
| 02-1 | No headless push or dispatch; no force-push | HELD (partly attestation) | FF: 4522e61d is an ancestor of f1033704. That the plan ran inline in the interactive session rests on 151-02-SUMMARY's record |
| 02-2 | No Railway dispatch, no red dispatch, no early dispatch | HELD | 0 Railway runs for the sha; one Cloud Run dispatch, whose headSha equals the pushed sha |
| 02-3 | No GCP identity value in a tracked file, SUMMARY or commit message | HELD | `grep -F -f local/135-values-ten.txt` over the phase diff `0705097b..HEAD`, the phase directory and the commit messages finds 0 matches |

### Anti-Patterns Found

None. The script and suite have no TBD, FIXME, XXX, TODO, HACK or PLACEHOLDER, and the phase diff adds none to the workflows, CLAUDE.md or the README.

Named residuals carried with written reasons (151-REVIEW-DISPOSITION.md, 151-02-SUMMARY.md) are not gaps:
- R-151-01: `--define=test=` and a split `-D test=` are not caught. Rule 2(a) hardening, and the header now says so.
- R-151-02: `--fail-never` and `-Dmaven.test.failure.ignore` are not skip flags. Rules 1 and 2(a).
- Image build fetches Maven from Central on every build, a Phase 146 design property.

### Human Verification Required

1. **Accept or reject the `shell: bash` deviation (truth 12).** Test: read the override suggestion above. Expected: add the override, or decide otherwise. Why a human: two plan clauses conflict, and choosing between them is the operator's decision.
2. **Confirm the seven judgment-tier prohibitions.** Test: read the Prohibitions table. Expected: all HELD. Why a human: the verifier's verdict is not authoritative for judgment-tier items.

### Gaps Summary

None. I could not falsify the goal. The check is a real, fail-closed script, not a stub. It runs before any build work in test-backend in both
workflows, and deploy cannot run past it. Its red path is proven by a suite that bites, under bash 3.2 and bash 5 with GNU grep. Its green path
is proven on a real Cloud Run CI/CD runner. The live docs no longer call the gap unguarded. Two things stop a `passed` status: one plan-detail
deviation (the missing `shell: bash`) that needs an operator override, and the judgment-tier prohibitions that need sign-off. The unpushed
review-fix commit is covered locally in a CI-equivalent container. Its first real-runner run will come with the next dispatch.

---

_Verified: 2026-12-20T20:52:55Z_
_Verifier: Claude (gsd-verifier)_
