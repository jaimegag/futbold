---
phase: 153-visibility-flip-public-settings
plan: 01
subsystem: infra
tags: [pre-flip-gate, scrub-measurement, github-actions, counts-only]
requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: standing commit-id sweep result cited for D-05
provides:
  - counts-only D-01 pre-flip measurement at MEASURED-HEAD (0 in 42 of 42 SCOPE rows, firing control)
  - every pre-flip GitHub Actions workflow run deleted after operator approval (RUNS-AFTER total=0)
  - D-04 and D-05 lines (GCP_* variables stay variables; Phase 150 sweep stands)
affects: [153-02, 153-03, 153-04]
actuals:
  tokens: 1200
  tasks: 3
  commits: 1
plan_head_before: d020efaefc8cdf5f21bade5bdcf66b44d252eab7
plan_head_after: 3d6c55d57522ba3a2a226a0ef6f0158f4d8d121b
tech-stack:
  added: []
  patterns:
    - "Counts-only pre-flip record: HEAD sha, SCOPE row counts and a kept-label control, never a value or an id"
key-files:
  created: []
  modified: []
key-decisions:
  - "D-02 approved by the operator (answer: approve, 2026-12-24, interactive session); the approved count was 4 and the run list held exactly 4 when Task 3 started"
  - "D-04: the four GCP_* repository variables stay variables; none was updated after the 2026-12-23 counts-only check"
  - "D-05: Phase 150's commit-id sweep line stands and is cited, not re-run"
requirements-completed: []
metrics:
  duration: spans two sessions (checkpoint at Task 2)
  completed: 2026-12-24
status: complete
---

# Phase 153 Plan 01: Pre-flip gate and run deletion Summary

**The D-01 all-objects scrub measurement reads 0 in 42 of 42 SCOPE rows at a recorded HEAD with a firing control, and after the operator's approval all 4 pre-flip workflow runs were deleted, leaving 0 on GitHub.**

`requirements-completed` is empty by design: PUB-04 completes in Plan 02, after the flip. No tracked file other than this SUMMARY (and STATE.md / ROADMAP.md at the close) changed in this plan.

## Pre-flip record — 2026-12-24, HEAD d020efae (D-01, D-02)

Counts and labels only, copied from the gitignored `local/153/preflip.txt`:

```
MEASURED-HEAD d020efaefc8cdf5f21bade5bdcf66b44d252eab7
TREE-DIRTY lines=0
D01 SCOPE rows=42 nonzero=0
D01-CONTROL gcp_obj_blobs=519
RUNS-BEFORE total=4
RUNS-BEFORE-WORKFLOW Cloud Run CI/CD runs=4
D04 GCP-vars names=4 updated-after-2026-12-23=0
D05 sweep stands: SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok
VISIBILITY private
RUNS-DELETED runs=4 failed=0
RUNS-AFTER total=0
```

- PASS: D-01 measurement, ten-label values, `--scope objects`: 42 SCOPE rows, 0 non-zero. The measurement's stderr file is empty.
- PASS: D-01 control, kept-label values: `SCOPE GCP obj_blobs` reads 519, above 0, so the needles fire.
- PASS: clean tree before measuring; HEAD unchanged after both runs.
- PASS: D-04, the four GCP_* repository variables stay variables (none is on the v6.2 scrub list; a counts-only check read 0 on 2026-12-23); none was updated after that check, read as names and dates only, no value fetched.
- PASS: D-05, Phase 150's sweep line stands and is cited from 150-SWEEP.md, not re-run.
- PASS: repository visibility is private; no setting or visibility change was made in this plan.
- PASS: D-02. Operator answer: **approve**, given on 2026-12-24 by the operator in the interactive session, for a count of 4. The run list held exactly 4 when Task 3 started (the delete list equals the approved count), each was deleted one at a time with no id printed, 0 failed, and the recount reads 0.

## Verification run

- Task 1 `<automated>` check 1: `D01_OK`. Check 2: `PREFLIP_FACTS_OK`.
- Task 3 `<automated>` check 1: the run count on GitHub prints 0. Check 2: `DELETION_RECORD_OK`.
- Acceptance criteria: the delete-id list line count equals the RUNS-BEFORE total (4); no deleted id appears in this file (counts only).

## Task Commits

1. **Task 1: pre-flip gate measured at HEAD** - no commit of its own (writes only gitignored files under `local/153/`); its checkpoint SUMMARY is `3d6c55d5`.
2. **Task 2: operator approval (checkpoint:decision, blocking-human)** - answered "approve", no commit.
3. **Task 3: delete every existing run, recount to 0** - no commit of its own (GitHub state plus gitignored `local/153/`); recorded by this SUMMARY.

## Deviations from Plan

**1. [Observation, no fix needed] Run count read stale immediately after deletion**
- **Found during:** Task 3, step 3.
- **Issue:** the first `total_count` read, taken right after the fourth delete, printed 1. A re-read 5 seconds later gave `total_count` 0 with an empty run list, and none of the 4 deleted ids was listed, so the GitHub count had lagged behind the deletes; no run had been created after the approval.
- **Fix:** the stale `RUNS-AFTER` line was replaced in `local/153/preflip.txt` by the settled read (0); both Task 3 `<automated>` checks ran on that value. The record above carries only the settled count.
- **Files modified:** none tracked.

Otherwise none - the plan executed as written.

## Issues Encountered

None beyond the lagging count above.

## Next Step

Plan 153-02 re-runs D-01 at the HEAD it actually flips (this plan's own commits move HEAD past MEASURED-HEAD), checks 0 runs (D-03), then flips visibility.

---
*Phase: 153-visibility-flip-public-settings*
*Completed: 2026-12-24*
