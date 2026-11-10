---
phase: 81-backend-hygiene
plan: 02
subsystem: backend-entity
tags: [lombok, jpa, junit5, assertj, builder-pattern]

# Dependency graph
requires:
  - phase: 81-backend-hygiene
    plan: "81-01"
    provides: NoDeprecatedMockAnnotationsTest tree-wide scanner (walked by this plan's new file)
provides:
  - Player.builder().build() honours the field initializers (active=true, non-null empty positions)
  - PlayerBuilderDefaultsTest guard locking the three D-03 non-vacuous builder-default properties
  - PlayerMatchStat audit closure (audited, already correct, zero entity diff, evidence is the assertion)
affects: [future-spring-boot-4-upgrade, any-future-player-caller-relying-on-builder-defaults]

actuals:
  tokens: 1200
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "@Builder.Default placed after the JPA column/relationship annotation block, before the field
      initializer — mirrors the existing PlayerMatchStat.java shape"
    - "Apply-then-revert teeth proof, observed FAIL captured verbatim before restoring the file"

key-files:
  created:
    - backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java
  modified:
    - backend/src/main/java/com/futbold/player/Player.java

key-decisions:
  - "D-03 held exactly: the guard test asserts only the three non-vacuous properties (Player.active,
    Player.positions, PlayerMatchStat.positionMinutes) plus an explicit-override guard. No assertion
    was written for MatchEvent.ownGoal, the TeamStanding counters, or
    PlayerMatchPositionMinute.minutes — all four initialize to values identical to Java's primitive
    defaults, so an assertion there would pass with or without the annotation."
  - "D-04 audit closed as a no-op: PlayerMatchStat.java has zero diff (confirmed via
    git diff --name-only). positionMinutes has carried @Builder.Default since bf91bf7 (phase 03-02).
    The audit's value survives as the playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList
    regression assertion, not as a bare note."
  - "D-05 teeth-proven for both annotations by real apply-then-revert cycles, run separately so each
    failure attributes to its own annotation. Both observed FAIL outputs are captured verbatim below."
  - "D-08 confirmed by direct observation of PlayerService.java:40 (the only production
    Player.builder() call site): it sets .positions(parsePositions(...)) and .active(true) explicitly,
    so no production behavior changes. AggregateStatsControllerIT's two call sites (lines 124, 131)
    omit .active(...) and were the only place the change was observable — they still pass."

patterns-established:
  - "Pattern 1 (from Plan 01) applied again: guard test lives beside PositionTest.java in
    com.futbold.player, plain JUnit 5 + AssertJ, no Spring context."

requirements-completed: [BACK-03]

coverage:
  - id: D1
    description: "Player.builder().build() produces active=true and a non-null empty positions set;
      locked by PlayerBuilderDefaultsTest with exactly the three D-03 non-vacuous assertions plus an
      explicit-override guard"
    requirement: "BACK-03"
    verification:
      - kind: unit
        ref: "mvn --batch-mode test -Dtest=PlayerBuilderDefaultsTest (Tests run: 4, Failures: 0)"
        status: pass
      - kind: unit
        ref: "Teeth proof (active): removed @Builder.Default above `active`, observed
          playerBuilder_defaultsActiveToTrue FAIL with 'Expecting value to be true but was false',
          restored, git diff clean, re-confirmed green"
        status: pass
      - kind: unit
        ref: "Teeth proof (positions): removed @Builder.Default above `positions`, observed
          playerBuilder_defaultsPositionsToNonNullEmptySet FAIL with 'Expecting actual not to be
          null', restored, git diff clean, re-confirmed green"
        status: pass
    human_judgment: false
  - id: D2
    description: "PlayerMatchStat audited for the same defect: found already correct
      (positionMinutes carries @Builder.Default since bf91bf7), zero entity diff, closure evidenced
      by a regression assertion rather than a bare note"
    requirement: "BACK-03"
    verification:
      - kind: unit
        ref: "playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList passes; git diff
          --name-only -- backend/src/main/java/com/futbold/stats/PlayerMatchStat.java produces no
          output"
        status: pass
    human_judgment: false
  - id: D3
    description: "The two AggregateStatsControllerIT call sites (lines 124, 131), which omit
      .active(...) and will now persist active=true instead of active=false, still pass"
    requirement: "BACK-03"
    verification:
      - kind: integration
        ref: "mvn --batch-mode test -Dtest=AggregateStatsControllerIT (Tests run: 4, Failures: 0,
          Docker-backed Testcontainers)"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-08-15
status: complete
---

# Phase 81 Plan 02: @Builder.Default Guards Summary

**Two `@Builder.Default` annotations added to `Player.java` (positions, active), locked by a
four-assertion guard test that is teeth-proven with observed apply-then-revert FAILs, and the
`PlayerMatchStat` audit closes as already-correct with zero entity diff.**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-08-15T17:14:16Z
- **Completed:** 2026-08-15T17:19:23Z
- **Tasks:** 2
- **Files modified:** 2 (1 modified, 1 created); Task 2 produced zero net diff (apply-then-revert)

## Accomplishments

- `Player.java` gained exactly two `@Builder.Default` annotations, mirroring `PlayerMatchStat.java`'s
  existing placement (after the JPA annotation block, before the field initializer). No other field,
  method, or entity was touched.
- `PlayerBuilderDefaultsTest` (new, 67 lines) asserts exactly the three D-03 non-vacuous properties —
  `Player.active` defaults to `true`, `Player.positions` defaults to a non-null empty set,
  `PlayerMatchStat.positionMinutes` defaults to a non-null empty list — plus a fourth
  explicit-override guard proving a caller-supplied `.active(false)` and `.positions(Set.of(GK))`
  still win over the defaults.
- `PlayerMatchStat.java`, `MatchEvent`, `TeamStanding`, `PlayerMatchPositionMinute`, and `pom.xml` all
  have zero diff, confirmed via `git diff --name-only`.
- Both new annotations were teeth-proven by observed apply-then-revert cycles (D-05), run separately.
- `AggregateStatsControllerIT` was run explicitly by name (this pom has no Failsafe binding) and still
  passes with the changed builder output — the finding flagged by the orchestrator (active flips from
  `false` to `true` at those two call sites) did not break anything.
- `NoDeprecatedMockAnnotationsTest` (Plan 01's tree-wide scanner) still passes against a tree that grew
  the new test file.

## D-05 Teeth Proof A — `active` annotation removed (observed, verbatim)

```
$ cd backend && mvn --batch-mode test -Dtest=PlayerBuilderDefaultsTest

[INFO] Running com.futbold.player.PlayerBuilderDefaultsTest
[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0, Time elapsed: 0.060 s <<< FAILURE! -- in com.futbold.player.PlayerBuilderDefaultsTest
[ERROR] com.futbold.player.PlayerBuilderDefaultsTest.playerBuilder_defaultsActiveToTrue -- Time elapsed: 0.008 s <<< FAILURE!
org.opentest4j.AssertionFailedError:
[Player.active should default to true, matching the field initializer]
Expecting value to be true but was false
	at com.futbold.player.PlayerBuilderDefaultsTest.playerBuilder_defaultsActiveToTrue(PlayerBuilderDefaultsTest.java:27)

[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0
[INFO] BUILD FAILURE
```

Restored the `@Builder.Default` line above `active`; re-ran the same command; `Tests run: 4, Failures:
0, Errors: 0, Skipped: 0` (green). `git diff --exit-code backend/src/main/java/com/futbold/player/Player.java`
confirmed byte-clean against Task 1's committed state.

## D-05 Teeth Proof B — `positions` annotation removed (observed, verbatim)

```
$ cd backend && mvn --batch-mode test -Dtest=PlayerBuilderDefaultsTest

[INFO] Running com.futbold.player.PlayerBuilderDefaultsTest
[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0, Time elapsed: 0.058 s <<< FAILURE! -- in com.futbold.player.PlayerBuilderDefaultsTest
[ERROR] com.futbold.player.PlayerBuilderDefaultsTest.playerBuilder_defaultsPositionsToNonNullEmptySet -- Time elapsed: 0.006 s <<< FAILURE!
java.lang.AssertionError:
[Player.positions should never be null]
Expecting actual not to be null
	at com.futbold.player.PlayerBuilderDefaultsTest.playerBuilder_defaultsPositionsToNonNullEmptySet(PlayerBuilderDefaultsTest.java:36)

[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0
[INFO] BUILD FAILURE
```

Restored the `@Builder.Default` line above `positions`; re-ran the same command; `Tests run: 4,
Failures: 0, Errors: 0, Skipped: 0` (green). `git diff --exit-code backend/src/main/java/com/futbold/player/Player.java`
confirmed byte-clean; `grep -c '@Builder.Default' Player.java` = `2`.

The two proofs were run separately (one annotation restored before removing the other), so each
failure message attributes cleanly to its own annotation, per D-05.

## AggregateStatsControllerIT — explicit run (observed)

This pom declares no Failsafe plugin, so `verify` alone does not prove this class runs — it was
invoked explicitly by name, as CLAUDE.md's Testing & Verification section requires for `*IT.java`:

```
$ cd backend && mvn --batch-mode test -Dtest=AggregateStatsControllerIT
...
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 9.601 s -- in com.futbold.stats.AggregateStatsControllerIT
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

The two `Player.builder()` call sites at lines 124 and 131 build players with `.positions(Set.of())`
but no `.active(...)`, so what they now persist changed from `active = false` to `active = true`
(the flip the orchestrator flagged as a real risk to verify, not assume). All 4 tests in this class
still pass — no aggregate-stats query in this path filters on `active`, so the behavior change was
harmless here. This is a finding recorded as observed, not a claim inferred from D-08's production
call-site audit alone.

## Observed `Running ...` list — `mvn --batch-mode verify` (restored tree)

```
[INFO] Running com.futbold.playerview.PlayerViewInterceptorTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.auth.ViewerAuthorizationTest
[INFO] Tests run: 14, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.hygiene.NoDeprecatedMockAnnotationsTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.R2StorageServiceTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.LocalStorageServiceTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.StorageConfigTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.StorageServiceContractTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.csvimport.CsvParserTest
[INFO] Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.player.PositionTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.player.PlayerBuilderDefaultsTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] Tests run: 59, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

59 tests total (55 from before this plan + 4 new in `PlayerBuilderDefaultsTest`). Confirms, as in
Plan 01's SUMMARY, that `*IT.java` classes are absent from this list — `AggregateStatsControllerIT`
had to be run explicitly, as it was above.

## D-04 Audit Conclusion — `PlayerMatchStat.positionMinutes`

ROADMAP Phase 81 success criterion 3 ("audited for the same defect and fixed if it was present")
closes as **audited, already correct**. `positionMinutes` has carried `@Builder.Default` since the
file was created at commit `bf91bf7` (phase 03-02) — confirmed by reading the current file (line
46-47) and by `git diff --name-only -- backend/src/main/java/com/futbold/stats/PlayerMatchStat.java`
producing no output across this entire plan. The audit's value is not a bare note: it is held by
`playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList`, a real regression assertion that
would go red if a future edit ever dropped the annotation. Reviewers of this phase should expect zero
diff in `PlayerMatchStat.java` and must not read that as the audit having been skipped.

## Task Commits

1. **Task 1: Add @Builder.Default to Player and lock the three D-03 properties end-to-end** -
   `3decf37` (feat) — includes the entity edit and the new guard test, verified by
   `mvn --batch-mode test -Dtest=PlayerBuilderDefaultsTest` (4/4 pass) and
   `mvn --batch-mode verify` (59/59 pass).
2. **Task 2: Teeth-prove both annotations and prove the two IT call sites still pass** — no separate
   commit. Both teeth-proof apply/revert cycles restored `Player.java` to byte-identical with Task 1's
   committed state (`git diff --exit-code` confirmed clean after each), and the IT/verify/scanner runs
   are read-only verification against that already-committed state. There is no file delta for Task 2
   to commit — the task's deliverable is the *observed evidence*, captured verbatim above, not a code
   change.

## Files Created/Modified

- `backend/src/main/java/com/futbold/player/Player.java` — exactly two added `@Builder.Default`
  lines (above `positions`, above `active`). No field, method, or JPA-mapping change.
- `backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java` (new, 67 lines) — four
  test methods covering the three D-03 non-vacuous properties plus the explicit-override guard.

## Decisions Made

- **D-03 held exactly:** no assertion added for `MatchEvent.ownGoal`, the `TeamStanding` counters, or
  `PlayerMatchPositionMinute.minutes` — all four confirmed by inspection to initialize to Java's
  primitive defaults, so covering them would be vacuous.
- **D-04 audit closed as no-op with regression coverage**, as detailed above.
- **D-05 teeth proof performed for both annotations**, run separately, both observed FAILs captured
  verbatim (not predicted), file restored byte-clean and confirmed via `git diff --exit-code`.
- **D-08 confirmed by direct file read**, not recall: `PlayerService.java:40` sets both `.positions(...)`
  and `.active(true)` explicitly. The only other two call sites (`AggregateStatsControllerIT:124,131`)
  were the ones actually affected, and were proven to still pass by running the class explicitly.

## Deviations from Plan

None — plan executed exactly as written. Both tasks' `<acceptance_criteria>` and `<verify>` blocks
passed on first execution with no auto-fixes required. `AggregateStatsControllerIT` did not go red
(the plan's flagged-assumption #2 risk did not materialize), so no finding needed to be escalated
beyond recording the observed, harmless behavior change.

## Issues Encountered

None. Docker Desktop was confirmed running before Task 2's IT-backed precondition check
(`docker info` exited 0), so `AggregateStatsControllerIT` ran without a gate.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- BACK-03 is closed: `Player.builder().build()` produces `active = true` and a non-null empty
  `positions` set, locked by a teeth-proven test that fails if either annotation is removed.
- `PlayerMatchStat`'s audit is closed as already-correct, now held by regression coverage rather than
  a bare note.
- Phase 81 (both plans) is complete: BACK-02 (Plan 01) and BACK-03 (Plan 02) both closed with
  teeth-proven standing-property guards in `test-backend`, which gates `deploy` in both CI workflows.

---
*Phase: 81-backend-hygiene*
*Completed: 2026-08-15*

## Self-Check: PASSED

- FOUND: backend/src/main/java/com/futbold/player/Player.java
- FOUND: backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java
- FOUND: .planning/phases/81-backend-hygiene/81-02-SUMMARY.md
- FOUND commit: 3decf37
