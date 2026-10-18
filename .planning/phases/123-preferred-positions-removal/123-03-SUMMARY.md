---
phase: 123-preferred-positions-removal
plan: 03
subsystem: ops
tags: [cloud-sql, export, flyway, cloud-run, deploy]

requires:
  - phase: 123-preferred-positions-removal
    provides: Plans 01 and 02 (V18 and the code without preferred positions), committed and unpushed
provides:
  - Untracked operator-held CSV of prod preferred positions, taken at Flyway V17 before V18 shipped
  - The single push of main and the single Cloud Run CI/CD dispatch carrying V18
affects: [123-plan-04 prod confirmation]

actuals:
  tasks: 3
  commits: 0

key-files:
  created: []
  modified: []

key-decisions:
  - "Operator approved the export and confirmed no prod roster edit since it; push and deploy went ahead"

requirements-completed: []

duration: interactive
completed: 2026-10-17
---

# Phase 123 Plan 03: Export, approval and the single deploy

**Prod's preferred positions were exported to an untracked local CSV at Flyway V17 (18 players,
65 position entries). The operator approved the export. `main` was pushed once and Cloud Run CI/CD
was dispatched once, finishing green on all four jobs.**

This summary holds counts only. It records no CSV rows and no player names.

## Task 1: Operator export (checkpoint:human-action)

The operator ran this in their own terminal through `cloud-sql-proxy`. Claude never saw the
credentials.

- Pre-export reading (step 4): `futbold | flyway max=17 | players=18 | position rows=65`
- Export command as run (step 5):
  `psql "$CLOUDSQL_DATABASE_URL" -c "\copy (SELECT p.id, p.name, p.jersey_number, p.active, COALESCE(string_agg(pp.position::text, ';' ORDER BY array_position(ARRAY['GK','LB','LCB','CB','RCB','RB','CDM','LM','CM','RM','LCM','CAM','RCM','LW','ST','RW'], pp.position::text)), '') AS positions FROM players p LEFT JOIN player_positions pp ON pp.player_id = p.id GROUP BY p.id ORDER BY p.id) TO 'local/preferred-positions-$(date +%Y%m%d).csv' WITH (FORMAT csv, HEADER)"`
- psql printed `COPY 18`.
- File: `local/preferred-positions-20261017.csv`. It is gitignored by `.gitignore:31:local/`, and
  `git ls-files -- local` is empty.
- Counts: N=18 players, M=65 position rows, K=18 copied.

The automated verify printed:

```
CSV_OK file=local/preferred-positions-20261017.csv rows=18 entries=65 bad=0
```

rows equals N and K, and entries equals M. Every code is in the 16-code vocabulary and each row
lists its codes in pitch order. After step 6, local Postgres was back on `127.0.0.1:5432`.

## Task 2: Decision (checkpoint:decision)

**approve.** The operator approved the CSV, confirming that the roster had not been edited since
the export. One clarification came first: the CSV has 18 rows, one per player, and the 65 is the
count of position codes across them.

## Task 3: Push and the single dispatch

- `git log --oneline origin/main..main`: 19 commits, `6cbec603`..`4e8d0d35`.
- `git push origin main`: `69d21c8a..4e8d0d35  main -> main`. A normal push, not forced.
- `gh workflow run ci-cloudrun.yml --ref main` was dispatched once.
- The run's headSha is `4e8d0d357f0131ba5ca6beb9c40f78e090e42122`, equal to `git rev-parse origin/main`.
- `gh run watch 39093237727 --exit-status` exited 0.

pushed_sha: 4e8d0d357f0131ba5ca6beb9c40f78e090e42122

Run: https://github.com/jaimegag/futbold/actions/runs/39093237727

Conclusions: `Cloud Run CI/CD|workflow_dispatch|success|deploy=success,test-backend=success,test-frontend=success,test-scripts=success`

The Task 3 verify passed. The sha is an ancestor of HEAD, nothing under backend, frontend,
scripts or .github differs from HEAD, and V18 is present at the sha. No Railway CI/CD run exists
for the sha (count 0).

## Deviations from Plan

None.

## Next

Plan 123-04 confirms prod. It checks the run's provenance and jobs again, then the operator reads
Cloud SQL for `v18=1 table_gone=true players=18` and checks /roster, the Add Player dialog and the
Stats tab in prod.
