---
gsd_state_version: 1.0
milestone: v2.5
milestone_name: Cloud Run & Bug Fixes
status: completed
stopped_at: Phase 36 context gathered
last_updated: "2026-05-19T02:59:42.649Z"
last_activity: 2026-05-17 -- Phase 35 Plan 01 executed — BUG-03/04/05 fixed in PlayerTradingCard
progress:
  total_phases: 4
  completed_phases: 1
  total_plans: 1
  completed_plans: 1
  percent: 25
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-16)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Phase 35 — PlayerTradingCard Bug Fixes

---

## Current Position

Phase: 35 of 38 (PlayerTradingCard Bug Fixes)
Plan: 01 complete
Status: Phase 35 complete — ready for Phase 36
Last activity: 2026-05-17 -- Phase 35 Plan 01 executed — BUG-03/04/05 fixed in PlayerTradingCard

Progress: [██████████] 100%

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
- PlayerTradingCard BUG-03/04/05 fixed in Phase 35: token discriminant in queryKey, enabled guard on secondary queries, opacity-50 dim on isFetching
- GCP research complete (research/SUMMARY.md): one new Maven dep (postgres-socket-factory), no Dockerfile changes, no new Spring profile needed
- JDBC URL format change for Cloud SQL Connector: `jdbc:postgresql:///db?cloudSqlInstance=...&socketFactory=...`
- VITE_* vars baked at Docker build time — cannot come from Secret Manager
- Domain ownership verification can take 48 hours — start early in Phase 36

---

## Session Continuity

Last session: 2026-05-19T02:59:42.640Z
Stopped at: Phase 36 context gathered
Resume with: /gsd:transition (Phase 35 complete)
