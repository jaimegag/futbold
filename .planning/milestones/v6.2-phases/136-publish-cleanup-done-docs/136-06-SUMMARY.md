---
phase: 136-publish-cleanup-done-docs
plan: 06
subsystem: infra
tags: [ci, github-actions, postgresql, pg_dump, trivy, alpine, libxslt, push]
status: complete

requires:
  - phase: 136-publish-cleanup-done-docs
    provides: plan 01's force-pushed history and the red Cloud Run CI/CD run 43300928451 dispatched by plan 02 Task 1
provides:
  - test-scripts installs the PostgreSQL 16 client in both workflows, so the db-migration IT dumps with the major that matches its postgres:16 server
  - the frontend runtime image carries the published libxslt fix, so the security scan passes
  - remote main fast-forwarded to 196d3957 by an approved ordinary push; local/136/pushed-head.txt repointed for plan 136-02
affects: [136-02, 136-03, 136-04, 136-05]

actuals:
  tokens: 2752
  tasks: 6
  commits: 3

plan_head_before: e66fe2a75d5d17026cf825b567faf16a715ea332
plan_head_after: 196d3957c8cf1a3d261aedabef92bfea469b118f

tech-stack:
  added: []
  patterns:
    - "Install the client major that matches the server under test instead of pinning the runner image"
    - "Prove a CI fix red-to-green in a container of the runner's OS before the push; the real-runner proof is the next dispatch"

key-files:
  created: []
  modified:
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - frontend/Dockerfile
    - scripts/__tests__/db-migration.integration.test.sh
    - docs/DB-MIGRATION.md
    - .planning/phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md

key-decisions:
  - "Defect 2 fixed with option (b): one identical `Install PostgreSQL 16 client` step after checkout in test-scripts of both workflows. Not (a) pinning runs-on to ubuntu-24.04 (hides the dependency, returns when 24.04 is retired); not (c) making the scripts tolerate a newer client (PostgreSQL does not load a newer dump into an older major, and stripping lines patches a moving format)"
  - "Defect 1 fixed by `apk upgrade --no-cache libxslt` in the runtime stage of frontend/Dockerfile, replacing the brotli-libs/curl/libcurl line whose drop condition is met; .trivyignore.yaml unchanged because these are real HIGHs with a fix available (rule 2(b))"

requirements-completed: [OPS-27]

duration: multi-session (operator checkpoint in between)
completed: 2026-11-12
---

# Phase 136 Plan 06: CI fix before the deploy Summary

**Two CI defects that turned Cloud Run CI/CD run 43300928451 red are fixed (a PostgreSQL 16 client in test-scripts, and a libxslt upgrade in the frontend image), and both are on remote `main` after one operator-approved fast-forward push.**

## The defects and the evidence

Run 43300928451 (workflow_dispatch, head `7b7cbbfe`, dispatched by plan 136-02 Task 1): test-backend and test-frontend green, test-scripts red (`Results: 33 passed, 23 failed`), security-scan red (`SECURITY SCAN: FOUND`), deploy skipped. Neither cause is a Phase 136 change: `ubuntu-latest` moved from ubuntu-24.04 (client 16.15) to ubuntu-26.04 (client 18.6), and Alpine published libxslt 1.1.43-r4.

**Defect 2, reproduced on a migrated, fixture-loaded postgres:16 database with the exporters' own flags** (`local/136/fix06/statement.txt`, `result.txt`):

- `LINE: 13`
- `STATEMENT: SET transaction_timeout = 0;`
- `SERVER-ERROR: unrecognized configuration parameter "transaction_timeout"`
- `REPRO: dump_major=18 load_rc=3 players=0`
- `CONTROL: dump_major=16 load_rc=0 players=3`
- `RECIPE: os=26.04 dump_major=16 load_rc=0 players=3` (ubuntu:26.04 linux/amd64, client 16.16 from the PostgreSQL apt repository, exactly the commands of the new workflow step)

The importers TRUNCATE before the load, so the target is already empty when the load stops. The operator hazard is documented in `docs/DB-MIGRATION.md`, not guarded.

**Defect 1:** libxslt 1.1.43-r3 in the frontend image's Alpine 3.24.4 base (CVE-2026-125350, CVE-2026-87636, CVE-2026-9947, all HIGH), fixed in 1.1.43-r4. The image built from the fixed Dockerfile carries 1.1.43-r4.

## Commits

| Commit | What |
|---|---|
| `7fbbcbd3` | PG16 client step in both workflows, IT preflight hint, docs |
| `0c8db69d` | libxslt upgrade in the frontend runtime image |
| `196d3957` | the red run and its two fixes recorded in 136-MEASUREMENT.md |

## Verification markers

- T1-REPRO-OK (pg_dump 18 red, 16 control and ubuntu 26.04 recipe green)
- T2-CLIENT-FIX-OK, T3-LIBXSLT-OK
- T4-GATES-OK: db-migration IT `Results: 56 passed, 0 failed` (container on 127.0.0.1:55432, not a skipped run; it also passes at the base, so it shows no regression and is not the proof of the fix), failsafe-binding `31 passed, 0 failed`, ci-wiring `41 passed, 0 failed`, doc-links in a clean worktree, frontend lint, 675 unit tests (53 files) and build green
- T4-SCREEN-OK: ten-label measurement at 0 in 30 of 30 rows at the screened short SHA
- Security scan: `SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml` (trivy 0.76.1, vulnerability DB UpdatedAt 2026-11-12 18:57 UTC)
- T6-PUSHED-OK

## The push (Tasks 5 and 6)

- PUSH-SCREEN line: `PUSH-SCREEN: from=7b7cbbfe to=196d3957 commits=6 tags=0 force=no`
- Operator's answer at the Task 5 checkpoint, verbatim: `go` (2026-11-12)
- The push was run by the orchestrator from the interactive session (the executor allowlist excludes push) with the pinned refspec `<screened-sha>:refs/heads/main`: no force flag, no tag refspec. Pre-push, remote main still equalled `local/136/pushed-head-01.txt` (7b7cbbfe). Exit status 0; push output holds exactly one status line, a fast-forward of `refs/heads/main` from 7b7cbbfe to 196d3957 (push output never printed).
- After: remote main equals the screened commit 196d3957; the 43 remote tags set-equal the local tags (C-locale sort) and are unchanged; no other ref namespace; remote HEAD is a symref to main.
- Handoff: `local/136/pushed-head.txt` repointed to the screened SHA 196d3957c8cf1a3d261aedabef92bfea469b118f; `local/136/pushed-head-01.txt` still holds 7b7cbbfe.
- A later local commit, `ce2544ed` (an orchestrator todo note, out of this plan's scope), sits on top of the pushed commit and is not pushed.

## Deviations from Plan

None - plan executed exactly as written. One adaptation: Task 6's push was not run by this executor (the orchestrator ran it before this continuation started, as the plan allows when the harness denies the push); the verify chain was run as written against the existing `push.txt` and `push.rc`, whose paths match the plan's.

`actuals.commits: 3` is `git rev-list --count e66fe2a7..196d3957` (the ledger base to the last plan commit); `ce2544ed` is excluded because it is not plan work. `actuals.tokens` is chars/4 over the realized diff (11008 chars).

## Named residuals

- R1. No client-version check in `scripts/db-export-*.sh` or `scripts/db-import-*.sh`: it would be a new guard (calibration rule 2(a)); the docs entry covers the operator hazard.
- R2. No major assertion in the CI version step: the IT reds loudly on a mismatch (run 43300928451 shows it) and the step prints both versions.

The real-runner proof of the client fix is plan 136-02's dispatch; a red there stops the phase with the backup kept (D-06).

## Known Stubs

None.

## Threat Flags

None. The only new surface is the apt install of `postgresql-client-16` from the official PostgreSQL repository in a job with `contents: read` and no secrets (T-136-20, accepted in the plan).

## Self-Check: PASSED

- 7fbbcbd3, 0c8db69d, 196d3957 are ancestors of HEAD and of remote main.
- `local/136/pushed-head.txt` = 196d3957c8cf1a3d261aedabef92bfea469b118f; `local/136/pushed-head-01.txt` = 7b7cbbfe...; T6-PUSHED-OK printed.
