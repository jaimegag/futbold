---
created: 2026-11-20T00:00:00.000Z
title: Revisit the Postgres 16 to 18 upgrade when a trigger fires
area: infrastructure
resolves_phase: null  # revisit trigger from Phase 140 OPS-29 (no-go)
audit_acknowledged:
  milestone: v6.3
  at: 2026-11-21
---

## Trigger

Revisit when any of these fires, whichever comes first:

- Cloud SQL announces or brings forward an end-of-standard-support date, an extended-support start
  date or a charge for `POSTGRES_16`. The published date at the assessment was 2029-02-01, with
  deprecation on 2032-02-01.
- **2028-03-01** at the latest. This dated backstop is eight months before 16's community end of life
  on 2028-11-09.
- A 17 or 18 (or later) feature that this app actually needs.
- A dependency drops 16: Flyway, Testcontainers, pgJDBC, Homebrew's `postgresql@16`, or the CI runner's
  `postgresql-client-16` package.

## Scope when it fires

One coordinated move across seven places, re-derived with grep at that time:

1. Cloud SQL `futbold-db`: an in-place major upgrade (dry run on a clone first), plus
   `scripts/bootstrap-gcp.sh`'s `--database-version`. Back up first with a logical export
   (`scripts/db-export-cloudsql.sh`); Cloud SQL also takes its own pre- and post-upgrade backups.
2. Homebrew `postgresql@16` (dev DB and client): dump/restore into the new major, and update every
   doc line that names `postgresql@16`.
3. `docker-compose.yml`: the image, and the volume mount. From 18 the image's PGDATA is
   `/var/lib/postgresql/<major>/docker` and the VOLUME is `/var/lib/postgresql`, so the 16-era
   `postgres_data` volume needs a dump/restore or a layout move.
4. The 11 Testcontainers ITs' `PostgreSQLContainer<>("postgres:16")`.
5. The `Install PostgreSQL 16 client` step in both workflows.
6. `PG_IMAGE` in `scripts/__tests__/db-migration.integration.test.sh`.
7. `PG_EXPECTED_MAJOR` in `scripts/lib/pg-major.sh`, the one value the three import refusals, the CI
   version step and the integration-test preflight read (Phase 145). Items 5 and 6 stay literal by
   Phase 145 D-02, and if they drift from it the CI version step goes red.

Re-check at the same time: Flyway (11.7.2 only warns on a server newer than 17, so bump or accept),
pgJDBC, the `scripts/db-*.sh` dump and import round trip, and `docs/DB-MIGRATION.md`'s client-major
rule.

## Non-goal

The CI client stays pinned to the server's major. It moves in the same commit as the server and is
never left on the runner's default.

## Source

The assessment is `140-PG18-ASSESSMENT.md` in the Phase 140 directory
(`140-verification-records-postgres-18-assessment`, archived with the v6.3 phases at the close).
