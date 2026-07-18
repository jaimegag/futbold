---
gsd_state_version: 1.0
milestone: v4.0
milestone_name: Product Redesign — Roster, Positions & Match View
status: Roadmap created, awaiting `/gsd-plan-phase 70`
stopped_at: Phase 70 UI-SPEC approved
last_updated: "2026-07-18T20:13:22.520Z"
last_activity: 2026-07-18 — ROADMAP.md, REQUIREMENTS.md traceability, and STATE.md written for v4.0
progress:
  total_phases: 5
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-16 after v3.6)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v4.0 roadmap created (Phases 70–74) — ready to plan Phase 70

---

## Current Position

Phase: 70 of 74 (Position Model) — not yet planned
Plan: —
Status: Roadmap created, awaiting `/gsd-plan-phase 70`
Last activity: 2026-07-18 — ROADMAP.md, REQUIREMENTS.md traceability, and STATE.md written for v4.0

## Deferred Items

_(none currently deferred — the one carried-forward item from v3.6 close, the DB-migration ephemeral-Postgres integration test, is now scheduled as Phase 74 / TEST-02, TEST-03 in this milestone's roadmap.)_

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

- 12 Flyway migrations applied (V1–V12); **next is V13** — Phase 70 (POS-01) will consume it.

---

## Session Continuity

Last session: 2026-07-18T20:13:22.431Z
Stopped at: Phase 70 UI-SPEC approved
Resume with: `/gsd-plan-phase 70`

## Operator Next Steps

- Review `.planning/ROADMAP.md` (v4.0 section) and `.planning/REQUIREMENTS.md` for the phase breakdown.
- Run `/gsd-plan-phase 70` to begin planning the Position Model phase.

</content>
