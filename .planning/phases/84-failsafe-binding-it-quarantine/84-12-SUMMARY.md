---
phase: 84-failsafe-binding-it-quarantine
plan: 12
subsystem: testing
tags: [bash, testcontainers, maven-failsafe, ci, junit5, classifier]

# Dependency graph
requires:
  - phase: 84-failsafe-binding-it-quarantine (84-11)
    provides: the D-08 parser-spine migration and the 84-11 bypass/healthy corpus that this plan's
      changes to failsafe-binding.test.sh sit alongside
provides:
  - "scripts/ci-classify-backend-failure.sh with a CR-01-corrected INFRA_PATTERN (no logger/image
    names) and a WR-05-corrected ASSERT_PATTERN (a genuine-error stack-frame anchor)"
  - "scripts/__tests__/ci-classify-backend-failure.test.sh with TC_PREAMBLE realism on the
    assertion-side fixtures (WR-07) and a new genuine-error fixture (f10)"
  - "scripts/__tests__/failsafe-binding.test.sh's ledger_offenders() matching @Disabled by
    annotation SHAPE (WR-04), with three new fixture cases"
affects: [84-REVIEW-GAPS.md CR-01/WR-04/WR-05/WR-07 closure, any future CI-facing classifier work]

actuals:
  tokens: 33782
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Real-capture-then-mutate: capture a genuine Testcontainers log first (green, and a real
      independently-forced infra failure via a bogus Ryuk image tag), derive fixtures from it, and
      verify every pattern change against the real capture before touching the fixture suite."
    - "Stack-frame anchor over class-name-mention anchor for discriminating a genuine test error
      from a cascaded infrastructure error — a class name can appear on both sides of a log; only
      the test's own executing stack frame proves the test method actually ran."

key-files:
  created: []
  modified:
    - scripts/ci-classify-backend-failure.sh
    - scripts/__tests__/ci-classify-backend-failure.test.sh
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Diverged from the review's suggested INFRA_PATTERN: dropped the subsumed
    'Could not find a valid Docker environment.*DockerClientProviderStrategy' alternative (fully
    covered by the bare alternative already in the same expression) rather than pasting it verbatim."
  - "Diverged from the review's suggested ASSERT_PATTERN: rejected '<<< ERROR!.*com\\.futbold' as
    the WR-05 fix because Failsafe's own per-method line for a REAL infrastructure failure
    ('[ERROR] com.futbold....IT -- Time elapsed: N s <<< ERROR!') places the class name BEFORE the
    marker in both a real test error and a real infra error — the review's ordering only worked by
    accident of one capture's layout. Used a stack-frame anchor ('at com\\.futbold\\.') instead,
    verified to fire only once project code is executing (zero hits on a real infra capture)."
  - "Forced the real infrastructure-failure capture via TESTCONTAINERS_RYUK_CONTAINER_IMAGE set to
    a nonexistent tag, not via DOCKER_HOST — DOCKER_HOST is ignored once
    ~/.testcontainers.properties pins a strategy, and even with that file removed the
    UnixSocketClientProviderStrategy is still tried first and still finds the real socket, so a
    dead DOCKER_HOST alone never reproduced a failure on this box."

requirements-completed: [TEST-09]

patterns-established: []

coverage: []

duration: ~25min
completed: 2026-08-27
status: complete
---

# Phase 84 Plan 12: Classifier verdict accuracy and the quarantine-ledger blind spot Summary

**Corrected the D-06 classifier's two signature families against real captured Testcontainers logs (CR-01, WR-05) and closed the D-03 ledger's fully-qualified-`@Disabled` blind spot (WR-04), both proven in both directions with real evidence, RED-on-mutation, and diff-clean reverts.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-08-27T10:16:00-04:00 (approx, first real-capture attempt)
- **Completed:** 2026-08-27T10:36:15-04:00 (final task commit)
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- **CR-01 closed and proven on real captures, both directions.** `INFRA_PATTERN` no longer matches
  `DockerClientProviderStrategy` / `RyukResourceReaper` / bare `testcontainers/ryuk` — three
  logger-name/image-name alternatives that a real, unmodified, genuinely GREEN
  `mvn -B test -Dtest=V13BackfillMigrationIT` capture (`BUILD SUCCESS`, `Tests run: 1, Failures: 0,
  Errors: 0`) hit **6 times**. Before the fix, the unmodified script classified that same healthy
  capture as `INFRASTRUCTURE — container/Docker layer failed, NOT a test defect`; a genuine
  assertion failure appended to it classified `MIXED — INFRASTRUCTURE first...re-run, do NOT
  quarantine`. After the fix: the healthy capture yields `UNKNOWN`, the assertion capture yields
  `TEST FAILURE`, and a genuinely, independently captured infrastructure failure (forced via a
  bogus Ryuk image tag, never hand-written) still yields `INFRASTRUCTURE`.
- **WR-05 closed.** `ASSERT_PATTERN` gained an `at com\.futbold\.` stack-frame alternative. A
  genuine thrown-exception test error (`Failures: 0, Errors: 1`) previously matched neither
  signature family and fell to `UNKNOWN`; it now classifies `TEST FAILURE`. Verified zero hits on
  the real infra capture, so the addition does not invert the defect.
- **WR-07 closed.** The classifier's fixture suite now carries `TC_PREAMBLE` — the two
  `DockerClientProviderStrategy` INFO lines, copied verbatim from the real green capture — on the
  assertion-side, clean, mixed, and HTTP-500 fixtures. RED-on-mutation proved this is what makes
  the suite capable of observing the CR-01 class of bug: reverting `INFRA_PATTERN` to include the
  deleted alternative turned 4 fixtures RED (`19 passed, 4 failed`), where before this task's
  change none of them could have observed that regression at all.
- **WR-04 closed.** `ledger_offenders()` now matches `@Disabled` by annotation SHAPE, not by one
  literal spelling: admits the fully-qualified `@org.junit.jupiter.api.Disabled` form (previously
  invisible — `candidates=0 offenders=0` on a real quarantine, reproduced verbatim below), rejects
  a conditional annotation (`@DisabledOnOs`) and a `//`-commented mention as non-candidates. The
  filed-todo match is also anchored to the class name via surrounding non-identifier characters,
  closing the unanchored-substring secondary finding.
- All three corrections independently diverged from the review's suggested replacement text where
  that text was wrong (see Deviations) — the plan's stated trap was real, and pasting either
  verbatim would have shipped a dead branch or a fragile, order-dependent match.

## Task Commits

Each task was committed atomically:

1. **Task 1: Correct both signature families, proven on real captured logs in both directions** - `262046c` (fix)
2. **Task 2: Give the classifier's fixtures the realism that would have caught this** - `8f0d376` (test)
3. **Task 3: Close the D-03 ledger's annotation-shape blind spot** - `f7d2ff1` (fix)

**Plan metadata:** this commit (docs: complete plan) — see final commit below.

## Files Created/Modified

- `scripts/ci-classify-backend-failure.sh` - `INFRA_PATTERN` (CR-01) and `ASSERT_PATTERN` (WR-05)
  corrected; UNKNOWN prose broadened
- `scripts/__tests__/ci-classify-backend-failure.test.sh` - `TC_PREAMBLE` added and applied to
  f3/f4/f5/f8 (WR-07); new fixture f10 for the genuine-error case (WR-05)
- `scripts/__tests__/failsafe-binding.test.sh` - `ledger_offenders()`'s `DISABLE_SHAPE` match
  (WR-04); reason extraction and todo-match anchoring; three new fixture cases
- `scripts/__tests__/README.md` - counts reconciled for both modified suites
  (`ci-classify-backend-failure.test.sh` 21→23, `failsafe-binding.test.sh` 23→28)

## Evidence — verbatim verdict blocks

### CR-01: BEFORE the fix, on real-green-plus-assertion.log (real green capture + a genuine appended assertion failure)

```
==============================================================
 BACKEND FAILURE CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)
==============================================================
  infrastructure signature matches: 6
  assertion signature matches:      4
```

### CR-01: BEFORE the fix, on real-green.log itself (a fully healthy, BUILD SUCCESS run — no regression at all)

```
==============================================================
 BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE — container/Docker layer failed, NOT a test defect
==============================================================
  infrastructure signature matches: 6
  assertion signature matches:      0
```

### AFTER the fix, same four real captures

`real-green-plus-assertion.log`:
```
==============================================================
 BACKEND FAILURE CLASSIFICATION: TEST FAILURE — a real assertion failed
==============================================================
  infrastructure signature matches: 0
  assertion signature matches:      5
```

`real-green-plus-error.log` (genuine thrown NullPointerException, Failures: 0, Errors: 1 — WR-05):
```
==============================================================
 BACKEND FAILURE CLASSIFICATION: TEST FAILURE — a real assertion failed
==============================================================
  infrastructure signature matches: 0
  assertion signature matches:      1
```

`real-infra.log` (a genuine, independently captured infrastructure failure — see below):
```
==============================================================
 BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE — container/Docker layer failed, NOT a test defect
==============================================================
  infrastructure signature matches: 5
  assertion signature matches:      0
```

`real-green.log` (the healthy run — must NOT manufacture a verdict):
```
==============================================================
 BACKEND FAILURE CLASSIFICATION: UNKNOWN — neither an infrastructure nor an assertion signature matched
==============================================================
  infrastructure signature matches: 0
  assertion signature matches:      0
```

### How `real-infra.log` was captured

`DOCKER_HOST` pointed at a nonexistent socket did **not** reproduce a failure on this box:
`~/.testcontainers.properties` pins `docker.client.strategy=UnixSocketClientProviderStrategy`,
which tries fixed candidate paths (`/var/run/docker.sock`) regardless of `DOCKER_HOST`. Even after
temporarily removing that file (backed up and restored via a trap), the same strategy is still
tried first in the discovery list and still finds the real socket before
`EnvironmentAndSystemPropertyClientProviderStrategy` gets a turn. The real, deterministic,
independently-forced infra failure was produced instead via:

```bash
TESTCONTAINERS_RYUK_CONTAINER_IMAGE="testcontainers/ryuk:nonexistent-tag-xyz-84-12" \
  mvn -B test -Dtest=V13BackfillMigrationIT
```

This produces a genuine `org.testcontainers.containers.ContainerFetchException` /
`com.github.dockerjava.api.exception.NotFoundException: Status 404` — a real Docker daemon
response to a real (bogus) image pull, not a hand-invented string — without touching the shared
Docker socket other agents on this box may be using.

### Per-alternative zero-hit verification against `real-green.log` (each surviving `INFRA_PATTERN` alternative)

```
ContainerLaunchException -> 0 hits
Could not start container -> 0 hits
Container startup failed -> 0 hits
Timed out waiting for container port -> 0 hits
dockerjava\.api\.exception -> 0 hits
InternalServerErrorException: Status 500 -> 0 hits
Could not find a valid Docker environment -> 0 hits
```

## RED-on-mutation proofs

### Task 2 — reverting `INFRA_PATTERN` to include the deleted `DockerClientProviderStrategy` alternative

```
  FAIL: [f3] a genuine assertion failure classified TEST FAILURE
  FAIL: [f4] a clean log yields UNKNOWN — no verdict is manufactured
  FAIL: [f8] an application HTTP 500 alongside a real assertion failure classified TEST FAILURE, not infrastructure
  FAIL: [f10] a genuine test error (Failures: 0, Errors: 1, a thrown exception) classified TEST FAILURE, not UNKNOWN
Results: 19 passed, 4 failed
```
Reverted; `git diff --exit-code scripts/ci-classify-backend-failure.sh` clean afterward.

### Task 2 — removing the `at com\.futbold\.` evidence from `ASSERT_PATTERN`

```
FAIL: [f10] a genuine test error (Failures: 0, Errors: 1, a thrown exception) classified TEST FAILURE, not UNKNOWN
Results: 22 passed, 1 failed
```
Reverted; `git diff --exit-code` clean afterward.

### Task 3 — reverting `ledger_offenders()`'s annotation match to the single literal `@Disabled` spelling

```
FAIL: [its] D-03 ledger fixture — the fully-qualified @org.junit.jupiter.api.Disabled form is seen as a candidate (WR-04 — pre-fix this was candidates=0)
FAIL: [its] D-03 ledger fixture — the fully-qualified form with no filed todo is an offender
FAIL: [its] D-03 ledger fixture — fully-qualified offender line names FullyQualifiedDisabledFixtureIT
FAIL: [its] D-03 ledger fixture — @DisabledOnOs is a platform condition, not a quarantine (candidates=0)
FAIL: [its] D-03 ledger fixture — a commented-out @Disabled on an enabled class is not a candidate
Results: 23 passed, 5 failed
```
The literal-substring match false-flags BOTH non-quarantine shapes too (a substring `@Disabled` is
present inside `@DisabledOnOs` and inside `// @Disabled ...`) — reproducing all three of WR-04's
probed rows in one mutation. Reverted; `git diff --exit-code` clean afterward.

## WR-04 — pre-fix vs post-fix, isolated function call (not the full suite)

```
=== PRE-FIX (OLD) ledger_offenders on FullyQualifiedDisabledFixtureIT ===
SUMMARY candidates=0 offenders=0

=== POST-FIX ledger_offenders on FullyQualifiedDisabledFixtureIT ===
OFFENDER FullyQualifiedDisabledFixtureIT: @Disabled with a reason but no todo under <todo_dir> names it
SUMMARY candidates=1 offenders=1

=== POST-FIX ledger_offenders on ConditionalDisabledFixtureIT ===
SUMMARY candidates=0 offenders=0

=== POST-FIX ledger_offenders on CommentedDisabledFixtureIT ===
SUMMARY candidates=0 offenders=0
```

## Live D-03 ledger check (real tree, unchanged from before this plan)

```
PASS: [its] D-03 ledger — zero @Disabled ITs on this tree; evaluated 0 candidates (a vacuous pass is stated explicitly, not implied)
```

## TC_PREAMBLE verbatim diff against the real capture

```
$ diff tc-preamble-extracted.txt real-green-preamble-lines.txt
IDENTICAL
```
(two lines: the `Loaded ...UnixSocketClientProviderStrategy` and `Found Docker environment with
local Unix socket` INFO lines, byte-for-byte from the real green capture's lines 31–32.)

## Suite results (final state, all green)

```
$ bash scripts/__tests__/ci-classify-backend-failure.test.sh
Results: 23 passed, 0 failed

$ bash scripts/__tests__/failsafe-binding.test.sh
Results: 28 passed, 0 failed

$ bash scripts/__tests__/ci-wiring.test.sh
Results: 52 passed, 0 failed
  PASS: [D-14] ci-classify-backend-failure.test.sh: observed passed-assertion count matches README's quoted count
  PASS: [D-14] failsafe-binding.test.sh: observed passed-assertion count matches README's quoted count

$ bash scripts/__tests__/doc-links.test.sh
Results: 6 passed, 0 failed
```

## Decisions Made

- **Diverged from the review's suggested `INFRA_PATTERN`** (see key-decisions in frontmatter): the
  suggested text carried `Could not find a valid Docker environment.*DockerClientProviderStrategy`,
  fully subsumed by the bare `Could not find a valid Docker environment` alternative already
  present in the same expression. Adopting it verbatim would have shipped a dead regex branch — the
  exact trap the plan warned about. Each surviving alternative was independently re-derived and
  verified to contribute zero hits on the real green capture.
- **Diverged from the review's suggested `ASSERT_PATTERN`** for WR-05: rejected
  `<<< ERROR!.*com\.futbold` because Failsafe's real per-method line for BOTH a genuine test error
  and a genuine infrastructure error places the class name mention BEFORE the `<<< ERROR!` marker
  on that line (confirmed against the real infra capture) — the review's ordering-dependent pattern
  only avoided a false match by the accident of one capture's specific layout, not by construction.
  Used a stack-frame anchor (`at com\.futbold\.`) instead: proven to fire only once the test
  method's own code is executing (which cannot happen during a container-startup failure, since
  that exception is thrown from `TestcontainersExtension`/`GenericContainer` before any project
  code runs), verified zero hits on the real infra capture.
- **Real infra capture required a different technique than DOCKER_HOST.** `~/.testcontainers.properties`
  on this box pins `UnixSocketClientProviderStrategy`, which bypasses `DOCKER_HOST` entirely by
  trying fixed candidate socket paths. Removing that file (backed up/restored via trap) still did
  not help, because the same strategy is tried first in the fallback list and still finds the real
  socket. A bogus `TESTCONTAINERS_RYUK_CONTAINER_IMAGE` tag produced a genuine, deterministic,
  non-destructive infrastructure failure instead (a real Docker `404` on a real, if bogus, image
  pull) without touching the shared Docker daemon.

## Deviations from Plan

**None beyond the two documented pattern-text divergences above**, which are explicitly
anticipated and required by the plan itself ("if a suggestion is wrong, say so and diverge").

### Auto-fixed Issues (Rule 1 — incidental correctness fix while implementing the plan)

**1. [Rule 1 - Bug] Reason-extraction regex did not admit the fully-qualified `@Disabled` prefix**
- **Found during:** Task 3 (closing the WR-04 shape-match blind spot)
- **Issue:** The original `sed` pattern for extracting the `@Disabled("reason")` string required
  the literal substring `@Disabled(` immediately following the annotation `@` — which the
  fully-qualified form `@org.junit.jupiter.api.Disabled("reason")` never contains (the `@` is
  followed by `org.junit...`, not `Disabled`). Left unfixed, a correctly filed, fully-qualified
  quarantine WITH a reason and a matching todo would still be misreported via the "carries no
  reason string" branch instead of being recognised as fully compliant.
- **Fix:** Updated the `sed -En` extraction to also admit the optional `(org\.junit\.jupiter\.api\.)?`
  prefix, matching the same shape used for the disable-line detection itself.
- **Files modified:** `scripts/__tests__/failsafe-binding.test.sh`
- **Verification:** The isolated pre-fix/post-fix probe above shows the post-fix run correctly
  routes to the "no filed todo" offense (not "no reason string") for the fully-qualified fixture.
- **Committed in:** `f7d2ff1` (Task 3 commit)

---

**Total deviations:** 1 auto-fixed (1 bug), plus 2 documented, plan-anticipated pattern-text
divergences from the review's suggestions.
**Impact on plan:** The reason-extraction fix is a correctness completion of the same WR-04 change
already in scope for Task 3 — no scope creep.

## Issues Encountered

- Docker gave one transient `500 Internal Server Error` on `docker info` early in the session (the
  orchestrator's note about this box being under heavy load from other agents) — resolved on retry
  within seconds; not a code or environment defect.
- The first `mvn -B test -Dtest=V13BackfillMigrationIT` attempt failed at ryuk container create
  (the exact D-05/D-06 measured flakiness this phase exists to classify) — retried and got a clean
  `BUILD SUCCESS` capture on the second attempt, used as `real-green.log` throughout.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both classifier signature families are now verified correct in both directions against real
  captures, and the fixture suite is structurally capable of observing the class of regression that
  let CR-01 ship. The D-03 ledger recognises every legal `@Disabled` spelling.
- TEST-09's coverage disposition remains `unresolved` per the plan's own `<coverage_disposition>` —
  this plan closed the two reproduced TEST-09-adjacent defects but does not by itself constitute an
  enumerated edge set for "every IT is in a known state." TEST-07's row likewise carries forward
  unresolved. Neither the Phase 84 ROADMAP checkbox nor REQUIREMENTS.md TEST-07/08/09 were touched
  by this plan (verified: `grep -n "Phase 84" .planning/ROADMAP.md` still shows `[ ]`; TEST-07/08/09
  still read `Gaps Found`).
- No captured log was left in the repository working tree; `~/.testcontainers.properties` was
  restored byte-identical to its pre-plan state.

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-27*

## Self-Check: PASSED

All claimed created/modified files exist on disk; all three task commit hashes (`262046c`,
`8f0d376`, `f7d2ff1`) are present in `git log`.
