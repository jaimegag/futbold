---
gsd_state_version: 1.0
milestone: v2.3
milestone_name: Mobile UX & Cards Grid
status: archived
stopped_at: v2.3 milestone archived
last_updated: "2026-04-27T00:00:00.000Z"
last_activity: 2026-04-27 -- v2.3 milestone archived
progress:
  total_phases: 3
  completed_phases: 3
  total_plans: 5
  completed_plans: 5
  percent: 100
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-27)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** Planning next milestone

---

## Current Position

Phase: 32 (final phase of v2.3)
Status: Milestone archived
Last activity: 2026-04-27

Progress: [██████████] 100%

---

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway: frontend at custom domain, backend at api.* domain, Postgres 16 plugin
- GitHub Actions CI/CD: 3-job workflow (test-backend ‖ test-frontend → deploy); Railway auto-deploy disabled
- 37 Testcontainers ITs pass; docker-java api.version=1.40 in docker-java.properties
- TestSecurityConfig @Profile("it") + SecurityConfig @Profile("!it") pattern for IT isolation
- Local dev DB via Homebrew postgresql@16; credentials match docker-compose.yml; also docker-compose.yml for CI/prod
- `app.allowed-origin` accepts comma-separated values for multi-origin CORS (local: localhost:5173,localhost)
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, JSESSIONID, 7-day timeout, BCrypt credentials from env vars
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- `application-prod.yml` reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars
- Player photos stored in Cloudflare R2 (Phase 27); falls back to local filesystem; partial config fails fast at startup
- Edit/Get Link buttons fixed in prod (Phase 28): SameSite=None; Secure on JSESSIONID in application-prod.yml
- `server.forward-headers-strategy=native` set — fixes HTTPS redirect loop behind Railway edge
- Position breakdown: horizontal progress bars with red-scale opacity gradient (Phase 29)
- Trading card: textured red gradient, tier-based position badges, SVG wave divider, gold-bordered stat boxes (Phase 29)
- AppNav: hamburger + Sheet drawer for <768px; desktop pills for >=768px; all 5 nav links + Logout in drawer (Phase 30)
- Mobile layout fixes: overflow-x-auto on PlayerTable and TournamentDetailPage match list; responsive padding on all 4 pages; full-width Radix Select via block-container wrapper (Phase 31)
- CardsPage at /cards: 1/2/3-col responsive grid, sticky shared filter bar, max-w-[357px] card cap; Cards nav entry between Stats and Import (Phase 32)
- PlayerTradingCard supports controlled mode (controlledTab/controlledSeason/controlledTournamentId props) for grid use (Phase 32)

---

## Session Continuity

Last session: v2.3 milestone close
Stopped at: Milestone archived — ready for next milestone
Resume with: /gsd-new-milestone
