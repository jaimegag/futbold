---
phase: 151-skip-flag-ci-check
reviewed: 2026-12-20T20:45:48Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - scripts/ci-check-maven-config.sh
  - scripts/__tests__/ci-check-maven-config.test.sh
  - scripts/__tests__/README.md
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 0
status: issues_found
---

# Phase 151: Code Review Report

**Reviewed:** 2026-12-20T20:45:48Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

I reviewed the new gate script and its suite in full. For the two workflows, CLAUDE.md and the
README, I reviewed only the hunks changed since `0ad0c6fa`. I ran these:

- `ci-check-maven-config.test.sh`: 21 passed, self-count matches the README.
- `ci-wiring.test.sh` (41/41), `failsafe-binding.test.sh` (31/31) and `doc-links.test.sh` (7/7): all
  green on HEAD. SC3 holds.
- The script under macOS `/bin/bash` 3.2.57 against scratch fixtures: CRLF, relative and
  trailing-slash arguments, an unreadable file, a directory named `maven.config`, NUL content, and
  the `--define` long form.

The core behaviour matches D-01 and D-04 to D-07:

- Both config files are read whole.
- Exit codes 0, 1 and 2 are correct.
- A FOUND line names the file and its tokens.
- The PASSED line says absent or clean for each file.
- A missing directory exits 2.
- The default directory does not depend on cwd.

Both workflows carry the same step, before `Set up JDK 21`. The classifier step is gated on
`steps.backend-tests.outcome == 'failure'`, so a red check does not print a misleading
infrastructure or test-failure banner. Leaving `shell: bash` off the new step is harmless, since the
`run:` is a single `bash ...` call.

The one real defect is a false claim the script makes about itself (WR-01). The other three findings
are small robustness and test-hygiene items.

Outside the claimed scope, so not a finding: `--fail-never` and `-Dmaven.test.failure.ignore=true`
are not test-skipping flags. Either one in `maven.config` would let a failing build report success.
D-04 does not claim them. Under calibration rule 2(a) they are at most a named residual, if the
operator wants one recorded.

Necessity was assessed per `necessity-review.md`. Nothing qualifies: every guard in the script sits
on file content, a trust boundary.

## Warnings

### WR-01: "Matches by shape, not by a list of spellings" is false for the test-selector half

**File:** `scripts/ci-check-maven-config.sh:23-24` (pattern at `:34`)
**Issue:** The header says the script "matches by shape, not by a list of spellings". That holds for
the `skip` half only. The selector half, `-dtest=|-dit\.test=`, is two literal spellings of Maven's
short `-D` option. Maven's CLI also accepts the long form `--define`, and in a 3.9 `maven.config`
(one argument per line) also `-D` on its own line followed by `test=...`. None of these contain
`-Dtest=` or `-Dit.test=`, so the gate passes them. Probed on the shipped script:

```
$ printf '%s\n' '--define=test=Foo' > fx/maven.config && bash scripts/ci-check-maven-config.sh fx
MAVEN CONFIG CHECK: PASSED (fx/maven.config clean, fx/jvm.config absent)     # rc=0
$ printf '%s\n' '-D test=Foo' > fx/maven.config && bash scripts/ci-check-maven-config.sh fx
MAVEN CONFIG CHECK: PASSED (fx/maven.config clean, fx/jvm.config absent)     # rc=0
```

`--define=it.test=SomeIT` narrows Failsafe to one IT without tripping `failIfNoTests`, which is the
silent loss of coverage the gate exists to catch. CONTEXT D-04 carries the same wording, so the
script inherited it, but the sentence in the shipped header is still wrong. Under CLAUDE.md rule
2(b), a known-wrong sentence is fixed.

**Fix:** Take one of these:
- **Prose only, the minimum fix.** Make the header true:
  ```bash
  # ... It matches `skip` by shape (any token containing it, any case), and the test
  # selectors as two literal spellings, `-Dtest=` and `-Dit.test=`; the `--define=` long
  # form and a separated `-D test=` are not matched (named residual, rule 2(a)).
  ```
- **Make the claim true with a shape.** D-04 already accepts false rejects. Match any token holding
  `test=` (this also covers `it.test=`), and update the D-04 comment at `:32-33` and the CLAUDE.md
  bullet at line 163 to match:
  ```bash
  PATTERN='[^[:space:]]*(skip|failifnospecifiedtests|test=)[^[:space:]]*'
  ```
  The suite's case 4 tokens are all still reported, so its exact-line assertions stay green. If this
  route is taken, the regression test for it is one `--define=test=Foo` line in an existing fixture.

## Info

### IN-01: Local `assert_not_contains` uses the pipe form `_helpers.sh` documents as racy

**File:** `scripts/__tests__/ci-check-maven-config.test.sh:32-42`
**Issue:** `echo "${haystack}" | grep -qF "${needle}"` under `set -o pipefail` is the exact pattern
`_helpers.sh:43-58` warns about. When `grep -q` exits early, `echo` takes SIGPIPE and the pipeline
returns 141. In this inverse helper that flips the outcome to PASS while the needle is present.
Case 3's haystack is two short lines written in one atomic `write`, so the practical risk is close to
zero. The helper is a byte-for-byte copy of `ci-verify-backend-origin.test.sh:44-54`, which carries
the same issue. The needle also has no `--`, so a needle starting with a dash would be parsed as a
grep option.
**Fix:** `if grep -qF -- "${needle}" <<< "${haystack}"; then`. The assertion count is unchanged. The
same one-line change applies to the copy in `ci-verify-backend-origin.test.sh`.

### IN-02: Binary content produces a FOUND line that names no flag

**File:** `scripts/ci-check-maven-config.sh:80-84`
**Issue:** A config file with a NUL byte makes grep treat it as binary. BSD grep then prints
`./fx/maven.config: Binary file ./fx/maven.config matches`, which I observed. GNU grep 3.5 and later
sends that message to stderr, so the line would read `backend/.mvn/maven.config: ` with nothing
after it. The script still fails closed (exit 1), but the line names no flag, which is not what
D-06's "naming the matched flag text" describes. This is an unlikely accident.
**Fix:** Add `-a` (`grep -aoiE ...`) so the content is always read as text and the real token is
printed.

### IN-03: An argument of `/` is reported as "directory not found: " with an empty path

**File:** `scripts/ci-check-maven-config.sh:42`
**Issue:** `${1%/}` strips `/` down to an empty string. The `-d ""` test then fails and the script
prints `COULD NOT RUN (directory not found: )` for a directory that exists. It still fails closed
(exit 2), and only the suite passes arguments, so this is cosmetic.
**Fix:** Strip the slash only when something is left, e.g.
`MVN_DIR="$1"; [[ "${MVN_DIR}" != "/" ]] && MVN_DIR="${MVN_DIR%/}"`, or drop the strip, since a
trailing slash only makes the displayed path `dir//maven.config`.

---

_Reviewed: 2026-12-20T20:45:48Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
