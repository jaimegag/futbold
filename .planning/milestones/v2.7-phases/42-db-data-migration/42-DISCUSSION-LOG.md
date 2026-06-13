# Phase 42: DB Data Migration - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-10
**Phase:** 42-DB Data Migration
**Areas discussed:** Connection parameters, Proxy lifecycle, Idempotency mechanism

---

## Connection Parameters

| Option | Description | Selected |
|--------|-------------|----------|
| `RAILWAY_DATABASE_URL` env var | Developer exports the var before running. Clean script, consistent with deploy-cloudrun.sh pattern. | ✓ |
| CLI argument `--source-url` | Developer passes it as a flag. More explicit but longer invocation. | |
| Prompt at runtime | Script asks the developer to paste the URL. Breaks non-interactive use. | |

**User's choice:** `RAILWAY_DATABASE_URL` env var

---

| Option | Description | Selected |
|--------|-------------|----------|
| Env vars (CLOUDSQL_HOST, CLOUDSQL_USER, etc.) | Small set of vars; CLOUDSQL_HOST defaults to 127.0.0.1. | |
| Hardcoded defaults + env var overrides | Bakes in known values, only requires CLOUDSQL_PASSWORD. | |
| Single `CLOUDSQL_DATABASE_URL` env var | One connection string, symmetric with RAILWAY_DATABASE_URL. | ✓ |

**User's choice:** `CLOUDSQL_DATABASE_URL` env var — symmetric pattern (one var per side)

---

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — fail fast with a message | Script checks vars at startup and prints a clear error. | ✓ |
| No — let psql/pg_dump fail naturally | Missing var produces a connection error from the tool. | |

**User's choice:** Fail fast with a clear error message

---

| Option | Description | Selected |
|--------|-------------|----------|
| Timestamped filename (`railway-export-YYYYMMDD.sql`) | Easy to tell exports apart; previous exports not overwritten. | ✓ |
| Fixed name (`railway-export.sql`) | Simpler; previous export overwritten on re-run. | |
| Configurable via `OUTPUT_FILE` env var | Flexible but adds another var to document. | |

**User's choice:** Timestamped filename in current directory

---

## Proxy Lifecycle

| Option | Description | Selected |
|--------|-------------|----------|
| Script manages the proxy | Script starts proxy, imports, kills proxy. One-command DX. | ✓ |
| Developer starts proxy first (prerequisite) | Simpler script; developer runs proxy in a separate terminal. | |

**User's choice:** Script manages proxy lifecycle

---

| Option | Description | Selected |
|--------|-------------|----------|
| Application Default Credentials (`gcloud auth login`) | Proxy picks up ADC automatically; consistent with existing gcloud workflow. | ✓ |
| Service account key file (`GOOGLE_APPLICATION_CREDENTIALS`) | More portable but requires managing a key file. | |

**User's choice:** Application Default Credentials

---

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed sleep (`sleep 3`) after starting proxy | Simple and reliable. 3 seconds is sufficient for proxy init. | ✓ |
| Poll until port is open (nc or wait loop) | More robust; waits exactly as long as needed. | |

**User's choice:** Fixed `sleep 3`

---

## Idempotency Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| TRUNCATE all tables (CASCADE) before importing | Import script TRUNCATEs all tables with RESTART IDENTITY CASCADE before psql. Clean slate. | ✓ |
| `pg_dump --clean` flag | Export `.sql` includes DROP SEQUENCE / TRUNCATE; tricky to combine with --data-only. | |
| INSERT … ON CONFLICT DO NOTHING | Uses --column-inserts; partial updates possible — not a clean wipe. | |

**User's choice:** TRUNCATE before import

---

| Option | Description | Selected |
|--------|-------------|----------|
| Hardcoded list of 9 tables | Explicit, auditable. Would require manual update if migrations add tables. | |
| Dynamic query from `pg_tables`, exclude `flyway_schema_history` | Future-proof; automatically picks up new tables from migrations. | ✓ |

**User's choice:** Dynamic query (prompted by user noting that V2–V11 migrations may have evolved the schema and future migrations could add tables)
**Notes:** User asked how the hardcoded approach would work post-V1 migrations. Once the concern was clarified, they chose dynamic.

---

| Option | Description | Selected |
|--------|-------------|----------|
| List tables + target DB name | Shows tables that will be wiped plus host/db. Clear and actionable. | ✓ |
| Table list + row counts | Queries row counts; more info but extra queries. | |
| Simple yes/no with target DB name only | Minimal but enough context. | |

**User's choice:** List tables + target DB name; default answer is `N`

---

## Claude's Discretion

- Script names: `db-export.sh` and `db-import.sh`
- Cloud SQL Proxy instance connection string hardcoded in import script: `example-project-000000:us-central1:futbold-db`
- `set -euo pipefail` and `#!/usr/bin/env bash` shebang (existing script convention)

## Deferred Ideas

- Schema export support (full cold-start migration) — REQUIREMENTS.md future requirement, not Phase 42 scope
- Automated/scheduled DB sync — explicitly out of scope per REQUIREMENTS.md
