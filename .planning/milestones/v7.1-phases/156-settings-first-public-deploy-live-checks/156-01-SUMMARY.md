---
phase: 156-settings-first-public-deploy-live-checks
plan: 01
subsystem: infra
tags: [github-settings, secret-manager, log-audit, runbook, cloud-run]
status: complete

requires:
  - phase: 154-login-hardening
    provides: "The login lock that the deploy of 156-02 takes live"
  - phase: 155-carried-debt-closure
    provides: "The Dockerfile and .mvn check changes that the deploy of 156-02 takes live"
provides:
  - "Retention, secret scanning, push protection, alerts and the run count read back from GitHub"
  - "An untracked counts-only audit helper, proven to count one planted copy of every private value"
  - "Runbook secret entry through a hidden prompt (A-4, C-2) and a shell variable (C-1)"
  - "All 19 deploy gates green on one recorded commit"
  - "Both live passwords rotated in Secret Manager, waiting for the deploy to pick them up"
affects: [156-02 deploy approval and log audit, 156-03 records audit]

actuals:
  tasks: 3
  commits: 1
plan_head_before: 41766552cab12d4190db34fda9f22462b0980b31
plan_head_after: f00c80c6b3bd3567d26b97d89ba8d0302464c88f

tech-stack:
  added: []
  patterns: ["Secrets are typed at a hidden one-line prompt, never inside a command"]

key-files:
  created: []
  modified:
    - docs/CLOUD-RUN-SETUP.md

key-decisions:
  - "The audit reads the live hosts from gcloud on every use and must count a planted copy of all 41 labels, or it answers COULD NOT RUN"
  - "The operator rotated both live passwords; the deploy picks the new versions up through :latest"

requirements-completed: [OPS-36, OPS-37, SEC-09]
---

# Phase 156 Plan 01: Settings, Audit Helper, Runbook and Passwords Summary

Everything the one deploy depends on is ready. Nothing was pushed or dispatched.

## Task 1: settings and the log audit

| Setting | Read |
|---|---|
| Actions log and artifact retention | 7 days |
| Secret scanning | enabled |
| Push protection | enabled |
| Secret-scanning alerts, any state | 0 |
| Workflow runs | 0 |

Nothing had to be set. The four `VITE_*` repository secrets still date from 2026-12-20, so the value list is current.

`local/156-audit.py` (untracked): `AUDIT-CONTROL expected=41 counted=41` on both Phase 150 logs.
It read `AUDIT: CLEAN` (total 0) on the clean log, `AUDIT: LEAK` (total 27) on the leaking one, and
`AUDIT: COULD NOT RUN` on an empty file.

## Task 2: runbook and gates

`f00c80c6` moves A-4 and C-2 to the hidden prompt and keeps the C-1 database password in a shell variable.
The prompt line handed a value with a space, `$`, `!` and `"` over unchanged in bash and zsh.

19 of 19 gates are green on `f00c80c6`: backend `verify` (224 unit and 130 integration tests), frontend lint,
tests (734) and build, the security scan (`SECURITY SCAN: PASSED`), and the 14 suites of `test-scripts`,
with the migration suite run for real (72 passed, no SKIPPED banner).

## Task 3: live passwords

- Manager password: rotated
- Viewer password: rotated

This was the operator's own check and the operator's own rotation. For each secret Claude read only that the
newest version is enabled and was created after the check began. No tool searched the git history for either
value. The live app keeps the old passwords until the deploy in 156-02.

## Deviations from Plan

- The frontend tests and the security scan were red on the first gate run. The Mac had gone to sleep (lid
  closed) while they ran: one 20 ms test timed out and the database download was cut off. Both were run again
  on the same commit and passed, the frontend suite twice, so no code changed.
- While checking the inputs of the audit helper, one command printed part of the untracked player-name list
  into the local session. Nothing of it reached a tracked file, a commit or GitHub.

## Self-Check: PASSED
