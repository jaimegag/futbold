---
phase: 151-skip-flag-ci-check
verified: 2026-12-24T16:31:58Z
status: passed
score: 24/24 must-haves verified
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
covered_digest: "v4:sha256:cfc6f9a2d2b65b6ffb1a0a664d7b7adaeda94a380012d6de7db8dffbad0c7b99"
covered_files_note: "Same 15-file list as the 6a74420b report. Re-verified (not re-fingerprinted) at HEAD 90f69476 because CLAUDE.md and scripts/__tests__/README.md changed after 6a74420b (Phases 152 and 153). Digest from verification.fingerprint."
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "D-01 / D-08: in both workflows, test-backend step index 1 is Check backend/.mvn for test-skipping flags (shell: bash, working-directory, run, no if, no continue-on-error)"
    reason: "shell: bash dropped because failsafe-binding's wf-drop-shell-bash corpus mutation removes the first `shell: bash` in the file; keeping it reds SC3/D-03, which forbids editing the suite. The run: calls bash explicitly, so the key is redundant; the step ran green on run 50675918368"
    accepted_by: "operator"
    accepted_at: "2026-12-22T00:00:00Z"
re_verification:
  previous_status: passed
  previous_score: 24/24
  previous_base: 6a74420b
  reason: "stale digest: CLAUDE.md and scripts/__tests__/README.md changed after 6a74420b; no phase artifact or phase source file changed"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 151: Skip-Flag CI Check Verification Report

**Phase Goal:** A test-skipping flag written into a `maven.config` file in `backend/.mvn/` turns CI red instead of quietly turning `verify` into a green run over zero tests, so a change merged from outside, or a hurried edit, cannot hide a skipped suite.
**Verified:** 2026-12-24T16:31:58Z at HEAD 90f69476
**Status:** passed
**Re-verification:** Yes. The previous report had no gaps. It went stale only because two covered docs changed after it was written.

## What changed since the previous report

The previous digest was written at 6a74420b. Compared with HEAD, 13 of the 15 covered files are byte-identical. That includes both workflows, the script, the suite, the three helper-fixed suites, and every 151 PLAN, SUMMARY, CONTEXT and REVIEW-DISPOSITION. Two files changed:

- **CLAUDE.md** (Phase 153). The diff touches only § "Git history: rewritten in v6.2": a two-line ruleset sentence after the force-push bullet, and a rewritten GitHub-side exposure bullet. In 90f69476 that bullet reads "Phase 150's full sweep ... (2026-12-19)". Nothing in the Testing & Verification section changed. The cannot-cover list still holds items 1–3 only (lines 150, 153, 159). The TEST-31 sentence at line 163 names the script and its suite. `Phase 146 IN-03` has 0 hits.
- **scripts/__tests__/README.md** (Phase 152). One line in the doc-links section adds `SECURITY.md` to the scan-set prose. The `ci-check-maven-config.test.sh` section (lines 56–73) is unchanged and still reads `**24 assertions.**`.

Other changes in the phase directory since 6a74420b (151-SECURITY.md, 151-UAT.md, 151-VALIDATION.md, and this report's override and status) are downstream records, not covered files. UAT reads 2 of 2 passed, and SECURITY reads `threats_open: 0`.

## Goal Achievement

### Observable Truths

Run evidence comes from quotes in 151-02-SUMMARY.md only. The repository is public and the pre-flip Actions runs were deleted, so no run was queried.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: a skip flag in a `maven.config` in `backend/.mvn/` fails test-backend in both workflows, naming the file and the flag; a flag-free or absent file leaves the job unchanged | ✓ VERIFIED | Direct runs at HEAD: `-DskipTests`, `-Dmaven.test.skip=true`, `-DskipITs=true` and `-Dtest=Foo` each gave rc=1 and a `<dir>/maven.config: <flag>` line. `--batch-mode` and `-T 1C` gave rc=0 with PASSED. yq at HEAD: in both workflows test-backend step 1 is the check, with no `if` and no `continue-on-error`. `deploy.needs` is `test-backend,test-frontend,test-scripts,security-scan`, and deploy has no `if`. Green path on a runner, from the SUMMARY: run 50675918368, `test-backend=success` |
| 2 | SC2: one regression test, red on a skip flag, green on the committed tree, red-checked; no other new test or guard suite | ✓ VERIFIED | Suite re-run at HEAD: `Results: 24 passed, 0 failed`, `self-count OK … 24 == README`. The suite and the three helper-fixed suites are byte-identical to 6a74420b, so the earlier red-check results (5/19 against a stub, 22/2 against the f1033704 script) still apply |
| 3 | SC3: failsafe-binding green on the workflow-changing commit; a Cloud Run CI/CD dispatch on the pushed commit green through test-backend | ✓ VERIFIED | failsafe-binding at HEAD: 31 passed, `=== FAILSAFE-BINDING PASSED ===`. The workflows are unchanged since 6a74420b. From the SUMMARY: `Cloud Run CI/CD\|workflow_dispatch\|success\|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success` on pushed_sha f1033704, with `failsafe-binding.test.sh — 31 == README` in the test-scripts log |
| 4 | SC4: cannot-cover item 4 retired; IN-03 reads closed in live docs | ✓ VERIFIED | CLAUDE.md as above. PROJECT.md:115 reads "was a named residual until v7.0 Phase 151 closed it", and :1154 ends `— v7.0 Phase 151 (TEST-31)`. Doc-links in a clean worktree of HEAD: 7 passed, 0 failed |
| 5 | `-DskipTests` in maven.config exits 1 naming the file and flag | ✓ VERIFIED | Suite case 1, plus the direct run above |
| 6 | D-05: jvm.config `-DskipTests=true` exits 1 | ✓ VERIFIED | Suite case 3. The direct `-Xmx1g -DskipTests=true` fixture gave rc=1 |
| 7 | D-04 shape match; `-T`, `1C` and `-Xmx1g` never reported | ✓ VERIFIED | Suite case 4 (exact lines) |
| 8 | Edge adjacency: one line per file | ✓ VERIFIED | Suite case 4 |
| 9 | Edge ordering: maven.config first, then jvm.config | ✓ VERIFIED | Suite case 4 |
| 10 | Edge empty: absent, 0-byte and clean files pass with the exact PASSED line | ✓ VERIFIED | Suite cases 5 and 6. A no-argument run from `/` printed `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)` |
| 11 | D-01 fail-closed: missing dir and extra args exit 2; the default path does not depend on cwd | ✓ VERIFIED | Direct runs: missing dir rc=2, `a b` rc=2, no-argument from `/` rc=0. The script is unchanged since 6a74420b, so the earlier unreadable-file probe (rc=2) still applies |
| 12 | D-01/D-08: step 1 of test-backend is the check step with identical text in both workflows | ✓ PASSED (override) | Override: `shell: bash` was dropped because of failsafe-binding's `wf-drop-shell-bash` mutation (D-03), accepted by operator on 2026-12-22 (UAT test 1 pass). Every other clause holds at HEAD: working-directory `${{ github.workspace }}`, run `bash scripts/ci-check-maven-config.sh`, no `if`/`continue-on-error`, after checkout and before `Set up JDK 21` |
| 13 | D-02: the maven step is unchanged | ✓ VERIFIED | The workflows are byte-identical to 6a74420b, where MAVEN_STEP_UNCHANGED held |
| 14 | D-03: failsafe-binding and ci-wiring green and unedited | ✓ VERIFIED | 31/31 and 41/41 at HEAD |
| 15 | D-07: the one suite is 100755, mktemp only, wired in both test-scripts jobs, matches the README, red-checked | ✓ VERIFIED | `git ls-files -s` shows 100755 for both files. `git ls-files backend/.mvn` lists only the wrapper properties. The README reads 24, and self-count OK |
| 16 | D-10: CLAUDE.md keeps items 1–3, one sentence names the script and test, doc-links green in a clean checkout | ✓ VERIFIED | See truth 4 |
| 17 | D-11 (first half): historical records unedited | ✓ VERIFIED | `git diff --quiet 0705097b HEAD` exits 0 over MILESTONES.md, v6.6-MILESTONE-AUDIT.md and 146-REVIEW-DISPOSITION.md |
| 18 | Pre-push: 14 test-scripts suites pass in a throwaway worktree | ✓ VERIFIED | Recorded in 151-02-SUMMARY for f1033704. Of those suites, re-run at HEAD: ci-check-maven-config, failsafe-binding, ci-wiring and doc-links (clean worktree), all green |
| 19 | Interactive fast-forward push and one dispatch; pushed_sha recorded | ✓ VERIFIED | SUMMARY: `pushed_sha: f1033704…`, a fast-forward push `4522e61d..f1033704`, one `gh workflow run ci-cloudrun.yml`, headSha matched |
| 20 | Run conclusions quoted in the SUMMARY | ✓ VERIFIED | SUMMARY line 67 |
| 21 | On the runner the check step precedes the maven step, with PASSED and BUILD SUCCESS | ✓ VERIFIED | SUMMARY lines 84–85 |
| 22 | On the runner, test-scripts carries both self-count lines | ✓ VERIFIED | SUMMARY line 86 (`21 == README` at f1033704, before bab25d2a took it to 24) |
| 23 | D-08/D-09: no ci-railway run, no deliberately red run | ✓ VERIFIED | SUMMARY line 68 ("No ci-railway.yml run exists for the sha"). The only dispatch was the green one |
| 24 | D-11 (second half) and the interrupted-run edge | ✓ VERIFIED | `^- \[ \] CI fails on a test-skipping` has 0 hits in PROJECT.md, and :1154 carries the suffix. The attempt-1 deploy red was a Maven Central 404 after all four gates passed. It was re-run once with no file changed and recorded as infrastructure (SUMMARY line 91) |

**Score:** 24/24 truths verified (1 by accepted override; 0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `scripts/ci-check-maven-config.sh` | ✓ VERIFIED | 100755, unchanged since 6a74420b, invoked by both workflows and by the suite |
| `scripts/__tests__/ci-check-maven-config.test.sh` | ✓ VERIFIED | 100755, 24 assertions, green |
| `scripts/__tests__/README.md` | ✓ VERIFIED | `**24 assertions.**`. The only change since the base is outside this section |
| `.github/workflows/ci-cloudrun.yml`, `ci-railway.yml` | ✓ VERIFIED | identical check steps (yq read at HEAD) |
| `CLAUDE.md` | ✓ VERIFIED | items 1–3, line 163 sentence. Phase 153 edits are elsewhere |
| `.planning/PROJECT.md` | ✓ VERIFIED | :115, :1154 |

### Key Link Verification

| From | To | Status | Details |
|------|----|--------|---------|
| ci-cloudrun.yml test-backend | script | WIRED | step 1. Green on run 50675918368 (SUMMARY) |
| ci-railway.yml test-backend | script | WIRED | the same step (yq). Not dispatched, by design |
| suite | script | WIRED | the earlier stub red-check proves it runs the real subject |
| suite | README | WIRED | `24 == README` |
| deploy | the four gate jobs | WIRED | `needs` lists all four, and deploy has no `if` |

### Data-Flow Trace (Level 4)

Not applicable. The phase renders no dynamic data. Its data path (file → grep → output line and exit code) is traced end to end by the suite.

### Behavioral Spot-Checks (HEAD 90f69476)

| Behavior | Result | Status |
|----------|--------|--------|
| ci-check-maven-config.test.sh | 24 passed, 0 failed | ✓ PASS |
| 4 skip-shaped fixtures / 2 harmless | 4 rc=1 / 2 rc=0 | ✓ PASS |
| jvm.config fixture | rc=1 | ✓ PASS |
| missing dir, extra args | rc=2, rc=2 | ✓ PASS |
| no-argument from `/` | rc=0, exact PASSED line | ✓ PASS |
| failsafe-binding.test.sh | 31 passed | ✓ PASS |
| ci-wiring.test.sh | 41 passed | ✓ PASS |
| doc-links.test.sh, clean worktree | 7 passed, 0 failed | ✓ PASS |

### Probe Execution

None declared.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| TEST-31 | 151-01, 151-02 | ✓ SATISFIED | truths 1–4 |

No orphaned requirements.

### Prohibitions (judgment tier)

All seven (151-01: 4, 151-02: 3) were confirmed HELD by a human in UAT test 2 (pass, 2026-12-22). The files they rest on are unchanged since then, apart from the two out-of-section doc edits described above. No prohibition is flagged.

### Anti-Patterns Found

None. The script and the suite contain no TBD, FIXME, XXX, TODO, HACK or PLACEHOLDER.

Named residuals with written reasons in 151-REVIEW-DISPOSITION.md and 151-02-SUMMARY.md are not gaps: R-151-01, R-151-02, and the Maven Central fetch during the image build.

### Open point (carried, not a gap)

Fix commit bab25d2a, which changed the script, the suite (21 to 24 assertions), the README figure and the helper in three suites, is an ancestor of HEAD and is on `origin/main`. No CI run of it is on record in the phase artifacts, and none can be looked up now that the pre-flip runs were deleted. Local coverage stands. The suite passes 24/0 at HEAD on macOS bash 3.2, and the earlier report recorded 24/0 under ubuntu:24.04 with bash 5 and GNU grep. The next dispatched Cloud Run CI/CD run on `main` exercises it. Treat a red there as a found defect.

### Human Verification Required

None. Both earlier items were resolved in 151-UAT.md (2 of 2 passed).

### Gaps Summary

None. Neither change since the previous report touches anything the phase delivered. The guard-limits list and the TEST-31 sentence in CLAUDE.md are intact, and so is the 24-assertion README section. Every covered source file is byte-identical, and the suite and the guards it must not disturb are green at HEAD.

---

_Verified: 2026-12-24T16:31:58Z_
_Verifier: Claude (gsd-verifier)_
