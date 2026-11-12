---
phase: 136-publish-cleanup-done-docs
plan: 02
subsystem: infra
tags: [ci, cloud-run, github-actions, deploy, history-rewrite]
status: complete

requires:
  - phase: 136-publish-cleanup-done-docs
    provides: plan 01's force-pushed rewritten history; plan 06's CI fixes and the ordinary push of 196d3957
provides:
  - a green Cloud Run CI/CD workflow_dispatch run (43317352331) on 196d3957, all five jobs success
  - the manager's live /roster check, answered `roster ok`
  - the Deploy (OPS-27) section of 136-MEASUREMENT.md
affects: [136-03, 136-04, 136-05]

actuals:
  tokens: 1100
  tasks: 3
  commits: 1

plan_head_before: 2754dfea94ef46f97dd5316ae1b6fded85c11e60
plan_head_after: 58bb2cd6fb53ba610dee7f5c4f0c3168355416cf

tech-stack:
  added: []
  patterns:
    - "Prove a history rewrite by deploying it: workflow_dispatch builds the remote tree, then the manager opens the live page"

key-files:
  created: []
  modified:
    - .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md

key-decisions:
  - "The second dispatch, not the first, is the OPS-27 proof: the first (run 43300928451 on 7b7cbbfe) went red on two causes unrelated to Phase 136, fixed by plan 136-06, and each dispatch had its own fresh operator approval"

requirements-completed: [OPS-27]

duration: multi-session (two dispatches and an operator checkpoint)
completed: 2026-11-12
---

# Phase 136 Plan 02: Deploy the rewritten main Summary

**The rewritten `main` (head 196d3957) was built, tested, scanned and deployed by one Cloud Run CI/CD `workflow_dispatch` run, 43317352331, with all five jobs green in about 9 minutes, and the manager confirmed the live `/roster` loads.**

## What happened

- **Task 1 (tracer): T1-DEPLOY-OK.** Run 43317352331, workflow `Cloud Run CI/CD`, event `workflow_dispatch`, head `196d3957` (equal to `local/136/pushed-head.txt`), conclusion success. Job conclusions: test-backend success, test-frontend success, test-scripts success, security-scan success, deploy success. Wall time 8.7 minutes (22:10:06Z to 22:18:48Z). `local/136/run-jobs.txt` holds five `JOB <name> success` lines.
- **This was the second dispatch.** The first, run 43300928451 on `7b7cbbfe`, went red on test-scripts (the PostgreSQL 18 client of ubuntu-26.04 against a postgres:16 server) and security-scan (libxslt), with deploy skipped. Plan 136-06 fixed both and pushed `main` with an ordinary push; each dispatch had its own explicit, fresh operator approval. The red run's artifacts were moved to `local/136/run-red-43300928451/`. This run is the real-runner proof of both 136-06 fixes.
- **Task 2 (checkpoint, D-05 live check).** The manager logged in on the live site and opened `/roster`. Operator's answer, verbatim: `roster ok` (2026-11-12).
- **Task 3: T3-DEPLOY-RECORD-OK.** The `## Deploy (OPS-27)` section of `136-MEASUREMENT.md` names the run id, the head, the five job conclusions, the wall time and the verbatim answer. It carries no run URL, live host, origin URL, owner/name or log line. Committed as `58bb2cd6` through the value gate (`VALUE-GATE-134: clean` before and after), with nothing under `local/` tracked.

## Commits

| Commit | What |
|---|---|
| `58bb2cd6` | records the Cloud Run deploy of the rewritten main in 136-MEASUREMENT.md |

Tasks 1 and 2 produce no commit (untracked `local/136/` state and an operator answer). `actuals.commits: 1` is `git rev-list --count 2754dfea..58bb2cd6`; `actuals.tokens` is chars/4 over the realized diff.

## Deviations from Plan

None - plan executed exactly as written. The only change of course, the red first dispatch and its fix plan 136-06, was handled by the plan's own red-run rule (stop, no deletion, fix per calibration rule 2(b)), not as an executor deviation.

## Condition for plan 03

Both D-06 conditions for deleting the backup now hold: plan 01's ref check (T3-REFS-OK) and this plan's green deploy plus `roster ok`. The deletion itself belongs to a later plan and still needs its own operator approval.

## Known Stubs

None.

## Threat Flags

None. The plan adds no network endpoint, auth path or schema; T-136-05 (red or wrong-commit deploy) is mitigated by the headSha pin and the five-job check, and T-136-06 (log or host disclosure) by recording only run ids, short SHAs and conclusions.

## Self-Check: PASSED

- `136-MEASUREMENT.md` holds `## Deploy (OPS-27)`: FOUND
- Commit `58bb2cd6` is an ancestor of HEAD: FOUND
