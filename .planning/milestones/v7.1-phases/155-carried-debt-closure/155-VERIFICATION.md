---
phase: 155-carried-debt-closure
verified: 2026-12-28T00:56:00Z
status: passed
score: 16/16 must-haves verified
covered_files:
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-01-PLAN.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-01-SUMMARY.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-02-PLAN.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-02-SUMMARY.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-03-PLAN.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-03-SUMMARY.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-CONTEXT.md
  - .planning/milestones/v7.1-phases/155-carried-debt-closure/155-REVIEW-DISPOSITION.md
  - CLAUDE.md
  - backend/Dockerfile
  - frontend/Dockerfile
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-check-maven-config.test.sh
  - scripts/ci-check-maven-config.sh
covered_digest: "v4:sha256:efd12aa0cc6df4519d7f83681c94b2a4dd4900afabfbf8db3a61f52f9fd6f013"
covered_files_note: "PROJECT.md, REQUIREMENTS.md, ROADMAP.md and STATE.md are left out on purpose; evidence from them is in the body. Later, paths repointed after the v7.1 archive move and re-fingerprinted; every covered file is byte-identical to 0beddd6a, the commit that wrote the previous digest."
behavior_unverified: 0
overrides_applied: 0
---

# Phase 155: Carried Debt Closure Verification Report

**Phase Goal:** The items carried from the last milestone are settled: the flag spellings named in R-151-01
and R-151-02 turn CI red when written into `backend/.mvn/`, and the image's comments and the record of its
Maven download say what is true today.
**Verified:** 2026-12-28T00:56:00Z, at `242bcd69`
**Status:** passed
**Re-verification:** No, initial verification

Unless a row says otherwise, the verifier ran the command itself. "Probe" means a throwaway fixture in the
session scratchpad, removed afterwards. No probe is proposed as an addition.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 (D-01 to D-03): the check exits 1 and names the file and the flag on the listed spellings, and exits 0 on `-Dfoo.latest=1` and on the committed `backend/.mvn/` | VERIFIED | Probe of 24 forms (`-D` and `--define`, each joined by nothing, `=`, space, LF, CRLF or tab, to `test=` and `it.test=`): all exit 1 as `maven.config: <tokens>`. `--fail-never`, `-fn`, `-Dmaven.test.failure.ignore=true` and `-DskipTests` exit 1. `-Dfoo.latest=1` and the committed tree exit 0 |
| 2 | SC2 (D-07): the existing suite covers the new spellings and the harmless token, the new cases were red first, and no other guard, suite or workflow changed | VERIFIED | Suite: `42 passed, 0 failed` on macOS and in `ubuntu:24.04`. The same suite over the script at `bab25d2a`: `26 passed, 16 failed`, all 16 being new cases (15 from plan 01, plus case 13). Under `scripts/` and `.github/`, only the three planned files differ from `c3fb3166` |
| 3 | SC3 (D-06, D-14, D-15): the header and CLAUDE.md say what is caught, no live doc calls either residual open, and a later spelling is accepted | VERIFIED | The header and the CLAUDE.md bullet name the same flag groups as `PATTERN`, and both say any later spelling is accepted. Every live `R-151` hit was read: each is a goal or requirement of this phase, a dated footer, or says Phase 155 closed them |
| 4 | SC4: the `backend/Dockerfile` comments say sqlite-libs 3.54.1-r1 is published and no `.trivyignore.yaml` entry covers CVE-2026-119586 | VERIFIED | Lines 16-17. `apk policy` on the linux/amd64 base: 3.53.4-r0 shipped, 3.54.1-r1 published. `.trivyignore.yaml` has six ids, none of them this one |
| 5 | SC5 (D-12): the Maven Central download is recorded as accepted for good, with its reason | VERIFIED | `PROJECT.md` line 1575, a three-cell Key Decisions row carrying the reason and DOC-40 |
| 6 | D-02: `-fn` counts only as a whole token | VERIFIED | Probe: `-fn` on its own and between other tokens exits 1; `-Dfoo-fn=1`, `-fnx` and `-ntp` exit 0. Case 12 pins `-Dfoo-fn=1` |
| 7 | D-04: one pattern covers both files, and a split flag is reported on one line | VERIFIED | One `PATTERN`, used by `check_file` for both names. Cases 10 and 11 compare the exact first line, including a CRLF file |
| 8 | D-05: exit codes, NUL handling, the `/` argument and the PASSED line are unchanged, and an unreadable file exits 2 | VERIFIED | Cases 2 and 4 to 9 are green. Probe: a file with mode 000 exits 2 with `COULD NOT RUN` |
| 9 | D-08: the suite's count matches its README in every commit that changes the suite | VERIFIED | Suite run from an archive of each commit: `003b5711` 25, `e7ebedaa` 41, `5b8b315f` 42, all green with `self-count OK` |
| 10 | D-09: the busybox comment says r35 is published and names r32 as the fix, and every version was read in this phase | VERIFIED | Read again on linux/amd64: busybox set r31 shipped, r35 published; openssl set 3.5.9-r1 shipped, 3.5.10-r0 published. Alpine's v3.24 secdb gives the same fixing versions |
| 11 | D-10: `brotli-libs` is gone from the comments and the upgrade line, because the amd64 base ships 1.2.1-r0 | VERIFIED | The base ships 1.2.1-r0, the version secdb names as the fix. No brotli text is left in the file |
| 12 | D-11: the security scan passed on the edited `backend/Dockerfile` | VERIFIED | From `scan.log`, not re-run: 7 packages upgraded, 0 findings on the backend image, `SECURITY SCAN: PASSED`. The file is unchanged since `d4e101b8` |
| 13 | D-13: one comment directly above `RUN ./mvnw --version` says the download is accepted and why | VERIFIED | `backend/Dockerfile` line 6 |
| 14 | D-16: `MILESTONES.md`, `RETROSPECTIVE.md` and `.planning/milestones/` are unchanged | VERIFIED | `git diff --quiet c3fb3166 HEAD` over them, and over `.github/workflows`, exits 0 |
| 15 | 155-03: the `frontend/Dockerfile` comment names only packages the amd64 base ships below the fix; libxslt and libxml2 are gone | VERIFIED | The `nginx:alpine` base ships libxslt 1.1.43-r4 and libxml2 2.13.9-r5, both the newest published. Busybox set: r31 shipped, r35 published |
| 16 | 155-03: the security scan passed on the edited `frontend/Dockerfile` | VERIFIED | Same `scan.log`: exactly the three busybox packages upgraded, 0 findings on the frontend image. The file is unchanged since `196e90bb` |

**Score:** 16/16 truths verified (0 present, behavior-unverified)

### Prohibitions

All three are judgment-tier and `unresolved` in the plans. The verdicts are the verifier's own and are not
a human sign-off. Each rests on something observed, so none was sent to a human; Phase 154's report did
the same.

| # | Must not | Verdict | Based on |
|---|----------|---------|----------|
| 1 | Print PASSED for a file that was not fully read and searched | Holds | Probe: a `tr` that exits 1, a `grep` that exits 2 and an unreadable file each give `COULD NOT RUN`, exit 2. No suite case covers the first two |
| 2 | State a package version or CVE status nobody read in this phase | Holds | Every version in both files matches a second read of the amd64 bases and of Alpine's secdb |
| 3 | Rewrite history as if the residuals were never carried | Holds | The v7.0 summary says they "were carried at the v7.0 close and closed in v7.1 Phase 155"; the state block keeps its original list and adds what came after |

### Required Artifacts

`verify.artifacts` passes for all three plans (4/4, 2/2, 1/1). Each file was also read in full or by diff.

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/ci-check-maven-config.sh` | Widened check and corrected header | VERIFIED | Run by `test-backend` in both workflows |
| `scripts/__tests__/ci-check-maven-config.test.sh` | Cases 10 to 13 | VERIFIED | Runs the real script; run by `test-scripts` in both workflows |
| `scripts/__tests__/README.md` | Coverage text and count | VERIFIED | Says 42, equal to the run |
| `CLAUDE.md` | The bullet on the check | VERIFIED | One line changed |
| `backend/Dockerfile` | Current comments, shorter upgrade line, DOC-40 comment | VERIFIED | Only the upgrade line changed among the instructions |
| `frontend/Dockerfile` | Current comment, shorter upgrade line | VERIFIED | Only the upgrade line changed among the instructions |
| `.planning/PROJECT.md` | DOC-40 row and closed residuals | VERIFIED | Four scoped edits, column sets unchanged |

### Key Link Verification

`verify.key-links` passes for all three plans (3/3, 2/2, 1/1).

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Suite | Script | `SUBJECT` | WIRED | The old script under the same suite goes red |
| Suite | `scripts/__tests__/README.md` | `verify_own_assertion_count` | WIRED | `self-count OK` |
| Both workflows | Script | step in `test-backend` | WIRED | `ci-cloudrun.yml` line 20, `ci-railway.yml` line 29 |
| `security-scan.sh` | Both Dockerfiles | builds and scans both images | WIRED | Both image tags appear in the log |
| `backend/Dockerfile` | `PROJECT.md` | DOC-40 in both | WIRED | |

### Data-Flow Trace (Level 4)

Not applicable: nothing in this phase renders data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Committed tree passes | `bash scripts/ci-check-maven-config.sh` | Exact PASSED line, exit 0 | PASS |
| WR-01 regression test can fail | Suite over the script at `196e90bb` | `41 passed, 1 failed`, the failure being case 13 | PASS |
| Doc links | `doc-links.test.sh` in a throwaway worktree of HEAD | `7 passed, 0 failed` | PASS |

### Probe Execution

None declared, and no `scripts/*/tests/probe-*.sh` applies.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TEST-32 | 155-01, 155-02 | The check catches the named spellings, passes a harmless token, and closes the two residuals | SATISFIED | Truths 1 to 3 and 6 to 9 |
| DOC-39 | 155-02, 155-03 | `backend/Dockerfile` comments describe the current sqlite-libs state | SATISFIED | Truths 4, 10 and 11 |
| DOC-40 | 155-02 | The Maven Central download is accepted, with its reason | SATISFIED | Truths 5 and 13 |

REQUIREMENTS.md maps exactly these three ids to Phase 155, each `Complete`. None is orphaned.

### Anti-Patterns Found

No TBD, FIXME, XXX, TODO or HACK in the changed scripts or Dockerfiles. The three code review findings are
fixed in `5b8b315f`.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `.github/workflows/ci-cloudrun.yml`, `ci-railway.yml` | 18, 27 | The step is still named "Check backend/.mvn for test-skipping flags" | Info | True but now partial. The plans keep workflow files unchanged in this phase, and 155-01-SUMMARY records it |

### Human Verification Required

None. No plan holds a `<human-check>` block.

### Not covered here

These are not gaps:

- The widened check has not run in CI, and the linux/amd64 images were not scanned: the local scan builds
  arm64. Phase 156's deploy run covers both.
- The two Active items in `PROJECT.md` move to Validated at the phase close (D-15).
- How Maven treats each spelling comes from the 2026-12-27 probe in `155-CONTEXT.md` and was not repeated.
- Case 13 can go red on macOS only, as the suite and its README say.

### Gaps Summary

No gaps. The named spellings fail the check with the file and flag shown, the harmless token passes, and the
Dockerfile comments and project record match what was read today.

---

_Verified: 2026-12-28T00:56:00Z_
_Verifier: Claude (gsd-verifier)_
