---
gsd_state_version: 1.0
milestone: v3.1
milestone_name: Deployment Doc Fixes
status: Not started (roadmap just created)
stopped_at: Phase 53 context gathered
last_updated: "2026-06-25T03:28:15.359Z"
last_activity: 2026-06-24 — v3.1 roadmap created (2 phases, 7 requirements)
progress:
  total_phases: 2
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-24)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v3.1 Deployment Doc Fixes — Phase 53 (Viewer Account Documentation & Pipeline Wiring)

---

## Current Position

Phase: 53 — Viewer Account Documentation & Pipeline Wiring
Plan: —
Status: Not started (roadmap just created)
Last activity: 2026-06-24 — v3.1 roadmap created (2 phases, 7 requirements)

Progress: `[ ] Phase 53  [ ] Phase 54`

## Open Blockers

(none)

---

## Accumulated Context

### v3.1 Milestone Notes

- **Phase 53 (Viewer Docs & Pipeline):** Pure documentation + two deploy files. Touch these files: `backend/README.md`, `docs/RAILWAY-SETUP.md`, `docs/CLOUD-RUN-SETUP.md`, `README.md`, `docker-compose.yml`, `scripts/deploy-cloudrun.sh`, `.github/workflows/ci-cloudrun.yml`. Viewer account is opt-in — docs must frame it as optional (activates only when BOTH `VIEWER_USERNAME` and `VIEWER_PASSWORD` are set non-blank). PIPE-01 consequence: adding `VIEWER_USERNAME`/`VIEWER_PASSWORD` to `--set-secrets` will fail the Cloud Run deploy if the GCP secrets do not exist — the "create the secret first" prerequisite must be documented in `docs/CLOUD-RUN-SETUP.md`. No frontend or backend application code changes; no tests to run.
- **Phase 54 (Cost Doc Corrections):** Edit `docs/CLOUD-RUN-COST.md` only. Two fixes: (1) reorder scenarios so they appear A → B → C → D (Scenario C is currently after Scenario D); update any section numbers and cross-references to stay consistent. (2) Replace the "CPU allocation and pricing" UI reference in the "Enable warm (GCP Console)" steps with the actual control: the "Startup CPU boost" checkbox. No other content changes — do not revise cost numbers or add new content.
- **No application code changes in this milestone.** No Flyway migrations. No frontend build/test gate needed (no frontend/ touched). No backend mvn test needed (no backend/ touched).

### v3.0 Milestone Notes (carried forward for reference)

- Phase 50 shipped: read-only viewer role — optional env-var account (`VIEWER_USERNAME`/`VIEWER_PASSWORD`, `ROLE_VIEWER`) registered in `SecurityConfig` only when both vars are non-blank. Viewer sees all manager data screens but writes are blocked at the API (Spring Security → 403) and hidden in the UI via `useCanWrite()`. "Read-only" nav badge. Role exposed on `/api/auth/me`.
- Phase 51 shipped: cup penalty shootouts — V12 penalty columns on matches + external_matches; penalty-aware result derivation; live-on-tie penalty entry; "2 (4) – 2 (3)" notation; bracket winner highlighting. **12 Flyway migrations applied (V1–V12); next migration is V13.**
- Phase 52 shipped: `/cards` renders full active roster including zero-data players (distinct dimmed empty-state); deactivated players excluded from grid; manager-only "Deactivated" badge; direct `/players/:id` access for deactivated players via both session and token.

### Carried Forward from v2.9

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- Cloud Run: backend at api.riverbendfc.futbold.example-project-000000.co, frontend at riverbendfc.futbold.example-project-000000.co
- ci-cloudrun.yml: workflow_dispatch only (not push-triggered — independent of Railway ci.yml)
- 12 Flyway migrations applied (V1–V12); next migration is V13
- Multi-select stats (v2.8 Phase 44): /api/stats + /api/stats/position-breakdown + player-view endpoints accept repeated tournamentIds/seasons params
- Ops docs: docs/CLOUD-RUN-SETUP.md (standalone GCP runbook) and docs/CLOUD-RUN-COST.md (scale-to-zero retained; Scenario D added in v2.9)
- scripts/db-export.sh + scripts/db-import-cloudsql.sh + scripts/db-import-local.sh (three ops scripts)
- Player photos persist via Cloudflare R2; local dev falls back to filesystem

---

## Session Continuity

Last session: 2026-06-25T03:28:15.352Z
Stopped at: Phase 53 context gathered
Resume with: /gsd-plan-phase 53

## Operator Next Steps

- Plan Phase 53: /gsd-plan-phase 53
