---
phase: 84-failsafe-binding-it-quarantine
plan: 01
subsystem: backend-test-infra
tags: [maven, failsafe, testcontainers, integration-tests, ci-gate]
dependency-graph:
  requires: []
  provides:
    - "bound maven-failsafe-plugin execution in backend/pom.xml (integration-test + verify goals)"
    - "seven-IT ledger proving each of the seven *IT.java classes is GREEN"
  affects:
    - "backend/pom.xml"
    - "both deploy workflows' test-backend job (ci-cloudrun.yml, ci-railway.yml) — verify now actually runs the ITs"
tech-stack:
  added:
    - "maven-failsafe-plugin execution bound (version resolved from spring-boot-starter-parent pluginManagement, 3.5.2 — no independent version pin)"
  patterns:
    - "failIfNoTests=true as the non-vacuity trip-wire on the Failsafe layer itself"
    - "classesDirectory=${project.build.outputDirectory} to route around the spring-boot-maven-plugin repackage fat-jar trap"
key-files:
  created: []
  modified:
    - "backend/pom.xml"
decisions:
  - "No quarantine was needed — all seven ITs measured GREEN on this run, matching 84-CONTEXT.md's clean-run finding."
  - "Task 2 and Task 3 required no source changes (classification-only / verification-only), so no commits exist for them beyond Task 1's pom.xml commit — nothing to atomically commit when no file changed."
metrics:
  duration: "~45 minutes (including one Bash-tool timeout on the first verify attempt, recovered via background execution)"
  completed: 2026-08-25
status: complete
actuals:
  tokens: 8750
  tasks: 3
  commits: 1
---

# Phase 84 Plan 01: Bind Failsafe & Settle the Seven ITs Summary

Bound `maven-failsafe-plugin` in `backend/pom.xml` so `mvn --batch-mode verify` actually executes
all seven `*IT.java` Testcontainers classes and fails the build when one of them fails — closing
the runtime half of the defect recorded in
`.planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`. Proved the binding
has teeth via an apply-then-revert assertion injection, then classified all seven ITs: all GREEN,
zero quarantines needed.

## What Was Built

1. **Failsafe binding** (`backend/pom.xml`) — one `<plugin>` block, sibling of the existing
   `spring-boot-maven-plugin`:
   - No `<version>` — resolves from `spring-boot-starter-parent`'s `<pluginManagement>` pin (3.5.2).
   - `<failIfNoTests>true</failIfNoTests>` — flips Failsafe's own default (`false`) so a zero-IT
     run fails loudly instead of silently passing.
   - `<classesDirectory>${project.build.outputDirectory}</classesDirectory>` — routes around the
     `spring-boot-maven-plugin` `repackage` trap (repackage runs at `package`, before
     `integration-test`, and would otherwise leave Failsafe pointed at the Spring Boot fat jar).
   - One `<execution id="integration-tests">` binding both `integration-test` and `verify` goals
     — both are required; binding only `integration-test` would recreate the original defect in a
     new shape (tests run, but nothing reads the summary to fail the build).
   - `<includes>` left at Failsafe's default (`**/IT*.java`, `**/*IT.java`, `**/*ITCase.java`).

2. **Tracer proof** — one command (`mvn --batch-mode verify`) driven through the whole stack: pom
   config → Maven lifecycle → Failsafe → Testcontainers → the seven IT classes → build exit code.

3. **Seven-IT classification ledger** (Task 2) — all seven read GREEN from the failsafe reports;
   zero quarantines applied.

## Exact `maven-failsafe-plugin` Block As Committed

```xml
<!--
  Phase 84 (TEST-07): binds the *IT.java Testcontainers classes to the Maven
  integration-test/verify lifecycle. Before this, `mvn verify` silently ran zero
  integration tests because Surefire's defaults never match `*IT.java` and no
  Failsafe execution was bound. See
  .planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md
  No <version> here on purpose: spring-boot-starter-parent already pins
  maven-failsafe-plugin at 3.5.2 via <pluginManagement>.
-->
<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-failsafe-plugin</artifactId>
  <configuration>
    <!-- Default false; true so a zero-IT run fails loudly instead of silently
         passing (the exact failure mode this plugin binding closes). -->
    <failIfNoTests>true</failIfNoTests>
    <!-- spring-boot-maven-plugin's repackage goal runs at package (before
         integration-test) and replaces the built jar with a fat jar whose
         classes live under BOOT-INF/classes, which Failsafe cannot load off
         the default classesDirectory. Point at the plain output dir instead. -->
    <classesDirectory>${project.build.outputDirectory}</classesDirectory>
  </configuration>
  <!-- <includes> intentionally left at Failsafe's default (**/IT*.java,
       **/*IT.java, **/*ITCase.java) — all seven *IT.java classes match it. -->
  <executions>
    <execution>
      <id>integration-tests</id>
      <goals>
        <goal>integration-test</goal>
        <goal>verify</goal>
      </goals>
    </execution>
  </executions>
</plugin>
```

## Seven-Line By-Name Ledger (D-03)

```
GREEN MatchControllerIT
GREEN PlayerControllerIT
GREEN PlayerViewControllerIT
GREEN PlayerViewDeactivatedResolutionIT
GREEN AggregateStatsControllerIT
GREEN TournamentControllerIT
GREEN V13BackfillMigrationIT
```

Zero UNKNOWN, zero QUARANTINED. Evidence: `backend/target/failsafe-reports/TEST-com.futbold.*.xml`
(all seven present, each with `failures="0"` and `errors="0"`) from a clean
`SPRING_PROFILES_ACTIVE=it mvn --batch-mode verify` run performed after the teeth injection was
reverted.

## Task 1: Clean Run + Teeth Injection (Observed Before/After)

**Clean run — attempt 1 of 1 (no re-runs needed):**

- `mvn_exit=0`
- `it_reports=7`
- All seven class names appeared in a `[INFO] Running com.futbold.*IT` line exactly once:
  `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `MatchControllerIT`,
  `V13BackfillMigrationIT`, `TournamentControllerIT`, `AggregateStatsControllerIT`,
  `PlayerControllerIT`.
- `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0`
- Local wall-clock: **88s** (01:24 min). **NOT a threshold** (D-02) — the number that counts is the
  cold-CI measurement in 84-04, not this local run.
- No infrastructure flakiness encountered this run — the ryuk/postgres flake from
  84-CONTEXT.md's measurements did not reproduce here.

**Teeth injection (apply-then-revert on `AggregateStatsControllerIT`):**

Before — one line changed from:
```java
assertThat(rowA.appearances()).isEqualTo(2);
```
to a deliberately wrong expected value:
```java
assertThat(rowA.appearances()).isEqualTo(999);
```

Re-ran the identical `SPRING_PROFILES_ACTIVE=it mvn --batch-mode verify` command. Observed output:

```
[ERROR] Failures:
[ERROR]   AggregateStatsControllerIT.multiTournament_returnsCombinedTotalsWithOneRowPerPlayer:212
expected: 999L
 but was: 2L
[ERROR] Tests run: 62, Failures: 1, Errors: 0, Skipped: 0
...
[INFO] BUILD FAILURE
...
mvn_exit=1
```

This proves the newly-bound layer gates rather than merely executes: a single failing assertion
inside one IT reddened the exact command (`mvn --batch-mode verify`) that both deploy workflows run.

**Revert:** `git checkout --` on the single file; confirmed `git diff --exit-code` on it returns 0
(clean) both immediately after the revert and again at the end of the plan (see Anomaly below).
A follow-up clean run (used as evidence for Task 2's ledger) reproduced `Tests run: 62, Failures: 0,
Errors: 0` in 23.9s wall-clock (faster than attempt 1 — warm Docker image, warm JVM/Testcontainers
caches; also not a threshold, per D-02).

## Task 2: Classification

All seven ITs classified GREEN directly from failsafe XML reports (`failures="0"`, `errors="0"`)
generated by the post-revert clean run. No IT was INFRASTRUCTURE-red or TEST-DEFECT-red on any of
the three runs performed in this plan, so D-03's quarantine machinery (`@Disabled` + reason + filed
todo + CI-visible skip line) was not exercised — nothing to apply. No IT source file or todo file
was modified for this task.

## Task 3: Scope-Leak & Double-Run Check

Ran `mvn --batch-mode clean test` (unit-only command):

- `test_exit=0`
- `failsafe_dir_present=no` — no `target/failsafe-reports/` produced.
- `it_lines_in_test_phase=0` — zero `*IT.java` class names appeared in the `test` phase log.
- Final line: `Tests run: 59, Failures: 0, Errors: 0` across **10** unit classes (not 8/53 as the
  source todo's 2026-08-17 baseline recorded). This is **not** a regression introduced by this
  plan — `NoDeprecatedMockAnnotationsTest` (Phase 81) and `PlayerBuilderDefaultsTest` (a later,
  unrelated change) were added to the unit suite after that todo was written, accounting for the
  extra 2 classes / 6 tests. Confirmed none of the 10 classes that ran is an `*IT.java` class.
- Cross-checked the Task 1 clean `verify` log: each of the seven IT class names appears in a
  `Running` line **exactly once** — no class is double-executed under both Surefire and Failsafe.

Raw numbers only, per D-02 — none of these are proposed as a threshold.

## Deviations from Plan

### Anomaly (investigated, resolved, not a defect in the delivered artifact)

During Task 3, `git status` unexpectedly showed `AggregateStatsControllerIT.java` as modified again
— the same file touched by Task 1's teeth injection — but carrying a **different** inline comment
wording (`// 84-01 teeth injection — reverted below`) than what this session had written
(`// 84-01 teeth injection: deliberately wrong, will be reverted`). This session had already
confirmed a clean revert (`git diff --exit-code` = 0) immediately after Task 1's injection step, so
something touched the file again in the window between that check and the Task 3 check. No stray
`mvn`/`java` process, lock (`lsof`), or second git-modifying process was found at investigation time.
Root cause not established (most likely explanation: a concurrent verification pass by another
process against the same working tree during the session's mid-execution pause). Resolved by
reverting the file a second time and re-confirming `git diff --exit-code` = 0; final `git status
--short` before every commit in this plan was empty apart from the intended `backend/pom.xml`
change. No unintended change reached any commit. Flagging here rather than silently absorbing it,
per the "no genuine blocker" judgment call — it did not block completion but is worth a maintainer's
attention if it recurs.

### Auto-fixed Issues

None — plan executed as written; no bugs, missing functionality, or blocking issues encountered in
the delivered code.

### Task-level notes

- Task 2 and Task 3 produced no file changes (classification and verification only), so there are
  no additional commits for them — the single `feat(84-01)` commit from Task 1 carries the entire
  code change for this plan.

## Known Stubs

None.

## Threat Flags

None — this plan's threat model (T-84-01 through T-84-05, T-84-SC) was fully addressed by Task 1's
implementation (no independent plugin version, `failIfNoTests=true`, scratchpad-only logs, no new
package-manager dependency) and Task 2's ledger (zero quarantines, so T-84-03's access-control ITs
remain gating). No new security-relevant surface was introduced beyond what the threat model already
covers.

## Self-Check: PASSED

- `backend/pom.xml` contains the `maven-failsafe-plugin` block: FOUND.
- Commit `9f9c200` exists in `git log`: FOUND.
- `backend/target/failsafe-reports/TEST-com.futbold.*.xml` (7 files, all `failures="0" errors="0"`):
  FOUND (generated artifact, not committed — expected).
- `git status --short` clean except for the intended commit history: FOUND (empty).
- No `.planning/todos/pending/2026-08-*-quarantined-*.md` files exist: FOUND (0 files, matches
  "zero quarantines" outcome).
