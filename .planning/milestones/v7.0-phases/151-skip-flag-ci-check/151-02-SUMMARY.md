---
phase: 151-skip-flag-ci-check
plan: 02
subsystem: testing
tags: [ci, maven, cloud-run, in-03, runner-proof]

requires:
  - phase: 151-skip-flag-ci-check
    provides: Plan 01's check, suite and workflow steps
provides:
  - a green Cloud Run CI/CD run on the pushed sha, with the check step first in test-backend and the new suite in test-scripts (bash 5 path proven)
  - PROJECT.md lists the IN-03 CI check as Validated (D-11 second half)
affects: [152, 153]

actuals:
  tokens: 0
  tasks: 3
  commits: 1
plan_head_before: f1033704fc08a8d5a98e3f99fd6e94c02b439198
plan_head_after: eec41d468fbb9ec254d0c9e9268615620eca7600

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/PROJECT.md

key-decisions:
  - "Run inline by the interactive session: Task 2 is an interactive-session push+dispatch checkpoint (D-09), and Tasks 1 and 3 are short verification commands"
  - "The first attempt's deploy job failed in Build backend image on a transient Maven Central 404 for apache-maven-3.9.16-bin.zip (URL returned 200 from the operator machine minutes later; same pin built that morning). Classified as infrastructure, not a repo defect; only the failed job was re-run (attempt 2), same run and sha, no file changed"

requirements-completed: [TEST-31]

coverage:
  - id: D1
    description: "Cloud Run CI/CD on the pushed sha is green through test-backend (check step first, PASSED for two absent files, BUILD SUCCESS) and test-scripts (new suite and failsafe-binding self-counts)"
    requirement: TEST-31
    verification:
      - kind: other
        ref: "RUN_OK, TEST_BACKEND_OK, TEST_SCRIPTS_OK on run 50675918368"
        status: pass
    human_judgment: false
  - id: D2
    description: "IN-03 Active checkbox removed and one Validated line ending v7.0 Phase 151 (TEST-31); historical records unchanged"
    requirement: TEST-31
    verification:
      - kind: other
        ref: "PROJECT_OK"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-12-20
status: complete
---

# Phase 151 Plan 02: Runner proof of the skip-flag check — Summary

**The pushed tree passed a Cloud Run CI/CD run end to end. In test-backend, the check ran right after checkout and printed PASSED, and in test-scripts the new suite ran under bash 5.**

pushed_sha: f1033704fc08a8d5a98e3f99fd6e94c02b439198

- Run: https://github.com/jaimegag/futbold/actions/runs/50675918368 (id 50675918368, workflow_dispatch, attempt 2)
- Conclusions: `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,security-scan=success,test-backend=success,test-frontend=success,test-scripts=success`
- No ci-railway.yml run exists for the sha (D-08).

## Task 1: clean-checkout tracer (pre-push)

I ran all 14 suites in the test-scripts job, in the job's order, in a throwaway worktree of f1033704. All were green:

archive-policy 11 (ARCHIVE-POLICY PASSED) · ci-check-maven-config 21/0 · ci-classify-backend-failure 23 (PASSED) · ci-verify-backend-origin 29/0 · ci-wiring 41/0 · confirm-target 155/0 · csv-cleanup 13/0 · db-import-local 4/0 · db-migration.integration 72/0 (ran against Docker, no SKIPPED banner) · deploy-cloudrun-resolution 41/0 · doc-links 7 (DOC-LINKS PASSED) · failsafe-binding 31 (FAILSAFE-BINDING PASSED) · identity-scrub 45/0 · seed-demo 61/0.

Probes: a mktemp `-DskipTests` fixture exited 1 with `<dir>/maven.config: -DskipTests`, and the committed tree printed `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)`.

## Task 2: push and dispatch

`git log HEAD..origin/main` was empty. The push was a fast-forward, `4522e61d..f1033704`. Then I ran one `gh workflow run ci-cloudrun.yml --ref main`, and the run's headSha matched the saved sha.

## Task 3: runner evidence

- test-backend steps: `Set up job=success|Run actions/checkout@v5=success|Check backend/.mvn for test-skipping flags=success|…|Run backend unit + Testcontainers ITs=success`
- test-backend log: `MAVEN CONFIG CHECK: PASSED (backend/.mvn/maven.config absent, backend/.mvn/jvm.config absent)`, and `BUILD SUCCESS` is present.
- test-scripts log: `self-count OK: ci-check-maven-config.test.sh — 21 == README` and `self-count OK: failsafe-binding.test.sh — 31 == README`.
- Evidence files sit in the gitignored `local/151/`. None is tracked.

## Deviations from Plan

1. **Attempt 1's deploy job failed (infrastructure).** `Build backend image` → `RUN ./mvnw --version` → `wget: server returned error: HTTP/1.1 404 Not Found` for `https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip`. All four gate jobs had passed. The same URL returned HTTP 200 from the operator machine minutes later, and the same wrapper pin built and deployed in that morning's run (f6e59087). A transient Maven Central miss is not a defect in anything the repo ships, so I ran `gh run rerun --failed` once, on the same run and sha with no file changed. Attempt 2 was green, deploy included. A named residual, not fixed: the image build fetches Maven from Central on every build, so a Central outage blocks deploys. That is a property of the Phase 146 wrapper design, not of this phase.
2. The plan ran inline in the interactive session instead of a headless executor (see key-decisions).

## Self-Check: PASSED
