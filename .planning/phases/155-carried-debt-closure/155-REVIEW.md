---
phase: 155-carried-debt-closure
reviewed: 2026-12-28T00:42:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - CLAUDE.md
  - backend/Dockerfile
  - frontend/Dockerfile
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-check-maven-config.test.sh
  - scripts/ci-check-maven-config.sh
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
  necessity: 0
status: issues_found
---

# Phase 155: Code Review Report

**Reviewed:** 2026-12-28T00:42:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

The review covers `git diff 0919a327` against the working tree, including the uncommitted
`frontend/Dockerfile`.

No input the check claims to catch passes it. Every documented join (nothing, `=`, space, line break) was
probed for `-D` and `--define` with both `test=` and `it.test=`, and each was red. `-fn`, `--fail-never`,
`maven.test.failure.ignore`, tabs, blank lines, CRLF and NUL bytes behave as the header says.
`-Dfoo.latest=1`, `-D foo.latest=1`, `-Dfoo-fn=1` and `-ntp` pass. The suite prints 41 passed, 0 failed on macOS
and its self-count matches the README. Against the pre-phase script it prints 26 passed, 15 failed, as the
155-01 SUMMARY says.

One defect is in the script: on macOS, a flagged token holding a byte that is not valid UTF-8 exits 1 without
naming the file or the flag. The other two findings are sentences that claim more than is true.

No defect was found in the CLAUDE.md bullet or in either Dockerfile. No `.trivyignore.yaml` entry covers
CVE-2026-119586, as the backend comment says. The package versions in the comments were compared with the
phase's own recorded reads (`155-CONTEXT.md`, `deferred-items.md`), not read again from the images. The security
scan of the edited `frontend/Dockerfile` was still running and is not evidence here.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: On macOS a flagged token with a non-UTF-8 byte is red with no file or flag named

**Classification:** WARNING
**File:** `scripts/ci-check-maven-config.sh:105`
**Issue:** The phase added `LC_ALL=C` to the `tr` on line 95 and the `grep` on line 103, so bytes that are not
valid UTF-8 now reach `hits`. The `tr` on line 105 that joins the hits did not get it. In a UTF-8 locale BSD
`tr` stops on such a byte, `pipefail` and `set -e` end the script inside the assignment, and neither the
`<path>: <tokens>` line nor the `MAVEN CONFIG CHECK:` line is printed.

Reproduced with a `maven.config` holding `-DskipTests=\xff` and `-fn`, under `LC_ALL=en_US.UTF-8`:

```
tr: Illegal byte sequence
exit 1
```

The verdict is still red, so nothing passes silently. What breaks is the documented output: exit 1 means
"FOUND a flag", and lines 74-77 and CLAUDE.md say the file and the flag are named. It affects local macOS runs
only, because GNU `tr` on the CI runner works on bytes.

**Fix:** Give the third command the same locale as the other two. Checked in a scratch copy, the same input then
prints `maven.config: -DskipTests=<byte> -fn` and the FOUND line, exit 1.

```bash
joined="$(printf '%s\n' "${hits}" | LC_ALL=C tr -s '\n ' ' ')"
```

The regression test is one assertion that writes `-DskipTests=\xff` and runs the gate with
`LC_ALL=en_US.UTF-8`, expecting the `<path>: <tokens>` line. It can go red only on macOS. The README count
becomes 42 in the same commit.

## Info

### IN-01: The header says Maven drops `#` lines, which is true of `maven.config` only

**Classification:** WARNING (info tier, wording)
**File:** `scripts/ci-check-maven-config.sh:32-33`
**Issue:** "strip comments (so a flag in a `#` line, which Maven drops, also reds)" covers both files the script
reads. In Maven 3.9.16, `MavenCli` filters out lines starting with `#` when it reads `maven.config`. For
`jvm.config`, `bin/mvn` (`concat_lines`, lines 176-183) only turns line breaks into spaces and puts the whole
text in `MAVEN_OPTS`, so a `#` line there is not dropped.
**Fix:** "strip comments (so a flag in a `#` line, which Maven drops from `maven.config` but not from
`jvm.config`, also reds)".

### IN-02: The README says the suite covers every `test=` join, but five of the sixteen have no case

**Classification:** WARNING (info tier, wording)
**File:** `scripts/__tests__/README.md:65-68` (also the case 10 title, "each spelling is red", at
`scripts/__tests__/ci-check-maven-config.test.sh:148`)
**Issue:** The "Covers:" list says "`test=` and `it.test=` after `-D` or `--define`, joined directly, by `=`, by a
space or by a line break", each exiting 1. No case exists for `-D=it.test=`, `--definetest=`, `--defineit.test=`,
`--define test=` on one line or `--define it.test=` on one line. The script catches all five (probed), so only
the coverage sentence is wrong.
**Fix:** Correct the sentence instead of adding five cases, since these spellings reach the same pattern branch
(CLAUDE.md rules 2(a) and 3). For example: "`test=` and `it.test=` after `-D` (joined directly, by a space or by a
line break) and after `--define` (by `=` or by a line break), and `-D=test=`". Reword the case 10 title to
"new spellings are red, each with its file and flag on one line".

---

_Reviewed: 2026-12-28T00:42:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
