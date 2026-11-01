---
phase: 132-pre-deploy-scan-gate-close-step
plan: 03
subsystem: ci
tags: [trivy, deploy-gate, cloud-run, workflow-dispatch, real-runner]

requires:
  - phase: 132-01
    provides: scripts/security-scan.sh, .trivyignore.yaml, the security-scan job in both workflows
  - phase: 132-02
    provides: docs naming the four-job set (doc-links green, so test-scripts cannot red on a dead citation)
provides:
  - real-runner proof that security-scan runs on the pushed tree, passes, and gates deploy (SC3)
affects: [v6.1 milestone close]

actuals:
  tokens: 6000
  tasks: 2
  commits: 2

key-files:
  created: [.planning/phases/132-pre-deploy-scan-gate-close-step/132-03-SUMMARY.md]
  modified: []

key-decisions:
  - "Push and dispatch were run by the interactive session, not a headless executor, per the push policy and the workflow_dispatch-runs-remote rule"

requirements-completed: [SEC-02]

duration: 10min
completed: 2026-10-29
status: complete
---

# Phase 132 Plan 03: Real-Runner Proof Summary

**On its first real run, Cloud Run CI/CD scanned the pushed tree, got `SECURITY SCAN: PASSED` on all four targets, and `deploy` ran only after that, as its `needs` requires.**

pushed_sha: b797a5ea637f6ac008447ff341d80fe0f14ab61f

## Run 2 (current proof — after the code-review fixes)

The code review found WR-01, a trivy crash being reported as FOUND. The fix changed `scripts/security-scan.sh` after run 1, so `main` was pushed again and dispatched once more so the runner proof covers the fixed script.

- URL: https://github.com/jaimegag/futbold/actions/runs/40950956351 (id `40950956351`, `headSha` `b797a5ea637f6ac008447ff341d80fe0f14ab61f`)
- Conclusions: `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`, followed by `DEPLOY_RUN_OK`
- Scan job: `SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml`, four `clean` lines, DB `UpdatedAt` dates the same as run 1. It ran from 20:39:22Z to 20:42:35Z (3 m 13 s). The log is at `local/132/132-03-scan-job.run2.log`.
- There is no Railway run for this sha.

## Run 1 (pre-fix tree, 6f66c5f5)

- URL: https://github.com/jaimegag/futbold/actions/runs/40947481551 (id `40947481551`, one `workflow_dispatch` on `main`, `headSha` equal to the pushed sha)
- Conclusions: `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`, followed by `DEPLOY_RUN_OK`
- In the pushed `ci-cloudrun.yml`, `deploy.needs` sorts to `security-scan,test-backend,test-frontend,test-scripts`
- There is no Railway CI/CD run for this sha. `ci-railway.yml` was not dispatched.
- After the push, local HEAD has no changes in backend, frontend, scripts, .github or .trivyignore.yaml.

## Scan job evidence

The log is saved at `local/132/132-03-scan-job.log` (gitignored).

```
SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml
-- backend deps (backend/pom.xml): clean
-- frontend deps (frontend/package-lock.json, dev included): clean
-- backend image (built from backend/Dockerfile): clean
-- frontend image (built from frontend/Dockerfile): clean
  UpdatedAt: 2026-10-29 19:18:50.96912695 +0000 UTC
  UpdatedAt: 2026-10-29 01:08:14.598234036 +0000 UTC
security-scan 2026-10-29T20:16:05Z -> 2026-10-29T20:19:00Z
```

- **Wall-clock:** 2 m 55 s, which is under the 5–7 minute estimate in research. The job ran in parallel with the test jobs.
- **DB dates:** they match 132-01's local run exactly. The vulnerability DB is from 2026-10-29 19:18:50 UTC and the Java DB from 2026-10-29 01:08:14 UTC.
- **Runner assumptions:** A3 (Maven resolution fills `~/.m2` on the runner) and A5 (Docker Hub pull limits) both held, and the run saw no COULD NOT RUN.
- **Guard suites on the runner:** `test-scripts=success` means failsafe-binding and ci-wiring passed in CI against the new four-job workflow shape.

`deploy=success` with `security-scan` in its `needs` shows the gate passed before any image was built or pushed for deployment.

## Deviations

None. Task 2's `gh` reads were run in the interactive session together with Task 1. No workflow, threshold or ignore entry was touched.
