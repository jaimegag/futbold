---
phase: 145-import-refusals-client-major-checks
plan: 02
subsystem: infra
tags: [bash, postgres, ci, github-actions, docs, testing]
status: complete

requires:
  - phase: 145-import-refusals-client-major-checks
    provides: "scripts/lib/pg-major.sh with PG_EXPECTED_MAJOR and pg_refuse_unloadable_dump (plan 145-01)"
provides:
  - "pg_major_from_version, pg_require_client_major, pg_require_client_majors in scripts/lib/pg-major.sh"
  - "Integration-test Preflight 1 fails (exit 1, before Docker) on a psql or pg_dump that is not PG_EXPECTED_MAJOR (TEST-30)"
  - "Both deploy workflows' test-scripts version step fails on the same condition (TEST-29)"
  - "DOC-35 runbook rewrite, CLAUDE.md and Postgres 18 todo brought in line"
  - "doc-links.test.sh skips an absent gitignored directory under a directory-only rule (rule 2(b) defect fix)"
affects: [Postgres 18 revisit, v6.5 close (todo re-acknowledgement)]

actuals:
  tokens: 7500
  tasks: 3
  commits: 3
plan_head_before: 07bc21c3d63a22bfa985892c8c6b3d7924efe723
plan_head_after: 6a9508d56288b4e0bed1a2f4fefef634912ebb8e

tech-stack:
  added: []
  patterns:
    - "one shared client-major check sourced by CI and the test preflight; the importers deliberately do not call it (D-05)"

key-files:
  created: []
  modified:
    - scripts/lib/pg-major.sh
    - scripts/__tests__/db-migration.integration.test.sh
    - scripts/__tests__/README.md
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - docs/DB-MIGRATION.md
    - CLAUDE.md
    - .planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md
    - scripts/__tests__/doc-links.test.sh

key-decisions:
  - "Client-major check is exact equality (a 15 client is refused too), unlike the dump rule which refuses only a newer major"
  - "No shim test and no workflow-shape assertion committed (rules 1 and 5); the PATH-shim proofs below are one-time evidence"
  - "doc-links fix is in the skip (cited_path_is_gitignored tries the directory form), not in the ROADMAP citation"

requirements-completed: [TEST-29, TEST-30, DOC-35]

duration: 35 min
completed: 2026-11-29
---

# Phase 145 Plan 02: Client-Major Checks and Docs Summary

**The `test-scripts` version step in both deploy workflows and the integration test's preflight now fail, naming the binary, the major found and the expected major, on a `psql` or `pg_dump` that is not the major written once in `scripts/lib/pg-major.sh`; the runbook, CLAUDE.md and the Postgres 18 todo agree with the shipped refusals, and a clean-checkout `doc-links.test.sh` red is fixed.**

## Accomplishments

- `scripts/lib/pg-major.sh` gains `pg_major_from_version`, `pg_require_client_major` and `pg_require_client_majors` (bash 3.2 compatible, every outcome an explicit `if`, messages to stderr, both binaries always reported). The header scope boundary now lists them and says the importers deliberately never call them (D-05).
- `db-migration.integration.test.sh` Preflight 1 calls `pg_require_client_majors` after the presence check and before the Docker check, so a wrong client fails without Docker and before any container. `PG_IMAGE` and the install hints stay literal (D-02).
- Both workflows' version step is now `Verify psql and pg_dump are the expected major, and yq is on PATH`: `source scripts/lib/pg-major.sh`, `psql --version`, `pg_dump --version`, `pg_require_client_majors`, `yq --version`. No `shell:` key and no error suppression; the two step bodies are byte-identical (checked with `cmp`). The Install PostgreSQL 16 client step is untouched.
- DOC-35: both Shared troubleshooting entries retitled around the refusal and rewritten (the `sed` strip block and the searchable `transaction_timeout` error string stay); Prerequisites names `PG_EXPECTED_MAJOR` in `scripts/lib/pg-major.sh`; Test Coverage items 1 and 2 mention the new refusal runs, and item 2's stale "124 assertions" is replaced with a pointer to the README's self-checked figure.
- CLAUDE.md: the § Database pre-V18 bullet and the DB-migration test bullet match the new behaviour. The Postgres 18 todo says "seven places" and lists item 7, `PG_EXPECTED_MAJOR`.

## Task Commits

1. **Task 1 (tracer): library functions + Preflight 1 + README bullet** - `e314db88`
2. **Task 2: both workflows' version step (+ README step name)** - `03944d6c`
3. **Task 3: DOC-35 docs, CLAUDE.md, todo, doc-links fix and regression assertion** - `6a9508d5`

Tracer gate: `<verify>` is automated-only, so it was re-run end to end (shim red, then real-client integration run 72 passed) before expanding.

## TEST-30 PATH-shim proof

Fake `psql` and `pg_dump` printing `(PostgreSQL) 18.1` first on PATH, integration test run with Docker up. Exit 1, no container started (`ready on 127.0.0.1` absent), `SHIM-PREFLIGHT-RED-OK`:

```
Error: psql is major 18, expected major 16.
Error: pg_dump is major 18, expected major 16.
The scripts under test call the host psql and pg_dump directly, and a pg_dump newer than the postgres:16 container writes SQL that the server rejects.
  brew install postgresql@16            # macOS
  apt-get install -y postgresql-client-16   # Debian/Ubuntu, from the PostgreSQL apt repository (major 16, like the server)
```

Absent-binary run (PATH holding only bash, env, dirname, cd, pwd; no psql), exit 1, behaviour unchanged:

```
Error: psql and pg_dump must be installed and on PATH.
The scripts under test call the host psql/pg_dump binaries directly.
  brew install postgresql@16            # macOS
  apt-get install -y postgresql-client-16   # Debian/Ubuntu, from the PostgreSQL apt repository (major 16, like the server)
```

Real 16.13 client, Docker up (`docker info` exit 0, not a SKIP): `Results: 72 passed, 0 failed`, `self-count OK: db-migration.integration.test.sh — 72 == README`.

## TEST-29 PATH-shim proof

Step body extracted from each workflow with `yq`, run under `bash -e` from the repo root with the 18.1 shims first on PATH. Output for both `ci-cloudrun.yml` and `ci-railway.yml` (each exits non-zero), then `CI-STEP-SHIM-OK`:

```
psql (PostgreSQL) 18.1
pg_dump (PostgreSQL) 18.1
Error: psql is major 18, expected major 16.
Error: pg_dump is major 18, expected major 16.
```

With the real 16 client the same extracted body exits 0 for both files, and `cmp` found the two bodies identical.

The live runner is not exercised: this phase does not push, and `workflow_dispatch` runs the remote workflow. The green path on the real runner's `postgresql-client-16` is first observed at the operator's next push.

## Red-check (doc-links fix, D-12)

With the trailing-slash branch deleted from `cited_path_is_gitignored`:

Working tree (`backend/target/` happens to exist locally, so only the new assertion fails), 6 passed / 1 failed:
```
  FAIL: an absent directory under a directory-only ignore rule counts as gitignored
```
Clean worktree of that edit, 5 passed / 2 failed:
```
  FAIL: dead path: backend/target
  FAIL: an absent directory under a directory-only ignore rule counts as gitignored
```
Restored with `git checkout -- scripts/__tests__/doc-links.test.sh`; `git status --porcelain` empty. With the fix, a clean worktree of HEAD prints `Results: 7 passed, 0 failed` and `=== DOC-LINKS PASSED ===`.

## Verification Results

| Check | Result |
|-------|--------|
| `db-migration.integration.test.sh` (real 16 client, Docker up) | 72 passed, 0 failed, self-count OK |
| `ci-wiring.test.sh` | 41 passed, 0 failed |
| `failsafe-binding.test.sh` | 31 passed, 0 failed, FAILSAFE-BINDING PASSED |
| `confirm-target.test.sh` | 154 passed, 0 failed (unchanged) |
| `identity-scrub.test.sh` | 45 passed, 0 failed |
| `doc-links.test.sh` (clean worktree of HEAD) | 7 passed, 0 failed, DOC-LINKS PASSED |
| `PG_EXPECTED_MAJOR=` assignments under `scripts/` and `.github/` | 1 |
| Importers calling `pg_require_client_major*` | 0 of 3 (D-05) |
| `postgresql-client-16` / `PG_IMAGE` literals | unchanged (1 each) |
| `continue-on-error` / `\|\| true` in the two workflows | 0 and 0 |

No frontend or backend change, so neither the frontend gate nor `mvn -B verify` applies.

## Deviations from Plan

### Auto-fixed Issues

None beyond the plan's own rule 2(b) item: the `doc-links.test.sh` defect (a gitignored directory-only citation, `backend/target`, reddening a clean checkout) was identified at planning time and fixed in Task 3 as specified.

Minor note: the README's `perl` bullet now carries a long line after the step-name substitution (cosmetic, single replacement as the plan asked).

## Notes for the operator

- Editing `.planning/todos/pending/2026-11-20-revisit-postgres-18-upgrade.md` (audit-acknowledged for v6.3) makes `audit-open` resurface it; re-acknowledge it at the v6.5 close, as 144-02 noted for the make-public todo.
- Nothing was pushed and no workflow was dispatched.

## Authentication Gates

None.

## Known Stubs

None.

## Threat Flags

None. T-145-08 and T-145-09 mitigated (CI step and preflight fail naming binary and both majors), T-145-10 accepted (literals stay per D-02), T-145-11 mitigated (docs rewritten, section-scoped greps, clean-worktree doc-links), T-145-12 mitigated (directory-form skip with a red-checked regression assertion).

## Self-Check: PASSED

- All nine modified files exist and carry the changes; no file created.
- Commits `e314db88`, `03944d6c`, `6a9508d5` are ancestors of HEAD (`git rev-list --count` from the ledger base reads 3).
- All task acceptance criteria and plan-level verification commands re-run green (table above).
