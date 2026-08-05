---
created: 2026-08-02T00:00:00.000Z
title: Parameterize the hardcoded GCP instance connection name and database name in db-import-cloudsql.sh
area: scripts
resolves_phase: 79
files:
  - scripts/db-import-cloudsql.sh
---

## Problem

`scripts/db-import-cloudsql.sh` hardcodes two values at lines 5-6:

```bash
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
SQL_DATABASE="futbold"
```

`SQL_INSTANCE_CONN` bakes a real GCP project id, region, and instance name into a committed script
— anyone reading the repo (or a fork of it) sees the exact Cloud SQL instance identifier, not just
an environment-specific value that should live in configuration.

`SQL_DATABASE` was already partially addressed by Phase 77's D-02: the operator-facing `Target DB:`
line now derives its value from `CLOUDSQL_DATABASE_URL` via `sanitize_db_url` rather than reading
this hardcoded variable, so `SQL_DATABASE` no longer drives what the operator sees or types before
the destructive `TRUNCATE`. It is now **vestigial for display** — the only remaining read is the
closing `Import complete:` line, which still echoes it rather than the derived value.

## Solution

Not scoped here. Worth considering when picked up:

- Parameterize `SQL_INSTANCE_CONN` via an environment variable (e.g. `CLOUDSQL_INSTANCE_CONN`),
  following the same `${VAR:?...}`-required pattern the script already uses for
  `CLOUDSQL_DATABASE_URL`.
- Either parameterize `SQL_DATABASE` the same way, or — simpler, given D-02 already made it
  vestigial for the safety-critical path — replace the closing `Import complete:` line's read of
  `SQL_DATABASE` with the same `derive_target_db "${CLOUDSQL_DATABASE_URL}"` call the guard already
  uses, and delete the variable entirely.
- `docs/DB-MIGRATION.md`'s Cloud SQL setup steps would need a corresponding new-env-var mention.

## Notes

- Raised in `.planning/phases/77-db-import-guard-extraction/77-CONTEXT.md` → Deferred Ideas as
  "worth a todo"; filed here as that todo per 77-04's Task 3.
- Out of scope for Phase 77, which was chartered as a behavior-preserving extraction of the
  type-to-confirm guard, not a general hardening pass on the importer's configuration surface.
