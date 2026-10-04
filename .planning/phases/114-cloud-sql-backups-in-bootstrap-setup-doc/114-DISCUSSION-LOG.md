# Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-04
**Phase:** 114-cloud-sql-backups-in-bootstrap-setup-doc
**Areas discussed:** Existing-instance patch, Verify step placement, Restore mention, Cost note

Flag value, doc locations, verify commands and the no-guard rule were already locked by ROADMAP and
REQUIREMENTS and were not re-asked. Each area was a single decision, so the four were asked in one
batch rather than four rounds each.

---

## Existing-instance patch

| Option | Description | Selected |
|--------|-------------|----------|
| Troubleshooting row | New row: `enabled: false` → `gcloud sql instances patch ... --backup-start-time=10:00`; Part A stays fresh-build only | ✓ |
| Note in Part A | Patch command under the verify block as an "if false" branch | |
| Leave it out | Bootstrap + manual create fallback only | |

**User's choice:** Troubleshooting row

## Verify step placement

| Option | Description | Selected |
|--------|-------------|----------|
| A-2, after the table | Update A-2 table row, add verify block after the ENTERPRISE note, note first backup after next 10:00 UTC run | ✓ |
| Inside A-3 | Alongside database/user creation | |

**User's choice:** A-2, after the table

## Restore mention

| Option | Description | Selected |
|--------|-------------|----------|
| Nothing; defer it | Restore runbook to Deferred Ideas | ✓ |
| One pointer line | Name `gcloud sql backups restore` + link, no steps | |

**User's choice:** Nothing; defer it

## Cost note

| Option | Description | Selected |
|--------|-------------|----------|
| Leave it out | Negligible; CLOUD-RUN-COST.md is measured-only | |
| One line in setup doc | Parenthetical near verify step, no figure | ✓ |

**User's choice:** One line in setup doc

---

## Claude's Discretion

- Prose/heading wording, expected-output block shape, optional script comment.

## Deferred Ideas

- Cloud SQL restore runbook (`gcloud sql backups restore`).
