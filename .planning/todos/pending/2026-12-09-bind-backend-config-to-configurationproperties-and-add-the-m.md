---
created: 2026-12-09T16:56:34.192Z
title: Backend hygiene — @ConfigurationProperties, Maven wrapper, transaction placement, player-view N+1
area: backend
severity: minor
resolves_phase: 148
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
  - backend/src/main/java/com/futbold/stats/StatsService.java:37
  - backend/src/main/java/com/futbold/csvimport/ImportLogController.java:21
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java:114
  - backend/src/main/java/com/futbold/match/MatchEventRepository.java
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

Parts 3 and 4 below came from the first `/spring-boot-baseline audit` run on 2026-12-09 (checks
S4 and P2). That audit also confirmed parts 1 and 2 (checks C5, C6, C1 and B1).

**3. Two misplaced or incomplete `@Transactional`s (S4).**
- `StatsService.getStats` (`StatsService.java:37`) only reads, but carries a plain
  `@Transactional`. Every other read in the service is `readOnly = true`.
- `ImportLogController.list()` (`ImportLogController.java:21`) puts `@Transactional(readOnly = true)`
  on a controller. It is the only controller-level transaction in the codebase. There is no
  `ImportLogService`.

**4. Per-match query on the public player view (P2).** `PlayerViewService.java:114` calls
`matchEventRepository.findByMatchIdOrderByMinute(match.getId())` once per match inside the loop
over the player's matches (`getMatchHistory`). The query count therefore grows with match
history. Two endpoints reach it: the token-gated public `GET /api/player/{token}/matches` (the
`/players/:id?token=` page) and the manager's `GET /api/players/{playerId}/view/matches`. The bulk write paths (`MatchService:173`,
`StatsService:73,135`) also query per row, but squad size bounds them; leave those alone.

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

**Part 3: transaction placement.**
- Add `readOnly = true` to `StatsService.getStats`.
- Move `ImportLogController.list()`'s query into a small `ImportLogService`, which then carries
  the `@Transactional(readOnly = true)`. Alternatively, keep it in the controller and say why in a
  comment. Either way the controller stops being the transaction boundary without explanation.
- No new test: neither change alters behaviour that a test can observe. The existing ITs
  (`AggregateStatsControllerIT`, `CsvImportReimportParseIT`) are the regression net.

**Part 4: the player-view N+1.**
- Measure first. Count the statements one `/view/matches` request issues for a player with
  many matches, for example with `spring.jpa.properties.hibernate.generate_statistics=true` or
  Hibernate SQL logging in a local run. If it stays negligible at the current data size, record
  that and drop this part.
- Otherwise, fetch all events for the player's matches in one query (a repository method on
  `match.id IN :matchIds`, ordered the same way), group them by match id in memory, and keep the
  per-match filtering (`isPlayerInvolved`) unchanged.
- `PlayerViewControllerIT` already covers the response shape, and it must stay green unchanged.
  Show the statement count before and after in the SUMMARY.

**Decided against, for the record:** switching the ITs from `@DynamicPropertySource` to
`@ServiceConnection`. It saves about three lines per IT class and adds a dependency, and it
changes neither isolation nor context caching. Revisit only if every IT is being edited anyway.
Also from the audit:
- adding Jakarta constraints and `@Valid` to the five `@RequestBody` records that lack them
  (C3): the services already validate those inputs, and both paths return the same
  `{"error"}` body.
- `FetchType.EAGER` on `PlayerAccessToken.player` (P2): it loads one row per token lookup, so
  it costs nothing.
