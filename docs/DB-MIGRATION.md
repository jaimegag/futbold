# DB Migration Runbook

This runbook covers copying data between the three Postgres targets used by this project:
**Railway** (primary deploy), **Cloud SQL** (GCP deploy), and a **local** Postgres instance.
Both directions between Railway and Cloud SQL are supported; local is always an import-only target.

## Choose a Direction

| Direction | Export script | Import script(s) |
|-----------|---------------|-------------------|
| **Railway → Cloud SQL / Local** | `scripts/db-export-railway.sh` | `scripts/db-import-cloudsql.sh` and/or `scripts/db-import-local.sh` |
| **Cloud SQL → Railway / Local** | `scripts/db-export-cloudsql.sh` | `scripts/db-import-railway.sh` and/or `scripts/db-import-local.sh` |

All exports are **data-only** (`flyway_schema_history` excluded — the target instance manages
its own Flyway history) and all imports use the same **TRUNCATE-and-reload** safety pattern:
confirm the table list, wipe public tables, replay the dump. Every prod-target import
(Cloud SQL, Railway) additionally requires **typing the target database name** before
proceeding — see [Prod-Import Safety Guard](#prod-import-safety-guard-type-to-confirm) below.

Importers are **target-specific, not source-specific**: because every export is the same
data-only dump of the app tables, any export file works with any importer regardless of
where it came from. The rows above list the common paths, but e.g. a Cloud SQL export
imports into local via `scripts/db-import-local.sh` exactly as a Railway export does — the
local DB is a valid target from either source.

- `scripts/db-export-railway.sh` — exports from Railway; produces `railway-export-YYYYMMDD.sql`.
- `scripts/db-export-cloudsql.sh` — exports from Cloud SQL via the Cloud SQL Proxy; produces `cloudsql-export-YYYYMMDD.sql` (proxy leg manually verified — see Test Coverage).
- `scripts/db-import-cloudsql.sh` — imports into Cloud SQL via the Cloud SQL Proxy (**prod target — type-to-confirm required**) (proxy leg manually verified — see Test Coverage).
- `scripts/db-import-railway.sh` — imports into Railway directly (no proxy — Railway is a public connection URL) (**prod target — type-to-confirm required**).
- `scripts/db-import-local.sh` — imports into a local Postgres DB directly (no proxy, no GCP credentials, plain y/N confirm).

Jump to: [Railway → Cloud SQL / Local](#railway--cloud-sql--local-postgres) · [Cloud SQL → Railway / Local](#cloud-sql--railway--local)

## Prerequisites

### Shared: PostgreSQL client tools

`pg_dump` and `psql` must be in PATH. They come with the Homebrew Postgres install:

```bash
brew install postgresql@16
```

If they aren't on PATH after install:

```bash
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### Cloud SQL path only (export from or import into Cloud SQL)

The following prereqs apply **only** when exporting from or importing into Cloud SQL. They
are **not needed** for Railway-only or local-only operations.

#### Cloud SQL Proxy

The export/import scripts manage the proxy lifecycle automatically, but the binary must be
installed:

```bash
brew install cloud-sql-proxy
```

#### Application Default Credentials

The proxy authenticates as your Google identity — no key file required. Run this once if you
haven't already:

```bash
gcloud auth application-default login
```

> This is separate from `gcloud auth login`. Both are needed: `auth login` for the CLI, `auth application-default login` for the proxy.

#### Stop local Postgres before touching Cloud SQL

The Cloud SQL Proxy binds to `127.0.0.1:5432` — the same port as your local Homebrew Postgres.
Stop the local instance before running any Cloud SQL export or import:

```bash
brew services stop postgresql@16
# ... run the export or import ...
brew services start postgresql@16
```

### Local Postgres path only

For local imports, you need:

- A local `futbold` Postgres DB running on `localhost:5432` with Flyway migrations already applied (deploy the backend once, or run `mvn flyway:migrate` locally, to create the schema).
- No Cloud SQL Proxy, no ADC credentials, and no need to stop the local Postgres instance.

---

## Prod-Import Safety Guard (type-to-confirm)

Both **prod** import targets (`db-import-cloudsql.sh` and `db-import-railway.sh`) perform a
destructive `TRUNCATE … RESTART IDENTITY CASCADE` against a **live production database**. In
addition to the existing `[y/N]` confirmation, each script now:

1. Derives the target database name (`TARGET_DB`) from the connection URL — never hardcoded.
2. Prints a louder **DESTRUCTIVE WARNING** banner making clear this wipes a live prod DB.
3. Prompts the operator to **type the target database name exactly** before proceeding.
4. Aborts immediately if the typed value doesn't match `TARGET_DB`.

`scripts/db-import-local.sh` (local target) is **not** subject to this extra guard — it stays
plain `[y/N]`, since a local DB carries no prod-data-loss risk.

The raw connection URL (which contains the password) is never echoed by any script — only the
password-masked `DISPLAY_TARGET` (userinfo stripped) or the derived `TARGET_DB` name are
printed.

---

## Test Coverage

1. `scripts/db-export-railway.sh`, `scripts/db-import-railway.sh`, and `scripts/db-import-local.sh`
   are directly exercised end-to-end by `scripts/__tests__/db-migration.integration.test.sh`, which
   runs these real, unmodified scripts against a throwaway `postgres:16` container on port 55432 —
   never a real dev or prod database.
2. That test asserts: restored per-table row counts and exact field values (not just non-empty
   tables), importer idempotency (running the same dump twice yields the same end state), that the
   type-to-confirm guard aborts **before** the destructive `TRUNCATE` — proven by the pre-existing
   rows still being present afterward, not by exit code alone — and that a single dump loads
   cleanly into a second, differently-named database.
3. The gap, stated plainly: `scripts/db-export-cloudsql.sh` and `scripts/db-import-cloudsql.sh` are
   **not** directly exercised by this test. Their `TRUNCATE … RESTART IDENTITY CASCADE`, type-to-confirm
   guard, and `psql -f` import body are the same pattern as the Railway importer and are therefore
   covered **indirectly** through it. What is **not** covered by any automated test is the
   `cloud-sql-proxy` lifecycle — starting the proxy, binding `127.0.0.1:5432`, ADC authentication,
   and tearing it down. That leg is verified **manually only**.
4. This is a deliberate choice, not an oversight: the proxy requires real GCP credentials and a
   live Cloud SQL instance, and stubbing it out would produce a test that passes without testing
   anything. An honest documented gap beats a fake test.
5. Run the test locally with:

   ```bash
   bash scripts/__tests__/db-migration.integration.test.sh
   ```

---

## Railway → Cloud SQL / Local Postgres

### Step 1 — Export from Railway

Set the connection string from the Railway dashboard (project → Postgres service → Connect → **Postgres Connection URL**):

```bash
export RAILWAY_DATABASE_URL="postgresql://postgres:<password>@<host>:<port>/railway"
```

Run the export from the repo root (or any directory where you want the file written):

```bash
./scripts/db-export-railway.sh
```

Output: `railway-export-YYYYMMDD.sql` in the current directory containing data from all
application tables (`flyway_schema_history` is excluded). The script exits with an error if a
file for today's date already exists — remove or rename the old file to re-run.

### Step 2a — Import into Cloud SQL

Set the Cloud SQL connection string. The proxy will listen on `127.0.0.1:5432`:

```bash
export CLOUDSQL_DATABASE_URL="postgresql://futbold:<password>@127.0.0.1:5432/futbold"
```

> The `futbold` user password was set when the Cloud SQL instance was provisioned via `bootstrap-gcp.sh`.

Make sure local Postgres is stopped (see Prerequisites — Cloud SQL path), then run:

```bash
./scripts/db-import-cloudsql.sh railway-export-YYYYMMDD.sql
```

The script will:
1. Start the Cloud SQL Proxy in the background
2. Query the live table list from the target DB
3. Show a DESTRUCTIVE-WARNING banner + confirmation prompt listing the tables to be wiped and the target DB/host
4. On `y`: prompt for the target database name to be typed exactly (type-to-confirm guard)
5. On a correct match: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump
6. Kill the proxy on exit — no cleanup needed

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state.

### Step 2b — Import into local Postgres

No proxy, no GCP credentials, and no need to stop your local Postgres instance. The script talks directly to the local DB. This path uses a plain `[y/N]` confirm — no type-to-confirm guard (local carries no prod-data-loss risk).

By default the script targets `postgresql://futbold:futbold@localhost:5432/futbold` — the
standard local futbold DB created by `docker-compose.yml` or `application-local.yml`. Override
by exporting `LOCAL_DATABASE_URL` if your local DB differs:

```bash
# Optional — only needed if your local DB differs from the default
export LOCAL_DATABASE_URL="postgresql://futbold:futbold@localhost:5432/futbold"
```

Run from the repo root:

```bash
./scripts/db-import-local.sh railway-export-YYYYMMDD.sql
```

The script will:
1. Query the live table list from the local DB
2. Show a confirmation prompt listing the tables to be wiped and the target host
3. On `y`: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state (TRUNCATE + reload guarantees a clean slate each time).

---

## Cloud SQL → Railway / Local

### Step 1 — Export from Cloud SQL

Set the Cloud SQL connection string. The proxy will listen on `127.0.0.1:5432`, so make sure
local Postgres is stopped first (see Prerequisites — Cloud SQL path):

```bash
export CLOUDSQL_DATABASE_URL="postgresql://futbold:<password>@127.0.0.1:5432/futbold"
brew services stop postgresql@16
```

Run the export from the repo root:

```bash
./scripts/db-export-cloudsql.sh
```

The script will:
1. Start the Cloud SQL Proxy in the background (`trap`-reaped on exit, alive-checked after a 3s startup delay)
2. Run `pg_dump --data-only --no-owner --no-privileges --exclude-table=flyway_schema_history` against the proxied connection
3. Write atomically — dump to a `.tmp` file, then rename to the final output on success
4. Refuse to overwrite an existing export for today's date

Output: `cloudsql-export-YYYYMMDD.sql` in the current directory. Restart local Postgres once done:

```bash
brew services start postgresql@16
```

### Step 2a — Import into Railway

Set the connection string from the Railway dashboard (project → Postgres service → Connect → **Postgres Connection URL**):

```bash
export RAILWAY_DATABASE_URL="postgresql://postgres:<password>@<host>:<port>/railway"
```

Railway connects directly — no proxy, no GCP credentials required. Run from the repo root:

```bash
./scripts/db-import-railway.sh cloudsql-export-YYYYMMDD.sql
```

The script will:
1. Query the live table list from the target DB via direct `psql` (no proxy)
2. Show a DESTRUCTIVE-WARNING banner + confirmation prompt listing the tables to be wiped and the password-masked target
3. On `y`: prompt for the target database name to be typed exactly (type-to-confirm guard)
4. On a correct match: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state.

### Step 2b — Import into local Postgres

The same `cloudsql-export-YYYYMMDD.sql` can be loaded into a local Postgres DB instead — the importer is source-agnostic (it derives the table list from the *target* DB and replays the dump). This path uses a plain `[y/N]` confirm — no type-to-confirm guard (local carries no prod-data-loss risk). By default it targets the standard local futbold DB; override `LOCAL_DATABASE_URL` if yours differs. Run from the repo root:

```bash
# Optional — only if your local DB differs from the default
export LOCAL_DATABASE_URL="postgresql://futbold:futbold@localhost:5432/futbold"
./scripts/db-import-local.sh cloudsql-export-YYYYMMDD.sql
```

The script queries the live local table list, shows a confirmation prompt, then on `y` TRUNCATEs public tables (preserving `flyway_schema_history`) and replays the dump. Idempotent — same end state on repeat runs.

---

## Troubleshooting

### Cloud SQL path (export or import)

**`cloud-sql-proxy failed to start`**
ADC is not configured or the instance connection name is wrong. Run `gcloud auth application-default login` and verify `example-project-000000:us-central1:futbold-db` is the correct instance.

**`connection refused` from psql (Cloud SQL)**
Local Postgres is likely running on port 5432, blocking the proxy from binding. Stop it with `brew services stop postgresql@16`.

**`no tables found in target database` (Cloud SQL)**
Cloud SQL is empty — Flyway migrations haven't run yet. Deploy the backend once to trigger Flyway, then retry.

### Railway import path

**`no tables found in target database` (Railway)**
`RAILWAY_DATABASE_URL` is wrong, or Flyway migrations haven't run against the Railway DB yet.

**Aborted: typed database name did not match target**
The type-to-confirm guard rejected the input. Re-run the script and type the database name shown in the prompt exactly (it's derived live from the connection URL, not hardcoded) — this is a safety feature, not a bug.

### Local Postgres path

**`connection refused` from psql (local)**
The local Postgres instance is not running, or `LOCAL_DATABASE_URL` points at the wrong host/port. Start Postgres with `brew services start postgresql@16` (or `docker-compose up -d postgres`) and verify the URL.

**`no tables found in target database` (local)**
The local DB is empty — Flyway migrations haven't run yet. Start the backend once (or run `mvn flyway:migrate`) to create the schema, then retry the import.

### Shared

**`output file already exists`**
A `railway-export-YYYYMMDD.sql` or `cloudsql-export-YYYYMMDD.sql` for today already exists in the current directory. Remove or rename it before re-running the export script.
