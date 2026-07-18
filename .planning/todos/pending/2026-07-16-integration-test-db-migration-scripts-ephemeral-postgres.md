---
created: 2026-07-16T00:00:00.000Z
title: Integration test for DB migration scripts (export→import against ephemeral Postgres)
area: testing
resolves_phase: 74
files:
  - scripts/db-export-railway.sh
  - scripts/db-export-cloudsql.sh
  - scripts/db-import-railway.sh
  - scripts/db-import-cloudsql.sh
  - scripts/db-import-local.sh
  - scripts/__tests__/ (new integration test would live here or a new dir)
---

## Problem

The DB migration scripts have only **DB-free** unit coverage (`scripts/__tests__/db-import-local.test.sh`),
which tests syntax + pre-DB guard paths (missing arg, nonexistent file, default-URL literal) — it does
**not** exercise the actual import. The genuinely risky behavior is untested by automation:

- `TRUNCATE … RESTART IDENTITY CASCADE` + reload against a real DB
- idempotency (a second run yields the same end state)
- the type-to-confirm guard aborting on a wrong/empty typed DB name (only the pre-DB plumbing is unit-tested today)
- that a data-only `pg_dump` export from one source actually loads into a different target (source-agnostic claim in DB-MIGRATION.md)

Surfaced during Phase 67 UAT (2026-07-15). A DB-free guard test (e.g. `db-import-railway.test.sh`) was
considered and **declined** — it would test plumbing, not the migration, so it adds little value.

## Solution

Add a bash **integration** test that exercises export→import end-to-end against a throwaway Postgres
(Docker Desktop is available in this project; `docker-compose.yml` already defines a Postgres). Sketch:

1. Start an ephemeral Postgres (Docker), apply the app schema (run Flyway migrations, or restore a minimal schema).
2. Seed a small fixture across a couple of app tables.
3. Run an exporter to produce a data-only `.sql` dump.
4. Run an importer (start with `db-import-local.sh` since it needs no proxy/prod creds) against a second
   throwaway DB (or the same one), feeding the confirmation prompts.
5. Assert: the expected rows landed; a second import run is idempotent; and a run with a wrong typed
   DB name aborts before TRUNCATE (guard works).
6. Tear down the container.

Notes:
- Keep it opt-in / skippable when Docker is absent (mirror the Testcontainers `disabledWithoutDocker` pattern used for backend ITs) so it doesn't break DB-free CI legs.
- The type-to-confirm guard is duplicated across `db-import-railway.sh` and `db-import-cloudsql.sh`; consider
  extracting it into a sourced helper (`scripts/lib/confirm-target.sh`) so the guard is defined and tested once.
- **Keep** the existing DB-free `db-import-local.test.sh` — it's a cheap, fast plumbing/regression layer
  (syntax, arg/file guards) that complements (does not duplicate) this integration test.

Deferred from Phase 67 (OPS-09), which was scoped as scripts + docs with static verification only.
