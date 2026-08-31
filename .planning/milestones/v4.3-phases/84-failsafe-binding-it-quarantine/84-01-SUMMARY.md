---
phase: 84
plan: 84-01
title: Bind Failsafe, then settle the seven ITs
requirements: [TEST-07, TEST-09]
wave: 1
status: complete
completed: 2026-08-25

actuals:
  tasks: 3
  commits: 2
  attempts_for_clean_verify: 1

key-files:
  modified:
    - backend/pom.xml
  touched-and-reverted:
    - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java

key-decisions:
  - "Quarantine machinery (D-03) went unused: all seven ITs are green, so zero are @Disabled. The policy stands for future runs; it simply had nothing to catch."
  - "D-04 never fired — the clean verify needed ONE attempt with no container flakiness, better than 84-CONTEXT.md's measurements predicted (2 of 3 runs failed on 2026-08-24)."
  - "The source todo's '53 unit tests across 8 classes' baseline is STALE. Observed 59 across 10. Reconciled exactly to Phase 81's two guard tests; not a regression. See Deviations."

requirements-completed: [TEST-07, TEST-09]
---

# Plan 84-01: Bind Failsafe, then settle the seven — Summary

**`mvn verify` now executes all seven Testcontainers ITs and fails the build when one of them fails.
The defect that had survived since v0.1 — a green `verify` that silently ran zero integration tests —
is closed, and the fix is proven by observed before/after, not by assertion.**

## Task Commits

1. **Task 1: Bind Failsafe + tracer proof** — `9f9c200` (feat)
2. **Tasks 2–3 + summary** — this commit (docs)

## Task 1 — acceptance criteria, observed

| Criterion | Required | Observed |
|---|---|---|
| Clean run exit | `mvn_exit=0` | **0** |
| Failsafe reports | 7 | **7** |
| `Running com.futbold.*IT` lines | 7 | **7** |
| Injected run exit | non-zero | **1** |
| `git diff --exit-code` after revert | 0 | **clean**, zero `999` left |
| `<version>` inside failsafe element | absent | **absent** (parent pins 3.5.2) |

**Clean run:** `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0` — all seven ITs green.
**Attempts needed: 1.** No container flakiness this run.
**Local wall-clock: ~88s** for the full `verify` including seven sequential container startups.
Recorded as an observation only — per **D-02** this number must NOT become a threshold; the
cold-runner CI measurement in 84-04 is the one that counts. Two independent runs (executor's and the
orchestrator's) agreed on the result.

### The teeth proof, verbatim

One assertion in `AggregateStatsControllerIT` was changed to a value that must fail
(`isEqualTo(2)` -> `isEqualTo(999)`), the same `mvn --batch-mode verify` re-run, then reverted:

```
[ERROR] Tests run: 4, Failures: 1, Errors: 0, Skipped: 0 <<< FAILURE!
        -- in com.futbold.stats.AggregateStatsControllerIT
[ERROR] AggregateStatsControllerIT.multiTournament_returnsCombinedTotalsWithOneRowPerPlayer:212
expected: 999L
 but was: 2L
[ERROR] Tests run: 62, Failures: 1, Errors: 0, Skipped: 0
[INFO] BUILD FAILURE
```

This is the criterion that matters. A binding that *executes* ITs without *gating* on them would be
the original defect in a new shape; the non-zero exit proves the failure propagates.

## Task 2 — every IT in a known state

All seven are **GREEN**. Zero quarantined.

`MatchControllerIT`, `PlayerControllerIT`, `PlayerViewControllerIT`,
`PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`, `TournamentControllerIT`,
`V13BackfillMigrationIT`.

D-03's three-part quarantine requirement (reason + todo + CI visibility) was therefore never
exercised, and D-04 never had to route an infrastructure failure away from quarantine. Both remain
in force for later waves.

## Task 3 — no leak into the `test` phase, no double execution

| Check | Required | Observed |
|---|---|---|
| `mvn -B clean test` exit | 0 | **0** |
| Failsafe report dir after `test` | absent | **no** |
| IT `Running` lines during `test` | 0 | **0** |
| Each IT name in the `verify` log | exactly once | **1 each, all seven** |

No IT executes under Surefire, and none runs twice.

## Deviations

**The plan's unit-count criterion cites a stale baseline — accepted, not a regression.**
Task 3 required the `mvn test` count to equal "the documented pre-phase baseline (53)". Observed
**59 across 10 classes**, not 53 across 8. Reconciled exactly:

```
53 (baseline, recorded 2026-08-17 in the source todo)
 +2  com.futbold.hygiene.NoDeprecatedMockAnnotationsTest   (Phase 81, TEST-13 guard)
 +4  com.futbold.player.PlayerBuilderDefaultsTest          (Phase 81, TEST-14 guard)
=59
```

The delta is entirely Phase 81's two guard tests, which landed after the todo was written. Surefire's
include set did not move — which is what the criterion was actually protecting against. The intent of
the check is satisfied; the number it was pinned to had gone out of date.

**Execution note — concurrent execution incident, and the "anomaly" it produced.**

The dispatched executor stalled twice on long-running maven builds (backgrounding a build, then
ending its turn instead of polling it to completion). After the second stall the orchestrator judged
it wedged and continued the plan inline. **That judgement was wrong: the executor was resumable, and
it later resumed and completed the same plan concurrently.** Both actors finished 84-01
independently, which is why two summary commits exist (`7078e5e` executor, `2915e4f` orchestrator —
the latter's file content is what survives).

**This directly explains the "anomaly" recorded in `7078e5e`'s summary**, which stated that
`AggregateStatsControllerIT.java` "briefly showed as modified again with different injection wording
... No stray process, lock, or second git actor was found ... root cause not established."

The second git actor was the orchestrator. It re-injected the same one-line sabotage — with slightly
different comment wording (`// 84-01 teeth injection — reverted below` vs the executor's
`// 84-01 teeth injection: deliberately wrong, will be reverted`) — because it needed the
before/after evidence first-hand for this summary rather than relaying a claim from a transcript it
could not read. There is no unexplained behaviour here and nothing to investigate. Recorded plainly
so a future reader does not go hunting a ghost.

**Nothing was lost or corrupted.** Verified after the fact: no commit in `65d11f9..HEAD` contains the
string `999` in that file, the working tree is clean, Failsafe is bound once, and the seven-IT result
is identical from both actors' runs.

**The process lesson:** a stalled agent is not necessarily a dead agent. The correct move on the
second stall was to stop it explicitly before taking over, not to run alongside it.

## Verification

- `mvn --batch-mode verify`: exit 0, 62 tests, 7 failsafe reports, 7 IT classes
- `mvn --batch-mode verify` with injected failure: exit 1, BUILD FAILURE, offending class named
- `mvn --batch-mode clean test`: exit 0, 59 tests, no failsafe dir, no IT lines
- Working tree clean apart from the committed `backend/pom.xml`
