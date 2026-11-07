---
phase: 134-head-scrub-counts-only-measurement
plan: 03
subsystem: privacy-measurement
tags: [counts-only, baseline, d02-classification, test-totals, local-untracked]
status: complete

requires:
  - phase: 134-01
    provides: local/134-measure.py engine, value gate
  - phase: 134-02
    provides: local/134-gen.py generator, --classify, --write-exclusions, --broad, --validate
provides:
  - "134-MEASUREMENT.md: the committed counts-only baseline (category x scope, per label x form, map, D-02 classification, HEAD worklist, cross-checks, identity note, pre-edit test counts)"
  - "local/134/ untracked state: baseline-precise.tsv, baseline-broad.tsv, gate-baseline.txt, test-counts-baseline.tsv, baseline-commit.txt"
affects: [134-04, 134-05, 134-06, 135]

actuals:
  tokens: 8550
  tasks: 3
  commits: 2
plan_head_before: 191ef7996b62c21e2afc76cc3a73c43a9151f458
plan_head_after: 77337f9ed67b3ad7cb5b0c6991a3f6fcab0527ff

key-files:
  created:
    - .planning/phases/134-head-scrub-counts-only-measurement/134-MEASUREMENT.md
  modified: []

key-decisions:
  - "TEAM_SLUG is real (production custom-domain host); no NARROW rule, D-05 behavior-bearing handling applies in Plan 134-04"
  - "Measurement rerun in full after the operator's TEAM_FULL correction; pre-correction TSVs were discarded"
  - "The classification is described as running over the un-narrowed list (precise list before its NARROW rules)"

requirements-completed: [PRIV-02, PRIV-01]

coverage:
  - id: C1
    description: "Nonzero counts-only baseline committed before any scrub edit (SC1)"
    requirement: PRIV-02
    verification:
      - kind: other
        ref: "Task 2 SC1 floor checks and RECORD-OK checks"
        status: pass
    human_judgment: false
  - id: C2
    description: "Pre-edit vitest, mvn and 13 script-suite totals and per-file test counts on record (SC3)"
    requirement: PRIV-01
    verification:
      - kind: other
        ref: "Task 3 PRE-EDIT-OK"
        status: pass
    human_judgment: false
---

# Phase 134 Plan 03: Baseline measurement and pre-edit test totals Summary

**The operator's frozen lists were measured against the untouched repo in full (after the TEAM_FULL correction), and a counts-only baseline plus the pre-edit gate totals are committed before any scrub edit: NAME sits in 44 HEAD files and 53 commits, TEAM in 47 HEAD files and 76 commits, and 675 vitest, 201 Surefire, 119 Failsafe tests and 13 green script suites are on record.**

Duration: about 35 minutes (the two history-wide measurement runs dominate). Tasks: 3 of 3 (Task 1 was the operator's checkpoint, re-done after the TEAM_FULL correction). Files: 1 tracked record; 5 untracked state files under `local/134/` (`git ls-files local` prints nothing).

## Accomplishments

- Re-measured from the start with the corrected lists (`VALIDATE: ok (186 expressions, 22 labels, 30 exclusion rows)`); the pre-correction TSVs were overwritten, not reused.
- Wrote and committed `134-MEASUREMENT.md` through the D-11 value gate (before and `--last-commit`); `--where` on it prints nothing.
- Recorded the serial vitest, `mvn -B verify` Surefire/Failsafe and 13 `scripts/__tests__` suite totals plus the per-file test counts of the worklist test files, all on the untouched tree.

## Verification (token lines)

| Verify | Token | Result |
|---|---|---|
| Task 2 floors (run against the same TSVs the record was built from) | `BASELINE-NONZERO-OK` equivalent | all floors met, 13 GCP rows equal RESEARCH Pattern 1 |
| Task 2 record checks | `RECORD-OK` | tracked, nine sections present, `--where` empty, commit touches no scrub target, `--last-commit` clean |
| Task 3 | `PRE-EDIT-OK` | printed |

Note: Task 2's first verify re-runs the two history-wide measurements inside the command (about 10 minutes each). Their results were already in hand from the measurement step, so its floor and GCP-parity checks were applied to those same TSVs by an equivalent command rather than by re-running the tools. The Task 2 second verify and the whole Task 3 verify ran as written.

## Headline counts (precise run, HEAD `191ef799`, scope all)

| Category | head_files | head_binary_files | blobs | commits | messages | tag_messages |
|---|---|---|---|---|---|---|
| NAME | 44 | 0 | 76 | 53 | 4 | 0 |
| TEAM | 47 | 12 | 418 | 76 | 1 | 0 |
| GCP | 116 | 0 | 583 | 146 | 5 | 1 |

- NAME FULL-form HEAD files 19 (equals the CONTEXT probe) and FIRST-form HEAD files 42 (equals the probe). Players P01, P02, P11, P15 have 0 hits, as expected.
- TEAM labels (head_files / head_hits): TEAM_FULL 6/6, TEAM_W12 7/7, TEAM_SLUG 39/168, TEAM_ABBR 1/1.
- Map: 18 rows, `INVERSIONS full=0 first=0 last=69`, no pins; one `WARN P10 FIRST and P12 FIRST share a part`. Regeneration into a scratch directory reproduced the expressions list and the map byte for byte.
- Classification: SWAP 119, SKIP 71 (SKIP only for P08 LAST 13, P14 LAST 24, P18 LAST 34, all narrowed). 30 exclusion rows; broad run reports 2 EXCESS rows (P14 LAST in one archived verification file and one frontend test file), expected at baseline because the extra hit is replaced by the apply; those rows must read MATCH after it. No un-narrowable hit.
- Worklist: NAME hits outside `.planning/` are two test files; TEAM hits outside `.planning/` are CLAUDE.md (TEAM_FULL, TEAM_W12), one test file (TEAM_W12) and `frontend/package-lock.json` (TEAM_ABBR).

## Pre-edit test totals

- Frontend: `npm run lint` exit 0; `npx vitest run --no-file-parallelism` Test Files 53 passed (53), Tests 675 passed (675); `npm run build` exit 0.
- Backend `mvn -B verify`: Surefire 201 tests, Failsafe 119 tests, 0 failures, 0 errors, 0 skipped; BUILD SUCCESS.
- Scripts: 13 suites, all `failed=0` (passed counts: archive-policy 11, ci-classify-backend-failure 23, ci-verify-backend-origin 29, ci-wiring 41, confirm-target 143, csv-cleanup 13, db-import-local 4, db-migration.integration 56, deploy-cloudrun-resolution 41, doc-links 6, failsafe-binding 31, identity-scrub 45, seed-demo 61).
- Worklist test files (NAME and TEAM HEAD files that are tests): 3 files, tests/assertions/skips 3/10/0 (ImportPreviewTable), 49/192/0 (PlayerTable), 17/54/0 (LeagueStandingsTable). Recounting reproduces the baseline file byte for byte.

## TEAM_SLUG behavior-bearing count

**0.** All 39 TEAM_SLUG HEAD files are archived planning documents (38 under `.planning/milestones/**` plus `.planning/PROJECT.md`); none is a workflow, non-test `scripts/*.sh`, `nginx.conf`, Dockerfile, compose file, `backend/src/main/resources/` file or `frontend/.env.example`. Research's expectation holds; D-05's replace-by-var handling in Plan 134-04 has nothing to do at baseline.

## Findings (carried forward, not failures of this plan)

1. **TEAM_ABBR in binary content.** TEAM_ABBR matches 12 HEAD binary files (22 binary blobs in history) and 1 text HEAD file, `frontend/package-lock.json`. A short case-sensitive abbreviation matching inside binary bytes and a lockfile is likely coincidental. Plan 134-04 should confirm the lockfile hit by counts only before replacing (an edit inside an integrity hash would corrupt the lockfile), and Phase 135 must decide how its `--replace-text` history pass treats binary blobs. Recorded in 134-MEASUREMENT.md.
2. **SQL_INSTANCE (GCP) matches 3 lines of `scripts/__tests__/db-migration.integration.test.sh`** (lines 32, 33, 188), which are throwaway test-container scaffolding. The needle is looser than its name suggests; classify before Phase 135 uses it. The value gate also flags the matching string if typed into a tracked file, so the record does not quote it.
3. **Docker daemon wedged after the db-migration suite.** The suite ran against live Docker, printed `Results: 56 passed, 0 failed` and its self-count OK, then the daemon stopped answering and the suite's cleanup `docker rm -f` hung. I killed the hung cleanup commands; the suite then exited 0 and the daemon answered again. One throwaway test container (`docker ps -a` still lists one match for the suite's container-name prefix) could not be removed by `docker rm -f` (it hung too, then I killed it). The operator should remove it by hand when Docker is healthy. Environment fault, not a scrub effect.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Classification wording in 134-MEASUREMENT.md**
- **Found during:** Task 3
- **Issue:** the committed record said `--classify` runs over "the precise list"; it runs over the list before its NARROW rules (that is why SKIP hits exist at all).
- **Fix:** reworded in the Task 3 commit.
- **Files modified:** 134-MEASUREMENT.md
- **Commit:** 77337f9e

**2. [Rule 3 - Blocking] Value gate tripped on a throwaway-container name**
- **Found during:** Task 3
- **Issue:** the first draft of the Pre-edit section named the db-migration suite's test container; the gate rejected the added line (the string matches a GCP value, finding 2).
- **Fix:** described it generically; the record no longer quotes the string.
- **Commit:** 77337f9e

### Plan deviations in process

- Task 2's first verify block was applied to the already-produced TSVs instead of re-running the two ~10-minute measurements inside the command (see the verification note). The same checks, the same data.
- The db-migration suite's exit status was obtained only after killing hung Docker cleanup commands (finding 3).

## Auth gates

None.

## Known Stubs

None. No code was written or changed (no scrub target touched; `git status --short -- frontend backend scripts` is empty).

## Threat Flags

None.

## Self-Check: PASSED

- `134-MEASUREMENT.md` exists, is tracked, holds the nine plan sections plus `## Pre-edit test counts`; `--where` on it prints nothing.
- Commits `c5bebf4d` and `77337f9e` are ancestors of HEAD; `local/134/baseline-commit.txt` names `77337f9e`.
- `git ls-files local` prints nothing; no scrub target differs from the baseline commit.
