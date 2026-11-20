# Phase 140 - Postgres 16 to 18 Assessment (OPS-29)

This is an assessment only. Nothing was upgraded: no database, image, CI pin or Flyway migration
changed, and V19 stays free. Evidence is the repo at HEAD `cdf92ed6`, three read-only `gcloud` calls,
and desk sources, each cited with its URL and the date it was read. Any project-scoped command is
written with `<PROJECT_ID>`. The bar (D-11) is NO-GO unless a concrete gain outweighs the downtime and
the six-place change. Being newer is not a gain.

## Inventory (the six places)

These must move together. Moving only some of them recreates the client-newer-than-server mismatch
that the 136-06 CI fix closed.

| # | Place | file:line | On a move to 18 | Blocker or note |
|---|---|---|---|---|
| 1 | Cloud SQL `futbold-db` | `scripts/bootstrap-gcp.sh:143` (`--database-version=POSTGRES_16`), `:144` (`--tier=db-f1-micro`), `:145` (`--edition=ENTERPRISE`), `:147` (`--backup-start-time=10:00`); `docs/CLOUD-RUN-SETUP.md:586` | In-place major upgrade to `POSTGRES_18`; `bootstrap-gcp.sh:143` becomes `POSTGRES_18` for any rebuild | Offered for this exact shape (see Cloud SQL). Downtime of several minutes, unavailable throughout |
| 2 | Homebrew `postgresql@16` (local dev DB and the operator's `pg_dump`/`psql` client) | `CLAUDE.md:7`, `README.md:51`, `:101`, `docs/DB-MIGRATION.md:51`, `:57`, `:96`, `:98`, `:532`, `:550`, `:597`, `:613`, `scripts/db-export-cloudsql.sh:6`, `scripts/__tests__/db-migration.integration.test.sh:62` | Install `postgresql@18` (18.7 offered), dump the local DB with the 16 client, restore into 18, repoint PATH and the `brew services` lines | Local data moves by dump/restore; every doc line above changes in the same commit |
| 3 | `docker-compose.yml` image and volume | `docker-compose.yml:3` (`image: postgres:16`), `:11` (`postgres_data:/var/lib/postgresql/data`) | `image: postgres:18` and the mount becomes `postgres_data:/var/lib/postgresql` | From 18 the image's PGDATA is `/var/lib/postgresql/18/docker` and its VOLUME is `/var/lib/postgresql`. The 16-era data in `postgres_data` must be dumped and restored (or its layout moved), not reused as-is |
| 4 | Testcontainers in the 11 ITs | `new PostgreSQLContainer<>("postgres:16")` in `CsvImportReimportParseIT:41`, `MatchControllerIT:31`, `V17MatchFormationMigrationIT:39`, `PlayerControllerIT:27`, `PlayerLastSeasonTieBreakIT:29`, `PlayerViewControllerIT:44`, `PlayerViewDeactivatedResolutionIT:39`, `AggregateStatsControllerIT:62`, `V16PositionRewriteMigrationIT:40`, `TournamentControllerIT:33`, `V13BackfillMigrationIT:37` (all under `backend/src/test/java/com/futbold/`), plus comments at `V16PositionRewriteMigrationIT:29` and `V17MatchFormationMigrationIT:29` (13 grep lines) | Swap the image string to `postgres:18` in all 11 | None known. Testcontainers 1.21.4 takes the image tag as given |
| 5 | CI PostgreSQL client, both workflows | `.github/workflows/ci-cloudrun.yml:83-86` (comment), `:87` (`Install PostgreSQL 16 client`), `:92` (`postgresql-client-16`), `:93` (`/usr/lib/postgresql/16/bin`); `.github/workflows/ci-railway.yml:96`, `:101`, `:102` | Becomes `postgresql-client-18` and `/usr/lib/postgresql/18/bin` | The runner's preinstalled client is already 18 (run 43300928451). The pin stays, at the server's major (Non-goal) |
| 6 | DB-migration test container | `scripts/__tests__/db-migration.integration.test.sh:34` (`readonly PG_IMAGE="postgres:16"`), comments at `:7` and `:57` | `postgres:18`, with its client-major comment updated | Must move in the same commit as place 5 |

Other docs that say 16 but are not among the six (they follow whichever version wins): `README.md:28`,
`backend/README.md:3`, `docs/DB-MIGRATION.md:62` and `:289`, `scripts/__tests__/README.md:128`, and
`.planning/PROJECT.md:1141`. `scripts/ci-classify-backend-failure.sh:11` and the
`ci-classify-backend-failure.test.sh` fixtures quote real captured logs. They are never edited on any
upgrade.

## Cloud SQL

Read-only probe, run 2026-11-20. The `--format` field list leaves out the project id:

```bash
gcloud sql instances describe futbold-db --format="json(databaseVersion,databaseInstalledVersion,upgradableDatabaseVersions,settings.tier,settings.edition,region,settings.backupConfiguration.enabled,settings.backupConfiguration.startTime,settings.backupConfiguration.backupRetentionSettings,settings.availabilityType)"
# add --project=<PROJECT_ID> if the active gcloud config points elsewhere
```

Output: `databaseVersion: POSTGRES_16`, `databaseInstalledVersion: POSTGRES_16_15`,
`region: us-central1`, `availabilityType: ZONAL`, `edition: ENTERPRISE`, `tier: db-f1-micro`,
backups `enabled: true` at `startTime: 10:00` with `retainedBackups: 7` (`COUNT`).
`upgradableDatabaseVersions`: `POSTGRES_17`, `POSTGRES_18`.
`gcloud sql flags list --database-version=POSTGRES_18` returned 317 flags, so the version is known to
the API, and `gcloud sql tiers list` still lists `db-f1-micro`.

- **Is 18 offered for this instance?** Yes. `POSTGRES_18` is an in-place upgrade target for this exact
  db-f1-micro ENTERPRISE us-central1 instance. Cloud SQL lists PostgreSQL 18 (18.6) as the
  **default** version, with regular support from 2025-09-25
  (https://docs.cloud.google.com/sql/docs/db-versions, read 2026-11-20).
- **Downtime.** An in-place upgrade runs `pg_upgrade`. Cloud SQL "makes the instance unavailable",
  upgrades it, then makes it available again, and "Major version upgrades take several minutes to
  complete". There is no tighter figure. A ZONAL instance has no failover, so the app is down for
  that whole window. The docs recommend a dry run on a clone first
  (https://docs.cloud.google.com/sql/docs/postgres/upgrade-major-db-version-inplace, read 2026-11-20).
- **Backup plan.** Three layers. First, a logical copy taken by `scripts/db-export-cloudsql.sh` before
  anything else. Then Cloud SQL's own pre-upgrade backup and post-upgrade backup, which the operation
  takes automatically (same page). Finally, the existing daily 10:00 UTC backups kept 7.
- **16's support horizon on Cloud SQL.** PostgreSQL 16 (16.15): regular support from 2024-06-07,
  **extended support from 2029-02-01**, deprecation 2032-02-01
  (https://docs.cloud.google.com/sql/docs/db-versions, read 2026-11-20). Instances on a community-EOL
  major version are enrolled in extended support automatically and charged for it
  (https://docs.cloud.google.com/sql/docs/postgres/extended-support, read 2026-11-20; the price is on
  the Cloud SQL pricing page, which was not read). Until 2029-02-01, 16 costs nothing extra.

## Tooling and compatibility

| Item | Finding | Source (read) |
|---|---|---|
| Homebrew `postgresql@18` | Offered: stable 18.7, keg-only. The local `postgresql@16` is 16.13, and 16.16 is available. Nothing was installed | `brew info postgresql@18` / `postgresql@16`, 2026-11-20 |
| `postgres:18` Docker image | PGDATA becomes version-specific (`/var/lib/postgresql/18/docker`) and the VOLUME moves to `/var/lib/postgresql`. For 17 and below, the mount must stay at `/var/lib/postgresql/data`. So compose's mount and its 16-era volume both need a deliberate move (place 3) | https://github.com/docker-library/docs/blob/master/postgres/content.md (`PGDATA` section), 2026-11-20 |
| Testcontainers 1.21.4 | Uses whatever image tag the IT passes. Nothing is version-gated | `backend/pom.xml` managed version; the 11 constructors above |
| Flyway 11.7.2 (Spring Boot 3.5.16) | No refusal on 18. `PostgreSQLDatabase` calls `ensureDatabaseIsRecentEnough("9.0")` and, for the free tier, `ensureDatabaseNotOlderThan…("10", …)`. It then calls `recommendFlywayUpgradeIfNecessaryForMajorVersion("17")`, so a server newer than 17 logs a recommend-upgrade warning. A move to 18 would bring a Flyway bump, or accept the warning | `flyway-database-postgresql-11.7.2.jar` source in `~/.m2`, 2026-11-20 |
| pgJDBC 42.7.14 | `backend/pom.xml:44`. The 42.7 line speaks the v3 wire protocol to any current server. No 18-specific blocker was found | `backend/pom.xml:44` |
| `scripts/db-*.sh` round trip | Each script uses whatever `pg_dump`/`psql` is on PATH. The round trip holds only while the client major equals the server major on both ends. `scripts/__tests__/db-migration.integration.test.sh` (place 6) is the end-to-end proof and must move with them | `scripts/__tests__/db-migration.integration.test.sh:34`, `:57` |
| `docs/DB-MIGRATION.md` client-major rule | The rule says the client major must match the server (16). A newer `pg_dump` writes SQL a 16 server rejects. The `transaction_timeout` setting it emits was added as a server variable in 17, so a 17 or 18 `pg_dump` can emit `SET transaction_timeout`, and CI saw exactly that from pg_dump 18 (`ci-cloudrun.yml:83-86`). Its Troubleshooting note on pre-V18 exports holding `player_positions` still applies to any old export restored into 18 | https://www.postgresql.org/docs/release/17.0/ (read 2026-11-20); `docs/DB-MIGRATION.md` |
| 18 incompatibilities this app touches | (a) `initdb` enables data checksums by default, and `pg_upgrade` needs matching checksum settings. That matters for a local `pg_upgrade`, not for dump/restore or Cloud SQL's managed upgrade. (b) MD5 password authentication is deprecated, and `CREATE`/`ALTER ROLE` warn when setting MD5 passwords. The app connects with Cloud SQL and Spring defaults, so this is a check, not a known break. (c) VACUUM and ANALYZE now process inheritance children. The schema uses no inheritance, so there is no effect | https://www.postgresql.org/docs/release/18.0/, read 2026-11-20 |

## Gains measured against D-11

The scale is one manager user, about 11 tables, a youth-soccer roster on a db-f1-micro.

| Candidate gain | Would this app use it? | Why |
|---|---|---|
| 18's asynchronous I/O (faster sequential and bitmap scans, vacuum) | No | The tables are tiny and every query is index- or cache-resident. Nothing on db-f1-micro is I/O-bound at this size, and no slow query is on record |
| Skip-scan lookups on multicolumn B-tree indexes | No | No query needs it, and no slow query is on record |
| `uuidv7()` | No | Keys are `BIGSERIAL`. The one UUID column, `player_access_tokens.token` (`V1__create_schema.sql:87`, `gen_random_uuid()`), is a secret, where random v4 is the right choice; a time-ordered v7 would leak when the token was created |
| Virtual generated columns, OAuth auth, `pg_upgrade` keeping stats | No | No use in this app. Auth is Spring session-based |
| Cost or performance on db-f1-micro | No | The tier and edition are unchanged across versions, so there is no price change to capture |
| Cloud SQL deprecation or extended-support charge for 16 | Not yet | Extended support (charged) starts **2029-02-01**. Until then, 16 costs the same as 18 |
| Community support for 16 | Not yet | 16's final community release is **2028-11-09** (https://www.postgresql.org/support/versioning/, read 2026-11-20) |

No concrete gain clears D-11. The only real pressure is the support horizon, and it is two or more
years out.

## Options

| Option | What moves | Cost | Gain | Verdict |
|---|---|---|---|---|
| A. Stay on 16 with a revisit trigger | Nothing | None now | No downtime, no six-place change | **Chosen** |
| B. Move all six places to 18 in one milestone | All six, plus docs | Minutes of prod downtime on a ZONAL instance; a compose volume move; local dump/restore; a Flyway warning or bump; a CI pin change | None that this app uses (see Gains) | Rejected now. It becomes the plan when a trigger fires |
| C. Move to 17 instead | All six | The same coordination cost as B | Less than B; 17's Cloud SQL extended support starts only a year later than 16's (2030-02-01) | Rejected. If a move happens, 18 (or the then-current default) is the target |
| D. Move only some places (for example the CI client to 18 to match the runner) | Some | Low | None | Rejected. It recreates the client-newer-than-server mismatch the 136-06 fix closed |

## Trial (D-08)

Not run: the evidence does not lean go (D-08).

## Go/no-go

**Question:** Should Postgres 16 move to 18 as one coordinated change?

**Decision:** NO-GO — no feature, cost or support pressure this app feels today outweighs the downtime and the six-place change.

**Why:** D-11 requires a concrete gain: a feature this app would use, a measurable cost or performance
win, or a Cloud SQL deprecation or extended-support charge for 16. None applies. 18's headline
features (asynchronous I/O, skip scan, `uuidv7()`) target workloads this app does not have. The tier
price does not change. 16 stays community-supported until 2028-11-09 and outside Cloud SQL's charged
extended support until 2029-02-01. A move now would cost several minutes of downtime on a ZONAL
instance, a compose-volume migration made necessary by the 18 image's new PGDATA layout, and a
coordinated change across six places, all for "newer". 18 is offered in place for this exact instance
shape, so nothing about staying makes a later move harder.

### Non-goal

The CI client stays pinned to the server's major (`postgresql-client-16` today, in both workflows).
That pin, not the version number, is the real guard against the `pg_dump`-newer-than-server failure,
and it stays after any upgrade, moving in the same commit as the server.

### Revisit trigger

Revisit when any of these fires, whichever comes first:

- Cloud SQL announces or brings forward an end-of-standard-support date, an extended-support start
  date or a charge for `POSTGRES_16`. The current published date is 2029-02-01.
- **2028-03-01** at the latest. This dated backstop is eight months before 16's community end of life
  on 2028-11-09, and leaves a full milestone to plan, dry-run on a clone, and cut over.
- A 17 or 18 (or later) feature that this app actually needs.
- A dependency drops 16: Flyway, Testcontainers, pgJDBC, Homebrew's `postgresql@16`, or the CI runner's
  `postgresql-client-16` package.
