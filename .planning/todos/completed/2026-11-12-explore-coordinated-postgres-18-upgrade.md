---
created: 2026-11-12T00:00:00.000Z
title: Explore a coordinated Postgres 16 → 18 upgrade (all DBs and clients together) for the next milestone
area: infrastructure
resolves_phase: 140  # v6.3 OPS-29 (assessment only; no upgrade ships)
audit_acknowledged:
  milestone: v6.2
  at: 2026-11-15
---

## Why

Phase 136's deploy run went red because GitHub moved `ubuntu-latest` from 24.04 to 26.04, whose
preinstalled client is PostgreSQL 18.6. A `pg_dump` 18 dump carries `SET transaction_timeout = 0;`,
which a Postgres 16 server rejects, so the DB-migration integration test failed. Fix plan 136-06
pinned the CI client to major 16 (`Install PostgreSQL 16 client` step in `test-scripts` of both
workflows). That fix stands on its own; this todo is about whether to move everything to 18 later.

Postgres 16 is supported until November 2028, so nothing forces this soon.

## Scope to explore

An upgrade must move every place together, or it recreates the client-newer-than-server mismatch:

1. Cloud SQL (prod): in-place major-version upgrade (downtime, backup first; confirm 18 is offered
   in the region).
2. Local dev: Homebrew `postgresql@16` → `@18`.
3. Containers: `docker-compose.yml` image and the Testcontainers images used by the `*IT.java` tests.
4. CI: the pinned client in both workflows (the 136-06 step) and the `postgres:16` container in
   `scripts/__tests__/db-migration.integration.test.sh`.

Also re-check Flyway, the JDBC driver, the `scripts/db-*.sh` export/import round-trip, and
`docs/DB-MIGRATION.md`'s client-major prerequisite.

## Non-goal

Upgrading does not prevent the next client bump (a future runner shipping client 19). Keeping
the CI client pinned to the server's major is the actual guard; keep it after any upgrade.
