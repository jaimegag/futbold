---
gsd_state_version: 1.0
milestone: v2.9
milestone_name: Ops Docs & Local DB Migration
status: in_progress
stopped_at: Phase 47 complete & verified; next Phase 48
last_updated: 2026-06-18T15:57:45.721Z
last_activity: 2026-06-18
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 1
  completed_plans: 1
  percent: 33
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-17)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 48 — Railway → Local Postgres Migration

---

## Current Position

Phase: 48 (next) — Phase 47 complete
Plan: Not started
Status: Phase 47 complete & verified — ready to plan Phase 48
Last activity: 2026-06-18

Progress: [███░░░░░░░] 33% (1/3 phases)

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- Cloud Run: backend at api.riverbendfc.futbold.example-project-000000.co, frontend at riverbendfc.futbold.example-project-000000.co
- ci-cloudrun.yml: workflow_dispatch only (not push-triggered — independent of Railway ci.yml)
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Multi-select stats (v2.8 Phase 44): /api/stats + /api/stats/position-breakdown + player-view endpoints accept repeated tournamentIds/seasons params; per-player weighted %Min via denominatorByPlayer map; JPQL list null-guard ':param IS NULL OR ... IN :param' (service converts empty list → null; IS EMPTY fails on @Param-bound List). Reusable MultiSelectDropdown + seed-once useRef pattern across StatsPage/CardsPage/PlayerTradingCard.
- Ops docs (v2.8): docs/CLOUD-RUN-SETUP.md (standalone GCP runbook, parameterized PROJECT_ID, GitHub Actions vars/secrets, password rotations) and docs/CLOUD-RUN-COST.md (scale-to-zero retained). docs/CLOUD-RUN-COST.md ↔ CLOUD-RUN-SETUP.md cross-linked; backend/README.md GCP section = pointer.
- Reminder for portability: scripts/bootstrap-gcp.sh, scripts/deploy-cloudrun.sh, ci-cloudrun.yml still hardcode `example-project-000000`/`000000000000` (documented in CLOUD-RUN-SETUP.md portability note).
- docs/CLOUD-RUN-COST.md currently has Sections 1–8: Scenarios A (scale-to-zero, ~$0/mo), B (always-warm --no-cpu-throttling, ~$44.71/mo), C (frontend always-warm reference), Decision (keep min-instances=0), Pricing Source. Phase 47 adds Scenario D (min-instances=1 + --cpu-throttling) and an experiment appendix.
- scripts/db-export.sh: RAILWAY_DATABASE_URL required; outputs railway-export-YYYYMMDD.sql (data-only pg_dump, excludes flyway_schema_history, atomic write via temp file). Phase 48 reuses this script as-is and adds a local import path (no Cloud SQL proxy) + docs/DB-MIGRATION.md section.
- Phase 49: MatchTable.tsx and TournamentTable.tsx are TanStack Table v8 components; work is setting initialState.sorting (or state.sorting) to [{id: 'matchDate'/'startDate', desc: true}]. Frontend test gate applies: cd frontend && npm run lint && npm run test && npm run build must pass.
- (Full per-phase decision log archived in milestones/v2.8-phases/ and MILESTONES.md.)

---

## Session Continuity

Last session: 2026-06-18
Stopped at: Phase 47 complete & verified (docs/CLOUD-RUN-COST.md Scenario D + experiment appendix shipped)
Resume with: /gsd-discuss-phase 48

## Operator Next Steps

- [x] Phase 47 complete (RUN-04, RUN-05) — 2026-06-18
- Plan and execute Phase 48: /gsd-discuss-phase 48 (or /gsd-plan-phase 48)
- Plan and execute Phase 49: /gsd-discuss-phase 49 (or /gsd-plan-phase 49)
