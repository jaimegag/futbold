# DB Migration Runbook: Railway → Cloud SQL

This runbook covers how to export data from the Railway Postgres instance and import it into the Cloud SQL (GCP) instance using the two scripts in `scripts/`.

## Prerequisites

### 1. PostgreSQL client tools

`pg_dump` and `psql` must be in PATH. They come with the Homebrew Postgres install:

```bash
brew install postgresql@16
```

If they aren't on PATH after install:

```bash
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### 2. Cloud SQL Proxy

The import script manages the proxy lifecycle automatically, but the binary must be installed:

```bash
brew install cloud-sql-proxy
```

### 3. Application Default Credentials

The proxy authenticates as your Google identity — no key file required. Run this once if you haven't already:

```bash
gcloud auth application-default login
```

> This is separate from `gcloud auth login`. Both are needed: `auth login` for the CLI, `auth application-default login` for the proxy.

### 4. Stop local Postgres before importing

The Cloud SQL Proxy binds to `127.0.0.1:5432` — the same port as your local Homebrew Postgres. Stop the local instance before running the import:

```bash
brew services stop postgresql@16
# ... run the import ...
brew services start postgresql@16
```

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

Output: `railway-export-YYYYMMDD.sql` in the current directory containing data from all 12 application tables (`flyway_schema_history` is excluded — the Cloud SQL instance manages its own Flyway history). The script exits with an error if a file for today's date already exists — remove or rename the old file to re-run.

---

## Step 2 — Import into Cloud SQL

Set the Cloud SQL connection string. The proxy will listen on `127.0.0.1:5432`:

```bash
export CLOUDSQL_DATABASE_URL="postgresql://futbold:<password>@127.0.0.1:5432/futbold"
```

> The `futbold` user password was set when the Cloud SQL instance was provisioned via `bootstrap-gcp.sh`.

Make sure local Postgres is stopped (see Prerequisites §4), then run:

```bash
./scripts/db-import.sh railway-export-YYYYMMDD.sql
```

The script will:
1. Start the Cloud SQL Proxy in the background
2. Query the live table list from the target DB
3. Show a confirmation prompt listing the tables to be wiped and the target DB/host
4. On `y`: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump
5. Kill the proxy on exit — no cleanup needed

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state.

---

## Troubleshooting

**`cloud-sql-proxy failed to start`**
ADC is not configured or the instance connection name is wrong. Run `gcloud auth application-default login` and verify `example-project-000000:us-central1:futbold-db` is the correct instance.

**`connection refused` from psql**
Local Postgres is likely running on port 5432. Stop it with `brew services stop postgresql@16`.

**`no tables found in target database`**
Cloud SQL is empty — Flyway migrations haven't run yet. Deploy the backend once to trigger Flyway, then retry the import.

**`output file already exists`**
A `railway-export-YYYYMMDD.sql` for today already exists in the current directory. Remove or rename it before re-running `db-export.sh`.
