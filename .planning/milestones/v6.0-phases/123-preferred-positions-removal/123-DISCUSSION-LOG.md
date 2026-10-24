# Phase 123: Preferred Positions Removal - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-17
**Phase:** 123-preferred-positions-removal
**Areas discussed:** Export, Prod rollout order, What the gaps look like, UI-SPEC gate

---

## Export

| Option | Description | Selected |
|--------|-------------|----------|
| Cloud SQL only | Prod holds the real data; local dev is a restore of it | ✓ |
| Cloud SQL + local dev | Export both | |

| Option | Description | Selected |
|--------|-------------|----------|
| Readable CSV | One row per player, `;`-joined pitch-ordered positions | ✓ |
| SQL dump of the table | `pg_dump --data-only -t player_positions` | |
| Both | CSV + SQL | |

| Option | Description | Selected |
|--------|-------------|----------|
| Runbook psql one-liner | Documented `\copy` via cloud-sql-proxy at a checkpoint | ✓ |
| Committed one-off script | `scripts/export-preferred-positions.sh` | |
| Rely on a full dump | Existing `db-export-cloudsql.sh` | |

**User's choice:** Cloud SQL only; readable CSV; psql one-liner.

---

## Prod rollout order

| Option | Description | Selected |
|--------|-------------|----------|
| One deploy, export first | Commit all, export + confirm, single dispatch | ✓ |
| Two deploys | Code removal first, then export, then V18 | |

| Option | Description | Selected |
|--------|-------------|----------|
| Claude, after export checkpoint | Push + dispatch from the interactive session | ✓ |
| Me, by hand | Operator pushes/dispatches later | |

**User's choice:** One deploy; Claude dispatches after the operator confirms the CSV.

---

## What the gaps look like

| Option | Description | Selected |
|--------|-------------|----------|
| Nothing | Delete the Stats tab block; PositionBars already covers it | ✓ |
| Actual-position badges | Retitle slot to "Positions" with top actual roles | |

| Option | Description | Selected |
|--------|-------------|----------|
| Keep 'Actual' label | Smallest change; Phase 124 redesigns the card | ✓ |
| Drop the label | Badges stand alone | |
| You decide | Planner's call | |

**User's choice:** Nothing in the Stats tab; keep the `Actual` label on mobile.

---

## UI-SPEC gate

| Option | Description | Selected |
|--------|-------------|----------|
| Waive it | Removal only; route to `/gsd-plan-phase 123 --skip-ui` | ✓ |
| Run /gsd-ui-phase 123 | Short design contract anyway | |

| Option | Description | Selected |
|--------|-------------|----------|
| UAT in a real browser | /roster desktop + 360px, Stats tab, in verify-work | ✓ |
| Tests only | Vitest absence assertions only | |

**User's choice:** Waive UI-SPEC; real-browser UAT.

---

## Claude's Discretion

- Handling of a stale client still sending `positions`; test-fixture and type pruning; seed-demo and
  db-migration test updates (+ README assertion count); `PositionBadge` fate; V18 shape; CLAUDE.md
  Database section wording.

## Deferred Ideas

None.
