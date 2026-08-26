---
phase: 84
plan: 84-02
title: Non-vacuity guard with teeth
requirements: [TEST-08, TEST-09]
wave: 2
status: complete
completed: 2026-08-25

actuals:
  tasks: 3
  commits: 1
  suite_assertions: 15
  ci_wiring_count: 51

key-files:
  created:
    - scripts/__tests__/failsafe-binding.test.sh
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - scripts/__tests__/README.md
    - scripts/__tests__/ci-wiring.test.sh
  touched-and-reverted:
    - backend/pom.xml

key-decisions:
  - "The suite never invokes maven. ci-wiring's [D-14] re-runs every DB-free suite on each push; a suite that shelled out to a build would add minutes there and make Docker a dependency of a DB-free check. Stated in the suite header so nobody 'improves' it later."
  - "Loops accumulate into one counter and assert once. A per-file assertion count would drift whenever an IT is added or removed, punishing unrelated work for this suite's [D-14] bookkeeping."
  - "V-80-R1 observed live: ci-wiring reported 51 while its pinned literal and README both said 50, and it PASSED — the self-pin compares two static values, never reality. Read the real number, never computed it."

requirements-completed: [TEST-08, TEST-09]
---

# Plan 84-02: Non-vacuity guard with teeth — Summary

**TEST-08 is satisfied by observation, not assertion. A `verify` engineered to run zero ITs was shown
green without the guard and red with it — same tree, same command, one flag apart — and a new static
suite fails loudly if anyone deletes or downgrades the binding 84-01 landed.**

## Task Commits

1. **Tasks 1–3 + summary** — this commit (test)

## Task 1 — `failsafe-binding.test.sh`

**15 assertions, 15 passed, 607ms**, mode 755, no build invoked.

Seven binding properties (declared once; `integration-test` bound; `verify` bound — separately,
because binding only the first runs ITs without ever failing the build; `failIfNoTests=true`;
`classesDirectory` past the fat jar; no local `<version>`), four CI-invocation properties scoped to
each workflow's extracted `test-backend` job block, and four IT-set properties: a non-vacuity floor,
a named anchor (`MatchControllerIT.java`), the D-03 quarantine ledger, and a check that no
`disabledWithoutDocker` escape hatch exists.

### A defect I introduced and caught

The first draft contained **seven instances of `printf ... | grep -q`** — the exact SIGPIPE-racy
pattern fixed in `_helpers.sh` on 2026-08-23 and now forbidden by `ci-wiring`'s `[D-07(5)]`. Under
`set -o pipefail`, `grep -q` exits on first match, the producer takes SIGPIPE, the pipeline returns
141, and the check reports a failure that never happened. All seven were converted to here-strings,
and the header now records the measurement (90 spurious failures in 500 runs on a 23KB haystack) so
the pattern is not reintroduced. Caught by the plan's own acceptance criteria, which is what they
are for.

## Task 2 — wired into both deploy gates

`cloudrun_wired=1`, `railway_wired=1`, `readme_documented=4`, step name byte-identical in both files.
`git diff .github/workflows/` shows exactly four added lines — two per file, both inside the
`test-scripts` job. No `test-backend`, `test-frontend`, or `deploy` line appears.

**V-80-R1 caught in the act.** After the new suite joined the on-disk set, `ci-wiring.test.sh`
reported `Results: 51 passed, 0 failed` while its pinned literal AND its README figure both still
said **50** — and the run was green. Its `[D-14]` self-pin compares those two static values to each
other and never to the real count, exactly as its own comment documents. Per the plan, the number was
read from a fresh run rather than computed; both were updated to 51. This is the residual Phase 85's
TEST-12 exists to close, observed live rather than argued from theory.

## Task 3 — both guard layers proven

### Proof A — runtime layer, three states

| State | Configuration | Exit | Build | IT reports |
|---|---|---|---|---|
| **A** | non-matching include, `failIfNoTests=false` | **0** | **SUCCESS** | **0** |
| **B** | non-matching include, `failIfNoTests=true` | **1** | **FAILURE** | 0 |
| **C** | shipped pom | **0** | **SUCCESS** | **7** (62 tests) |

State A — the original defect reproduced on today's tree:

```
[INFO] Tests run: 59, Failures: 0, Errors: 0, Skipped: 0
[INFO] --- failsafe:3.5.2:verify (integration-tests) @ futbold ---
[INFO] No tests to run.
[INFO] BUILD SUCCESS
```

State B — red, and red for the right reason:

```
[ERROR] Failed to execute goal org.apache.maven.plugins:maven-failsafe-plugin:3.5.2:integration-test
        (default) on project futbold: No tests were executed!
        (Set -DfailIfNoTests=false to ignore this error.)
```

Note what State A establishes beyond the obvious: Failsafe **is** bound and both goals fire. It ran,
matched nothing, and passed the build. Presence of the machinery is not the same as gating — which is
why `failIfNoTests` carries more weight than any include list. The induced cause differs from the
original v0.1 cause (non-matching Failsafe include vs Surefire defaults never matching `*IT.java`),
and the symptom is identical. That is the point.

### Proof B — static layer, two deletions

| Sabotage | Exit | Failures |
|---|---|---|
| Delete the whole Failsafe plugin element | **1** | **5**, each naming a missing property |
| `failIfNoTests` true → false | **1** | **exactly 1**, on that property |

Surgical: one flag changed, one assertion red. A guard that reddened wholesale on any edit would be
much weaker evidence.

### How every exit code was obtained

All five (`STATE_A/B/C`, `B1`, `B2`) were read from `$?` **on the command itself**, redirecting output
to a scratchpad file — never through a pipe, and no `| tail` or `| grep` in the exit path. This is not
a theoretical precaution: that trap laundered a failed build into an apparent pass twice in this repo,
including once earlier in this same session.

## Deviations

Two acceptance criteria fail their literal grep while satisfying their intent. Both are the criteria's
pattern being cruder than the property it tests:

1. **"no non-comment `mvn` hit"** — one hit remains: `readonly VERIFY_CMD='mvn --batch-mode verify'`.
   That is the string the suite asserts *on*, consolidated into a single declaration. The suite
   invokes no build; verified by inspection of every remaining occurrence.
2. **"`grep -c '| grep -q'` is 0"** — one hit remains, on a **comment line** explaining why the
   pattern is banned. The criterion's grep does not exclude comments. Zero executable pipes into
   `grep -q` remain.

## Verification

- `bash scripts/__tests__/failsafe-binding.test.sh` → `Results: 15 passed, 0 failed`, 607ms
- `bash scripts/__tests__/ci-wiring.test.sh` → `Results: 51 passed, 0 failed`
- `stateC_exit=0`, `stateC_it_reports=7`, 62 tests
- `pom_clean=yes` — every temporary edit reverted; `backend/pom.xml` byte-identical to 84-01's commit
