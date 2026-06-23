---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: Viewer Access & Cup Penalties
status: executing
stopped_at: Phase 51 UI-SPEC approved
last_updated: "2026-06-23T04:55:31.619Z"
last_activity: 2026-06-23 -- Phase 51 planning complete
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 6
  completed_plans: 2
  percent: 33
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-06-19)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 51 — cup penalty shootouts

---

## Current Position

Phase: 51
Plan: Not started
Status: Ready to execute
Last activity: 2026-06-23 -- Phase 51 planning complete

Progress: [██████████] 100%

## Open Blockers

(none)

---

## Accumulated Context

### v3.0 Milestone Notes

- **Phase 50 (Viewer Role):** Extends existing `InMemoryUserDetailsManager` in `SecurityConfig` with a second account carrying `ROLE_VIEWER`. `GET /api/auth/me` must expose the role so the React `AuthContext` can gate write controls. All POST/PUT/PATCH/DELETE endpoints need a `hasRole('MANAGER')` guard in Spring Security (or equivalent `@PreAuthorize`). Frontend: `AuthContext` exposes role; all add/edit/delete/deactivate/reactivate/import action components check role before rendering. Both env vars (`VIEWER_USERNAME`, `VIEWER_PASSWORD`) follow the existing `MANAGER_USERNAME`/`MANAGER_PASSWORD` pattern.
- **Phase 51 (Cup Penalty Shootouts):** The match model is single-team-centric (`goalsFor`/`goalsAgainst`, not home/away scores). Requires Flyway V12 migration — add `penalty_for` and `penalty_against` nullable integer columns to `matches`, AND penalty columns to `external_matches` (per the "both ours + external" bracket decision in 51-CONTEXT.md). Gate: tournament `format == CUP` AND `round != null` (all `CupRound` values are knockout; league/group matches have `round == null`). Winner derivation (on read, extends `MatchService.deriveResult`): if `goalsFor == goalsAgainst` (tied regulation) and both penalty values are set and unequal, winner is whichever scored more penalties; the result letter flips from "D" to "W"/"L". Penalty values must differ (a shootout always has a winner). Notation `{goalsFor}({penaltyFor}) — {goalsAgainst}({penaltyAgainst})` (e.g. `2 (4) – 2 (3)`) across match lists, detail, player views, and bracket; bracket winner-highlight must become penalty-aware. Penalty inputs live on the MatchDetailPage score form, revealed live when regulation is tied on a cup knockout. Penalty win counts as a W in aggregate stats. See `.planning/phases/51-cup-penalty-shootouts/51-CONTEXT.md` for full decisions.
- **Phase 52 (Full-Roster Cards & Direct Player Route):** Two concerns. (1) `CardsPage` currently fetches only players with stats — change to fetch all active players from the roster endpoint, then render a card for each; if no stats exist for a player under the current filter, render an empty/zero-state card variant. (2) `/players/:id` manager session path and `/players/:id?token=` external path must resolve for deactivated players — both the controller and the `HandlerInterceptor` (token auth) must not 404/reject deactivated players. `GET /api/players/{id}` must return the player even if `active = false`. The `/cards` grid must exclude deactivated players (filter at fetch time).
- **Flyway migration count:** V1–V11 applied; next is V12 (penalty columns, Phase 51).
- **Testing gates:** All phases touch `frontend/` — must run `cd frontend && npm run lint && npm run test && npm run build`. Phase 50 and 51 touch backend — must run `cd backend && mvn -B test`.
- **Player view route:** `/players/:id?token=` (NOT the stale `/p/:token` referenced in some older CLAUDE.md notes).

### Carried Forward from v2.9

- App deployed to Railway (primary) and GCP Cloud Run (alternative) with custom domains on both
- Cloud Run: backend at api.riverbendfc.futbold.example-project-000000.co, frontend at riverbendfc.futbold.example-project-000000.co
- ci-cloudrun.yml: workflow_dispatch only (not push-triggered — independent of Railway ci.yml)
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Multi-select stats (v2.8 Phase 44): /api/stats + /api/stats/position-breakdown + player-view endpoints accept repeated tournamentIds/seasons params; per-player weighted %Min via denominatorByPlayer map; JPQL list null-guard ':param IS NULL OR ... IN :param' pattern.
- Ops docs (v2.8): docs/CLOUD-RUN-SETUP.md (standalone GCP runbook) and docs/CLOUD-RUN-COST.md (scale-to-zero retained; Scenario D added in v2.9).
- scripts/db-export.sh + scripts/db-import-cloudsql.sh + scripts/db-import-local.sh (three ops scripts as of Phase 48).
- Player photos persist via Cloudflare R2; local dev falls back to filesystem.
- (Full per-phase decision log archived in milestones/v2.9-phases/ and MILESTONES.md.)

---

## Session Continuity

Last session: 2026-06-23T04:33:38.036Z
Stopped at: Phase 51 UI-SPEC approved
Resume with: /gsd-plan-phase 50
