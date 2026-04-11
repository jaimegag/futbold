---
created: 2026-04-09T01:58:05.637Z
title: Write project README with architecture, screenshots, and deployment guide
area: docs
files:
  - docs/futbold-arch.png
  - docs/images/roster.png
  - docs/images/ (pending: global-stats.png, player-card.png, match-view.png)
  - docs/RAILWAY-SETUP.md
  - docker-compose.yml
  - frontend/.env.local (reference for env vars)
---

## Problem

The project has no README.md. Anyone cloning the repo has no entry point for understanding the app, running it locally, or deploying it to Railway.

## Solution

Create `README.md` at the repo root with the following sections:

1. **Tech stack badge strip** — Spring Boot 21, React 19, Postgres 16, Railway
2. **Architecture** — embed `docs/futbold-arch.png`
3. **Prerequisites** — Java 21, Node 18+, Docker Desktop, Postgres 16 (Homebrew)
4. **Run locally** — step-by-step using `docker-compose.yml` and `.env.local`; mention `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL`
5. **Default credentials / first login** — explain manager account config in `application.yml`
6. **Deploy to Railway** — brief intro + link to `docs/RAILWAY-SETUP.md`
7. **Usage screenshots** — 4 screenshots: roster, global stats, player card, match view
   - Roster: `docs/images/roster.png` (exists)
   - Global stats: `docs/images/global-stats.png` (user will add)
   - Player card: `docs/images/player-card.png` (user will add)
   - Match view: `docs/images/match-view.png` (user will add)
8. **CSV import** — one-liner on importing an existing roster via the CSV import feature
9. **Built with GSD** — one-liner at the bottom noting the project was designed and built using the GSD workflow; mention `.planning/` folder is included in the repo and contains project definition, roadmap, phase plans, and decision log for anyone interested

Note: public player card (`/p/:token`) intentionally excluded — redesign planned next milestone.

Wait for user to drop the 4 screenshots into `docs/images/` before writing the README.
