---
phase: 146-maven-wrapper
verified: 2026-12-12T22:18:31Z
status: human_needed
score: 4/4 roadmap success criteria verified (plus 23/23 plan must-have truths)
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/phases/146-maven-wrapper/146-01-PLAN.md
  - .planning/phases/146-maven-wrapper/146-01-SUMMARY.md
  - .planning/phases/146-maven-wrapper/146-02-PLAN.md
  - .planning/phases/146-maven-wrapper/146-02-SUMMARY.md
  - .planning/phases/146-maven-wrapper/146-03-PLAN.md
  - .planning/phases/146-maven-wrapper/146-03-SUMMARY.md
  - CLAUDE.md
  - README.md
  - backend/.mvn/wrapper/maven-wrapper.properties
  - backend/Dockerfile
  - backend/README.md
  - backend/mvnw
  - backend/mvnw.cmd
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java
  - docs/CLOUDFLARE-R2-SETUP.md
  - docs/DB-MIGRATION.md
  - frontend/Dockerfile
  - frontend/package-lock.json
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/security-scan.sh
  - scripts/seed-demo.sh
covered_digest: "v4:sha256:97e61b58835a0d75333274e7bc63d06b89b20a19105a51883c6150c1f69274ec"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Review the nine judgment-tier prohibitions declared in 146-01/02/03-PLAN.md must_haves.prohibitions against the non-authoritative verifier verdicts in the 'Prohibitions' table of this report"
    expected: "Each prohibition is confirmed honored (the verifier found evidence that all nine were honored; only P03-1, 'push/dispatch came from the interactive session, not the headless executor', is a process claim with no repo-observable evidence beyond 146-03-SUMMARY.md)"
    why_human: "Judgment-tier prohibitions (verification: judgment, status: unresolved, descriptor-less fallback recall) have no wired enforcement; per ADR-550 D4 they dispose as flagged-unverified and need explicit human resolution, never a silent pass"
---

# Phase 146: Maven Wrapper Verification Report

**Phase Goal:** The backend builds with one pinned Maven 3.9.x everywhere it is built (a developer's machine, both deploy workflows' `test-backend` job and the backend Docker image), so a new Maven on a runner image or a floating image tag can no longer change the build silently, and the docs tell a reader to run `./mvnw`.
**Verified:** 2026-12-12T22:18:31Z
**Status:** human_needed (all truths verified; nine judgment-tier prohibitions flagged for human sign-off, all appear honored)
**Re-verification:** No (initial verification)

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | From `backend/` in a fresh checkout, `./mvnw -v` reports the 3.9.x patch in `maven-wrapper.properties` whatever `mvn` is on PATH; `./mvnw -B test` runs the unit suite; `mvnw` is 100755 in git and `mvnw.cmd` is committed (BLD-01) | ✓ VERIFIED | Verifier ran in a throwaway worktree of HEAD `a48b4fa9` with an empty `MAVEN_USER_HOME`: `./mvnw -v` downloaded and printed `Apache Maven 3.9.16 (2bdd9fdd…)` while system `mvn -v` printed `Apache Maven 3.9.9`. `./mvnw -B test` there: `Tests run: 205, Failures: 0, Errors: 0, Skipped: 0`, `BUILD SUCCESS`. `git ls-files --format`: `100755 backend/mvnw`, `100644 backend/mvnw.cmd`, `100644 backend/.mvn/wrapper/maven-wrapper.properties`; no `maven-wrapper.jar` tracked; 0 CR bytes in the mvnw blob. |
| 2 | Both workflows run `./mvnw --batch-mode verify` in `test-backend`; the same commit changes the pinned guard text and the suite is green; a Cloud Run CI/CD run on the pushed commit is green through `test-backend` (BLD-02) | ✓ VERIFIED | `ci-cloudrun.yml:35` and `ci-railway.yml:44` read `./mvnw --batch-mode verify 2>&1 \| tee "${RUNNER_TEMP}/backend-tests.log"` with `working-directory: backend`. Commit `b7d1a029` numstat is exactly 1/1, 1/1, 3/3 over the two workflows and `failsafe-binding.test.sh`. Verifier ran the guard at HEAD: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`, 26 bypass / 16 healthy ids, `an inert id would be named here: none` (both corpora). `gh run view 49031251387`: `Cloud Run CI/CD\|workflow_dispatch\|success\|ecd1c794…\|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`; `origin/main` = `ecd1c794`. The run's test-backend log (`local/146/`, untracked) shows the `./mvnw --batch-mode verify` line, Surefire 205 tests, `failsafe:3.5.6:integration-test`, ITs `Tests run: 129, Failures: 0`, `BUILD SUCCESS`. |
| 3 | `docker build` of `backend/` succeeds with its build stage running `./mvnw`, and `backend/Dockerfile` names no floating `maven:3-…` image (BLD-03) | ✓ VERIFIED | `backend/Dockerfile` build stage: `FROM eclipse-temurin:21-jdk-alpine AS build`, `COPY mvnw`, `COPY .mvn .mvn`, `RUN ./mvnw --version`, `RUN ./mvnw dependency:go-offline -q`, `RUN ./mvnw package -DskipTests -q`. `git grep -E 'maven:3\|maven:[0-9]\|image: *maven'` outside `.planning`: no hits. `.dockerignore` does not exclude `mvnw`/`.mvn`. Real-runner proof: run 49031251387's security-scan log shows `#14 0.862 Apache Maven 3.9.16` from the image build and `SECURITY SCAN: PASSED`; its deploy job (`docker build … backend/`) succeeded. Plan 01's local `docker build --no-cache` is the dev-machine proof (SUMMARY; not re-run by verifier, the only later Dockerfile change is one comment line). |
| 4 | Every doc, script, runbook, README and CLAUDE.md line that told a reader to run `mvn` says `./mvnw`; CLAUDE.md's allowlist lists `Bash(./mvnw:*)`; `doc-links.test.sh` green in a clean checkout (DOC-36) | ✓ VERIFIED | PCRE sweep `(?<![.\w/])mvn(?!\w)` over all tracked non-`.planning` files leaves only historical provenance lines (records of how a past log was captured: `scripts/ci-classify-backend-failure.sh:61`, its test `:60`, `scripts/__tests__/README.md:79`; the guard's line-8 history header; `backend/pom.xml:200` Phase 84 comment) plus `mvnw`/`mvnw.cmd` internals; none is an instruction (D-08). README (prereqs, Run Locally, Backend tests), `backend/README.md`, `docs/DB-MIGRATION.md:110,625`, `docs/CLOUDFLARE-R2-SETUP.md:100`, `scripts/seed-demo.sh:113`, `scripts/security-scan.sh:147-151`, CLAUDE.md lines 102-114, 150, 253 all say `./mvnw`/`backend/mvnw`. CLAUDE.md:304 lists `Bash(./mvnw:*)`, `Bash(backend/mvnw:*)`, no system-Maven entry. Verifier ran `doc-links.test.sh` in a throwaway worktree of HEAD: `Results: 7 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. |

**Score:** 4/4 roadmap truths verified (0 present-but-behavior-unverified)

### Plan must-have truths (merged, all verified)

| Plan | Truth (abridged) | Status | Evidence |
|------|------------------|--------|----------|
| 01 | D-01: wrapper prints 3.9.16 while PATH Maven prints 3.9.9 | ✓ | See SC 1 |
| 01 | D-02: 100755 mode, no jar, `distributionType=only-script` | ✓ | properties file read; `git ls-files` |
| 01 | D-03: sha256 pin enforced | ✓ | `distributionSha256Sum=5af3b743…89ce`, Central URL. Verifier red-check: a scratch copy with a zeroed digest and empty `MAVEN_USER_HOME` exited 1 with `Failed to validate Maven distribution SHA-256` |
| 01 | BLD-01: `./mvnw -B test` green | ✓ | See SC 1 |
| 01 | BLD-02: one commit, numstat 1/1,1/1,3/3, suite green | ✓ | See SC 2 |
| 01 | BLD-03/D-04: JDK build stage running `./mvnw` | ✓ | See SC 3 |
| 01 | D-05: floating tags, runtime stage unchanged in kind | ✓ | No `@sha256` in Dockerfile; runtime `FROM eclipse-temurin:21-jre-alpine`; the brotli-libs line is kept (plan 03 later extended that same `apk upgrade` line with CVE packages, a recorded rule 2(b) fix) |
| 01 | Edges: no inert corpus id; VERIFY_LINE byte-equal to workflow lines | ✓ | Guard output `inert … none`; WF-RUN-BODY green on both live files |
| 02 | D-07 README/backend README/seed-demo hint | ✓ | Lines quoted in SC 4; seed-demo env prefix inside the subshell |
| 02 | D-11 DB-MIGRATION no `flyway:migrate`, R2 doc no `-pl backend` | ✓ | `grep` finds neither |
| 02 | D-06 security-scan preflight `[ ! -x backend/mvnw ]` + warm-up, both via `could_not_run` | ✓ | `scripts/security-scan.sh:147-152`; CI run shows PASSED path |
| 02 | D-10 CLAUDE.md commands + allowlist | ✓ | See SC 4 |
| 02 | D-06 Close step 0 prerequisites | ✓ | CLAUDE.md:253 lists Docker, Java 21, jq, curl; Maven from `backend/mvnw` |
| 02 | D-09 Java comments | ✓ | `CsvImportServiceTest.java:52`, `NoDeprecatedMockAnnotationsTest.java:99`; both classes ran in the 205-test pass |
| 02 | DOC-36 sweep + doc-links clean worktree | ✓ | See SC 4 (plan's `grep -w` form cannot hold because `.mvn` path citations word-match; PCRE form used, as the executors did) |
| 02 | D-08 no historical file touched | ✓ | `git show --name-only` on d74e348d, f3d70e9a, d308f0b9, 5829b415, db2c00f9: no milestones/MILESTONES/RETROSPECTIVE/STATE-ARCHIVE/PROJECT/pom/classifier/todos path; `git diff d1b047cb HEAD -- backend/pom.xml .planning/PROJECT.md .planning/milestones` empty |
| 03 | Pre-push 13 suites | ✓ | SUMMARY table at 29bf4156; CI test-scripts green at ecd1c794; verifier re-ran at HEAD the suites reading post-CI-changed files: failsafe-binding 31/0, doc-links 7/0, archive-policy PASSED, ci-wiring 41/0, identity-scrub 45/0 |
| 03 | Pushed sha recorded, remote workflow runs `./mvnw` | ✓ | `local/146/pushed_sha.txt` = `ecd1c794…` = `origin/main`; `pushed_sha:` line in 146-03-SUMMARY.md; `local/146/pushed-ci-cloudrun.yml:35` is the `./mvnw` line |
| 03 | Conclusions line exact | ✓ | `gh run view` output matches exactly |
| 03 | security-scan shows Maven 3.9.16 + PASSED | ✓ | `local/146/146-03-scan-job.log` |
| 03 | Interrupted-run edge handled by fix commits, not gate weakening | ✓ | Run 1 (29bf4156) red on security-scan FOUND (new CVEs); fixed in 4e881598/ecd1c794 (lockfile, `apk upgrade` lines); no workflow edit |

### Prohibitions (judgment tier: non-authoritative verifier verdicts, unverified-prohibition, human review recommended)

| ID | Prohibition | Verifier verdict (non-authoritative) | Evidence |
|----|-------------|--------------------------------------|----------|
| P01-1 | MUST NOT drop/loosen `distributionSha256Sum` or point at a non-Central URL | appears honored | Pin present, Central URL, red-check fails closed |
| P01-2 | MUST NOT edit verdict functions or add/remove/rename a corpus id | appears honored | Phase diff of the guard: `VERIFY_LINE`, the `wf-maven-test-skip` anchor, and deletion of the unreferenced `VERIFY_CMD` constant (IN-01; `grep -c VERIFY_CMD` = 0); corpus counts 26/16 unchanged |
| P01-3 | MUST NOT verify with the system Maven | appears honored | CI log runs `./mvnw`; verifier's own runs used `./mvnw` |
| P02-1 | MUST NOT rewrite historical records | appears honored | See D-08 row |
| P02-2 | MUST NOT let security-scan PASS when warm-up cannot run | appears honored | Both branches call `could_not_run` (exit 2) |
| P02-3 | MUST NOT move the folded todo; MUST NOT edit `.claude/settings.json` or memory | appears honored | Todo still in `pending/`; settings/memory are outside git (not observable) |
| P03-1 | MUST NOT push/dispatch from the headless executor | not observable | 146-03-SUMMARY says the operator pushed and the interactive session dispatched |
| P03-2 | MUST NOT dispatch ci-railway.yml, nor dispatch before origin carried the wrapper | appears honored | Last ci-railway run 2026-10-16; both cloudrun runs are on 29bf4156/ecd1c794, both descendants of the wrapper commits |
| P03-3 | MUST NOT write a real GCP identity value into a tracked file | appears honored | `identity-scrub.test.sh` 45/0 at HEAD; `local/146` untracked |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/mvnw` | only-script wrapper 3.3.4, 100755 | ✓ VERIFIED | Executes; reads properties beside itself (works from repo root via `backend/mvnw -f …`) |
| `backend/mvnw.cmd` | committed Windows script | ✓ VERIFIED | Tracked; no gate runs it (accepted assumption in plan 01) |
| `backend/.mvn/wrapper/maven-wrapper.properties` | URL + sha256 pin | ✓ VERIFIED | 4 keys, sha256 enforced |
| `.github/workflows/ci-cloudrun.yml` | `./mvnw --batch-mode verify 2>&1` | ✓ VERIFIED | Line 35, ran green on CI |
| `.github/workflows/ci-railway.yml` | same | ✓ VERIFIED | Line 44 (paused workflow, not dispatched by design) |
| `scripts/__tests__/failsafe-binding.test.sh` | `readonly VERIFY_LINE='./mvnw --batch-mode verify` | ✓ VERIFIED | Suite green |
| `backend/Dockerfile` | `FROM eclipse-temurin:21-jdk-alpine AS build` running `./mvnw` | ✓ VERIFIED | Built on CI (scan + deploy) |
| `README.md` | `(cd backend && ./mvnw -B test)` | ✓ VERIFIED | Line 143 |
| `scripts/security-scan.sh` | `backend/mvnw -B -q -f backend/pom.xml dependency:resolve` | ✓ VERIFIED | Line 150 |
| `CLAUDE.md` | `Bash(./mvnw:*)` | ✓ VERIFIED | Line 304 |
| `docs/DB-MIGRATION.md` | `cd backend && ./mvnw spring-boot:run` | ✓ VERIFIED | Lines 110, 625 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `backend/mvnw` | `maven-wrapper.properties` | reads distributionUrl + sha256 relative to the script | ✓ WIRED (proved by the zeroed-digest red-check and the repo-root warm-up on CI) |
| `ci-cloudrun.yml` | `backend/mvnw` | `working-directory: backend`, `./mvnw --batch-mode verify` | ✓ WIRED (CI log) |
| `failsafe-binding.test.sh` | `ci-cloudrun.yml` | `VERIFY_LINE` → `ALLOWED_RUN_BODY` → WF-RUN-BODY | ✓ WIRED (suite green; `wf-maven-test-skip` not inert) |
| `backend/Dockerfile` | `backend/mvnw` | `COPY mvnw`, `COPY .mvn`, `RUN ./mvnw` | ✓ WIRED (CI image build prints 3.9.16) |
| `scripts/security-scan.sh` | `backend/mvnw` | `-x` preflight + warm-up from repo root | ✓ WIRED (CI scan PASSED) |
| `README.md` / `CLAUDE.md` | `backend/.mvn/wrapper/maven-wrapper.properties`, `backend/mvnw` | cited paths | ✓ WIRED (doc-links clean-worktree green) |
| `ci-cloudrun.yml` deploy | all four gate jobs | `needs: [test-backend, test-frontend, test-scripts, security-scan]` | ✓ WIRED (deploy=success after all four) |

### Data-Flow Trace (Level 4)

Not applicable: build/CI/docs phase with no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Wrapper pins Maven independent of PATH | `./mvnw -v` in a clean worktree, empty `MAVEN_USER_HOME`; `mvn -v` | 3.9.16 vs 3.9.9 | ✓ PASS |
| Unit suite through wrapper | `./mvnw -B test` (clean worktree) | 205 tests, 0 failures, BUILD SUCCESS | ✓ PASS |
| sha256 pin fails closed | scratch copy with zeroed `distributionSha256Sum`, `./mvnw -v` | exit 1, `Failed to validate Maven distribution SHA-256` | ✓ PASS |
| Guard green on new pinned text | `bash scripts/__tests__/failsafe-binding.test.sh` | 31 passed, 0 failed | ✓ PASS |
| Docs citations resolve in clean checkout | `doc-links.test.sh` in worktree of HEAD | 7 passed, 0 failed | ✓ PASS |
| CI run of record | `gh run view 49031251387 --json …` | all five jobs success on ecd1c794 | ✓ PASS |

### Probe Execution

Not applicable: no `scripts/*/tests/probe-*.sh` declared or present for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| BLD-01 | 146-01 | Committed wrapper (mvnw executable, mvnw.cmd, properties) pins current 3.9.x | ✓ SATISFIED | SC 1 |
| BLD-02 | 146-01, 146-03 | Both workflows run `./mvnw --batch-mode verify`; guard text updated same commit; suite green | ✓ SATISFIED | SC 2 |
| BLD-03 | 146-01, 146-03 | Docker image builds with `./mvnw`, no floating `maven:3-…` image | ✓ SATISFIED | SC 3 |
| DOC-36 | 146-02 | Docs/scripts/runbooks/READMEs/CLAUDE.md say `./mvnw`, `Bash(./mvnw:*)`; doc-links green clean checkout | ✓ SATISFIED | SC 4 |

No orphaned requirements: REQUIREMENTS.md maps exactly BLD-01, BLD-02, BLD-03, DOC-36 to Phase 146, and every one is claimed by a plan. (Traceability rows still read `Pending`; `phase.complete` flips them.)

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (phase diff, excluding lockfile) | - | TBD/FIXME/XXX/TODO/HACK/placeholder | - | None found |

### Post-CI-sha changes (judged non-material)

The run of record is on `ecd1c794`; HEAD `a48b4fa9` adds the code-review fixes (`5829b415`, `db2c00f9`). Non-planning diff since the CI sha: `backend/Dockerfile` +1 comment line (no instruction change), `README.md` 1-line prerequisites wording (WR-01), `CLAUDE.md` +4 lines (IN-02 allowlist entry, IN-03 cannot-cover item 4), `failsafe-binding.test.sh` -3 lines (unreferenced `VERIFY_CMD` constant; IN-01). None changes a build instruction, workflow, or verdict function, and the verifier re-ran every suite that reads those files at HEAD (failsafe-binding, doc-links in a clean worktree, archive-policy, ci-wiring, identity-scrub): all green. The next push will carry them through CI anyway. Not a gap.

### Human Verification Required

### 1. Sign off the nine judgment-tier prohibitions

**Test:** Read the Prohibitions table above and confirm each verdict.
**Expected:** All nine honored. P03-1 (who pushed/dispatched) rests only on 146-03-SUMMARY.md and your own recollection.
**Why human:** Judgment-tier prohibitions have no wired enforcement and must not be silently absorbed into `passed` (ADR-550 D4).

### Gaps Summary

No gaps. The four roadmap success criteria and all 23 plan truths hold in the codebase, proved by direct runs (the wrapper version under an empty `MAVEN_USER_HOME`, the unit suite, a red-check of the sha256 pin, the guard, doc-links in a clean worktree) and by the green Cloud Run CI/CD run 49031251387 on the pushed sha. The status is `human_needed` only because of the judgment-tier prohibition sign-off.

Phase-close notes (outside this report's scope): the user memory note "No Maven wrapper — use `mvn` directly" in `MEMORY.md` still needs its planned by-hand correction, and IN-03 (`backend/.mvn/maven.config`) is a recorded named residual, not a gap.

---

_Verified: 2026-12-12T22:18:31Z_
_Verifier: Claude (gsd-verifier)_
