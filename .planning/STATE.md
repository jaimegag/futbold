---
gsd_state_version: 1.0
milestone: v2.4
milestone_name: Cards UI Polish
status: archived
stopped_at: v2.4 milestone archived
last_updated: "2026-05-04T00:00:00.000Z"
last_activity: 2026-05-04 -- v2.4 milestone archived
progress:
  total_phases: 2
  completed_phases: 2
  total_plans: 2
  completed_plans: 2
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-04)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Planning next milestone (v2.5) — run `/gsd-new-milestone`

---

## Current Position

Phase: —
Plan: —
Status: v2.4 archived — ready for next milestone
Last activity: 2026-05-04

Progress: [██████████] 100% (v2.4 complete)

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
- CardsPage at /cards: 1/2/3-col responsive grid, sticky shared filter bar (top-16 z-10), max-w-[357px] card cap
- AppNav globally sticky (sticky top-0 z-20) — filter bar docks flush below at all breakpoints (Phase 33)
- PlayerTradingCard: photo 176px, stats icons 20px, numbers text-2xl, labels text-sm, box py-3; badge 18/15px (Phase 34)
- PlayerTradingCard supports controlled mode (controlledTab/controlledSeason/controlledTournamentId props) for grid use (Phase 32)
- Pre-existing PlayerTradingCard query bugs noted as todos for next milestone (see docs commit 9f1ca60)

---

## Session Continuity

Last session: 2026-05-04
Stopped at: v2.4 milestone archived
Resume with: /gsd-new-milestone
