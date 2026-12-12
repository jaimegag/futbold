---
phase: 146-maven-wrapper
plan: 01
subsystem: infra
tags: [maven-wrapper, ci, docker, github-actions, failsafe-binding]
status: complete

requires: []
provides:
  - Committed script-only Maven wrapper pinned to Maven 3.9.16 by URL and sha256
  - Both deploy workflows' test-backend job run ./mvnw
  - TEST-08 guard pinned to the wrapper command in the same commit as the workflows
  - backend image builds with ./mvnw on eclipse-temurin:21-jdk-alpine, no Maven image left
affects: [146-02 docs and scripts sweep, 146-03 CI proof]

actuals:
  tokens: 5300
  tasks: 3
  commits: 3
plan_head_before: d1b047cb7a7dcddf131c81f4210d17f5bea26f83
plan_head_after: 21d8d197cdd18126d8d064b7522ae9fc29713fc6

tech-stack:
  added: [maven-wrapper 3.3.4 (only-script), Apache Maven 3.9.16 (via wrapper)]
  patterns: [sha256-pinned third-party download, mirroring security-scan.sh's trivy pin]

key-files:
  created:
    - backend/mvnw
    - backend/mvnw.cmd
    - backend/.mvn/wrapper/maven-wrapper.properties
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/failsafe-binding.test.sh
    - backend/Dockerfile

key-decisions:
  - "Maven 3.9.16 used: it was still the newest 3.9.x on Maven Central (metadata lastUpdated 20261210160356), so no substitution"
  - "No apk add needed: eclipse-temurin:21-jdk-alpine's busybox supplies wget, unzip and sha256sum for the script-only mvnw"
  - "No .gitattributes added: the committed mvnw blob has 0 CR bytes"

requirements-completed: [BLD-01, BLD-02, BLD-03]
---

# Phase 146 Plan 01: Maven wrapper pinned to 3.9.16 Summary

One sha256-pinned Maven 3.9.16 now builds the backend on a developer machine, in both deploy workflows' `test-backend` job (with the guard's pinned text updated in the same commit), and in the backend Docker image.

## Commits

| Task | Commit | Message |
|------|--------|---------|
| 1 | `5e100d58` | build(146-01): add Maven wrapper pinned to 3.9.16 with sha256 |
| 2 | `b7d1a029` | ci(146-01): run ./mvnw in both deploy workflows and repin the guard's command text |
| 3 | `21d8d197` | build(146-01): build the backend image with ./mvnw on eclipse-temurin JDK |

## Task 1: wrapper (D-01, D-02, D-03)

- Version: 3.9.16 (newest 3.9 on Central), no substitution.
- Digest: `apache-maven-3.9.16-bin.zip` (9,395,475 bytes). Its sha512 `ed41650d...54af3` matched both the `.sha512` at repo.maven.apache.org and the one at downloads.apache.org. The sha256 computed from those verified bytes is `5af3b743dd8b876b5c45da33b676251e5f1687712644abb4ee519ca56e1d89ce`, equal to the value the plan predicted. It is written to `distributionSha256Sum`.
- Generated with the system Maven once: `org.apache.maven.plugins:maven-wrapper-plugin:3.3.4:wrapper -B -N -Dmaven=3.9.16 -Dtype=only-script -DdistributionSha256Sum=...`. The plugin wrote all four properties itself (`wrapperVersion=3.3.4`, `distributionType=only-script`, the Central `distributionUrl`, the sha256). No jar and no mvnwDebug scripts.
- Proofs:
  - System Maven: `Apache Maven 3.9.9 (8e8579a9...)`. Wrapper from `backend/` with a fresh `MAVEN_USER_HOME`: `Apache Maven 3.9.16 (2bdd9fdd...)`.
  - Copy with a zeroed digest (temp dir, committed file untouched): `Error: Failed to validate Maven distribution SHA-256, your Maven distribution might be compromised.` The pin is enforced. Nothing committed for the red-check.
  - `cd backend && ./mvnw -B test`: 205 tests, 0 failures, BUILD SUCCESS.
  - Throwaway worktree of the commit: `./mvnw -v` printed `Apache Maven 3.9.16`. The worktree was removed.
  - `git ls-files --format='%(objectmode) %(path)'`: `100755 backend/mvnw`, `100644 backend/mvnw.cmd`, `100644 backend/.mvn/wrapper/maven-wrapper.properties`. No `maven-wrapper.jar` tracked. `git cat-file -p HEAD:backend/mvnw | grep -c $'\r'` prints 0.

## Task 2: workflows and guard (BLD-02)

- One commit; numstat is exactly `1 1 ci-cloudrun.yml`, `1 1 ci-railway.yml`, `3 3 failsafe-binding.test.sh`.
- The suite ran green before the commit: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`, `BYPASS_CORPUS carries 26 id(s)`, `HEALTHY_CORPUS carries 16 id(s)`, and `an inert id would be named here: none` for both corpora.
- `grep -cw mvn`: 0 in both workflows, 1 in the guard (the line-8 header, left as historical narrative). No CR bytes in any of the three files. No verdict function or corpus id touched.

## Task 3: Dockerfile (BLD-03, D-04, D-05)

- Build stage is now `FROM eclipse-temurin:21-jdk-alpine AS build`, copying `mvnw` and `.mvn` first, then `RUN ./mvnw --version` (own cached layer), `COPY pom.xml`, `RUN ./mvnw dependency:go-offline -q`, `COPY src`, `RUN ./mvnw package -DskipTests -q`. The runtime stage (including the brotli-libs line) is byte-identical. No digest pins.
- Real `docker build --pull --no-cache --progress=plain` succeeded. Build log line: `#13 1.272 Apache Maven 3.9.16 (2bdd9fddda4b155ebf8000e807eb73fd829a51d5)`. No `apk add` was needed.
- Runtime image holds `/app/app.jar` (128,237,967 bytes, non-empty). The throwaway tag `futbold-146-wrapper-check` was removed.

## Deviations from Plan

**1. [Docker precondition] Docker Desktop was not running at the start of Task 3.** `docker info` failed, so I ran `open -a Docker`, which the plan's precondition text allows ("start it or halt"). `docker info` succeeded within about 10 seconds, so there was no halt.

**2. [Acceptance criterion, not a defect] `grep -cw 'mvn' backend/Dockerfile == 0` cannot hold.** The plan's own prescribed line `COPY .mvn .mvn` makes `grep -w` count 1, because `.` is a non-word character. The line is the `.mvn` directory, not a Maven invocation. Every substantive criterion holds: no `maven:3` image, no `mvn` command, no `@sha256`.

No other deviations. No Rule 1 to 4 fixes were needed.

## Known Stubs

None.

## Threat Flags

None. The new download surface (Maven distribution) is T-146-01, mitigated by the sha256 pin.

## Notes for follow-on plans

- Plan 146-03's CI run is the first time `./mvnw` runs on `ubuntu-latest` and the `security-scan` job's image build exercises the new Dockerfile on a cold runner.
- STATE.md carries an uncommitted orchestrator edit; this plan left it unstaged.

## Self-Check: PASSED

- FOUND: backend/mvnw (100755), backend/mvnw.cmd, backend/.mvn/wrapper/maven-wrapper.properties, backend/Dockerfile
- FOUND commits in HEAD ancestry: 5e100d58, b7d1a029, 21d8d197
