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

## Closed — 2026-07-26 (Phase 74)

Phase 74 delivered this in full, as `TEST-02` and `TEST-03` in the v4.0 milestone:

- `scripts/__tests__/db-migration.integration.test.sh` drives the real, unmodified
  `db-export-railway.sh`, `db-import-railway.sh`, and `db-import-local.sh` end-to-end against a
  throwaway `postgres:16` container on a fixed, non-default port (55432), Flyway-migrated via the
  `flyway/flyway` image.
- All items raised in this todo's Solution sketch are delivered: idempotency (a second identical
  import produces an identical `state_signature`), the guard-abort check (a wrong typed DB name
  and a declined `[y/N]` prompt both exit non-zero **and** leave surviving row data unchanged —
  proving the abort happens before `TRUNCATE`, not just that the exit code is non-zero), and the
  cross-database portability claim (`docs/DB-MIGRATION.md`'s source-agnostic claim, proven by
  loading the same dump into a second, differently-named database).
- The existing DB-free `db-import-local.test.sh` was kept, per this todo's own note, as a
  complementary fast plumbing layer.
- Wired into CI (74-05): a dedicated `test-scripts` job (not folded into `test-backend`) now gates
  the deploy job in **both** `.github/workflows/ci-railway.yml` and `.github/workflows/ci-cloudrun.yml`
  — the latter previously shipped straight to production with zero test jobs.
- This todo's `scripts/lib/confirm-target.sh` extraction suggestion (line 46) was **deliberately
  NOT folded in** — see Phase 74's D-13. Testing the guard as it actually ships, unmodified, was
  the point of this phase; refactoring the destructive guard in the same phase that first tests it
  would mean the test never validates the version that shipped. The extraction remains a valid,
  separately-scoped idea for a future phase now that this test exists as its regression net.
