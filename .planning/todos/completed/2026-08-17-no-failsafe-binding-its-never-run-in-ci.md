---
created: 2026-08-17T00:00:00.000Z
title: No Failsafe binding — all seven Testcontainers ITs have never run in CI, and mvn verify does not run them
area: backend
resolves_phase: 84
do_at: Its own phase. Do NOT fold into a feature phase — turning seven never-executed ITs green is unbounded work, and the fix touches the file that gates both deploys.
files:

  - backend/pom.xml
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

`mvn --batch-mode verify` runs **zero** `*IT.java` classes on this pom. The CI step in both
workflows is *named* "Run backend unit + Testcontainers ITs", which is exactly why this went
unnoticed for so long.

Discovered 2026-08-15 during Phase 81 planning; the planner flagged it and the orchestrator proved
it by running the command rather than reasoning about it.

### Observed, not inferred

```
$ cd backend && mvn --batch-mode verify
...
[INFO] Running com.futbold.playerview.PlayerViewInterceptorTest
[INFO] Running com.futbold.auth.ViewerAuthorizationTest
[INFO] Running com.futbold.storage.R2StorageServiceTest
[INFO] Running com.futbold.storage.LocalStorageServiceTest
[INFO] Running com.futbold.storage.StorageConfigTest
[INFO] Running com.futbold.storage.StorageServiceContractTest
[INFO] Running com.futbold.csvimport.CsvParserTest
[INFO] Running com.futbold.player.PositionTest
[INFO] Tests run: 53, Failures: 0, Errors: 0, Skipped: 0
$ grep -ci failsafe <build output>   # 0
```

Eight classes, all `*Test.java`. Zero `*IT.java`. Failsafe never invoked.

### Root cause

Two independent facts combine:

1. **No Failsafe binding.** `backend/pom.xml` has zero `failsafe` mentions. The *effective* POM has
   two, but neither activates it: one is a `<maven-failsafe-plugin.version>` property, the other is a
   `<pluginManagement>` entry inherited from `spring-boot-starter-parent`. `pluginManagement` pins a
   version; it does not bind the plugin to the lifecycle. Verify with:
   ```bash
   cd backend && mvn -B help:effective-pom -Doutput=/tmp/ep.xml && grep -n failsafe /tmp/ep.xml
   ```

2. **Surefire has no `<includes>`**, so its defaults apply: `**/Test*.java`, `**/*Test.java`,
   `**/*Tests.java`, `**/*TestCase.java`. `AggregateStatsControllerIT.java` matches none of them —
   `*IT.java` is Failsafe's default set, not Surefire's.

So `test` skips the ITs (expected) and `verify` skips them too (not expected).

## Blast radius

Seven Testcontainers ITs have **never** gated a deploy:

- `MatchControllerIT`
- `PlayerControllerIT`
- `PlayerViewControllerIT`
- `PlayerViewDeactivatedResolutionIT`
- `AggregateStatsControllerIT`
- `TournamentControllerIT`
- `V13BackfillMigrationIT`

`test-backend` gates `deploy` in **both** `ci-cloudrun.yml` and `ci-railway.yml`, so this is the
integration-test layer of the deploy gate, silently absent.

## Why this is its own phase, not a one-line fix

Binding Failsafe is mechanical. The risk is what happens next: **seven ITs that have never run in CI
will all execute for the first time, simultaneously, on the file that gates both production deploys.**

Unknowns to establish before committing the binding:

- Do all seven currently pass? They pass individually when invoked by hand, but have never been run
  as a set in one reactor, on a cold CI runner, with Testcontainers pulling images.

- CI runtime cost. Locally `AggregateStatsControllerIT` alone takes ~6s plus container startup;
  `db-migration.integration.test.sh` already adds minutes to `test-scripts`. Seven Testcontainers
  classes could materially slow both deploy paths.

- Docker availability on the runners for the `test-backend` job specifically (the `test-scripts` job
  has Docker; confirm `test-backend` does too, and that Testcontainers can reach the daemon).

- Whether any IT has an ordering or shared-state dependency that only surfaces when they run together.
- Whether `V13BackfillMigrationIT` is safe to run repeatedly in CI (it exercises a Flyway migration).

## Sketch of a fix (verify each step, do not assume)

1. Add the Failsafe plugin to `backend/pom.xml` `<build><plugins>` with `integration-test` + `verify`
   goals bound. Version is already pinned by the parent, so no explicit `<version>` needed.

2. Run `mvn --batch-mode verify` locally with Docker up. Record the observed `Running ...` list — it
   must now include all seven ITs — and the wall-clock delta.

3. Fix whatever goes red. Budget real time for this; it is the actual work.
4. Add a regression guard so this cannot silently regress: an assertion that `verify` actually
   executed at least one `*IT.java`. A green `verify` that ran zero ITs must fail loudly — that is the
   precise failure mode this todo exists to close, and the same non-vacuity discipline as
   `ci-wiring.test.sh:122-139` (`SUITE_COUNT >= 1`) and Phase 81's `NoDeprecatedMockAnnotationsTest`.

5. Only then update the CI step description, if it still needs changing.

## Related

- `CLAUDE.md` § Testing & Verification — corrected 2026-08-17; previously asserted "CI uses
  `mvn --batch-mode verify`, which does run them". The wrong claim is why nobody checked.

- `.planning/milestones/v4.2-phases/81-backend-hygiene/81-SECURITY.md` § Residual Observations, `V-81-R2` — records
  that Phase 81's T-81-04 mitigation holds only because `AggregateStatsControllerIT` was invoked
  explicitly by name; CI would not catch a future regression at those call sites.

- `.planning/milestones/v4.2-phases/81-backend-hygiene/81-UAT.md` — same limitation noted against UAT item 5.
- Phase 80 (`TEST-05`/`TEST-06`) did this for the bash suites: enumerated every `*.test.sh` on disk
  and proved each is invoked by both workflows. This todo is the Java-side equivalent of that gap.

## Closed — 2026-08-26 (Phase 84)

Phase 84 (`TEST-07`, `TEST-08`, `TEST-09`, v4.3) bound Failsafe, added a non-vacuity guard, disabled
the container reaper on CI, and added a failure classifier — then proved all of it on a real cold
GitHub runner (Railway CI/CD run
[32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416), 2026-08-26): both
`test-backend` and the full `deploy` gate passed end-to-end.

**This todo's five listed unknowns, answered from that observed run (not inferred):**

1. **Do all seven currently pass?** Yes — all seven ran together in one Maven reactor and all
   passed: `MatchControllerIT`, `PlayerControllerIT`, `PlayerViewControllerIT`,
   `PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`, `TournamentControllerIT`,
   `V13BackfillMigrationIT`. Final summary: `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0`,
   `BUILD SUCCESS`.
2. **CI runtime cost?** `test-backend` took 108s cold (maven step alone 97s) versus a 30s pre-phase
   baseline on the same job (zero ITs, run 32642872440, 2026-08-23) — a **+78s delta**, against the
   +180s threshold Phase 84 set in CLAUDE.md. Not material; the shared-container refactor this todo's
   fix sketch left open is **not justified today** (D-01).
3. **Docker availability on the `test-backend` runner specifically?** Yes, confirmed directly —
   `ubuntu-latest` provisioned Docker, and Testcontainers pulled/started `postgres:16` for all seven
   classes with zero infrastructure failures in this run (no ryuk reaping was needed; D-05 disables
   it on CI regardless, since the VM is discarded after the job).
4. **Ordering/shared-state dependency across the seven when run together?** Not observed in the one
   order Maven used (and the one CI runs): all seven passed cleanly in a single reactor pass.
   **Partially answered** — this does not prove every possible execution order is safe, only the one
   this phase exercised.
5. **Is `V13BackfillMigrationIT` safe to re-run repeatedly in CI?** It passed cleanly once in this
   run (1 test, 1.881s) alongside the other six. **Partially answered** — the phase did not
   deliberately re-invoke it multiple times back-to-back within one job to test repeat-safety; only
   single-run-per-dispatch behavior is proven.

**Container flakiness (measured at planning time, `84-CONTEXT.md`) did not reproduce on this cold
run** — the run that mattered for closing this todo was clean on the first dispatch. The
D-03/D-04 quarantine policy and the D-05/D-06 diagnosis machinery remain in force for any future
regression but were never exercised here.

CLAUDE.md § Testing & Verification is rewritten to state this as the current reality (see
`CLAUDE.md`, same phase). This todo's own step 5 — "update the CI step description, if it still
needs changing" — was checked and found already accurate: both workflows' `test-backend` step is
named `Run backend unit + Testcontainers ITs`, which is now literally true (it was misleading for
months precisely because it wasn't). No rename applied.
