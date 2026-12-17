---
phase: 146-maven-wrapper
plan: 03
subsystem: ci
tags: [maven-wrapper, ci-proof, security-scan, cloud-run]
status: complete

requires: [146-01, 146-02]
provides:
  - A green Cloud Run CI/CD run on the pushed commit, with test-backend (Surefire + Failsafe) under ./mvnw
  - The runner's security-scan image build shows the wrapper's Maven 3.9.16
  - Two found-defect fixes (rule 2(b)) for CVEs the scan gate surfaced on the first run
affects: [phase 146 verification]

actuals:
  tokens: 9000
  tasks: 3
  commits: 2
plan_head_before: 29bf41567cf4c34eb98edc0be8803227bdfc6de4
plan_head_after: ecd1c79435976b3a09a5796bd2ae35de998ddf95

key-files:
  modified:
    - frontend/package-lock.json
    - backend/Dockerfile
    - frontend/Dockerfile

requirements-completed: [BLD-02, BLD-03]
---

# Phase 146 Plan 03: CI proof on a real runner Summary

One Cloud Run CI/CD run on the pushed commit is green through every gate and the deploy. Its
test-backend job ran the unit tests and the Failsafe ITs under `./mvnw`, and its security-scan job
built the backend image through the wrapper (`Apache Maven 3.9.16`). The first dispatch went red on
security-scan with newly published base-image and npm CVEs unrelated to the wrapper; both were fixed
in this plan and the second dispatch is the green run of record.

pushed_sha: ecd1c79435976b3a09a5796bd2ae35de998ddf95

## Task 1: local mirror of test-scripts, clean worktree of 29bf4156

All 13 suites green in a throwaway worktree, in the job's order; `./mvnw -v` there printed Apache
Maven 3.9.16. The DB-migration IT really ran (0 occurrences of the local skip notice; Docker up).

| Suite | Result |
|-------|--------|
| ci-wiring | Results: 41 passed, 0 failed |
| failsafe-binding | === FAILSAFE-BINDING PASSED === |
| ci-classify-backend-failure | === CI-CLASSIFY-BACKEND-FAILURE PASSED === |
| confirm-target | Results: 155 passed, 0 failed |
| seed-demo | Results: 61 passed, 0 failed |
| csv-cleanup | Results: 13 passed, 0 failed |
| db-import-local | Results: 4 passed, 0 failed |
| deploy-cloudrun-resolution | Results: 41 passed, 0 failed |
| identity-scrub | Results: 45 passed, 0 failed |
| ci-verify-backend-origin | Results: 29 passed, 0 failed |
| doc-links | === DOC-LINKS PASSED === |
| archive-policy | === ARCHIVE-POLICY PASSED === |
| db-migration.integration | Results: 72 passed, 0 failed |

The two fix commits below came after this run. They touch only `frontend/package-lock.json` and the
two Dockerfiles, which no test-scripts suite reads as a verdict input; CI's test-scripts job on the
final sha is green (run 2).

## Task 2: push and dispatch

The push was run by the operator from the interactive session (the auto-mode classifier denied the
session's own `git push`); the session saved the sha and dispatched. Both pushes were fast-forwards
of `main`, never forced. `ci-railway.yml` was not dispatched, and no Railway run exists for the sha.

| Run | sha | Result |
|-----|-----|--------|
| 1: https://github.com/jaimegag/futbold/actions/runs/49029303383 | 29bf4156 | `Cloud Run CI/CD\|workflow_dispatch\|failure\|deploy=skipped,security-scan=failure,test-backend=success,test-frontend=success,test-scripts=success` |
| 2: https://github.com/jaimegag/futbold/actions/runs/49031251387 (run id 49031251387) | ecd1c794 | `Cloud Run CI/CD\|workflow_dispatch\|success\|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success` |

Run 1's red was security-scan `SECURITY SCAN: FOUND`, not the wrapper: its test-backend was green
and its scan job's image build already printed `Apache Maven 3.9.16`. Deploy did not run, so
production kept its revision until run 2.

## Task 3: run-of-record evidence (run 2)

- Conclusions line: `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`
- security-scan job: `Apache Maven 3.9.16` (the Dockerfile's `RUN ./mvnw --version` layer) and
  `SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml`
- test-backend job: `BUILD SUCCESS`; Surefire `Tests run: 205, Failures: 0, Errors: 0, Skipped: 0`;
  Failsafe goals `failsafe:3.5.6:integration-test` and `failsafe:3.5.6:verify` executed,
  `Tests run: 129, Failures: 0, Errors: 0, Skipped: 0`
- Logs kept untracked in `local/146/` (`git ls-files -- local/146` prints nothing).

## Deviations

1. **[Rule 2(b) found defect] Scan gate red on run 1: new CVEs with fixes available.**
   - `4e881598` fix(146-03): cross-spawn 7.0.6 → 7.1.2 (CVE-2026-137199 CRITICAL, CVE-2026-137197
     HIGH). Lockfile entry only (3 lines); `npm update` also stripped every `libc` field (an npm
     version difference), so that churn was reverted and the entry edited by hand. Dependencies
     and engines are identical between the two versions.
   - `ecd1c794` fix(146-03): busybox, busybox-binsh, ssl_client (CVE-2026-140044), libcrypto3,
     libssl3, openssl (CVE-2026-107494) and sqlite-libs (CVE-2026-119373) added to the existing
     named `apk upgrade` lines of the backend and frontend runtime stages, with the same
     drop-when-the-base-ships-it comments.
   - Verified before push: frontend `npm run lint`, `npm run build`, `vitest run
     --no-file-parallelism` (53 files, 727 tests passed); local `bash scripts/security-scan.sh`
     exit 0, `SECURITY SCAN: PASSED`.
2. **Plan grep `maven-failsafe-plugin` does not match the CI log.** Maven 3.9 prints the execution
   as `failsafe:3.5.6:integration-test`, not the plugin's artifactId. The Failsafe goals and the
   129-test IT summary are quoted above instead.
3. **Task 1 ran inline in the orchestrator session** rather than in a dispatched executor, since
   Tasks 2–3 belong to the interactive session anyway.
4. **First push command partially failed:** `local/146/` did not exist, so the sha redirect failed
   and the chained dispatch did not run; the session created the directory, saved `origin/main`
   and dispatched.

## Self-Check: PASSED
