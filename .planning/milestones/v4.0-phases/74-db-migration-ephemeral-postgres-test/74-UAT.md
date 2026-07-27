---
status: complete
phase: 74-db-migration-ephemeral-postgres-test
source: [74-01-SUMMARY.md, 74-02-SUMMARY.md, 74-03-SUMMARY.md, 74-04-SUMMARY.md, 74-05-SUMMARY.md]
started: 2026-07-26T16:45:56Z
updated: 2026-07-26T17:18:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Integration Test Runs Green End-to-End
expected: `bash scripts/__tests__/db-migration.integration.test.sh` prints `Results: 53 passed, 0 failed` and exits 0. Never prompts you for anything — all confirmation prompts are fed from stdin.
result: pass
note: "User asked where the test data comes from. Answered: schema from real Flyway migrations via the flyway/flyway image mounting backend/src/main/resources/db/migration; data from the purpose-built scripts/__tests__/db-migration-fixture.sql (20 synthetic INSERTs, loaded into the source DB only, ids omitted so BIGSERIAL sequences advance deterministically). Deliberately decoupled from seed-demo.sql per D-05. No real/production data involved."

### 2. Test Is Re-Runnable Back-to-Back
expected: Immediately run the same command a second time. It passes identically (53/0, exit 0) — no "port 55432 already in use" abort, no leftover container blocking the run.
result: pass

### 3. Clean Teardown — No Docker Residue, No Repo Pollution
expected: After the run, `docker ps -a --filter name=futbold-dbmigr` and `docker network ls --filter name=futbold-dbmigr` are both empty, and `git status --porcelain` is empty. No new `railway-export-*.sql` files appear in the repo root (the exporter always runs from a temp workdir).
result: pass
note: "User's `git status --porcelain` showed one untracked entry: 74-UAT.md — this UAT session's own file, not test residue. Verified independently: no futbold-dbmigr containers or networks, port 55432 free, and the only repo-root railway-export-*.sql files are the two pre-existing June 2026 dumps with unchanged mtimes (already logged in deferred-items.md)."

### 4. Skip Locally Without Docker, Hard-Fail in CI
expected: With `docker` hidden from PATH and `CI` unset, the test prints a `SKIPPED` banner and exits 0 — so a developer without Docker isn't blocked. Same setup but with `CI=true` set, it hard-fails with a non-zero exit — so CI can never silently skip the gate.
result: pass

### 5. Pre-Existing Bash Tests Still Green
expected: `bash scripts/__tests__/db-import-local.test.sh` prints 4 passed / 0 failed, and `bash scripts/__tests__/csv-cleanup.test.sh` prints 13 passed / 0 failed. Neither file was modified by this phase.
result: pass

### 6. Migration Scripts Are Byte-for-Byte Unmodified
expected: `git log --oneline v3.6..HEAD -- scripts/db-export-railway.sh scripts/db-export-cloudsql.sh scripts/db-import-railway.sh scripts/db-import-cloudsql.sh scripts/db-import-local.sh` returns nothing. The test drives the real scripts as-is — no test-only hooks, flags, or `scripts/lib/confirm-target.sh` extraction were added to them.
result: pass

### 7. CI Wiring Gates Both Deploy Workflows
expected: Both `.github/workflows/ci-railway.yml` and `.github/workflows/ci-cloudrun.yml` contain a `test-scripts` job that checks `psql --version` / `pg_dump --version` then runs the integration test. In ci-railway.yml the `deploy` job's `needs:` now includes `test-scripts`; in ci-cloudrun.yml the `deploy` job has `needs: [test-scripts]` — its first-ever test gate. The job requests only `contents: read` and references no secrets. Triggers stay `workflow_dispatch`-only.
result: pass
note: "User raised a fundamental doubt: why does ci-cloudrun.yml have no test-backend/test-frontend jobs? Verified as a real, PRE-EXISTING gap, not a Phase 74 defect. ci-cloudrun.yml was created deploy-only in Phase 38 (commit f24c1bc) and never grew test jobs; ci-railway.yml got test-backend/test-frontend when Railway was primary. When Cloud Run became primary in v2.5, the gates stayed on the demoted workflow. Phase 74's D-08 explicitly identified this (74-CONTEXT.md:82-85) and added test-scripts to both, giving ci-cloudrun.yml its first-ever gate — but backfilling test-backend/test-frontend was outside this phase's charter. FOLLOW-UP RECOMMENDED: add test-backend + test-frontend jobs to ci-cloudrun.yml so the primary deploy path is gated on the same suite as the secondary."

### 8. Docs Tell the Truth About Coverage
expected: `docs/DB-MIGRATION.md` has a `## Test Coverage` section stating plainly which scripts are directly exercised (railway export/import + local import), that the Cloud SQL pair is covered only *indirectly*, and that the `cloud-sql-proxy` lifecycle is manually verified only — no fake proxy stub. `CLAUDE.md`'s Testing & Verification section documents the test command, its Docker/psql/pg_dump prerequisites, and the skip-vs-hard-fail behavior. Reads as honest, not hedged.
result: pass

### 9. Originating Todo Closed, Deferrals Logged
expected: The 2026-07-16 "integration test db-migration scripts" todo has moved from `.planning/todos/pending/` to `.planning/todos/completed/` with a closing note. `TEST-02` and `TEST-03` are marked complete in `.planning/REQUIREMENTS.md`. `deferred-items.md` in the phase dir records the two pre-existing repo-root leftovers (a stray `scratchpad/` dir and two old `railway-export-*.sql` dumps) that were deliberately left for you to delete rather than removed by an agent.
result: pass
note: "User asked what to do with deferred-items.md entries and whether they belong in the next milestone. Answered: no — both are gitignored local-filesystem cleanup (rm only), not engineering work; they were logged rather than deleted because of CLAUDE.md's 'never rm a path you did not create this session' rule. deferred-items.md is a one-off note to a human (only such file in the repo), not a watched queue — the real channel for surviving work is .planning/todos/pending/ (currently empty)."

## Summary

total: 9
passed: 9
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none — all 9 tests passed]

## Follow-Ups (not Phase 74 defects)

Raised by the user during UAT; both are outside Phase 74's charter and neither
blocks phase completion.

- **ci-cloudrun.yml has no `test-backend` / `test-frontend` jobs.** The primary
  deploy path is gated only on `test-scripts` (added by this phase), while the
  demoted secondary (`ci-railway.yml`) carries the full suite. Historical: the
  Cloud Run workflow was created deploy-only in Phase 38 (`f24c1bc`) and the
  gates were never backfilled when Cloud Run became primary in v2.5.
  Recommended as a real follow-up — see test 7 note.
- **Two cleanup items in `deferred-items.md`** (stray repo-root `scratchpad/`
  dir; two June 2026 `railway-export-*.sql` dumps). Gitignored local-filesystem
  litter, not engineering work — `rm` only, at the user's discretion.
