---
phase: 146-maven-wrapper
verified: 2026-12-17T04:14:47Z
status: passed
score: 4/4 roadmap success criteria verified (plus 23/23 plan must-have truths; 9/9 judgment-tier prohibitions resolved in 146-UAT.md)
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .planning/milestones/v6.6-phases/146-maven-wrapper/146-01-PLAN.md
  - .planning/milestones/v6.6-phases/146-maven-wrapper/146-01-SUMMARY.md
  - .planning/milestones/v6.6-phases/146-maven-wrapper/146-02-PLAN.md
  - .planning/milestones/v6.6-phases/146-maven-wrapper/146-02-SUMMARY.md
  - .planning/milestones/v6.6-phases/146-maven-wrapper/146-03-PLAN.md
  - .planning/milestones/v6.6-phases/146-maven-wrapper/146-03-SUMMARY.md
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
covered_digest: "v4:sha256:b7162a7a63a0e4218ad48b824dc544e90d5c4c66e643ccdf6c76f12dcb466893"
covered_files_note: "Round 4: re-verified at HEAD 4eb0c074 after quick task 261216-vov commits 73dbc138 (frontend/package-lock.json, vite 7.3.7 to 7.3.8) and 43c698bb (backend/Dockerfile, one runtime-stage comment line) changed two covered files after report commit 78aa15f8; the other 22 covered files are byte-identical to 78aa15f8; same file list, digest recomputed with verification.fingerprint. Round 3: re-verified at HEAD 63f08d10 after commit 63f08d10 changed CLAUDE.md (an unrelated GSD-setup subsection, \"A plan finished after a checkpoint still needs its completion fields\"); same file list. Previous round: re-verified at HEAD 7be68ac4, not re-fingerprinted, after Phase 147 commits 25b3d99b, 94f0523a and 09c69112 changed CLAUDE.md, backend/README.md and docs/CLOUDFLARE-R2-SETUP.md after the digest written by 8650290f. No .planning/REQUIREMENTS.md, ROADMAP.md or STATE.md. Paths repointed to .planning/milestones/v6.6-phases/ after the v6.6 archive move and re-fingerprinted; every covered file is byte-identical to its state at the commit that wrote the previous digest."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed (read `stale` from verification.status after 73dbc138 and 43c698bb, quick task 261216-vov, edited frontend/package-lock.json and backend/Dockerfile)
  previous_score: 4/4
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  history:
    - round: 2026-12-17T04:14:47Z at HEAD 4eb0c074
      trigger: "quick task 261216-vov: 73dbc138 bumped vite 7.3.7 to 7.3.8 in frontend/package-lock.json (4 lines); 43c698bb added one CVE-2026-119586 comment line to backend/Dockerfile's runtime stage (RUN line unchanged)"
      previous_status: passed (read `stale` after those two commits)
      previous_score: 4/4
      result: passed 4/4, no regressions
    - round: 2026-12-17T03:45:30Z at HEAD 63f08d10 (report commit 78aa15f8)
      trigger: "63f08d10 added a 17-line GSD-setup subsection to CLAUDE.md (lines 469-484); no Maven line touched"
      result: passed 4/4, no regressions
    - round: 2026-12-17T03:25:11Z at HEAD 7be68ac4 (report commit 8776f9b1)
      trigger: "Phase 147 commits 25b3d99b, 94f0523a, 09c69112 edited CLAUDE.md, backend/README.md, docs/CLOUDFLARE-R2-SETUP.md"
      previous_status: passed (read `stale` from verification.status; the report body said human_needed for the prohibition sign-off, which 146-UAT.md then passed)
      previous_score: 4/4
      result: passed 4/4, no regressions
    - round: 2026-12-12 (report commit 8650290f)
      trigger: initial verification
      result: passed 4/4 (prohibition sign-off later passed in 146-UAT.md)
---

# Phase 146: Maven Wrapper Verification Report

**Phase Goal:** The backend builds with one pinned Maven 3.9.x everywhere it is built (a developer's machine, both deploy workflows' `test-backend` job and the backend Docker image), so a new Maven on a runner image or a floating image tag can no longer change the build silently, and the docs tell a reader to run `./mvnw`.
**Verified:** 2026-12-17T04:14:47Z, against HEAD `4eb0c074`
**Status:** passed
**Re-verification:** Yes, fourth round. The previous report (commit `78aa15f8`, against HEAD `63f08d10`) read `stale` because quick task 261216-vov (commits `73dbc138`, `43c698bb`) edited the covered `frontend/package-lock.json` and `backend/Dockerfile`. This run re-checks the success criteria resting on those two files at current HEAD `4eb0c074` and the rest statically.

## Why this re-verification (round 4, HEAD `4eb0c074`)

Of the 24 covered files, 22 are byte-identical to the previous round's report commit `78aa15f8` (`git diff --quiet 78aa15f8 HEAD -- <file>` per file). The two that changed, both in quick task 261216-vov (v6.6 close step 0 security-scan fixes):

| File | Commit | What changed | Bearing on Phase 146 |
|------|--------|--------------|----------------------|
| `frontend/package-lock.json` | `73dbc138` | vite `7.3.7` to `7.3.8`: the root `devDependencies` range and the `node_modules/vite` entry's `version`, `resolved` and `integrity` (4 lines) | None: Phase 146 relied on this file only for the `cross-spawn` 7.0.6 to 7.1.2 fix (`4e881598`, T-146-SC); `node_modules/cross-spawn` still reads `7.1.2` with its registry `resolved` URL and sha512 `integrity`. The lockfile stays coherent: the root range, `package.json` and the resolved entry all read `^7.3.8`/`7.3.8` |
| `backend/Dockerfile` | `43c698bb` | One comment line added in the runtime stage (CVE-2026-119586, sqlite-libs 3.54.1-r1 not yet published; triaged in `.trivyignore.yaml`) | None: the build stage (lines 1-10) is byte-identical, and the runtime `RUN apk upgrade --no-cache brotli-libs busybox busybox-binsh ssl_client libcrypto3 libssl3 openssl sqlite-libs` line is unchanged |

The other files those commits touched (`frontend/package.json`, `.trivyignore.yaml`, `.planning/STATE.md`, the quick task's PLAN and SUMMARY) are not covered.

Fresh checks at HEAD `4eb0c074` (static only; no image rebuilt and no `./mvnw verify` run, since no backend Java or pom changed and the quick task's posture scan built both images at `43c698bb` and printed `SECURITY SCAN: PASSED`, per `.planning/milestones/quick/261216-vov-SUMMARY.md`):

| Check | Result |
|-------|--------|
| `backend/Dockerfile` build stage | `FROM eclipse-temurin:21-jdk-alpine AS build`, `COPY mvnw ./`, `COPY .mvn .mvn`, `RUN ./mvnw --version`, `RUN ./mvnw dependency:go-offline -q`, `RUN ./mvnw package -DskipTests -q`; runtime `FROM eclipse-temurin:21-jre-alpine` (BLD-03) |
| Floating-maven `git grep -nE 'maven:3\|maven:[0-9]\|image: *maven' -- ':!.planning'` | no hits (exit 1) |
| Runtime-stage apk upgrade line | intact, identical package list to round 3 |
| `frontend/Dockerfile` | byte-identical to `78aa15f8` (`node:24-alpine` build with `npm ci`, `nginx:alpine` runtime with its apk upgrade line) |
| `frontend/package-lock.json` | `cross-spawn` `7.1.2`; vite `7.3.8` matching `package.json` `^7.3.8` |
| `cd backend && ./mvnw -B -q --version` | `3.9.16` |
| `git ls-files -s` on wrapper files | `100755 backend/mvnw`, `100644 backend/mvnw.cmd`, `100644 backend/.mvn/wrapper/maven-wrapper.properties` |
| Workflow lines | `ci-cloudrun.yml:35`, `ci-railway.yml:44` and `failsafe-binding.test.sh:147` `VERIFY_LINE`: `./mvnw --batch-mode verify 2>&1 \| tee "${RUNNER_TEMP}/backend-tests.log"` |
| `gh run list --workflow ci-cloudrun.yml` | `49158445577` and `49031251387` still `success` (no newer run) |
| Debt markers (`TBD\|FIXME\|XXX`) in `backend/Dockerfile` | none |

Verdict for this round: all four success criteria (BLD-01, BLD-02, BLD-03, DOC-36) and the plan truths still hold; no regression. Rounds 2 and 3 evidence stands for everything not re-run, since every file it rests on is byte-identical or changed only as described above.

## Round 3 history (HEAD `63f08d10`)

Of the 24 covered files, 23 are byte-identical to the previous round's base `8776f9b1` (`git diff --quiet 8776f9b1 HEAD -- <file>` per file). The one that changed:

| File | Commit | What changed | Bearing on Phase 146 |
|------|--------|--------------|----------------------|
| `CLAUDE.md` | `63f08d10` | 17 added lines, no deletions: new subsection "A plan finished after a checkpoint still needs its completion fields" under "Claude Code / GSD Setup" (lines 469-484) | None: the diff adds no `mvn` invocation and removes no `./mvnw` one. The Maven lines sit above the insertion and kept their line numbers: 102-114 (`./mvnw -B test`, `./mvnw --batch-mode verify`, wrapper and pin citation), 150 (cannot-cover item 1, `./mvnw verify`), 162 (cannot-cover item 4, `backend/.mvn/maven.config`), 253 (`backend/mvnw`, no system Maven), 304 (`Bash(./mvnw:*)`, `Bash(backend/mvnw:*)`), 306 |

Fresh checks at HEAD `63f08d10` (static, plus the two cheap script suites; `./mvnw verify` and the unit suite were not re-run because no backend file changed):

| Check | Result |
|-------|--------|
| `cd backend && ./mvnw -B -q --version` | `3.9.16` |
| `git ls-files -s` on wrapper files | `100755 backend/mvnw`, `100644 backend/mvnw.cmd`, `100644 backend/.mvn/wrapper/maven-wrapper.properties`; `backend/.mvn` tracks only the properties file, no `maven.config` exists on disk or in git (so cannot-cover item 4 is still a recorded possibility, not a present file) |
| `maven-wrapper.properties` | `wrapperVersion=3.3.4`, `distributionType=only-script`, Central URL for 3.9.16, `distributionSha256Sum=5af3b743…89ce` |
| Workflow lines | `ci-cloudrun.yml:35`, `ci-railway.yml:44`: `./mvnw --batch-mode verify 2>&1 \| tee …`; `failsafe-binding.test.sh:147` `VERIFY_LINE` identical |
| `backend/Dockerfile` | `FROM eclipse-temurin:21-jdk-alpine AS build`, `RUN ./mvnw --version / dependency:go-offline / package`, runtime `eclipse-temurin:21-jre-alpine`; floating-maven `git grep` exit 1 (no hits) |
| PCRE `mvn` sweep (outside `.planning` and the wrapper scripts) | the same five historical non-invocation lines as before (`backend/pom.xml:200`, `scripts/__tests__/README.md:79`, `ci-classify-backend-failure.test.sh:60`, `failsafe-binding.test.sh:8`, `ci-classify-backend-failure.sh:61`) |
| `doc-links.test.sh`, throwaway worktree of HEAD | `Results: 7 passed, 0 failed`, `=== DOC-LINKS PASSED ===` |
| `failsafe-binding.test.sh`, same worktree | `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===` |
| `gh run list --workflow ci-cloudrun.yml` | `49158445577` and `49031251387` still `success` (no newer run) |
| Debt markers (`TBD\|FIXME\|XXX`) in `CLAUDE.md` | none |

Verdict for this round: all four success criteria (BLD-01, BLD-02, BLD-03, DOC-36) and the plan truths below still hold; no regression. The round-2 evidence below stands for everything this round did not re-run (217-test unit suite, empty-`MAVEN_USER_HOME` download, sha256 red-check), since every file it rests on is byte-identical.

## Round 2 history (HEAD `7be68ac4`)


Of the 24 covered files, 21 are byte-identical to the previous verification's base `8650290f` (`git diff --quiet 8650290f HEAD -- <file>`). Three changed, all in Phase 147:

| File | Commits | What changed | Bearing on Phase 146 |
|------|---------|--------------|----------------------|
| `CLAUDE.md` | `09c69112` | Authentication "Password config" bullet reworded (no `{noop}`, bcrypt at startup) | None: no Maven line touched; lines 102-114, 150, 253, 304 still say `./mvnw` / `backend/mvnw` |
| `backend/README.md` | `25b3d99b`, `09c69112` | `APP_TEAM_*` rows deleted, password rows reworded | None: line 10 still `cd backend && ./mvnw spring-boot:run` |
| `docs/CLOUDFLARE-R2-SETUP.md` | `25b3d99b`, `94f0523a` | R2Properties citation added, two troubleshooting rows corrected | None: line 101 still `./mvnw spring-boot:run` |

None of the three diffs adds a `mvn` invocation or removes a `./mvnw` one (diffs read in full). Every success criterion was still re-checked from scratch below.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence (all gathered at HEAD `7be68ac4` on 2026-12-17) |
|---|-------|--------|----------|
| 1 | From `backend/` in a fresh checkout, `./mvnw -v` reports the 3.9.x patch in `maven-wrapper.properties` whatever `mvn` is on PATH; `./mvnw -B test` runs the unit suite; `mvnw` is 100755 in git and `mvnw.cmd` is committed (BLD-01) | ✓ VERIFIED | Throwaway worktree of HEAD with an empty `MAVEN_USER_HOME`: `./mvnw -v` downloaded and printed `Apache Maven 3.9.16 (2bdd9fdd…)`, while `mvn -v` on PATH prints `Apache Maven 3.9.9`. `./mvnw -B test` in the same worktree: `Tests run: 217, Failures: 0, Errors: 0, Skipped: 0`, `BUILD SUCCESS` (217 vs 205 at the first verification: Phases 147/148 added unit tests). `git ls-files --format`: `100755 backend/mvnw`, `100644 backend/mvnw.cmd`, `100644 backend/.mvn/wrapper/maven-wrapper.properties`; no `maven-wrapper.jar` tracked. Properties: `wrapperVersion=3.3.4`, `distributionType=only-script`, Central URL for 3.9.16, `distributionSha256Sum=5af3b743…89ce`. |
| 2 | Both workflows run `./mvnw --batch-mode verify` in `test-backend`; the same commit changes the pinned guard text and the suite is green; a Cloud Run CI/CD run on the pushed commit is green through `test-backend` (BLD-02) | ✓ VERIFIED | `ci-cloudrun.yml:35` and `ci-railway.yml:44`: `./mvnw --batch-mode verify 2>&1 \| tee "${RUNNER_TEMP}/backend-tests.log"` under `set -o pipefail`; both files unchanged since the first verification. `failsafe-binding.test.sh:147` `readonly VERIFY_LINE='./mvnw --batch-mode verify 2>&1 …'`. Same-commit change (`b7d1a029`) is history, unchanged (the first verification's numstat evidence stands). Guard re-run now (yq at `/opt/homebrew/bin/yq`): `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`, `an inert id would be named here: none` for both corpora. `gh run list --workflow ci-cloudrun.yml`: run `49031251387` on `ecd1c794` `success` (run of record), and a later run `49158445577` on `5c7bf7fe` (2026-12-13) also `success`. |
| 3 | `docker build` of `backend/` succeeds with its build stage running `./mvnw`, and `backend/Dockerfile` names no floating `maven:3-…` image (BLD-03) | ✓ VERIFIED | `backend/Dockerfile` (build stage unchanged since first verification; round 4: `43c698bb` added one runtime-stage comment line only): `FROM eclipse-temurin:21-jdk-alpine AS build`, `COPY mvnw ./`, `RUN ./mvnw --version`, `RUN ./mvnw dependency:go-offline -q`, `RUN ./mvnw package -DskipTests -q`; runtime `FROM eclipse-temurin:21-jre-alpine`. `git grep -nE 'maven:3\|maven:[0-9]\|image: *maven' -- ':!.planning'`: no hits (exit 1). Build proof is the CI image builds: run 49031251387's security-scan and deploy jobs built it (first verification cites `Apache Maven 3.9.16` in the image build log), and run 49158445577 succeeded on a later commit with the same Dockerfile. Local `docker build` not re-run (build stage byte-identical; no deploy-class actions in this run). Round 4: the quick task 261216-vov posture scan built the image at `43c698bb` and passed. |
| 4 | Every doc, script, runbook, README and CLAUDE.md line that told a reader to run `mvn` says `./mvnw`; CLAUDE.md's allowlist lists `Bash(./mvnw:*)`; `doc-links.test.sh` green in a clean checkout (DOC-36) | ✓ VERIFIED | PCRE sweep `git grep -nP '(?<![.\w/\-])mvn(?![\w])' -- ':!.planning' ':!backend/mvnw' ':!backend/mvnw.cmd'` returns exactly five lines, none an instruction: `scripts/ci-classify-backend-failure.sh:61` and `scripts/__tests__/ci-classify-backend-failure.test.sh:60` (provenance of a captured log), `scripts/__tests__/README.md:79` (same capture), `scripts/__tests__/failsafe-binding.test.sh:8` (history header), `backend/pom.xml:200` (Phase 84 history comment). These are the known non-invocation hits (D-08 kept historical records as written). Instructions say `./mvnw`: `README.md:49,111,143,144`, `backend/README.md:10`, `docs/DB-MIGRATION.md:110,625`, `docs/CLOUDFLARE-R2-SETUP.md:101`, `scripts/seed-demo.sh:113`, `scripts/security-scan.sh:147-151`, `CLAUDE.md:102-114,150,253`. `CLAUDE.md:304` lists `Bash(./mvnw:*)`, `Bash(backend/mvnw:*)`. `doc-links.test.sh` in a throwaway worktree of HEAD: `Results: 7 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. |

**Score:** 4/4 roadmap truths verified (0 present-but-behavior-unverified)

### Plan must-have truths (regression check)

All 23 plan truths verified in the previous report were re-checked for regression. Every artifact they rest on is byte-identical to `8650290f` except the three docs above, whose diffs touch no truth's evidence.

| Plan | Truth (abridged) | Status | Evidence at HEAD |
|------|------------------|--------|------------------|
| 01 | D-01 wrapper 3.9.16 vs PATH 3.9.9 | ✓ | SC 1 |
| 01 | D-02 100755, no jar, only-script | ✓ | SC 1 |
| 01 | D-03 sha256 pin enforced | ✓ | Re-run red-check: scratch worktree copy with zeroed `distributionSha256Sum` and an empty `MAVEN_USER_HOME` exited 1, `Failed to validate Maven distribution SHA-256` |
| 01 | BLD-01/02/03, D-04, D-05 | ✓ | SC 1-3; files unchanged |
| 01 | No inert corpus id; VERIFY_LINE equals workflow lines | ✓ | Guard output above |
| 02 | D-06, D-07, D-09, D-10, D-11, DOC-36 | ✓ | SC 4; Java comment files unchanged, both classes ran in the 217-test pass |
| 02 | D-08 no historical file touched | ✓ | Unchanged history; sweep hits are those historical lines |
| 03 | Pre-push suites, pushed sha, CI conclusions, security-scan 3.9.16 + PASSED, interrupted-run handled by fixes | ✓ | History, unchanged; run 49031251387 still `success` |

### Prohibitions (judgment tier)

The nine judgment-tier prohibitions (P01-1..3, P02-1..3, P03-1..3 in 146-01/02/03-PLAN.md) were flagged for human sign-off by the previous report and **resolved by the operator in `146-UAT.md` test 1 (`result: pass`, 2026-12-13)**. They are not reopened. Regression check on the repo-observable ones: P01-1 the sha256 pin and Central URL are present and fail closed (red-check above); P01-2 `failsafe-binding.test.sh` is byte-identical to the first verification and its corpora report no inert id; P02-2 both `security-scan.sh` warm-up branches still call `could_not_run`; P03-3 `local/146` remains untracked.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/mvnw` | only-script wrapper 3.3.4, 100755 | ✓ VERIFIED | Executes; downloaded 3.9.16 in a clean worktree |
| `backend/mvnw.cmd` | committed Windows script | ✓ VERIFIED | Tracked 100644 |
| `backend/.mvn/wrapper/maven-wrapper.properties` | URL + sha256 pin | ✓ VERIFIED | 4 keys, pin enforced |
| `.github/workflows/ci-cloudrun.yml` | `./mvnw --batch-mode verify 2>&1` | ✓ VERIFIED | Line 35 |
| `.github/workflows/ci-railway.yml` | same | ✓ VERIFIED | Line 44 (paused workflow) |
| `scripts/__tests__/failsafe-binding.test.sh` | `VERIFY_LINE='./mvnw --batch-mode verify …'` | ✓ VERIFIED | Line 147; suite 31/0 |
| `backend/Dockerfile` | JDK build stage running `./mvnw` | ✓ VERIFIED | Lines 1-10 |
| `README.md` | `(cd backend && ./mvnw -B test)` | ✓ VERIFIED | Line 143 |
| `scripts/security-scan.sh` | `backend/mvnw -B -q -f backend/pom.xml dependency:resolve` | ✓ VERIFIED | Line 150 |
| `CLAUDE.md` | `Bash(./mvnw:*)` | ✓ VERIFIED | Line 304 |
| `docs/DB-MIGRATION.md` | `cd backend && ./mvnw spring-boot:run` | ✓ VERIFIED | Lines 110, 625 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `backend/mvnw` | `maven-wrapper.properties` | reads distributionUrl + sha256 beside the script | ✓ WIRED (zeroed-digest red-check fails; real digest downloads 3.9.16) |
| `ci-cloudrun.yml` / `ci-railway.yml` | `backend/mvnw` | `working-directory: backend`, `./mvnw --batch-mode verify` | ✓ WIRED (CI runs 49031251387, 49158445577 green) |
| `failsafe-binding.test.sh` | both workflows | `VERIFY_LINE` → WF-RUN-BODY | ✓ WIRED (suite green; `wf-maven-test-skip` anchor on `./mvnw` not inert) |
| `backend/Dockerfile` | `backend/mvnw` | `COPY mvnw`, `COPY .mvn`, `RUN ./mvnw` | ✓ WIRED (CI image builds) |
| `scripts/security-scan.sh` | `backend/mvnw` | `-x` preflight + warm-up | ✓ WIRED |
| `README.md` / `CLAUDE.md` | `backend/mvnw`, `maven-wrapper.properties` | cited paths | ✓ WIRED (doc-links clean worktree 7/0) |

### Data-Flow Trace (Level 4)

Not applicable: build/CI/docs phase with no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Wrapper pins Maven independent of PATH | clean worktree, empty `MAVEN_USER_HOME`: `./mvnw -v`; `mvn -v` | 3.9.16 vs 3.9.9 | ✓ PASS |
| Wrapper version in the main tree | `cd backend && ./mvnw -B -q --version` | `3.9.16` | ✓ PASS |
| Unit suite through wrapper | `./mvnw -B test` in clean worktree | 217 tests, 0 failures, BUILD SUCCESS | ✓ PASS |
| sha256 pin fails closed | zeroed digest in scratch worktree, `./mvnw -v` | exit 1, SHA-256 validation error | ✓ PASS |
| Guard green | `bash scripts/__tests__/failsafe-binding.test.sh` | 31 passed, 0 failed | ✓ PASS |
| Doc citations resolve in a clean checkout | `doc-links.test.sh` in worktree of HEAD | 7 passed, 0 failed | ✓ PASS |
| CI runs on main | `gh run list --workflow ci-cloudrun.yml --limit 5` | 49031251387 and 49158445577 `success` | ✓ PASS |

### Probe Execution

Not applicable: no `scripts/*/tests/probe-*.sh` declared or present for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| BLD-01 | 146-01 | Committed wrapper pins current 3.9.x | ✓ SATISFIED | SC 1 |
| BLD-02 | 146-01, 146-03 | Both workflows `./mvnw --batch-mode verify`; guard text same commit; suite green | ✓ SATISFIED | SC 2 |
| BLD-03 | 146-01, 146-03 | Docker image builds with `./mvnw`, no floating `maven:3-…` | ✓ SATISFIED | SC 3 |
| DOC-36 | 146-02 | Docs say `./mvnw`, `Bash(./mvnw:*)`, doc-links green in clean checkout | ✓ SATISFIED | SC 4 |

No orphaned requirements: REQUIREMENTS.md maps exactly BLD-01, BLD-02, BLD-03, DOC-36 to Phase 146 (traceability rows read `Complete`).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (three re-edited docs) | - | TBD/FIXME/XXX | - | None found |
| `backend/Dockerfile` (round 4) | - | TBD/FIXME/XXX | - | None found |

The previous scan of the phase diff found no markers either; no other covered file changed.

### Human Verification Required

None. The only human item the previous report raised (the nine-prohibition sign-off) was passed in `146-UAT.md`. Nothing new needs a human.

### Gaps Summary

Round 4 (HEAD `4eb0c074`): no gaps, no defect found; quick task 261216-vov changed the vite lockfile entry and added one runtime-stage comment to `backend/Dockerfile`, leaving the wrapper-driven build stage, the apk upgrade line and the `cross-spawn` fix in place.

Round 3 (HEAD `63f08d10`): no gaps, no defect found; the only change since round 2 is an unrelated GSD-setup subsection in `CLAUDE.md` that leaves every Maven claim, including cannot-cover item 4, in place.

Round 2: no gaps, no defect found. All four roadmap success criteria and the plan truths hold at HEAD `7be68ac4`, proved by fresh runs (wrapper version from an empty `MAVEN_USER_HOME`, the 217-test unit suite, a sha256 red-check, the guard, doc-links in a clean worktree) and by the green Cloud Run CI/CD runs. Phase 147's edits to the three covered docs changed authentication and R2 wording only and left every `./mvnw` instruction in place.

---

_Verified: 2026-12-17T04:14:47Z (round 4; round 3 at 2026-12-17T03:45:30Z, round 2 at 2026-12-17T03:25:11Z)_
_Verifier: Claude (gsd-verifier)_
