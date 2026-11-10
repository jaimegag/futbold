---
phase: 114-cloud-sql-backups-in-bootstrap-setup-doc
plan: 01
subsystem: infra
tags: [cloud-sql, gcloud, backups, bootstrap, runbook]

requires:
  - phase: 45
    provides: scripts/bootstrap-gcp.sh and docs/CLOUD-RUN-SETUP.md (Cloud Run setup path)
provides:
  - "bootstrap-gcp.sh creates futbold-db with daily automated backups (--backup-start-time=10:00, default 7 retained)"
  - "CLOUD-RUN-SETUP.md A-2 verify block, flag parity in the manual create fallback, patch row for an existing instance with backups off"
affects: [cloud-run-setup, bootstrap-gcp]

actuals:
  tokens: 900
  tasks: 3
  commits: 2
plan_head_before: 8eea965d1a86de42af9d024d078f64b661a2eccb
plan_head_after: 7639799f4bd10475c6d7273576586a6aa61dedcb

tech-stack:
  added: []
  patterns: ["Explanatory comment goes above a backslash-continued gcloud command, never inside the chain"]

key-files:
  created: []
  modified:
    - scripts/bootstrap-gcp.sh
    - docs/CLOUD-RUN-SETUP.md

key-decisions:
  - "Kept --backup-start-time=10:00 as the only backup flag; Cloud SQL default of 7 retained applies (D-01)"
  - "Script comment states the flag is load-bearing: a create with no backup flag sends no backup config despite --help"
  - "Patch command appears only in the Troubleshooting row; Part A stays about fresh builds (D-05)"

requirements-completed: [OPS-19, DOC-24]

coverage:
  - id: D1
    description: "bootstrap-gcp.sh section 7 create command carries --backup-start-time=10:00 as the seven-line block, bash -n clean"
    requirement: OPS-19
    verification:
      - kind: other
        ref: "Task 1 TRACER_OK chain (bash -n + exact seven-line block comparison)"
        status: pass
    human_judgment: false
  - id: D2
    description: "CLOUD-RUN-SETUP.md A-2 table row, Verify automated backups block, new Troubleshooting patch row, and flag in the manual create fallback"
    requirement: DOC-24
    verification:
      - kind: other
        ref: "Task 2 DOC_OK chain (pinned lines, ordering, no restore/dollar text, COST.md unchanged)"
        status: pass
      - kind: other
        ref: "Task 3 CLEAN_WORKTREE_OK: doc-links.test.sh 6 passed 0 failed, identity-scrub.test.sh 45 passed 0 failed in a clean worktree at HEAD"
        status: pass
    human_judgment: false
  - id: D3
    description: "Operator-facing readability and correctness of the verify block and patch row against a real GCP project (no live gcloud was run)"
    verification: []
    human_judgment: true
    rationale: "Phase ran no live gcloud command; excerpt values come from the operator's 2026-10-04 observation. UAT should read the doc end to end."

duration: 1min
completed: 2026-10-04
status: complete
---

# Phase 114 Plan 01: Cloud SQL Backups in Bootstrap and Setup Doc Summary

**`bootstrap-gcp.sh` now creates `futbold-db` with `--backup-start-time=10:00` (daily automated backups, default 7 retained), and `CLOUD-RUN-SETUP.md` documents the setting, a describe/list verify step, the same flag in the manual create fallback, and a patch row for an existing instance with backups off.**

## Performance

- **Duration:** about 1 min of execution (plan was fully specified)
- **Started:** 2026-10-04T13:04:11Z
- **Completed:** 2026-10-04T13:05:04Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- Script: one new flag line between `--region` and `--project`, plus a three-line comment above the command (not inside the continuation chain).
- Doc A-2: Cloud SQL table row names the flag; new `**Verify automated backups.**` block (describe command, seven-line yaml excerpt, 10:00 UTC / about 24 hour first-run wait, `backups list`, pointer to Troubleshooting, one `negligible` cost line).
- Doc Troubleshooting: new row directly below the "edition not supported" row with the only `gcloud sql instances patch ... --backup-start-time=10:00` command; the edition row's manual create gains the same flag.

## Task Commits

1. Task 1 (tracer): `4abbf8eb` feat(114-01): enable Cloud SQL daily automated backups in bootstrap
2. Task 2: `7639799f` docs(114-01): add Cloud SQL backup verify block and patch troubleshooting row
3. Task 3: verification only, no commit (read-only clean-worktree gate)

## Verification Output

- Task 1: `TRACER_OK`
- Task 2: `DOC_OK`; working-tree suites `Results: 6 passed, 0 failed|Results: 45 passed, 0 failed`
- Task 3 clean worktree (`git worktree add --detach` at HEAD, removed afterwards, worktree count unchanged):
  - `Results: 6 passed, 0 failed|Results: 45 passed, 0 failed` (doc-links.test.sh, then identity-scrub.test.sh)
  - `CLEAN_WORKTREE_OK`
- Phase-scope diff against base `07c8fc1d2e09869edca60a899c510e1d0039cf97`: `docs/CLOUD-RUN-SETUP.md scripts/bootstrap-gcp.sh`, then `SCOPE_OK`
- `git status --porcelain -- frontend backend` empty; no frontend or backend gates apply.

## Claude's Discretion Choices (final wording)

Script comment:

```
# OPS-19: --backup-start-time turns on daily automated backups (UTC; Cloud SQL default of 7 retained).
# It is NOT redundant: `gcloud sql instances create --help` says backups are on by default, but a
# create with no backup flag sends no backup config, so the instance comes up with backups off.
```

Cost line: "Backup storage for a database this size is negligible. No cost has been measured, so no figure is given here."

The new Troubleshooting row includes the optional `scripts/db-export-cloudsql.sh` (see `docs/DB-MIGRATION.md`) precaution.

## Deviations from Plan

None - plan executed exactly as written.

## Flagged Assumptions (carried forward for UAT)

1. OPS-19 was unclassified by the edge probe; read as a one-flag change to a single CLI invocation and covered by the exact-block check, no-other-backup-flag check, flag parity and single-call atomicity.
2. gcloud SDK 569.0.0 `--help` claims backups are on by default, but the SDK source sends no backup config without a flag, and the live instance came up `enabled: false`. The flag is load-bearing, so the script comment and Troubleshooting row say so.
3. The expected-output excerpt is labelled an excerpt (other keys omitted), built from the Cloud SQL Admin API shape and values observed 2026-10-04; no live gcloud was run this phase.
4. No live end-to-end rebuild was exercised (it would create real GCP resources). Evidence is the exact-block check, the SDK source read, and the operator's 2026-10-04 live patch with the same flag and value.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema; the doc holds only `${PROJECT_ID}` placeholders.

## Next Steps

- Phase goes through `/gsd-verify-work` (UAT). The origin todo `.planning/todos/pending/2026-10-03-enable-cloud-sql-automated-backups-in-bootstrap-and-setup-do.md` (`resolves_phase: 114`) is deliberately NOT moved here; after UAT passes, move it to `completed/` by hand as `docs(phase-114): close 1 resolved todo(s)`.
- ROADMAP phase checkbox is intentionally left unchecked until verification passes.

## Self-Check: PASSED

- `scripts/bootstrap-gcp.sh` and `docs/CLOUD-RUN-SETUP.md` exist and carry the changes.
- Commits `4abbf8eb` and `7639799f` exist on main.
- All three tasks' acceptance gates passed (TRACER_OK, DOC_OK, CLEAN_WORKTREE_OK, SCOPE_OK).
