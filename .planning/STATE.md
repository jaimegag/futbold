---
gsd_state_version: 1.0
milestone: v4.0
milestone_name: Product Redesign — Roster, Positions & Match View
status: Awaiting next milestone
stopped_at: Phase 74 CLOSED — all gates green. Milestone v4.0 is 100% complete (5/5 phases, 18/18 plans); ready for `/gsd-complete-milestone`.
last_updated: "2026-07-27T03:46:53.562Z"
last_activity: 2026-07-27 — Milestone v4.0 completed and archived
progress:
  total_phases: 5
  completed_phases: 5
  total_plans: 18
  completed_plans: 18
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-26 after Phase 74)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v4.0 feature-complete — run `/gsd-complete-milestone` to archive

---

## Current Position

Phase: Milestone v4.0 complete
Plan: —
Status: Awaiting next milestone
Last activity: 2026-07-27 — Milestone v4.0 completed and archived

## Deferred Items

The v3.6 carried-forward item (DB-migration ephemeral-Postgres integration test) is **CLOSED** — delivered as Phase 74 / TEST-02 + TEST-03, and its originating todo moved to `.planning/todos/completed/`.

**Filed during Phase 74 UAT — CLOSED 2026-07-26 during the v4.0 debt cleanup:**

- ~~**Gate the Cloud Run deploy on backend + frontend tests.**~~ **DONE** (`bec1898`). `test-backend` and `test-frontend` copied verbatim from `ci-railway.yml` into `ci-cloudrun.yml`; `deploy.needs` is now `[test-backend, test-frontend, test-scripts]` in both. The two workflows have identical job graphs; the `test-scripts` body stays byte-identical (diff-verified). `workflow_dispatch`-only trigger, `environment: production`, `id-token: write`, and `--port=80` all untouched. Verified by the 12 `[D-08]` assertions plus a green 67/0 suite run. Todo moved to `completed/`.

**Acknowledged and deferred at v4.0 milestone close (2026-07-26):**

| Category | Item | Status |
|----------|------|--------|
| todo | 2026-07-26-extract-confirm-target-guard-shared-helper | pending — intentional next-milestone work |

**Still open (needs a future milestone):**

- **Extract `scripts/lib/confirm-target.sh`.** The type-to-confirm guard is duplicated across `db-import-railway.sh` and `db-import-cloudsql.sh`. Deliberately declined in Phase 74 (D-13) — testing the guard *as it ships* was that phase's whole point.
  **Not a routine refactor:** the Phase 74 suite covers `db-import-railway.sh` but **not** `db-import-cloudsql.sh` (D-02 — the proxy leg can't run in CI), so an extraction edits one tested script and one untested one, and the untested one talks to production Cloud SQL. Close that asymmetry first (a DB-free pre-proxy guard test, mirroring `seed-demo.test.sh`) or explicitly accept it. Fully specified in `.planning/todos/pending/2026-07-26-extract-confirm-target-guard-shared-helper.md`.

Future requirements tracked but out of scope so far (carried in PROJECT.md → Requirements
→ Active/Out of Scope, and REQUIREMENTS is recreated fresh next milestone):

- Parameterized / enforced CI `--min-instances` mechanism (backend is hardcoded `min-instances=1`).
- Global `/matches` view rework (removal considered and declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Roadmap Shape (v4.0)

- **Phase 70 — Position Model** (POS-01–06): V13 migration adds `tournaments.squad_size` (backfill 7); LWB/RWB added to vocabulary; vocabulary centralized with a drift guard; preferred-vs-actual position derivation + display on roster + player detail.
- **Phase 71 — Roster Redesign** (ROST-07–09): sketch-first `/players` redesign; stays table-first, distinct from `/cards`; preserves sort/dimming/avatar-color conventions; surfaces Phase 70's position info.
- **Phase 72 — Match-View Redesign** (MATCH-04–06): new `MatchScoreboard` component (centered score, side-by-side names); status relocated not removed; Squad/Events/Stats untouched; mobile-responsive.
- **Phase 73 — README Screenshot Refresh** (DOC-10–12): all screenshots recaptured post-redesign with fully synthetic data (fixes a real PII leak); anonymous card in newest design. Hard-depends on Phases 71 & 72.
- **Phase 74 — DB-Migration Ephemeral-Postgres Test** (TEST-02, TEST-03): independent track, no dependency on 70–73; bash tests against ephemeral `postgres:16` on a distinct port, wired into CI.

### Carried Forward

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5);
  frontend stays scale-to-zero. Both platforms now deploy **manually only**
  (`workflow_dispatch`) — Cloud Run always was, and v3.6 Phase 66 made Railway manual too.

- Migration scripts (post-Phase-67): `scripts/db-export-railway.sh` /
  `scripts/db-export-cloudsql.sh` (exporters); `scripts/db-import-cloudsql.sh` /
  `scripts/db-import-railway.sh` / `scripts/db-import-local.sh` (importers). Both prod
  importers share a type-to-confirm guard; the local importer is plain y/N.

- 13 Flyway migrations applied (V1–V13) — V13 (`tournaments.squad_size`, backfilled to 7) landed in Phase 70 Plan 01; **next is V14**.

---

## Session Continuity

Last session: 2026-07-26T20:15:00Z
Stopped at: Phase 74 CLOSED — all gates green. Milestone v4.0 is 100% complete (5/5 phases, 18/18 plans); ready for `/gsd-complete-milestone`.
Resume file: None

## Operator Next Steps

- Start the next milestone with /gsd-new-milestone
