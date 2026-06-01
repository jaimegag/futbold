---
gsd_state_version: 1.0
milestone: v2.5
milestone_name: Cloud Run & Bug Fixes
status: complete
stopped_at: Phase 38 complete — milestone v2.5 done (2026-06-01)
last_updated: "2026-06-01T02:45:00.000Z"
last_activity: 2026-06-01 -- Phase 38 complete, all plans verified
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 8
  completed_plans: 8
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-05-16)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Milestone v2.5 complete — GCP Cloud Run deployment live at custom domains

---

## Current Position

Phase: 38 (custom-domains-ci-cd) — COMPLETE
Plan: 2 of 2
Status: Milestone v2.5 complete
Last activity: 2026-06-01 -- Phase 38 complete, both custom domains live with TLS, CI/CD workflow operational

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
- GCP bootstrapped (Phase 36): APIs enabled, WIF ACTIVE (github-pool/github-provider → jaimegag/futbold), Artifact Registry DOCKER repo, Cloud SQL futbold-db RUNNABLE (futbold DB + user, password out-of-band)
- postgres-socket-factory:1.25.1 in pom.xml; JDBC URL for Phase 37: `jdbc:postgresql:///futbold?cloudSqlInstance=example-project-000000:us-central1:futbold-db&socketFactory=com.google.cloud.sql.postgres.SocketFactory`
- VITE_* vars baked at Docker build time — cannot come from Secret Manager (must be passed as build args)
- example-project-000000.co domain verified in Google Search Console (Phase 36 Task 3)
- GCP domain mappings use `gcloud beta run domain-mappings` (non-beta fails with "unrecognized arguments: --region") — D-06
- VITE_TEAM_LOGO_URL in GitHub Actions must be the full Cloudinary URL, not /logo.jpeg (which is local-dev only, not in git)
- Cloud Run custom domains live: frontend at riverbendfc.futbold.example-project-000000.co, backend at api.riverbendfc.futbold.example-project-000000.co
- ci-cloudrun.yml workflow operational: workflow_dispatch rebuilds + redeploys both services via WIF

---

## Session Continuity

Last session: 2026-06-01T02:45:00.000Z
Stopped at: Milestone v2.5 complete — all phases done
Resume with: /gsd:complete-milestone or start new milestone planning
