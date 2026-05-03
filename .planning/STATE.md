---
gsd_state_version: 1.0
milestone: v2.4
milestone_name: Cards UI Polish
status: executing
stopped_at: Phase 33 UI-SPEC approved
last_updated: "2026-05-03T19:55:46.607Z"
last_activity: 2026-05-03 -- Phase 33 execution started
progress:
  total_phases: 2
  completed_phases: 0
  total_plans: 1
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-03)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 33 — cards-page-sticky-fix

---

## Current Position

Phase: 33 (cards-page-sticky-fix) — EXECUTING
Plan: 1 of 1
Status: Executing Phase 33
Last activity: 2026-05-03 -- Phase 33 execution started

Progress: [░░░░░░░░░░] 0%

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway: frontend at custom domain, backend at api.* domain, Postgres 16 plugin
- GitHub Actions CI/CD: 3-job workflow (test-backend ‖ test-frontend → deploy); Railway auto-deploy disabled
- 37 Testcontainers ITs pass; docker-java api.version=1.40 in docker-java.properties
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, JSESSIONID, 7-day timeout, BCrypt credentials from env vars
- Player photos stored in Cloudflare R2 (Phase 27); falls back to local filesystem
- CardsPage at /cards: 1/2/3-col responsive grid, sticky shared filter bar, max-w-[357px] card cap (Phase 32)
- PlayerTradingCard supports controlled mode (controlledTab/controlledSeason/controlledTournamentId props) for grid use (Phase 32)
- AppNav height must be known to set correct `top-[nav-height]` offset for sticky filter bar in Phase 33
- CARD-09 and CARD-10 both touch PlayerTradingCard.tsx — grouped in Phase 34

---

## Session Continuity

Last session: 2026-05-03T18:49:30.712Z
Stopped at: Phase 33 UI-SPEC approved
Resume with: /gsd-plan-phase 33
