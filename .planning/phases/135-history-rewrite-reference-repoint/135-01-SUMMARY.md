---
phase: 135-history-rewrite-reference-repoint
plan: 01
subsystem: privacy
tags: [git-filter-repo, history-rewrite, counts-only-measurement, gcp-identity]

requires:
  - phase: 134-head-scrub-counts-only-measurement
    provides: the 186-line expressions list, the labels sidecar, the measurement engine and the value gate
provides:
  - untracked rewrite inputs under local/ (expressions list, callback, substitution map, prediction tool, checks tool)
  - a proven prediction of the post-rewrite HEAD tree
  - a committed counts-only record (Setup and Before sections) with a nonzero pre-rewrite baseline
affects: [135-02, 135-03, 135-04, 135-05]

actuals:
  tokens: 8300
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Prediction tool executes the real filter-repo callback file with a stub value helper, so the predicted tree and the real run share one code path"
    - "Measurement list without the TEAM_ABBR rows is generated, never appended to the Phase 134 pair"

key-files:
  created:
    - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md
  modified: []

key-decisions:
  - "Fakes (D-02): project id example-project-000000, project number 000000000000, Cloud Run host hash example000"
  - "D-08 verdict: the older test-game-9v9.csv version was already fabricated and stays out of the substitution map"
  - "TEAM_ABBR needs no rewrite: every text hit is a lockfile integrity line (7 blobs, 12 hits) and the rest are binary blobs (22, 70 hits)"

requirements-completed: [PRIV-03, SEC-05]

plan_head_before: 0400c4a8c2178b50546d38852a8011bcad71e3fd
plan_head_after: 4705bb4abc699f329b3224f10f371b07b6ad15eb
status: complete
completed: 2026-11-08

coverage:
  - id: D1
    description: "Rewrite inputs generated and proven against every HEAD byte through the real callback file"
    requirement: "SEC-05"
    verification:
      - kind: other
        ref: "Task 1 automated verify (GEN and PREDICT lines, T1-INPUTS-OK)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Pre-rewrite baseline recorded as counts, nonzero where the rewrite must act, committed through the value gate"
    requirement: "PRIV-03"
    verification:
      - kind: other
        ref: "Task 2 automated verify (T2-BASELINE-OK, T2-RECORD-OK)"
        status: pass
    human_judgment: false
---

# Phase 135 Plan 01: Rewrite Inputs and Pre-Rewrite Baseline Summary

**Every untracked input the history rewrite needs now exists and is proven on today's HEAD: a 196-line expressions list (10 GCP literals, longest first, then the 186 Phase 134 lines), the filter-repo callback with its lockfile shield, a 6-path substitution map and a HEAD-tree prediction. The nonzero pre-rewrite baseline is committed as counts.**

Duration: about 25 minutes (2026-11-08). Tasks: 2. Tracked files: 1 (the record). Commit: `4705bb4a`.

## What was built

- `local/135-gen.py` builds the fakes, the expressions list, the two values files, the measurement list and the substitution map from `local/seed-001-values.txt`, without printing a value. Its checks (every fake differs from its real value, no real ten-value survives inside a fake, compounds agree with their parts, shapes hold, kept values keep their occurrence counts) all passed.
- `local/135-file-info-callback.py` is the RESEARCH Pattern 1 body plus a header comment.
- `local/135-predict.py` wraps that body the way filter-repo does, executes it over all 2,308 HEAD tree entries with a stub value helper, and compares the result to the set of HEAD text files holding one of the ten values.
- `local/135-checks.py` carries `abbr`, `versions [--subst]`, `csv9v9` and `export-images DIR` (the last is for Plan 03 and was smoke-tested then cleaned up).

## Headline counts

- `GEN: gcp_lines=10 kept=3 regex_lines=186 measure_cfg_lines=184 subst_paths=6 order=desc-length compounds=ok shapes=ok`
- `PREDICT: rev=0400c4a8 entries=2308 changed=78 outside_planning=0 d01_changed=0 lockfile_changed=no subst_changed=0 name_files_after=0 team_files_after=0 gcp_files_after=0 changed_equals_ten_value_set=yes` (74 changed files under `.planning/milestones/`, 4 elsewhere under `.planning/`)
- Ten-label baseline, scope all: GCP 78 HEAD files, 471 blobs, 105 commits, 3 messages; NAME 76 blobs, 55 commits, 4 messages; TEAM 411 blobs, 68 commits, 1 message; every HEAD NAME and TEAM count 0.
- Kept labels at HEAD (head_files): `SQL_INSTANCE` 81, `WIF_POOL` 16, `WIF_PROVIDER` 16.
- `ABBR integrity_blobs=7 integrity_hits=12 off_integrity_blobs=0 off_integrity_hits=0 binary_blobs=22 binary_hits=70`
- `VERSIONS`: roster.png 3, match-view.png 3, player-card.png 4, global-stats.png 3, test-game.csv 2, csv-cleanup-dirty.csv 2, test-game-9v9.csv 2; `IMAGES distinct=24`.
- D-08 verdict: `CSV9V9 older_blobs=1 needle_hits=0 namelike_fields=36 namelike_not_in_head=0`. The older 9v9 version was already fabricated, so the substitution map stays at 6 paths and Plan 03's version check needs no change.
- Verification statuses (Phase 134 D-16 input for Plan 04): N = 43 reports carry `covered_digest:`, S = 42 read `stale`, 1 reads `passed`.

## Deviations from Plan

None - plan executed exactly as written. Two small count differences from the plan's planning-time facts, neither a defect: 43 fingerprinted reports instead of 42 (the plan's verify floor is 42), and 36 name-like fields in the older 9v9 blob instead of the research's 25 (the research counted in a different way; the verdict test is `namelike_not_in_head=0`, which holds).

## Calibration note

No tracked guard, test or CI check was added (rules 1 and 5); the checks are run-time commands over untracked `local/` tools. The standing rule held throughout: no real value was printed, written to a tracked file or put in a commit message; every tool prints through a SELF-LEAK scan and catches exceptions so a traceback cannot carry a value. `git-filter-repo` is not installed yet; its install stays gated in Plan 02.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema change.

## Next

Ready for 135-02 (backup, restore proof, the rewrite itself behind a human checkpoint).

## Self-Check: PASSED

- `.planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md` exists and is committed in `4705bb4a`.
- All `local/135*` files exist and are gitignored; `git ls-files -- local` prints nothing.
- `T1-INPUTS-OK`, `T2-BASELINE-OK` and `T2-RECORD-OK` all printed; the value gate was clean before and after the task commit.
