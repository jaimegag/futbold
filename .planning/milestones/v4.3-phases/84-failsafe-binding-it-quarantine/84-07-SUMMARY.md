---
phase: 84-failsafe-binding-it-quarantine
plan: 07
subsystem: testing
tags: [bash, ci-guard, mutation-testing, maven, github-actions]

# Dependency graph
requires:
  - phase: 84-06
    provides: the 49-assertion failsafe-binding.test.sh guard and the fixture-harness pattern this plan reuses for a second suite
provides:
  - a reachable INFRASTRUCTURE verdict on a realistic pure-infrastructure log (WR-02 closed)
  - an anchored INFRA_PATTERN that no longer misroutes a genuine assertion failure mentioning
    an HTTP 500 to "re-run" (WR-03 closed)
  - sanitise_evidence() neutralising a GitHub Actions workflow-command marker in evidence
    excerpts (IN-04 closed)
  - the suite invoking its subject under bash instead of the developer's login shell (WR-04 closed)
  - NOARG_OUT asserted, covering the usage text (IN-02 closed)
  - README.md/[D-14] parity restored at the observed 21-assertion count, section relocated
    beside the other ci-* entries (IN-03 closed)
affects: []

# Actuals (#2632)
actuals:
  tokens: 4375
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Whole-verdict-phrase assertions (`CLASSIFICATION: <VERDICT> —`) instead of a bare verdict
       word — a bare word substring is not discriminating when a neighbouring verdict's banner
       contains it as a substring of its own text (MIXED's banner literally contains the string
       INFRASTRUCTURE)."
    - "sanitise_evidence() as a pipeline stage between grep and the indent sed — evidence
       excerpts sourced from untrusted machine output must be rendered inert before they reach
       a command-interpreting sink (GitHub Actions step output), without changing what content
       is selected."

key-files:
  created: []
  modified:
    - scripts/ci-classify-backend-failure.sh
    - scripts/__tests__/ci-classify-backend-failure.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "Adopted 84-REVIEW.md's suggested INFRA_PATTERN/ASSERT_PATTERN replacement text largely
     verbatim for WR-02/WR-03, after independently verifying it against fixtures rather than
     trusting it by citation — per this plan's opening instruction that the review's diagnosis
     is sound but its fix code proved unreliable once already this phase (CR-01, closed in 84-05)."
  - "sanitise_evidence() only neutralises the LEADING '::' marker (regex anchored to line start
     after optional whitespace), not every '::' occurrence in a line — GitHub Actions only
     recognises a workflow command at the start of a line, so a narrower transform preserves
     more of the original text while still closing the trust boundary."

patterns-established:
  - "Reachability and discrimination proofs performed as scratch-file probes against the real
     classifier BEFORE editing the shipped fixture/pattern, using the session scratchpad
     (outside the repo) rather than committing throwaway fixtures — keeps 'before' evidence
     honest without ever leaving a partial or scratch state in the repo between commits."

requirements-completed: [TEST-09]

coverage:
  - id: D1
    description: "WR-02 closed — a realistic pure-infrastructure log (Failsafe summary line included) now classifies INFRASTRUCTURE, not MIXED; both fixture verdict assertions rewritten to whole-phrase needles that cannot be satisfied by the MIXED banner"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "scripts/__tests__/ci-classify-backend-failure.test.sh reachability proof (classifier run against the same fixture content before/after the ASSERT_PATTERN change) plus two discrimination proofs, all reverted"
        status: pass
    human_judgment: false
  - id: D2
    description: "WR-03 closed — an application HTTP 500 mentioned in prose alongside a genuine assertion failure now classifies TEST FAILURE, not infrastructure; INFRA_PATTERN anchored to the docker-java colon-qualified form"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "scripts/__tests__/ci-classify-backend-failure.test.sh WR-03 reproduction (classifier run against the review's exact repro log before/after the INFRA_PATTERN change) plus one discrimination proof, all reverted"
        status: pass
    human_judgment: false
  - id: D3
    description: "IN-04 closed — an evidence line beginning with a GitHub Actions workflow-command marker is rendered inert in step output while its substantive text survives"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "scripts/__tests__/ci-classify-backend-failure.test.sh fixture f9, plus a manual probe against the real classifier before the fixture was added"
        status: pass
    human_judgment: false
  - id: D4
    description: "WR-04 and IN-02 closed — the suite runs its subject under bash (not the login shell) and asserts the no-argument invocation's usage line"
    requirement: "TEST-09"
    verification:
      - kind: other
        ref: "grep -c 'SHELL:-bash' scripts/__tests__/ci-classify-backend-failure.test.sh = 0; [f6] the no-argument form prints a usage line PASS"
        status: pass
    human_judgment: false
  - id: D5
    description: "README.md/[D-14] parity restored at the observed 21-assertion count; section relocated beside the other ci-* entries (IN-03)"
    verification:
      - kind: other
        ref: "bash scripts/__tests__/ci-wiring.test.sh — [D-11] and [D-14] both PASS, Results: 52 passed, 0 failed"
        status: pass
    human_judgment: false

duration: ~15min
completed: 2026-08-26
status: complete
---

# Phase 84 Plan 07: D-06 Classifier Reachability and Discrimination Summary

**Made the D-06 backend-failure classifier's INFRASTRUCTURE verdict reachable on a real log (WR-02), stopped it misrouting a genuine assertion failure mentioning an HTTP 500 to "re-run" (WR-03), neutralised a workflow-command marker in evidence excerpts (IN-04), and closed three smaller defects (WR-04, IN-02, IN-03) — every fixture verdict assertion is now proven to discriminate between neighbouring verdicts, not just to pass.**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-08-26T14:00:36Z (approx., per STATE.md session baseline)
- **Completed:** 2026-08-26T14:10:47Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- **Task 1 (WR-02):** Narrowed `ASSERT_PATTERN` to require a non-zero `Failures:` count instead of accepting a cascaded `Errors:` count as assertion evidence — container startup never produces a `Failures` count, only `Errors`, so the old pattern made both signature families match on every real Failsafe log and the plain `INFRASTRUCTURE` verdict was unreachable in production. Made f1/f2 fixtures faithful to a real reactor's output by adding the `Tests run:` summary line every real run emits. Replaced the `INFRASTRUCTURE`/`TEST FAILURE`/`UNKNOWN` substring needles (all satisfiable by a neighbouring verdict's banner) with whole-verdict-phrase needles (`CLASSIFICATION: <VERDICT> —`).
- **Task 2 (WR-03, IN-04, WR-04, IN-02):** Anchored `INFRA_PATTERN` to the docker-java colon-qualified form (`InternalServerErrorException: Status 500`) plus a package-prefix alternative, dropping the bare tokens that misrouted a real assertion failure mentioning an HTTP 500. Added `sanitise_evidence()`, wired into both `emit()` evidence excerpt blocks, neutralising a leading GitHub Actions workflow-command marker. Switched `run_subject()` and the no-argument invocation to plain `bash`. Asserted `NOARG_OUT` for a usage line. Added fixtures f8 (WR-03) and f9 (IN-04).
- **Task 3 (IN-03, README parity):** Updated the `ci-classify-backend-failure.test.sh` README section to the observed `21`-assertion count and rewrote its description; relocated the section to sit beside the other `ci-*` entries (between `ci-verify-backend-origin.test.sh` and `confirm-target.test.sh`) instead of after `doc-links.test.sh`. Confirmed `ci-wiring.test.sh`'s `[D-11]`/`[D-14]` blocks pass and ran the full DB-free suite sweep.

## Task Commits

1. **Task 1: Make INFRASTRUCTURE reachable and prove the fixtures can tell (WR-02)** - `91b8be0` (fix)
2. **Task 2: Stop misrouting real failures, and stop the log from talking to the runner (WR-03, IN-04, WR-04, IN-02)** - `ea070e3` (fix)
3. **Task 3: Restore count parity and re-run the full DB-free set** - `53a30f8` (docs)

## Files Created/Modified

- `scripts/ci-classify-backend-failure.sh` — `ASSERT_PATTERN` narrowed (Failures, not Errors); `INFRA_PATTERN` anchored to the docker-java colon-qualified form and package prefix; `sanitise_evidence()` added and wired into both evidence excerpt blocks
- `scripts/__tests__/ci-classify-backend-failure.test.sh` — f1/f2 fixtures gained realistic Failsafe summary lines; f1–f4 verdict needles rewritten to whole phrases; `run_subject()` and the no-argument invocation switched to plain `bash`; `NOARG_OUT` asserted; new fixtures f8 (WR-03) and f9 (IN-04); suite 16 → 21 assertions
- `scripts/__tests__/README.md` — `ci-classify-backend-failure.test.sh` section count updated 16 → 21, description rewritten, section relocated beside the other `ci-*` entries

## Decisions Made

- Adopted 84-REVIEW.md's suggested `INFRA_PATTERN`/`ASSERT_PATTERN` replacement text largely verbatim for WR-02/WR-03, but only after independently verifying each against a real fixture run rather than trusting it by citation — this phase's own CR-01 fix code (from the same review) was already proven broken once, so the review's diagnosis was treated as trustworthy while its code was treated as a starting point to verify.
- `sanitise_evidence()` neutralises only the LEADING `::` marker (anchored to line start after optional whitespace) rather than every `::` occurrence in a line — GitHub Actions only recognises a workflow command when it begins the line, so a narrower transform preserves more of the original evidence text while still closing the trust boundary.

## Deviations from Plan

None - plan executed exactly as written.

## Reproduction-Then-Closure Records (verbatim)

### WR-02 — INFRASTRUCTURE reachability

Fixture content (the post-fix f1 shape — ryuk/Docker-500 with the reactor-wide `Tests run:` summary line every real Failsafe run emits) run against the classifier BEFORE and AFTER the `ASSERT_PATTERN` change:

**BEFORE** (`ASSERT_PATTERN` still accepting a cascaded `Errors:` count as assertion evidence):
```
 BACKEND FAILURE CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)
```

**AFTER** (`ASSERT_PATTERN` now requires a non-zero `Failures:` count):
```
 BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE — container/Docker layer failed, NOT a test defect
```

### WR-03 — misrouting closed

The review's exact reproduction log (`Status 500 returned by GlobalExceptionHandler` / `[ERROR] Tests run: 4, Failures: 1, Errors: 0` / `org.opentest4j.AssertionFailedError`) run against the classifier BEFORE and AFTER the `INFRA_PATTERN` change:

**BEFORE** (bare `Status 500`/`InternalServerErrorException` tokens still in `INFRA_PATTERN`):
```
 BACKEND FAILURE CLASSIFICATION: MIXED — INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)
```

**AFTER** (bare tokens dropped, anchored to the docker-java colon-qualified form):
```
 BACKEND FAILURE CLASSIFICATION: TEST FAILURE — a real assertion failed
```

## Full f1/f2 Verdict Lines (final, committed tree)

```
[f1] $ bash scripts/ci-classify-backend-failure.sh f1-ryuk.log | grep CLASSIFICATION
 BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE — container/Docker layer failed, NOT a test defect

[f2] $ bash scripts/ci-classify-backend-failure.sh f2-postgres.log | grep CLASSIFICATION
 BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE — container/Docker layer failed, NOT a test defect
```

f1 was also re-verified after the WR-03 `INFRA_PATTERN` narrowing (Task 2) — the anchored token still matches the fixture it was measured from:
```
 BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE — container/Docker layer failed, NOT a test defect
```

## IN-04 — Sanitised Evidence Line (read off real output, not inferred)

Probe log: `::error::org.testcontainers.containers.ContainerLaunchException: Container startup failed for image postgres:16`

Emitted evidence line (from the real classifier's stdout):
```
    : :error::org.testcontainers.containers.ContainerLaunchException: Container startup failed for image postgres:16
```

The leading `::` marker is broken (a space now separates the two colons — GitHub Actions only recognises a workflow command when `::` begins the line), and the substantive text (`error::org.testcontainers.containers.ContainerLaunchException: Container startup failed for image postgres:16`) survives intact. The `f9` fixture in the committed suite performs the equivalent check via a line-start regex (`^[[:space:]]*::error::` must NOT match) plus an `assert_contains` on the substantive text.

## Discrimination Proofs (verbatim `Results:` and FAIL lines, both mutated and reverted)

### Discrimination Proof A — f1's needle pointed at the MIXED-only phrase

**Mutated** (f1's expected verdict changed from `CLASSIFICATION: INFRASTRUCTURE —` to `CLASSIFICATION: MIXED —`):
```
  FAIL: [f1] realistic ryuk log with Failsafe summary lines classified INFRASTRUCTURE, not MIXED
        expected to contain: $'CLASSIFICATION: MIXED \342\200\224'
        actual output:       $'\n==============================================================\n BACKEND FAILURE CLASSIFICATION: INFRASTRUCTURE \342\200\224 container/Docker layer failed, NOT a test defect\n==============================================================\n  ...'
Results: 15 passed, 1 failed
```

**Reverted** (`diff` against a pre-mutation copy = byte-identical before re-running):
```
Results: 16 passed, 0 failed
```
(16, not 21 — this proof was run mid-Task-1, before Task 2's f8/f9 fixtures existed.)

### Discrimination Proof B — `ASSERT_PATTERN` reverted to its old form (cascaded Errors accepted)

**Mutated** (`ASSERT_PATTERN` restored to `'Tests run:.*Failures: [1-9]|Tests run:.*Errors: [1-9]|...'`, fixtures kept in their new, faithful form):
```
  FAIL: [f1] realistic ryuk log with Failsafe summary lines classified INFRASTRUCTURE, not MIXED
        expected to contain: $'CLASSIFICATION: INFRASTRUCTURE \342\200\224'
        actual output:       $'\n...\n BACKEND FAILURE CLASSIFICATION: MIXED \342\200\224 INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)\n...'
  FAIL: [f2] realistic postgres-timeout log with Failsafe summary lines classified INFRASTRUCTURE, not MIXED
        expected to contain: $'CLASSIFICATION: INFRASTRUCTURE \342\200\224'
        actual output:       $'\n...\n BACKEND FAILURE CLASSIFICATION: MIXED \342\200\224 INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)\n...'
Results: 14 passed, 2 failed
```

**Reverted** (`diff` against a pre-mutation copy = byte-identical before re-running):
```
Results: 16 passed, 0 failed
```

### Discrimination Proof — WR-03 (bare HTTP-500 token restored to `INFRA_PATTERN`)

**Mutated** (`INFRA_PATTERN` reverted to include bare `InternalServerErrorException`/`Status 500`, f8 fixture kept as authored):
```
  FAIL: [f8] an application HTTP 500 alongside a real assertion failure classified TEST FAILURE, not infrastructure
        expected to contain: $'CLASSIFICATION: TEST FAILURE \342\200\224'
        actual output:       $'\n...\n BACKEND FAILURE CLASSIFICATION: MIXED \342\200\224 INFRASTRUCTURE first, then assertions (a dead daemon cascades; treat the container failure as the root cause)\n  infrastructure signature matches: 1\n  assertion signature matches:      2\n\n  --- infrastructure evidence (first 5) ---\n    Status 500 returned by GlobalExceptionHandler\n...'
Results: 20 passed, 1 failed
```

**Reverted** (`diff` against a pre-mutation copy = byte-identical before re-running):
```
Results: 21 passed, 0 failed
```

All mutations were performed on the live tree with a pre-mutation copy saved to the session scratchpad first (never inside the repo), and each revert was confirmed via `diff` against that scratchpad copy before re-running the suite. `git status --short` showed only the pre-existing untracked `.planning/milestone.lock` throughout — no scratch file was ever left inside the repository.

## README Count Parity (Task 3)

`readme_count=**21 assertions.**` matches the `ci-classify-backend-failure.test.sh` run's `Results: 21 passed, 0 failed` in the same verification loop. `ci-wiring.test.sh`'s `[D-14]` block confirmed this by re-running the suite itself:
```
PASS: [D-14] ci-classify-backend-failure.test.sh: observed passed-assertion count matches README's quoted count
```

Section order (`grep -n '^### ' scripts/__tests__/README.md`) now shows `ci-classify-backend-failure.test.sh` at line 48, immediately after `ci-verify-backend-origin.test.sh` (line 26) and before `confirm-target.test.sh` (line 73) — grouped with the other `ci-*` entries rather than after `doc-links.test.sh`.

## Full Local Guard Sweep

| Suite | Result |
|---|---|
| `ci-classify-backend-failure.test.sh` | 21 passed, 0 failed |
| `ci-verify-backend-origin.test.sh` | 29 passed, 0 failed |
| `ci-wiring.test.sh` | 52 passed, 0 failed (`[D-11]` and `[D-14]` both PASS) |
| `confirm-target.test.sh` | 124 passed, 0 failed |
| `csv-cleanup.test.sh` | 13 passed, 0 failed |
| `db-import-local.test.sh` | 4 passed, 0 failed |
| `deploy-cloudrun-resolution.test.sh` | 39 passed, 0 failed |
| `doc-links.test.sh` | 6 passed, 0 failed |
| `failsafe-binding.test.sh` | 49 passed, 0 failed |
| `identity-scrub.test.sh` | 45 passed, 0 failed |
| `seed-demo.test.sh` | 48 passed, 0 failed |

`db-migration.integration.test.sh` was NOT run — out of this plan's scope per its own `<bookkeeping>` instructions (requires a live ephemeral `postgres:16` container; this macOS box has no `timeout` binary, per CLAUDE.md's noted gap, and both prior 84-05/84-06 executors also skipped it for the same reason). Not treated as a blocker or a failure of this plan.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All six findings this plan targeted (WR-02, WR-03, WR-04, IN-02, IN-03, IN-04) are closed with reproduction-then-closure records and discrimination proofs, not merely asserted.
- `scripts/__tests__/README.md` and `ci-wiring.test.sh`'s `[D-14]` parity check are in sync at 21 assertions for `ci-classify-backend-failure.test.sh`.
- Per this plan's `<output>` instructions, the phase's ROADMAP checkbox, Criterion 2 status, and REQUIREMENTS.md TEST-09 status were deliberately NOT changed — that happens after `/gsd-verify-work` re-verifies this plan alongside 84-05/84-06's closures.
- The `db-migration.integration.test.sh` timeout noted in 84-05/84-06 remains unresolved and out of scope for this plan; a future session should spot-check it.

## Self-Check: PASSED

All 3 key-files (`scripts/ci-classify-backend-failure.sh`, `scripts/__tests__/ci-classify-backend-failure.test.sh`, `scripts/__tests__/README.md`) confirmed present on disk. All 3 task commits (`91b8be0`, `ea070e3`, `53a30f8`) confirmed present in `git log --oneline --all`. Suite re-run on the final committed tree: `Results: 21 passed, 0 failed`.

---
*Phase: 84-failsafe-binding-it-quarantine*
*Completed: 2026-08-26*
