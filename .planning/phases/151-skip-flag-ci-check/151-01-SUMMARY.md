---
phase: 151-skip-flag-ci-check
plan: 01
subsystem: testing
tags: [ci, maven, bash, guard, in-03]

requires:
  - phase: 146-maven-wrapper
    provides: backend/.mvn/ directory and the IN-03 named residual this plan closes
provides:
  - scripts/ci-check-maven-config.sh, a fail-closed check over backend/.mvn/maven.config and jvm.config (exit 0 PASSED, 1 FOUND, 2 COULD NOT RUN)
  - scripts/__tests__/ci-check-maven-config.test.sh, the one regression suite (21 assertions, red-checked)
  - a `Check backend/.mvn for test-skipping flags` step at test-backend index 1 in both workflows, and a `Run maven-config check tests` step in test-scripts in both
  - CLAUDE.md cannot-cover item 4 retired, PROJECT.md reads IN-03 closed
affects: [151-02, 152, 153]

actuals:
  tokens: 3615
  tasks: 3
  commits: 3
plan_head_before: 0ad0c6fa99b85708df28a15e786b90773945db95
plan_head_after: 62edd8f5a907e064589803db4933eff03dfe2f89

tech-stack:
  added: []
  patterns:
    - "Shape-matched fail-closed CI gate script with a mktemp-fixture suite and an always-pass stub red-check"

key-files:
  created:
    - scripts/ci-check-maven-config.sh
    - scripts/__tests__/ci-check-maven-config.test.sh
  modified:
    - scripts/__tests__/README.md
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - CLAUDE.md
    - .planning/PROJECT.md

key-decisions:
  - "The new test-backend step carries no `shell: bash`: failsafe-binding's wf-drop-shell-bash corpus mutation deletes the FIRST literal `shell: bash` line in the file, so a new step ahead of the maven step is hit instead of the maven step. Bash is the Linux runner default and the step already runs `bash scripts/...`"
  - "A missing target directory exits 2 (COULD NOT RUN), not 0 (D-01 fail-closed)"
  - "Tokens are whitespace-delimited for reporting only; the red decision is any D-04 pattern match anywhere in the content"

requirements-completed: [TEST-31]

coverage:
  - id: D1
    description: "A D-04 shape in maven.config or jvm.config makes the real script exit 1 naming the file and the flag; absent, clean and 0-byte files pass with a visible PASSED line; a missing directory exits 2"
    requirement: TEST-31
    verification:
      - kind: unit
        ref: "bash scripts/__tests__/ci-check-maven-config.test.sh: Results 21 passed, 0 failed; red-check against an always-pass stub: 5 passed, 16 failed"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both workflows run the check at test-backend index 1 before Set up JDK 21 with identical text, the maven step is unchanged, and failsafe-binding and ci-wiring are green and unedited"
    requirement: TEST-31
    verification:
      - kind: other
        ref: "STEP_ORDER_OK and MAVEN_STEP_UNCHANGED yq reads; failsafe-binding 31 passed, 0 failed; ci-wiring 41 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D3
    description: "CLAUDE.md item 4 is gone, one sentence names the check and its test, PROJECT.md reads IN-03 closed, doc-links green in a clean checkout"
    requirement: TEST-31
    verification:
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh in a clean worktree of 62edd8f5: Results 7 passed, 0 failed"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-12-20
status: complete
---

# Phase 151 Plan 01: Skip-Flag CI Check Summary

**A fail-closed `scripts/ci-check-maven-config.sh` runs as the first step after checkout in `test-backend` of both workflows and exits 1, naming the file and the flag, on any skip-shaped token in `backend/.mvn/maven.config` or `jvm.config`; one 21-assertion mktemp-fixture suite proves it.**

## Accomplishments

- The check matches by shape (any `skip` in any case, `failIfNoSpecifiedTests`, `-Dtest=`, `-Dit.test=`), reads both files with one pattern, and prints one `<path>: <tokens>` line per offending file in a fixed order (maven.config, then jvm.config). A pass prints `MAVEN CONFIG CHECK: PASSED (<maven.config> <status>, <jvm.config> <status>)`, so a green run is visible.
- Fail-closed: a missing directory, more than one argument, an unreadable file and a grep error all exit 2 with `COULD NOT RUN`. With no argument it resolves `backend/.mvn` from the script's own location, so cwd does not matter (proven by running from `/`). Verified on macOS `/bin/bash` 3.2.57; Plan 02's dispatch proves bash 5.
- The suite has cases 0 to 7 (21 assertions) and the README subsection carries the matching `**21 assertions.**` figure (`self-count OK`).
- The maven step `Run backend unit + Testcontainers ITs` parses identically to commit 0705097b in both workflows. `failsafe-binding.test.sh` and `ci-wiring.test.sh` are byte-identical to 0705097b.

## Red-check evidence

Pre-script red (Task 1, suite written before the script existed):

```
Results: 0 passed, 6 failed
```

Stub red-check (Task 2: the suite, helpers and README copied to a mktemp tree whose `scripts/ci-check-maven-config.sh` is `exit 0`), from the gitignored `local/151/red-check.log`:

```
  FAIL: [D-07] case 1: maven.config with -DskipTests exits 1 (not 2)
  FAIL: [D-07] case 1: output names the file and the flag
  FAIL: [D-07] case 2: output is a PASSED line
  FAIL: [D-07] case 2: output names backend/.mvn/maven.config
  FAIL: [D-07] case 3: jvm.config with -DskipTests=true exits 1
  FAIL: [D-07] case 3: output names jvm.config and the flag
  FAIL: [D-07] case 4: mixed shapes exit 1
  FAIL: [D-07] case 4: line 1 is maven.config with its tokens in file order
  FAIL: [D-07] case 4: line 2 is jvm.config with its one token
  FAIL: [D-07] case 4: line 3 is the FOUND summary
  FAIL: [D-07] case 4: exactly three output lines (two files merged or a harmless token reported would change this)
  FAIL: [D-07] case 5: output is the exact PASSED line with both files absent
  FAIL: [D-07] case 6: output is the exact PASSED line with both files clean
  FAIL: [D-07] case 7: missing directory exits 2, never 0
  FAIL: [D-07] case 7: output says COULD NOT RUN
  FAIL: [D-07] case 7: output names the missing path
Results: 5 passed, 16 failed
```

`RED_CHECK_BITES` printed; the tracked script was never edited for the red-check.

## Verification outputs

- `TRACER_OK`: the `-DskipTests` fixture exited 1 printing `<dir>/maven.config: -DskipTests` and the FOUND line; the no-argument run from cwd `/` printed exactly `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)`.
- D-08 one-off yq read (for VERIFICATION.md): `STEP_ORDER_OK` over both workflows, so `ci-railway.yml` carries the same step with the same `run:` text at test-backend index 1, ahead of `Set up JDK 21` and the maven step.
- D-02: `MAVEN_STEP_UNCHANGED`.
- `failsafe-binding.test.sh`: `Results: 31 passed, 0 failed`, `=== FAILSAFE-BINDING PASSED ===`.
- `ci-wiring.test.sh`: `Results: 41 passed, 0 failed`.
- `archive-policy.test.sh`: `Results: 11 passed, 0 failed`. `doc-links.test.sh` in the working tree and in a clean worktree of 62edd8f5: `Results: 7 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
- Index modes: both new files are `100755`. `git ls-files backend/.mvn` still lists only `wrapper/maven-wrapper.properties`; `git ls-files -- local/151` is empty.

## Task Commits

1. **Task 1: tracer, script, suite cases 0-2, workflows, README** - `170ae470` (feat)
2. **Task 2: suite cases 3-7 and the stub red-check, README figure 21** - `4daef109` (test)
3. **Task 3: CLAUDE.md item 4 retired, PROJECT.md IN-03 closed** - `62edd8f5` (docs)

## Decisions Made

See `key-decisions` above. The `shell: bash` omission is the one that changes what the plan specified.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] failsafe-binding went red with `shell: bash` on the new step**
- **Found during:** Task 1, step 6 (running failsafe-binding after the workflow edit)
- **Issue:** `Results: 30 passed, 1 failed`: corpus id `wf-drop-shell-bash` declared `WF-SHELL` and fired nothing. The plan assumed the mutation's search window (`id: backend-tests` onward) kept the new step's `shell: bash` out of reach. The window only picks the line number: `literal_replace` then removes the FIRST occurrence in the file of that line's text (`index()` over the whole file), which is now the new step's line. The maven step kept its `shell: bash` and the mutation became a no-op against WF-SHELL.
- **Fix:** removed `shell: bash` from the new step in both workflows (plan step 6: fix the step, never the suite). The step still runs `bash scripts/ci-check-maven-config.sh` and the script has its own `set -euo pipefail`, so the key was redundant. `STEP_ORDER_OK` does not read it.
- **Files modified:** `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml`
- **Commit:** `170ae470` (fixed before the commit)

**2. [Plan check defect, no code change] Task 3's `grep -c 'ci-check-maven-config' CLAUDE.md` is `-ge 2`**
- `grep -c` counts lines, and the plan's one sentence holds both names on one line, so it prints 1. The word occurs twice (`grep -o ... | wc -l` prints 2), and the acceptance criterion `grep -c 'scripts/__tests__/ci-check-maven-config.test.sh' CLAUDE.md` prints 1 as specified. Every other DOCS_OK term was checked individually and passes.

## Issues Encountered

None beyond the two items above.

## Known Stubs

None.

## Threat Flags

None. The script reads two repo files and prints whitespace-free tokens that cannot start a line with `::`.

## Next Phase Readiness

Plan 02 pushes and dispatches `Cloud Run CI/CD` to prove the green path and the bash 5 path on a real runner. TEST-31 stays Pending in REQUIREMENTS.md until then (sibling plan 02 is unfinished); PROJECT.md's Active IN-03 checkbox moves to Validated after the green dispatch.

## Self-Check: PASSED

- FOUND: scripts/ci-check-maven-config.sh, scripts/__tests__/ci-check-maven-config.test.sh
- FOUND commits: 170ae470, 4daef109, 62edd8f5
