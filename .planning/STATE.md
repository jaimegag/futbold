---
gsd_state_version: 1.0
milestone: v4.0
milestone_name: Product Redesign — Roster, Positions & Match View
status: planning
last_updated: "2026-07-18T14:26:10.555Z"
last_activity: 2026-07-18
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-16 after v3.6)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Planning next milestone (run `/gsd-new-milestone`)

---

## Current Position

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-07-18 — Milestone v4.0 started

## Deferred Items

Items acknowledged and deferred at milestone close on 2026-07-16:

| Category | Item | Status |
|----------|------|--------|
| todo | Integration-test the DB-migration scripts against an ephemeral Postgres (v3.6 script verification was static-only by design — live runs perform a destructive `TRUNCATE` against prod) | open — see `.planning/todos/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md` |

Future requirements tracked but out of scope so far (carried in PROJECT.md → Requirements
→ Active/Out of Scope, and REQUIREMENTS is recreated fresh next milestone):

- Parameterized / enforced CI `--min-instances` mechanism (backend is hardcoded `min-instances=1`).
- Global `/matches` view rework (removal considered and declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Carried Forward

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5);
  frontend stays scale-to-zero. Both platforms now deploy **manually only**
  (`workflow_dispatch`) — Cloud Run always was, and v3.6 Phase 66 made Railway manual too.

- Migration scripts (post-Phase-67): `scripts/db-export-railway.sh` /
  `scripts/db-export-cloudsql.sh` (exporters); `scripts/db-import-cloudsql.sh` /
  `scripts/db-import-railway.sh` / `scripts/db-import-local.sh` (importers). Both prod
  importers share a type-to-confirm guard; the local importer is plain y/N.

- 12 Flyway migrations applied (V1–V12); next is V13 — no schema change is pending.

---

## Session Continuity

Last session: 2026-07-16
Stopped at: Milestone v3.6 complete and archived; tag `v3.6` created
Resume with: /gsd-new-milestone (start the next milestone)

## Operator Next Steps

- Push the `v3.6` tag to origin if desired: `git push origin v3.6`.
- Start the next milestone with `/gsd-new-milestone`.
