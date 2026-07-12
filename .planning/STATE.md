---
gsd_state_version: 1.0
milestone: v3.6
milestone_name: Cloud-Primary Transition & Architecture Docs
status: planning
stopped_at: Phase 66 context gathered
last_updated: "2026-07-12T18:26:36.790Z"
last_activity: 2026-07-12 — v3.6 roadmap created (Phases 66–69)
progress:
  total_phases: 4
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-07-12 after v3.5)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 66 — Deploy Repositioning (Cloud Run primary, Railway secondary + manual)

---

## Current Position

Phase: Not started (roadmap approved)
Plan: —
Status: Roadmapped — ready to plan Phase 66
Last activity: 2026-07-12 — v3.6 roadmap created (Phases 66–69)

## Roadmap (v3.6)

Execution order 66 → 67 → 68 → 69. Phases are largely independent; the one soft
dependency is 68 → 66 (both touch the README — repositioning wording lands first so
the diagram embeds don't fight the README rewrite). 67 (ops script) and 69 (doc-only
verification close) can slot anywhere.

| Phase | Goal | Requirements | Skill area |
|-------|------|--------------|------------|
| 66 — Deploy Repositioning | Cloud Run reads as primary, Railway secondary + manual-only deploys | CD-01, CD-02, CD-03 | ci / docs |
| 67 — Reverse Data Migration (Cloud SQL → Railway) | A manager can copy data Cloud SQL → Railway with the same TRUNCATE-and-reload safety | OPS-09 | ops / shell |
| 68 — Architecture Diagram Set | README carries three redesigned diagrams (logical + GCP + Railway) | DIAG-01, DIAG-02, DIAG-03 | docs / diagram |
| 69 — UAT Debt Closure | The two Phase 58 null-date UAT items are formally closed as test-covered | DEBT-01 | tech-debt / verification |

**Coverage:** 8/8 v3.6 requirements mapped, no orphans.

**Frontend test gate:** None of these phases modify `frontend/` app code, so the
mandatory `lint + test + build` gate is not triggered. Phase 69 *references* existing
frontend tests (`MatchTable.test.tsx`) as closure evidence but changes no frontend code.

---

## Deferred Items

Carried from v3.4/v3.5 close — **both are the target of Phase 69 (DEBT-01)** this milestone:

| Category | Item | Status |
|----------|------|--------|
| uat_gap | Phase 58 UAT Test 3 — /matches null-date rows sort last | to be formally closed as test-covered (Phase 69) |
| uat_gap | Phase 58 UAT Test 5 — detail pages tolerate a missing date | to be formally closed as test-covered (Phase 69) |

Future requirements tracked but out of this milestone: parameterized/enforced CI
`--min-instances` mechanism; global `/matches` view rework (declined in v3.5).

---

## Accumulated Context

(Full decision log and requirement history in PROJECT.md and MILESTONES.md. Cleared at milestone close.)

### Carried Forward

- App deployed to Railway and GCP Cloud Run with custom domains on both. This milestone
  **repositions** Cloud Run as primary and Railway as secondary (docs + trigger only —
  no runtime/scaling changes to either platform).

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5);
  frontend stays scale-to-zero. DIAG-02 must reflect this.

- After this milestone **neither platform deploys on push** — both are `workflow_dispatch`
  only (Cloud Run already is; CD-02 makes Railway manual too).

- Existing migration scripts: `scripts/db-export.sh` (Railway → file, data-only, excludes
  `flyway_schema_history`, atomic temp-then-rename, overwrite guard), `db-import-cloudsql.sh`
  (proxy + TRUNCATE-and-reload + `ON_ERROR_STOP` + confirm), `db-import-local.sh`. OPS-09
  adds the reverse Cloud SQL → Railway path mirroring these guards.

- Railway workflow is `.github/workflows/ci.yml` (`name: CI/CD`, `on.push: [main]` +
  `workflow_dispatch`); Cloud Run is `ci-cloudrun.yml` (`name: Cloud Run CI/CD`,
  `workflow_dispatch` only). CD-01/CD-02 align the Railway file to that shape.

- README today: `![Railway](...Deployed_on-Railway...)` badge (line ~9), "Deploy to
  Railway" section before "Deploy to GCP Cloud Run", and a single `docs/images/futbold-arch.png`
  architecture image. CD-03 flips the ordering/badge; DIAG-* replace the single image.

- 12 Flyway migrations applied (V1–V12); next is V13 — v3.6 needs **no** schema change.

---

## Session Continuity

Last session: 2026-07-12T18:26:36.781Z
Stopped at: Phase 66 context gathered
Resume with: /gsd-plan-phase 66

## Operator Next Steps

- Plan the first phase with /gsd-plan-phase 66
