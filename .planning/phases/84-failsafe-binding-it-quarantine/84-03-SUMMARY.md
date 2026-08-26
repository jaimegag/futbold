---
phase: 84
plan: 84-03
title: Ryuk disable (D-05) and failure classifier (D-06)
requirements: [TEST-07, TEST-09]
wave: 3
status: complete
completed: 2026-08-25

actuals:
  tasks: 3
  commits: 1
  failsafe_binding_assertions: 33
  classifier_suite_assertions: 16
  ci_wiring_count: 52

key-files:
  created:
    - scripts/ci-classify-backend-failure.sh
    - scripts/__tests__/ci-classify-backend-failure.test.sh
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/failsafe-binding.test.sh
    - scripts/__tests__/ci-wiring.test.sh
    - scripts/__tests__/README.md

key-decisions:
  - "The classifier exits 0 after any successful classification. The job is already red from the maven step; a second red step adds noise, not information. Its teeth come from the fixture suite, not its exit code."
  - "MIXED reports INFRASTRUCTURE first — a dead daemon cascades into every class, so assertion-shaped fallout is a symptom rather than an independent finding."
  - "Every new static pin operates on an EXTRACTED test-backend job block, never a whole-file substring. Proven by a move-and-revert: relocating the ryuk line to test-frontend left the file count at 1 (a naive count would pass) and the anchored assertion still caught it."

requirements-completed: [TEST-07, TEST-09]
---

# Plan 84-03: Ryuk disable + failure classifier — Summary

**D-05 and D-06 are implemented and pinned. A red backend build now states, in one greppable line,
whether the cause was container infrastructure or a real assertion — and no retry exists anywhere to
mask a genuine regression.**

## Task Commits

1. **Tasks 1–3 + summary** — this commit (feat)

## Task 1 — classifier written, both `test-backend` jobs wired

`scripts/ci-classify-backend-failure.sh` (mode 755) reads a captured maven log and emits one of four
verdicts — INFRASTRUCTURE, TEST FAILURE, MIXED, UNKNOWN — with a bounded evidence excerpt and a
mirror onto `GITHUB_STEP_SUMMARY`. It fails closed on its own input (missing argument exits 2,
absent file exits 3, unreadable exits 4), because a classifier silently reporting nothing on a wrong
path is the same defect class this phase closes.

Both workflows' `test-backend` job received three identical edits:

| Property | cloudrun | railway |
|---|---|---|
| `TESTCONTAINERS_RYUK_DISABLED` (D-05) | 1, in `test-backend` only | 1, in `test-backend` only |
| `set -o pipefail` before the tee | present | present |
| classifier behind `if: failure()` | present | present |

The two `test-backend` blocks are byte-identical (verified by `diff`).

**Why the pipefail line is not optional:** the maven step now pipes to `tee` so the classifier has a
log to read. Without pipefail the step reports **tee's** exit code — a failed build would deploy.
That is the exact trap that laundered a failure into a pass twice in this repo. It is declared twice
over (`shell: bash` implies it; the explicit line makes it greppable and obvious) and pinned by two
separate assertions.

## Task 2 — every verdict proven against a fixture

`scripts/__tests__/ci-classify-backend-failure.test.sh` — **16 assertions, 16 passed**. It invokes
the real, unmodified script by its repo path; no classification logic is duplicated inside the suite,
because a suite that restated the patterns would pass while the shipped script was broken.

| Fixture | Shape | Expected | Result |
|---|---|---|---|
| 1 | ryuk create -> Docker HTTP 500, every class down (**run-2, measured**) | INFRASTRUCTURE | ✓ |
| 2 | `postgres:16` retries exhausted at 115s, six classes passing (**run-3, measured**) | INFRASTRUCTURE | ✓ |
| 3 | Failsafe failure count + opentest4j mismatch | TEST FAILURE | ✓ |
| 4 | clean successful run | UNKNOWN (no verdict manufactured) | ✓ |
| 5 | both families present | MIXED, infrastructure first | ✓ |
| 6 | missing / no-argument input | non-zero, names the path | ✓ |
| — | 60 matching lines | bounded excerpt | 5 lines, not 60 |

Fixture 2 is the one that matters most in practice: six classes pass and one "fails", which is the
shape most likely to be misread as a broken test and answered with a quarantine. D-04 forbids exactly
that, and the classifier now says so in the CI log.

## Task 3 — D-05 and D-06 pinned against drift

`failsafe-binding.test.sh` extended from 15 to **33 assertions**, all green. Each new assertion
operates on an extracted `test-backend` job block.

### The anchoring teeth-proof (apply-then-revert)

The reaper env line was moved from `test-backend` into `test-frontend` in `ci-cloudrun.yml`:

```
file total occurrences: 1          <- a naive whole-file count still passes
suite_exit=1
  FAIL: [test-backend] ci-cloudrun.yml does not set TESTCONTAINERS_RYUK_DISABLED in test-backend
Results: 32 passed, 1 failed       <- exactly one assertion caught it
```

Reverted; back to 33/33. This is the `[D-13]` failure mode — an unanchored substring match passing
vacuously while the real key had moved — demonstrated closed rather than asserted closed.

## Deviations

**One acceptance criterion fails its literal grep while satisfying its intent** (third instance of
this pattern in the phase; the previous two are recorded in 84-02).

`grep -ciE 'retry|rerunFailingTestsCount'` over both workflows was required to return 0. It returns
**1 each** — matching this comment, which exists to explain the decision:

```yaml
# D-06: report, never retry. A retry could mask a genuine regression; the real problem was
# that infrastructure errors were indistinguishable from test failures.
```

Verified there is no retry **mechanism**: no retry action, no `nick-fields/retry`, no
`continue-on-error`, no loop, exactly one `mvn --batch-mode verify` invocation per workflow, and
`rerunFailingTestsCount` absent from `backend/pom.xml`. The word appears only where it is being
ruled out.

## Verification

Full local sweep — **all 12 suites green**:

```
ci-classify-backend-failure PASS   ci-verify-backend-origin PASS   ci-wiring PASS
confirm-target PASS   csv-cleanup PASS   db-import-local PASS
db-migration.integration PASS   deploy-cloudrun-resolution PASS   doc-links PASS
failsafe-binding PASS   identity-scrub PASS   seed-demo PASS
```

- `failsafe-binding.test.sh` → 33 passed, 0 failed
- `ci-classify-backend-failure.test.sh` → 16 passed, 0 failed
- `ci-wiring.test.sh` → 52 passed, 0 failed (reconciled 51 → 52 from a fresh run, never computed)
- `ryuk_total_cloudrun=1`, `ryuk_total_railway=1`
