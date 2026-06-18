# DB Migration Runbook: Railway → Cloud SQL / Local Postgres

This runbook covers how to export data from the Railway Postgres instance and import it into either the Cloud SQL (GCP) instance or a local Postgres DB using the scripts in `scripts/`.

- `scripts/db-export.sh` — shared export; produces the same `.sql` file for both import targets.
- `scripts/db-import-cloudsql.sh` — import into Cloud SQL via the Cloud SQL Proxy.
- `scripts/db-import-local.sh` — import into a local Postgres DB directly (no proxy, no GCP credentials).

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

### Cloud SQL path only

The following prereqs apply **only** when importing into Cloud SQL. They are **not needed** for local imports.

#### Cloud SQL Proxy

The import script manages the proxy lifecycle automatically, but the binary must be installed:

```bash
brew install cloud-sql-proxy
```

#### Application Default Credentials

The proxy authenticates as your Google identity — no key file required. Run this once if you haven't already:

```bash
gcloud auth application-default login
```

> This is separate from `gcloud auth login`. Both are needed: `auth login` for the CLI, `auth application-default login` for the proxy.

#### Stop local Postgres before importing into Cloud SQL

The Cloud SQL Proxy binds to `127.0.0.1:5432` — the same port as your local Homebrew Postgres. Stop the local instance before running the Cloud SQL import:

```bash
brew services stop postgresql@16
# ... run the import ...
brew services start postgresql@16
```

### Local Postgres path only

For local imports, you need:

- A local `futbold` Postgres DB running on `localhost:5432` with Flyway migrations already applied (deploy the backend once, or run `mvn flyway:migrate` locally, to create the schema).
- No Cloud SQL Proxy, no ADC credentials, and no need to stop the local Postgres instance.

---

## Step 1 — Export from Railway

Set the connection string from the Railway dashboard (project → Postgres service → Connect → **Postgres Connection URL**):

```bash
export RAILWAY_DATABASE_URL="postgresql://postgres:<password>@<host>:<port>/railway"
```

Run the export from the repo root (or any directory where you want the file written):

```bash
./scripts/db-export.sh
```

Output: `railway-export-YYYYMMDD.sql` in the current directory containing data from all 12 application tables (`flyway_schema_history` is excluded — the target instance manages its own Flyway history). The script exits with an error if a file for today's date already exists — remove or rename the old file to re-run.

---

## Step 2a — Import into Cloud SQL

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
3. Show a confirmation prompt listing the tables to be wiped and the target DB/host
4. On `y`: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump
5. Kill the proxy on exit — no cleanup needed

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state.

---

## Step 2b — Import into local Postgres

No proxy, no GCP credentials, and no need to stop your local Postgres instance. The script talks directly to the local DB.

By default the script targets `postgresql://futbold:futbold@localhost:5432/futbold` — the standard local futbold DB created by `docker-compose.yml` or `application-local.yml`. Override by exporting `LOCAL_DATABASE_URL` if your local DB differs:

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

## Troubleshooting

### Cloud SQL path

**`cloud-sql-proxy failed to start`**
ADC is not configured or the instance connection name is wrong. Run `gcloud auth application-default login` and verify `example-project-000000:us-central1:futbold-db` is the correct instance.

**`connection refused` from psql (Cloud SQL)**
Local Postgres is likely running on port 5432, blocking the proxy from binding. Stop it with `brew services stop postgresql@16`.

**`no tables found in target database` (Cloud SQL)**
Cloud SQL is empty — Flyway migrations haven't run yet. Deploy the backend once to trigger Flyway, then retry the import.

### Local Postgres path

**`connection refused` from psql (local)**
The local Postgres instance is not running, or `LOCAL_DATABASE_URL` points at the wrong host/port. Start Postgres with `brew services start postgresql@16` (or `docker-compose up -d postgres`) and verify the URL.

**`no tables found in target database` (local)**
The local DB is empty — Flyway migrations haven't run yet. Start the backend once (or run `mvn flyway:migrate`) to create the schema, then retry the import.

### Shared

**`output file already exists`**
A `railway-export-YYYYMMDD.sql` for today already exists in the current directory. Remove or rename it before re-running `db-export.sh`.
