---
phase: 151-skip-flag-ci-check
verified: 2026-12-24T22:00:13Z
status: passed
score: 24/24 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-01-PLAN.md
  - .planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-01-SUMMARY.md
  - .planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-02-PLAN.md
  - .planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-02-SUMMARY.md
  - .planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-CONTEXT.md
  - .planning/milestones/v7.0-phases/151-skip-flag-ci-check/151-REVIEW-DISPOSITION.md
  - CLAUDE.md
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-check-maven-config.test.sh
  - scripts/__tests__/ci-verify-backend-origin.test.sh
  - scripts/__tests__/confirm-target.test.sh
  - scripts/__tests__/deploy-cloudrun-resolution.test.sh
  - scripts/ci-check-maven-config.sh
covered_digest: "v4:sha256:8bb611916434170fa62beaae5513ca061e266c881f46936c0a44aae06b7641ca"
covered_files_note: "Same 15-file list as the 240cdd7f report. Re-verified (not re-fingerprinted) at HEAD 8398f99d because CLAUDE.md changed after 240cdd7f (Phase 153 commit 16a0698e, Git-history section only). Digest from verification.fingerprint. Paths repointed to .planning/milestones/v7.0-phases/ after the v7.0 archive move and re-fingerprinted; every covered file is byte-identical to its state at commit f413e731, which wrote the previous digest. No .planning/REQUIREMENTS.md, ROADMAP.md or STATE.md."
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
  previous_base: 240cdd7f
  reason: "stale digest: CLAUDE.md changed after 240cdd7f (16a0698e); no phase artifact or phase source file changed"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 151: Skip-Flag CI Check Verification Report

**Phase Goal:** A test-skipping flag written into a `maven.config` file in `backend/.mvn/` turns CI red instead of quietly turning `verify` into a green run over zero tests, so a change merged from outside, or a hurried edit, cannot hide a skipped suite.
**Verified:** 2026-12-24T22:00:13Z at HEAD 8398f99d
**Status:** passed
**Re-verification:** Yes. The previous report (digest written at 240cdd7f) had no gaps. It went stale only because one covered doc changed after it was written.

## What changed since the previous report

Compared with HEAD, 14 of the 15 covered files are byte-identical to 240cdd7f (`git diff --quiet 240cdd7f HEAD -- <file>`). That includes both workflows, the script, the suite, the three helper-fixed suites, `scripts/__tests__/README.md`, and every 151 PLAN, SUMMARY, CONTEXT and REVIEW-DISPOSITION. One file changed:

- **CLAUDE.md** (Phase 153, commit 16a0698e). The whole diff is two hunks inside § "Git history: rewritten in v6.2": the ruleset sentence now ends "(Phase 153 D-12). The empty bypass list binds the owner too, so a deliberate rewrite has to disable that ruleset on purpose first.", and the Phase 150 sweep sentence now reads "0 of its 3,600 rewritten old ids fetchable (2026-12-19); the map's other 108 rows are commits the rewrite left unchanged, still on `main`." Nothing in Testing & Verification changed. At HEAD the cannot-cover list still holds items 1–3 only (lines 150, 153, 159), the TEST-31 sentence at line 163 still names `scripts/ci-check-maven-config.sh` and `scripts/__tests__/ci-check-maven-config.test.sh` and still describes the script's behavior accurately (direct probes below), and `Phase 146 IN-03` has 0 hits.

Outside the covered set, `.planning/PROJECT.md` changed once since 240cdd7f (8398f99d, the line-7 current-state paragraph about the repo going public). The two lines Phase 151 relies on are unchanged: :115 reads "was a named residual until v7.0 Phase 151 closed it with a CI check (TEST-31)", and :1154 ends `— v7.0 Phase 151 (TEST-31)`. No file in the phase directory changed since 240cdd7f.

## Goal Achievement

### Observable Truths

Runner evidence (truths 3, 19–23) comes from quotes in 151-02-SUMMARY.md only. These checks were pinned to the then-pushed SHA f1033704 and run 50675918368; they are point-in-time and are judged against that record. The repository is public and the pre-flip Actions runs were deleted, so no run was queried.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: a skip flag in a `maven.config` in `backend/.mvn/` fails test-backend in both workflows, naming the file and the flag; a flag-free or absent file leaves the job unchanged | ✓ VERIFIED | Direct runs at HEAD: `-DskipTests`, `-Dmaven.test.skip=true`, `-DskipITs=true`, `-Dtest=Foo` each rc=1 with a `<dir>/maven.config: <flag>` line and the FOUND banner. `--batch-mode` and `-T 1C` rc=0 with PASSED (`clean`). yq at HEAD, both workflows: test-backend step 1 is the check (`working-directory: ${{ github.workspace }}`, `run: bash scripts/ci-check-maven-config.sh`, no `if`, no `continue-on-error`), step 2 is `Set up JDK 21`; `deploy.needs` = `test-backend,test-frontend,test-scripts,security-scan`; deploy has no `if`. Runner green path from SUMMARY: run 50675918368, `test-backend=success` |
| 2 | SC2: one regression test, red on a skip flag, green on the committed tree, red-checked; no other new test or guard suite | ✓ VERIFIED | Suite at HEAD: `Results: 24 passed, 0 failed`, `self-count OK: ci-check-maven-config.test.sh — 24 == README`. Suite and helper-fixed suites byte-identical to 240cdd7f, so the recorded red-checks (5/19 vs a stub, 22/2 vs the f1033704 script) still apply |
| 3 | SC3: failsafe-binding green on the workflow-changing commit; a Cloud Run CI/CD dispatch on the pushed commit green through test-backend | ✓ VERIFIED | failsafe-binding at HEAD: 31 passed, `=== FAILSAFE-BINDING PASSED ===`. Workflows unchanged. SUMMARY (point-in-time, f1033704): `deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success` |
| 4 | SC4: cannot-cover item 4 retired; IN-03 reads closed in live docs | ✓ VERIFIED | CLAUDE.md and PROJECT.md as above. Doc-links in a clean detached worktree of 8398f99d: `Results: 7 passed, 0 failed`, `=== DOC-LINKS PASSED ===` (worktree removed) |
| 5 | `-DskipTests` in maven.config exits 1 naming the file and flag | ✓ VERIFIED | Suite case 1 and the direct run |
| 6 | D-05: jvm.config `-DskipTests=true` exits 1 | ✓ VERIFIED | Suite case 3; direct `-Xmx1g -DskipTests=true` fixture rc=1, reports only `jvm.config: -DskipTests=true` |
| 7 | D-04 shape match; `-T`, `1C`, `-Xmx1g` never reported | ✓ VERIFIED | Suite case 4; direct jvm fixture did not report `-Xmx1g` |
| 8 | Edge adjacency: one line per file | ✓ VERIFIED | Suite case 4 |
| 9 | Edge ordering: maven.config first, then jvm.config | ✓ VERIFIED | Suite case 4 |
| 10 | Edge empty: absent, 0-byte and clean pass with the exact PASSED line | ✓ VERIFIED | Suite cases 5 and 6. No-argument run from `/` printed `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)` |
| 11 | D-01 fail-closed: missing dir and extra args exit 2; default path independent of cwd | ✓ VERIFIED | Direct: missing dir rc=2, `a b` rc=2, no-argument from `/` rc=0. Script unchanged, so the earlier unreadable-file probe (rc=2) still applies |
| 12 | D-01/D-08: step 1 of test-backend is the check step with identical text in both workflows | ✓ PASSED (override) | Override for the dropped `shell: bash` (D-03, `wf-drop-shell-bash`), accepted by operator 2026-12-22. Every other clause holds at HEAD (yq output identical in both files) |
| 13 | D-02: the maven step is unchanged | ✓ VERIFIED | Workflows byte-identical to 240cdd7f, where MAVEN_STEP_UNCHANGED held |
| 14 | D-03: failsafe-binding and ci-wiring green and unedited | ✓ VERIFIED | 31/31 and 41/41 at HEAD |
| 15 | D-07: the one suite is 100755, mktemp only, wired in both test-scripts jobs, matches README, red-checked | ✓ VERIFIED | `git ls-files -s` 100755 for script and suite; `git ls-files backend/.mvn` lists only `wrapper/maven-wrapper.properties`; `Run maven-config check tests` step present in both test-scripts jobs (yq); self-count 24 == README |
| 16 | D-10: CLAUDE.md items 1–3, one sentence names script and test, doc-links green in a clean checkout | ✓ VERIFIED | See truths 4 and "What changed" |
| 17 | D-11 (first half): historical records unedited | ✓ VERIFIED | `git diff --quiet 0705097b HEAD` rc=0 over MILESTONES.md, v6.6-MILESTONE-AUDIT.md, 146-REVIEW-DISPOSITION.md |
| 18 | Pre-push: 14 test-scripts suites pass in a throwaway worktree | ✓ VERIFIED | Point-in-time record in 151-02-SUMMARY for f1033704. Re-run at HEAD: ci-check-maven-config, failsafe-binding, ci-wiring, doc-links (clean worktree), all green |
| 19 | Interactive fast-forward push and one dispatch; pushed_sha recorded | ✓ VERIFIED | SUMMARY: `pushed_sha: f1033704…`, fast-forward `4522e61d..f1033704`, one `gh workflow run ci-cloudrun.yml` |
| 20 | Run conclusions quoted in the SUMMARY | ✓ VERIFIED | 151-02-SUMMARY (unchanged since 240cdd7f) |
| 21 | On the runner the check step precedes the maven step, with PASSED and BUILD SUCCESS | ✓ VERIFIED | 151-02-SUMMARY quotes |
| 22 | On the runner, test-scripts carries both self-count lines | ✓ VERIFIED | 151-02-SUMMARY (`21 == README` at f1033704, before bab25d2a took it to 24) |
| 23 | D-08/D-09: no ci-railway run, no deliberately red run | ✓ VERIFIED | 151-02-SUMMARY ("No ci-railway.yml run exists for the sha") |
| 24 | D-11 (second half) and the interrupted-run edge | ✓ VERIFIED | `^- \[ \] CI fails on a test-skipping` has 0 hits in PROJECT.md; :1154 carries the suffix. Attempt-1 deploy red (Maven Central 404 after all four gates passed) re-run once and recorded as infrastructure in the SUMMARY |

**Score:** 24/24 truths verified (1 by accepted override; 0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Status | Details |
|----------|--------|---------|
| `scripts/ci-check-maven-config.sh` | ✓ VERIFIED | 100755, unchanged since 240cdd7f, invoked by both workflows and the suite |
| `scripts/__tests__/ci-check-maven-config.test.sh` | ✓ VERIFIED | 100755, 24 assertions, green |
| `scripts/__tests__/README.md` | ✓ VERIFIED | unchanged since 240cdd7f; `**24 assertions.**` |
| `.github/workflows/ci-cloudrun.yml`, `ci-railway.yml` | ✓ VERIFIED | identical check steps and suite steps (yq at HEAD) |
| `CLAUDE.md` | ✓ VERIFIED | items 1–3, line 163 TEST-31 sentence; 16a0698e touched only the Git-history section |
| `.planning/PROJECT.md` | ✓ VERIFIED | :115, :1154 unchanged |

### Key Link Verification

| From | To | Status | Details |
|------|----|--------|---------|
| ci-cloudrun.yml test-backend | script | WIRED | step 1 (yq); green on run 50675918368 (SUMMARY) |
| ci-railway.yml test-backend | script | WIRED | same step (yq). Not dispatched, by design |
| suite | script | WIRED | earlier stub red-check proves it runs the real subject |
| suite | README | WIRED | `24 == README` |
| workflows test-scripts | suite | WIRED | `Run maven-config check tests` in both; ci-wiring 41/41 |
| deploy | the four gate jobs | WIRED | `needs` lists all four, no `if` |

### Data-Flow Trace (Level 4)

Not applicable. The phase renders no dynamic data; its file → grep → output/exit path is exercised end to end by the suite and the direct probes.

### Behavioral Spot-Checks (HEAD 8398f99d)

| Behavior | Result | Status |
|----------|--------|--------|
| ci-check-maven-config.test.sh | 24 passed, 0 failed | ✓ PASS |
| 4 skip-shaped fixtures / 2 harmless | 4 rc=1 / 2 rc=0 | ✓ PASS |
| jvm.config fixture | rc=1 | ✓ PASS |
| missing dir, extra args | rc=2, rc=2 | ✓ PASS |
| no-argument from `/` | rc=0, exact PASSED line | ✓ PASS |
| failsafe-binding.test.sh | 31 passed | ✓ PASS |
| ci-wiring.test.sh | 41 passed | ✓ PASS |
| doc-links.test.sh, clean detached worktree | 7 passed, 0 failed | ✓ PASS |

Fixtures were created under the session scratchpad and removed; the worktree was removed (`git worktree list` shows only main) and `git status --porcelain` was silent afterwards.

### Probe Execution

None declared.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| TEST-31 | 151-01, 151-02 | ✓ SATISFIED | truths 1–4; REQUIREMENTS.md:35 `[x]`, :67 `TEST-31 \| Phase 151 \| Complete` |

No orphaned requirements: TEST-31 is the only ID REQUIREMENTS.md maps to Phase 151.

### Prohibitions (judgment tier)

All seven (151-01: 4, 151-02: 3) were confirmed HELD by a human in UAT test 2 (151-UAT.md: 2 of 2 passed). The files they rest on are unchanged since then apart from the out-of-section CLAUDE.md edit described above. 151-SECURITY.md reads `threats_open: 0`. No prohibition is flagged.

### Anti-Patterns Found

None. The script and the suite contain no TBD, FIXME, XXX, TODO, HACK or PLACEHOLDER.

Named residuals with written reasons in 151-REVIEW-DISPOSITION.md and 151-02-SUMMARY.md are not gaps: R-151-01, R-151-02, and the Maven Central fetch during the image build.

### Open point (carried, not a gap)

Fix commit bab25d2a (script, suite 21→24 assertions, README figure, helper in three suites) is an ancestor of HEAD and on `origin/main`, but no CI run of it is on record in the phase artifacts, and pre-flip runs cannot be looked up. Local coverage stands: 24/0 at HEAD on macOS bash 3.2, and the earlier report recorded 24/0 under ubuntu:24.04 with bash 5 and GNU grep. The next dispatched Cloud Run CI/CD run on `main` exercises it; treat a red there as a found defect.

### Human Verification Required

None. Both earlier items were resolved in 151-UAT.md (2 of 2 passed).

### Gaps Summary

None. The only change since the previous report is a Phase 153 wording edit in CLAUDE.md's Git-history section, which touches nothing Phase 151 delivered or relies on. The cannot-cover list, the TEST-31 sentence, the README section, both workflows and the script are intact, and the suite plus the guards it must not disturb are green at HEAD.

---

_Verified: 2026-12-24T22:00:13Z_
_Verifier: Claude (gsd-verifier)_
