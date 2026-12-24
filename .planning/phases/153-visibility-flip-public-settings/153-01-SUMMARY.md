---
phase: 153-visibility-flip-public-settings
plan: 01
subsystem: infra
tags: [pre-flip-gate, scrub-measurement, github-actions, counts-only]

# Dependency graph
requires:
  - phase: 150-pre-flip-sweep-exposure-review
    provides: standing commit-id sweep result cited for D-05
provides:
  - counts-only D-01 pre-flip measurement at MEASURED-HEAD (0 in 42 of 42 SCOPE rows, firing control)
  - RUNS-BEFORE count and D-04 / D-05 lines awaiting the operator's D-02 answer
affects: [153-02, 153-03, 153-04]

# Metrics
duration: in progress (checkpoint at Task 2)
completed: 2026-12-24
status: checkpoint
plan_head_before: d020efaefc8cdf5f21bade5bdcf66b44d252eab7
commits: 0
---

# Phase 153 Plan 01: Pre-flip gate and run deletion Summary

**Checkpoint: the D-01 all-objects scrub measurement reads 0 in 42 of 42 SCOPE rows at a recorded HEAD with a firing control; the D-02 deletion of every existing workflow run awaits the operator's approval at Task 2 and has not run.**

Plan status: Task 1 complete, Task 2 (blocking-human decision) pending, Task 3 not started. Fields the plan's `<output>` note leaves to whoever finishes the plan (`requirements-completed`, `key-files`, `key-decisions`, `actuals`, a full `plan_head_after`) are deliberately absent.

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
```

- PASS: D-01 measurement, ten-label values, `--scope objects`: 42 SCOPE rows, 0 non-zero. The measurement's stderr file is empty.
- PASS: D-01 control, kept-label values: `SCOPE GCP obj_blobs` reads 519, above 0, so the needles fire.
- PASS: clean tree before measuring; HEAD unchanged after both runs.
- PASS: D-04, the four GCP_* repository variables stay variables; none was updated after the 2026-12-23 counts-only check (read as names and dates only, no value fetched).
- PASS: D-05, Phase 150's sweep line stands and is cited from 150-SWEEP.md, not re-run.
- PASS: repository visibility is private; no setting or visibility change was made in this plan.
- PENDING: D-02. RUNS-BEFORE total is 4 (the per-workflow counts sum to 4). No run has been deleted. The operator's answer and its time are not yet recorded; they are added when Task 2 is answered.

## Verification run

- Task 1 `<automated>` check 1: `D01_OK`.
- Task 1 `<automated>` check 2: `PREFLIP_FACTS_OK`.
- Acceptance criteria: one `MEASURED-HEAD` line of 40 hex characters; RUNS-BEFORE total equals the sum of the per-workflow counts; `preflip.txt` holds only the permitted labels; `git status --porcelain` printed nothing after the task.

## Task Commits

1. **Task 1: pre-flip gate measured at HEAD** - no commit (writes only gitignored files under `local/153/`; no tracked file changed).
2. **Task 2: operator approval (checkpoint:decision, blocking-human)** - pending.
3. **Task 3: delete every existing run, recount to 0** - not started.

## Deviations from Plan

None - Task 1 executed as written.

## Issues Encountered

None.

## Next Step

The operator answers `approve` or `hold` at Task 2. On `approve`, a continuation executes Task 3, then flips this SUMMARY to `status: complete` with the completion fields. On `hold`, Task 3 does not run and the plan stops. Plan 02 re-runs D-01 at the HEAD it actually flips, since this plan's own SUMMARY commit moves HEAD past MEASURED-HEAD.

---
*Phase: 153-visibility-flip-public-settings*
*Checkpoint at Task 2: 2026-12-24*
