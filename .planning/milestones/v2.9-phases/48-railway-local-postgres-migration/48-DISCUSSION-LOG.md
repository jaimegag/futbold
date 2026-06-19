# Phase 48: Railway → Local Postgres Migration - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-18
**Phase:** 48-railway-local-postgres-migration
**Areas discussed:** Import script delivery, Local DB target, Safety/confirmation, Docs layout

---

## Import script delivery

| Option | Description | Selected |
|--------|-------------|----------|
| New `db-import-local.sh` | Standalone script, no proxy; reuses TRUNCATE-and-reload + confirm | ✓ (via note) |
| Add `--local` flag to `db-import.sh` | One script, mode switch branching proxy-vs-no-proxy logic | |

**User's choice:** New standalone script — and additionally **rename `db-import.sh` → `db-import-cloudsql.sh`** so the two import paths are named symmetrically.
**Notes:** User did not click an option but added the note "also rename existing db-import.sh as db-import-cloudsql.sh", which presupposes the standalone-script approach. Verified rename blast radius: only `docs/DB-MIGRATION.md:83` references the old name.

---

## Local DB target

| Option | Description | Selected |
|--------|-------------|----------|
| `LOCAL_DATABASE_URL` with default | Default to `postgresql://futbold:futbold@localhost:5432/futbold` if unset | ✓ |
| `LOCAL_DATABASE_URL` required | Require explicit export (mirrors CLOUDSQL/RAILWAY URLs) | |

**User's choice:** Env var with a sensible default (zero-config for standard local setup).
**Notes:** Default matches `docker-compose.yml` and `application-local.yml` creds.

---

## Safety / confirmation

| Option | Description | Selected |
|--------|-------------|----------|
| Keep TRUNCATE confirm prompt | Same `[y/N]` listing tables + target DB/host | ✓ |
| Confirm + reject remote-looking URLs | Add a guard refusing non-localhost hosts | |

**User's choice:** Keep the existing TRUNCATE confirmation prompt; no remote-URL guard.

---

## Docs layout

| Option | Description | Selected |
|--------|-------------|----------|
| Retitle + parallel section | Retitle to "Railway → Cloud SQL / Local Postgres", shared export, Step 2a/2b split | ✓ |
| Append local section | Leave Cloud SQL doc intact, append self-contained local section | |

**User's choice:** Retitle and add a parallel "Railway → local Postgres" section with its own lighter prerequisites.

---

## Claude's Discretion

- Exact retitled heading text and section numbering in `docs/DB-MIGRATION.md`.
- Whether to factor shared confirm/TRUNCATE/replay logic vs. a self-contained local script.
- Whether to add a `scripts/__tests__/` bash test for the local import.

## Deferred Ideas

None — discussion stayed within phase scope.
