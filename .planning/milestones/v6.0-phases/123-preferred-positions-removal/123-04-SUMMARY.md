---
phase: 123-preferred-positions-removal
plan: 04
subsystem: ops
tags: [cloud-run, flyway, prod-verification]

requires:
  - phase: 123-preferred-positions-removal
    provides: Plan 03's pushed sha and its single Cloud Run CI/CD run
provides:
  - Evidence that prod runs this phase's code on Flyway V18 with player_positions dropped
  - Operator confirmation that prod /roster, the Add Player dialog and the Stats tab show no preferred positions
affects: [124 roster redesign]

actuals:
  tasks: 2
  commits: 0

key-files:
  created: []
  modified: []

requirements-completed: [POS-13, POS-14]

duration: interactive
completed: 2026-10-17
---

# Phase 123 Plan 04: Prod confirmation

**Prod runs the pushed tree on Flyway V18. `player_positions` is gone, and the operator confirmed
that the roster, the Add Player dialog and the Stats tab show no preferred positions.**

## Task 1: Run provenance (D-06)

- Run URL: https://github.com/jaimegag/futbold/actions/runs/39093237727
- Run id: `39093237727`. This matches 123-03-SUMMARY.md.
- headSha: `4e8d0d357f0131ba5ca6beb9c40f78e090e42122`. This equals the `pushed_sha:` line in 123-03-SUMMARY.md and is an ancestor of origin/main and HEAD.
- No file under backend/, frontend/, scripts/ or .github/ differs between that sha and HEAD.

Conclusions line:

```
Cloud Run CI/CD|workflow_dispatch|success|deploy=success,test-backend=success,test-frontend=success,test-scripts=success
DEPLOY_RUN_OK
```

No Railway CI/CD run exists for the sha.

deploy=success means the backend booted on V18. `gcloud run deploy` succeeds only once the new
revision is ready, and Spring cannot become ready if Flyway or `ddl-auto=validate` fails.

## Task 2: Operator prod check (checkpoint:human-verify)

The operator read Cloud SQL through `cloud-sql-proxy`:

```
v18=1 table_gone=true players=18
```

The players count equals the export's N (18).

The operator **approved** the four UI checks:
- /roster at desktop width after a hard reload: Actual Positions shown, no Preferred column.
- /roster at 360×740: no PREF row.
- The Add Player dialog: no "Main positions".
- A player's Stats tab: no Preferred Positions block.

## Deviations from Plan

None.
