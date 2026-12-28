---
phase: 155-carried-debt-closure
plan: 01
subsystem: infra
tags: [bash, grep, tr, maven-config, ci-gate]

requires:
  - phase: 151-skip-flag-ci-check
    provides: "scripts/ci-check-maven-config.sh, its suite and its first step in test-backend"
provides:
  - "The .mvn check reads each file as one line and catches test= and it.test= after -D or --define in any joining, --fail-never, -fail-never, -fn as a whole token and maven.test.failure.ignore"
  - "Suite cases 10 to 12 (24 to 41 assertions)"
  - "Script header, FOUND line, suite README text and CLAUDE.md bullet that say what is matched and that any later spelling is accepted"
affects: [155-02 PROJECT.md residual text and TEST-32 completion, 156 first CI run]

actuals:
  tokens: 4069
  tasks: 3
  commits: 3
plan_head_before: 0919a3278cd474a76f414d7f4ed360785fe72e20
plan_head_after: d35bcb41cfe3f5d9a7d5d08a82a82f9e99171d38

tech-stack:
  added: []
  patterns:
    - "Join a config file into one line with LC_ALL=C tr before a line-based grep, and run the two apart so a failed read is never read as no match"

key-files:
  created: []
  modified:
    - scripts/ci-check-maven-config.sh
    - scripts/__tests__/ci-check-maven-config.test.sh
    - scripts/__tests__/README.md
    - CLAUDE.md

key-decisions:
  - "tr writes the joined text to a variable and grep reads it from a pipe, not a here-string: a here-string that cannot open its temp file exits 1, which the script reads as clean"
  - "One pattern for both files, with -fn matched only as a whole token; any later spelling is accepted (D-06)"

requirements-completed: []  # TEST-32 is shared with 155-02 and completes with that plan

coverage:
  - id: D1
    description: "A -D split from test= by a line break turns the check red, with the file and the flag on one line"
    requirement: "TEST-32"
    verification:
      - kind: integration
        ref: "scripts/__tests__/ci-check-maven-config.test.sh#[TEST-32] case 10: -D and test= on two lines"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every D-01 and D-02 spelling is red and -Dfoo.latest=1 and -Dfoo-fn=1 pass, on BSD and GNU tools"
    requirement: "TEST-32"
    verification:
      - kind: integration
        ref: "bash scripts/__tests__/ci-check-maven-config.test.sh (macOS, and in ubuntu:24.04): 41 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D3
    description: "The script header and the CLAUDE.md bullet list what is caught and say a later spelling is accepted"
    requirement: "TEST-32"
    verification:
      - kind: other
        ref: "grep counts from the plan's acceptance criteria; bash scripts/__tests__/doc-links.test.sh in a clean checkout"
        status: pass
    human_judgment: true
    rationale: "Whether the wording matches the pattern is a reading; no test asserts it"
  - id: D4
    description: "The check does not print PASSED for a file it could not read"
    requirement: "TEST-32"
    verification:
      - kind: manual_procedural
        ref: "one run with a tr shim that exits 1: COULD NOT RUN, exit 2"
        status: pass
    human_judgment: true
    rationale: "The plan lists this prohibition as judgment-verified; it was probed once by hand and no suite case covers it"

duration: 3min
completed: 2026-12-27
status: complete
---

# Phase 155 Plan 01: Wider .mvn flag check Summary

**`scripts/ci-check-maven-config.sh` now reads each `.mvn` config file as one line and turns red on the split, `--define` and failure-hiding spellings named in R-151-01 and R-151-02, while `-Dfoo.latest=1` passes.**

## Performance

- **Duration:** 3 min (from the recorded start, after the required reading)
- **Started:** 2026-12-28T00:20:42Z
- **Completed:** 2026-12-28T00:23:28Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- A `-D` or `--define` followed by `test=` or `it.test=` is red whether joined directly, by `=`, by a space or by a line break.
- `--fail-never`, `-fail-never`, `-fn` (whole token only) and `maven.test.failure.ignore` are red.
- Exit codes, the NUL-byte handling, the `/` argument and the PASSED line are unchanged; the committed `backend/.mvn/` passes.
- The suite went from 24 to 41 assertions, matching the README figure.

## Task Commits

1. **Task 1 (tracer): split -D red end to end** - `003b5711` (fix)
2. **Task 2: the other spellings, harmless tokens, script and suite text** - `e7ebedaa` (fix)
3. **Task 3: CLAUDE.md bullet** - `d35bcb41` (docs)

The tracer gate was re-run on `003b5711` before Task 2 (25 passed, PASSED line unchanged). The run is interactive with `end-of-phase` verification and the tracer's verify is automated only, so there was no checkpoint.

## Red output

**Red run 1** (case 10 added, script unchanged):

```
  FAIL: [TEST-32] case 10: -D and test= on two lines
        expected: 1\ <tmp>/red1/maven.config:\ -D\ test=Foo
        actual:   0\ MAVEN\ CONFIG\ CHECK:\ PASSED\ \(<tmp>/red1/maven.config\ clean\,\ <tmp>/red1/jvm.config\ absent\)
Results: 24 passed, 1 failed
  SELF-COUNT DRIFT: ci-check-maven-config.test.sh — observed 25, README says 24
```

**Red run 2** (all new cases over the script at `bab25d2a`):

```
  FAIL: [TEST-32] case 10: -D and test= on two lines
  FAIL: [TEST-32] case 10: -D and it.test= on two lines
  FAIL: [TEST-32] case 10: -D test= on one line
  FAIL: [TEST-32] case 10: -D it.test= on one line
  FAIL: [TEST-32] case 10: -D=test=
  FAIL: [TEST-32] case 10: --define=test=
  FAIL: [TEST-32] case 10: --define=it.test=
  FAIL: [TEST-32] case 10: --define and test= on two lines
  FAIL: [TEST-32] case 10: --define and it.test= on two lines
  FAIL: [TEST-32] case 10: --fail-never
  FAIL: [TEST-32] case 10: -fail-never
  FAIL: [TEST-32] case 10: -fn
  FAIL: [TEST-32] case 10: maven.test.failure.ignore
  FAIL: [TEST-32] case 10: maven.test.failure.ignore=true in jvm.config
  FAIL: [TEST-32] case 11: CRLF file reports every flag on one line, without -T 1C
Results: 26 passed, 15 failed
  SELF-COUNT DRIFT: ci-check-maven-config.test.sh — observed 41, README says 25
```

The drift line in each red run is expected: the README figure was updated after that run. The plan's third Task 2 verify command was also run after the change and read `Results: 26 passed, 15 failed`.

## Case 12 can fail

Both mutations were made in scratch copies only.

| Mutation of `PATTERN` | Result | Case 12 |
|---|---|---|
| `-d`/`-define` part cut, so a bare `test=` matches | `Results: 32 passed, 9 failed` | red, reported `-Dfoo.latest=1` |
| space-or-end bounds around `-fn` dropped | `Results: 39 passed, 2 failed` | red, reported `-fn` (from `-Dfoo-fn=1`) |

The other 7 failures under the first mutation are the cases whose `-D` or `--define` and `test=` are apart, which need the part that was cut.

## Final results

| Run | Result |
|---|---|
| Suite, macOS (bash 3.2, BSD tools) | `Results: 41 passed, 0 failed`, self-count OK |
| Suite, ubuntu:24.04 | `Results: 41 passed, 0 failed`, self-count OK |
| `bash scripts/ci-check-maven-config.sh` | `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)` |
| `doc-links.test.sh`, clean worktree of `d35bcb41` | `Results: 7 passed, 0 failed`, self-count OK |
| Files changed under `scripts/` and `.github/` since `c3fb3166` | the three planned script files only |

## Files Created/Modified

- `scripts/ci-check-maven-config.sh` - one-line read, widened `PATTERN`, corrected header and FOUND line
- `scripts/__tests__/ci-check-maven-config.test.sh` - `red_case` helper, cases 10 to 12, header text
- `scripts/__tests__/README.md` - coverage text and the 41 figure
- `CLAUDE.md` - the one bullet on the check

## Decisions Made

- The joined text is piped to `grep`, not passed as a here-string (see key-decisions). The plan left the feeding method open.
- `actuals.tokens` is chars/4 over the full `git diff` of the three task commits (16,275 characters). The plan estimated 20,000.

## Deviations from Plan

None - plan executed as written. No auto-fixes were needed. One housekeeping step: the Task 2 commit was amended once, before anything else was committed on it, to re-wrap one ragged comment line in the script header, so the task stayed one commit. The suite was re-run on both platforms afterwards.

## Issues Encountered

None.

## Left as is

- In both `ci-cloudrun.yml` and `ci-railway.yml` the step is still named "Check backend/.mvn for test-skipping flags", and its comment speaks of skip flags only. Both statements are true but now describe only part of the check. Reason for leaving them: the plan and CONTEXT forbid a workflow edit in this phase.

## Known Stubs

None.

## Not verified

- Nothing was pushed or dispatched, so the widened check has not run in CI. Phase 156's run is that evidence.
- Maven's handling of each spelling was taken from the 2026-12-27 probe in `155-CONTEXT.md` and the plan, not probed again.

## Next Phase Readiness

155-02 can record R-151-01 and R-151-02 as closed in `PROJECT.md` and complete TEST-32.

---
*Phase: 155-carried-debt-closure*
*Completed: 2026-12-27*

## Self-Check: PASSED

The four modified files, this SUMMARY and commits `003b5711`, `e7ebedaa` and `d35bcb41` exist.
