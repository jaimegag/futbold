# Phase 67: Reverse Data Migration (Cloud SQL → Railway) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-12
**Phase:** 67-reverse-data-migration-cloud-sql-railway
**Areas discussed:** Script naming & symmetry, Cloud SQL export mechanism, Railway-write safety guard, DB-MIGRATION.md structure

---

## Script Naming & Symmetry

| Option | Description | Selected |
|--------|-------------|----------|
| Rename for symmetry | Add db-export-cloudsql.sh + db-import-railway.sh AND rename db-export.sh → db-export-railway.sh | ✓ |
| Leave db-export.sh as-is | Add the two new scripts only; keep db-export.sh | |

**User's choice:** Rename for symmetry
**Notes:** Both exporters become source-named siblings, mirroring the Phase 66 ci.yml rename. Only DB-MIGRATION.md references the old name.

---

## Cloud SQL Export Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Proxy + pg_dump | Mirror db-import-cloudsql.sh's proxy lifecycle; pg_dump --data-only; no GCS bucket | ✓ |
| gcloud sql export to GCS | Export to a GCS bucket then download; needs bucket + IAM | |

**User's choice:** Proxy + pg_dump
**Notes:** Consistent with existing tooling; no new IAM/bucket surface.

---

## Railway-Write Safety Guard

| Option | Description | Selected |
|--------|-------------|----------|
| Extra type-to-confirm guard | Type the DB name + louder warning on the Railway import | ✓ (via symmetry follow-up) |
| Standard y/N (match existing) | Same y/N as the other imports | |

**User's choice:** "both are prod targets, either both imports with extra guardrails or not, I want symmetry here" → follow-up resolved to **extra guard on BOTH prod imports**.

### Follow-up — Prod Symmetry Direction

| Option | Description | Selected |
|--------|-------------|----------|
| Extra guard on BOTH prod imports | Add type-to-confirm to new db-import-railway.sh AND retrofit db-import-cloudsql.sh | ✓ |
| Plain y/N on BOTH prod imports | New Railway import matches today's Cloud SQL y/N; no change to existing script | |

**User's choice:** Extra guard on BOTH prod imports
**Notes:** Phase 67 now also edits the existing db-import-cloudsql.sh to add the same guard. db-import-local.sh (local target) stays plain y/N.

---

## DB-MIGRATION.md Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Bidirectional restructure | Retitle + reorganize; both directions co-equal with a direction chooser | ✓ |
| Append reverse section | Keep Railway-first runbook; add a reverse section at the end | |

**User's choice:** Bidirectional restructure
**Notes:** The current title "Railway → Cloud SQL / Local" becomes inaccurate once the reverse exists.

---

## Claude's Discretion

- Destructive-warning banner + type-to-confirm prompt copy.
- Restructured DB-MIGRATION.md heading layout (within bidirectional intent).
- Helper to derive DB name from the connection URL for the type-to-confirm check (must not echo the password).

## Deferred Ideas

None — discussion stayed within phase scope. Architecture diagrams → Phase 68; UAT debt → Phase 69.
