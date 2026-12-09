---
created: 2026-12-09T16:56:34.192Z
title: Bind backend config to @ConfigurationProperties and add the Maven wrapper
area: backend
severity: minor
files:
  - backend/src/main/java/com/futbold/storage/StorageConfig.java:25-38
  - backend/src/main/java/com/futbold/config/SecurityConfig.java:31-44
  - backend/src/main/java/com/futbold/config/WebConfig.java:14-18
  - backend/src/main/resources/application.yml:36-46
  - backend/src/main/resources/application-prod.yml
  - backend/src/test/java/com/futbold/storage/StorageConfigTest.java
  - backend/Dockerfile:1-6
  - .github/workflows/ci-cloudrun.yml:35
  - .github/workflows/ci-railway.yml:44
  - scripts/__tests__/failsafe-binding.test.sh:141,150,1800
---

## Problem

Found on 2026-12-09 while aligning the global `spring-boot-baseline` skill with this repo. No
planning record shows either choice below was ever decided. Both were defaults nobody revisited.
The user wants them done as a new milestone.

**1. Config is read with scattered `@Value`, and some yml keys are dead.**
- `StorageConfig` reads the raw env names `${R2_ACCOUNT_ID:}` … `${R2_PUBLIC_URL:}` with five
  `@Value` fields. Meanwhile `application.yml` and `application-prod.yml` both define
  `app.r2.account-id: ${R2_ACCOUNT_ID…}` and its four siblings, which nothing reads. A reader of
  the yml would believe those keys configure R2. They don't.
- `app.team.name` / `app.team.logo-url` in `application.yml` are read by no Java code. The
  frontend uses `VITE_TEAM_NAME` instead.
- `SecurityConfig` has five loose `@Value` fields: `manager.*`, `viewer.*`, `app.allowed-origin`.
  `WebConfig` has `app.upload.dir` via `@Value` plus an `@Autowired` field.

**2. No Maven wrapper, so three Maven versions float independently.** Local is whatever is on
PATH (SDKMAN 3.9.9 today). CI is whatever `ubuntu-latest` ships, used by both workflows' `test-backend`
step. Docker uses the floating `maven:3-eclipse-temurin-21-alpine` tag. When Maven 4 reaches
runner images, CI and local can diverge silently. The wrapper was assumed in the v1.0 plans
(`./mvnw`) and found absent. It was never added.

## Solution

**Part 1: `@ConfigurationProperties` records.**
- `R2Properties` record bound to `app.r2`. This makes the existing yml keys live, and the env
  var names stay the same because the yml already maps `${R2_ACCOUNT_ID:}` etc. Move the
  all-five-or-none check (currently `afterSingletonsInstantiated`, D-02 fail-fast) into the
  record or a validator, and keep the same error message.
- Properties records for `manager` / `viewer` / `app.allowed-origin`, consumed by `SecurityConfig`.
  Optionally an `app.upload` record for `WebConfig` / `StorageConfig`. Swap `WebConfig`'s
  `@Autowired` field to constructor injection while there.
- Delete `app.team.*` from `application.yml`. First grep `frontend/`, `docs/` and the scripts for
  `APP_TEAM_NAME` / `APP_TEAM_LOGO_URL` and drop any doc mentions with it.
- `StorageConfigTest` sets `R2_ACCOUNT_ID=…` directly through `ApplicationContextRunner`, which
  doesn't load the yml. Switch it to `app.r2.account-id=…` etc., and add
  `@EnableConfigurationProperties`/the record to the runner.
- `ViewerAuthorizationTest`'s `@TestPropertySource` keys (`manager.username`, …) should keep
  working unchanged. Verify it.
- Gate: `mvn -B test` and `mvn -B verify` (Docker). Deploy-time check: Cloud Run still gets R2
  (photo upload works) and manager login still works.

**Part 2: the Maven wrapper.**
- From `backend/`, run `mvn wrapper:wrapper -Dmaven=3.9.x` (pick the current 3.9 patch). Commit
  `mvnw`, `mvnw.cmd` and `.mvn/wrapper/maven-wrapper.properties`. Make sure `mvnw` is executable
  in git (`git update-index --chmod=+x`).
- Both workflows: `mvn --batch-mode verify` → `./mvnw --batch-mode verify`.
  `failsafe-binding.test.sh` pins that exact text (`VERIFY_CMD`, `VERIFY_LINE`, and the
  `wf-maven-test-skip` corpus row), so update those in the same commit. The suite must stay green.
- `backend/Dockerfile`: either build with `./mvnw` (copy `.mvn/` + `mvnw`) or at least pin the
  image to a `maven:3.9.x-…` tag that matches the wrapper.
- Repoint docs, scripts and runbooks that say `mvn` (about 15 references across workflows,
  `scripts/`, `docs/`, the READMEs). Also update `CLAUDE.md` (Testing & Verification commands, and
  the executor allowlist: add `Bash(./mvnw:*)`) and the user memory note "No Maven wrapper — use
  `mvn` directly".
- Run `bash scripts/__tests__/doc-links.test.sh` and the full `test-scripts` set locally before
  pushing.

**Decided against, for the record:** switching the ITs from `@DynamicPropertySource` to
`@ServiceConnection`. It saves about three lines per IT class and adds a dependency, and it
changes neither isolation nor context caching. Revisit only if every IT is being edited anyway.
