---
phase: 156-settings-first-public-deploy-live-checks
plan: 02
subsystem: infra
tags: [deploy, cloud-run, log-audit, github-actions]
status: complete

requires:
  - phase: 156-01
    provides: "The settings read-back, the log audit helper, 19 green gates and both rotated passwords"
provides:
  - "Phases 154 and 155 live on Cloud Run from commit f5abb712"
  - "Two public run logs audited, 0 private values in each"
  - "test-backend green in CI on a commit that contains bab25d2a (closes the Phase 151 open point)"
affects: [156-03 live checks, v7.1 milestone audit]

actuals:
  tasks: 3
  commits: 0
plan_head_before: f5abb712b28924019ebe659b46a8f96475e9ab3b
plan_head_after: f5abb712b28924019ebe659b46a8f96475e9ab3b

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified: []

key-decisions:
  - "Run 1 failed on an infrastructure error with no defect found, so nothing was changed and run 2 went out on the same commit after its own yes (D-08)"

requirements-completed: [OPS-38]
---

# Phase 156 Plan 02: First Public Deploy Summary

Phases 154 and 155 are live from the approved commit, and both public run logs hold 0 private values.

## The approvals

| | Run 1 | Run 2 |
|---|---|---|
| Commit | `f5abb712` | `f5abb712` |
| Commits to push | 45 | 0 |
| Contains `bab25d2a` | yes | yes |
| Private values in the push | 0 | nothing to push |
| Retention | 7 days | 7 days |
| Secret scanning, push protection | enabled, enabled | enabled, enabled |
| Open alerts | 0 | 0 |
| Earlier runs | 0 | 1, audited |
| Manager and viewer passwords | rotated, rotated | rotated, rotated |
| Local gates | green | green |
| Operator's answer | yes, shortly before 03:04 UTC on 2026-12-29 | yes (typed "yds"), shortly before 03:16 UTC |

`main` was pushed once, as an ordinary fast-forward. Push protection did not block it. The settings were read
again after the push and before each dispatch, with the same result.

## The runs

| Run | Dispatched (UTC) | Conclusion | Audited (UTC) | Private total | Deleted |
|---|---|---|---|---|---|
| 1 | 2026-12-29 03:05 | failure (`security-scan`), nothing deployed | 03:10 | 0 | no |
| 2 | 2026-12-29 03:16 | success, all five jobs | 03:25 | 0 | no |

Both audits read `AUDIT-CONTROL expected=41 counted=41` and `AUDIT: CLEAN`, and every job that ran was in the
downloaded log. Run 1 was audited before run 2 was dispatched.

**Run 1.** `security-scan` ended with `SECURITY SCAN: COULD NOT RUN`: Maven found no plugin for the prefix
`dependency`. The most likely cause is that the runner could not reach Maven Central. With Central blocked,
the same message comes back locally, and the job failed after about four and a half minutes, where an earlier
CI scan had reached its image builds in about 50 seconds. The scan runs Maven with `-q`, which hides the network warnings, so the log does not
prove it. Nothing was changed, and run 2 passed on the same commit.

## The deploy

- Both services: the latest created revision is the latest ready one and is newer than the start of run 2.
- The live frontend answers 200 and `/api/auth/me` answers 401.

## D-12

`test-backend` is `success` on `f5abb712`, which contains `bab25d2a`, in both runs. That closes the open point
carried from Phase 151.

## Deviations from Plan

None beyond run 1, which followed the plan's path for a red run with a clean log (D-08).

## Self-Check: PASSED
