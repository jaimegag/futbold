# Roadmap: Futbold

**Updated:** 2026-04-04

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- ✅ **v1.5 UX Polish & Fixes** — Phases 14–17 + 999.1 (shipped 2026-03-27)
- ✅ **v1.6 Auth & Stats** — Phases 18–20 (shipped 2026-04-02)
- 🚧 **v2.0 Production Deployment** — Phases 21–23 (in progress)

---

## Phases

<details>
<summary>✅ v0.1 Roster Management (Phase 1) — SHIPPED 2026-03-02</summary>

- [x] Phase 1: Foundation — 6/6 plans — completed 2026-03-02

**Goal:** Manager can build and maintain the roster that everything else depends on.
**Requirements shipped:** ROST-01, ROST-02, ROST-03, ROST-04

See `.planning/milestones/v0.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.0 Full Product (Phases 2–4) — SHIPPED 2026-03-08</summary>

- [x] Phase 2: Tournament & Match Structure — 9/9 plans — completed 2026-03-05
- [x] Phase 3: Stats & Standings — 8/8 plans — completed 2026-03-07
- [x] Phase 4: CSV Import Pipeline — 3/3 plans — completed 2026-03-08

**Goal:** Manager can organize the season, track player performance, and import stats from SubTime CSV exports.
**Requirements shipped:** TOUR-01, TOUR-02, TOUR-03, MTCH-01, MTCH-02, MTCH-03, MTCH-04, STAT-01, STAT-02, STAT-03, STAT-04, IMPT-01, IMPT-02, IMPT-03

See `.planning/milestones/v1.0-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.1 Player Views (Phase 5) — SHIPPED 2026-03-13</summary>

- [x] Phase 5: Player Views — 5/5 plans — completed 2026-03-13

**Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.
**Requirements shipped:** PLAY-01, PLAY-02, PLAY-03

See `.planning/milestones/v1.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.2 Polish & Enhancements (Phases 6–8) — SHIPPED 2026-03-19</summary>

- [x] Phase 6: Stats Enhancements — 3/3 plans — completed 2026-03-14
- [x] Phase 7: Cup Round UX — 2/2 plans — completed 2026-03-16
- [x] Phase 8: Import History — 2/2 plans — completed 2026-03-16

**Goal:** Improve the stats experience, standardize cup round UX, add team branding to the nav, and add an import history log.
**Requirements shipped:** NAV-01, TOUR-04, STAT-05, STAT-06, STAT-07, STAT-08, UX-01, TOUR-05, IMPT-04

See `.planning/milestones/v1.2-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.3 Fixes & Improvements (Phases 9–11) — SHIPPED 2026-03-22</summary>

- [x] Phase 9: Backend Connection Pool Fix — 1/1 plans — completed 2026-03-22
- [x] Phase 10: Frontend Display Fixes — 2/2 plans — completed 2026-03-24
- [x] Phase 11: CSV Import Accuracy — 1/1 plans — completed 2026-03-22

**Goal:** Eliminate a backend stability warning, fix display bugs in cup bracket and standings, and sharpen CSV import accuracy.
**Requirements shipped:** BACK-01, ROST-06, CUP-01, STND-01, STAT-09, IMPT-05, IMPT-06, IMPT-07

See `.planning/milestones/v1.3-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.4 Fixes & Tweaks (Phases 12–13) — SHIPPED 2026-03-25</summary>

- [x] Phase 12: CSV Starter/Sub Detection — 2/2 plans — completed 2026-03-25
- [x] Phase 13: Cup Round Capacity — 4/4 plans — completed 2026-03-25

**Goal:** Fix starter/sub detection in CSV import and close two cup round UX gaps (3rd Place round, capacity enforcement).
**Requirements shipped:** IMPT-08, CUP-02, CUP-03, CUP-04

See `.planning/milestones/v1.4-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.5 UX Polish & Fixes (Phases 14–17 + 999.1) — SHIPPED 2026-03-27</summary>

- [x] Phase 14: Backend & Config — 1/1 plans — completed 2026-03-26
- [x] Phase 15: Frontend UX Polish — 2/2 plans — completed 2026-03-26
- [x] Phase 16: CSV Import Guest & Skip Fix — 2/2 plans — completed 2026-03-26
- [x] Phase 17: MatchEventTable Guest Save Fix — 1/1 plans — completed 2026-03-27
- [x] Phase 999.1: Cup Bracket Additional Matches Score Input UI — 1/1 plans — completed 2026-03-27

**Goal:** Close a persistent backend warning, fix several UX friction points, improve CSV import for guest players, and add score input for additional cup bracket matches.
**Requirements shipped:** BACK-02, DEV-01, CUP-05, UX-02, UX-03, IMPT-09, IMPT-10

See `.planning/milestones/v1.5-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.6 Auth & Stats (Phases 18–20) — SHIPPED 2026-04-02</summary>

- [x] Phase 18: Manager Authentication — 2/2 plans — completed 2026-03-29
- [x] Phase 19: Unified Player Detail & Top Performers — 2/2 plans — completed 2026-03-31
- [x] Phase 20: Trading Card View — 2/2 plans — completed 2026-04-02

**Goal:** Lock down manager access with username + password login and surface richer per-player stats throughout the app.
**Requirements shipped:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, STAT-10, CARD-01, CARD-02, CARD-03, CARD-04, CARD-05, CARD-06, CARD-07

See `.planning/milestones/v1.6-ROADMAP.md` for full phase details.

</details>

---

### v2.0 Production Deployment (In Progress)

**Milestone Goal:** Deploy Futbold to Railway with frontend on a custom domain, backend on a custom api.* domain, and a GitHub Actions CI/CD pipeline that runs all tests before deploying.

- [x] **Phase 21: Docker Containers** — Build and run both services as Docker containers (completed 2026-04-04)
- [x] **Phase 22: Production Configuration** — Backend prod profile, CORS, frontend API URL, and integration test enablement (completed 2026-04-05)
- [x] **Phase 23: CI/CD Pipeline** — GitHub Actions test suite + Railway auto-deploy on main push (completed 2026-04-07)

## Phase Details

### Phase 21: Docker Containers
**Goal**: Both services can be built and run as production-ready Docker containers verified end-to-end locally
**Depends on**: Phase 20
**Requirements**: CONT-01, CONT-02, CONT-03
**Success Criteria** (what must be TRUE):
  1. `docker build` succeeds for the backend and the resulting image runs a working Spring Boot app
  2. `docker build` succeeds for the frontend and the resulting image serves the React app via Nginx
  3. `docker-compose up` brings up both services together and the manager can log in and use the app end-to-end
**Plans:** 2/2 plans complete
Plans:
- [x] 21-01-PLAN.md — Wire frontend API_BASE + credentials and add backend CORS config
- [x] 21-02-PLAN.md — Create Dockerfiles, nginx.conf, and extend docker-compose.yml

### Phase 22: Production Configuration
**Goal**: Both services are fully configured for production via environment variables, and integration tests run when Docker is available
**Depends on**: Phase 21
**Requirements**: CONF-01, CONF-02, CONF-03, TEST-01
**Success Criteria** (what must be TRUE):
  1. Backend started with the prod Spring profile reads `DATABASE_URL`, `MANAGER_USERNAME`, `MANAGER_PASSWORD`, and `ALLOWED_ORIGIN` from environment variables — no secrets in committed config files
  2. Backend CORS rejects requests from origins not matching `ALLOWED_ORIGIN` in production
  3. Frontend built with `VITE_API_URL` set to an api.* domain sends all API requests to that domain
  4. Testcontainers integration tests run (not skipped) when Docker is available in the environment
**Plans:** 2/2 plans complete
Plans:
- [x] 22-01-PLAN.md — Backend prod profile, CORS @Value injection, and local profile default
- [ ] 22-02-PLAN.md — Enable Testcontainers ITs without Docker skip + verify CONF-03 frontend wiring

### Phase 23: CI/CD Pipeline
**Goal**: Every push to main runs the full test suite and deploys to Railway automatically if all tests pass
**Depends on**: Phase 22
**Requirements**: PIPE-01, PIPE-02, PIPE-03
**Success Criteria** (what must be TRUE):
  1. A push to main triggers a GitHub Actions workflow that runs backend unit tests and Testcontainers integration tests
  2. The same workflow runs frontend type-check (`tsc --noEmit`), ESLint, and Vitest
  3. Railway deployment triggers automatically after all test jobs pass — a failed test prevents deploy
  4. The deployed app is reachable at the custom frontend domain and the custom api.* domain
**Plans:** 2/2 plans complete
Plans:
- [x] 23-01-PLAN.md — Create GHA workflow (ci.yml) and Railway setup runbook
- [ ] 23-02-PLAN.md — Execute manual Railway + GitHub setup and verify end-to-end deploy

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 1 — Foundation | v0.1 | 6/6 | ✓ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | v1.0 | 9/9 | ✓ Complete | 2026-03-05 |
| 3 — Stats & Standings | v1.0 | 8/8 | ✓ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | v1.0 | 3/3 | ✓ Complete | 2026-03-08 |
| 5 — Player Views | v1.1 | 5/5 | ✓ Complete | 2026-03-13 |
| 6 — Stats Enhancements | v1.2 | 3/3 | ✓ Complete | 2026-03-14 |
| 7 — Cup Round UX | v1.2 | 2/2 | ✓ Complete | 2026-03-16 |
| 8 — Import History | v1.2 | 2/2 | ✓ Complete | 2026-03-16 |
| 9 — Backend Connection Pool Fix | v1.3 | 1/1 | ✓ Complete | 2026-03-22 |
| 10 — Frontend Display Fixes | v1.3 | 2/2 | ✓ Complete | 2026-03-24 |
| 11 — CSV Import Accuracy | v1.3 | 1/1 | ✓ Complete | 2026-03-22 |
| 12 — CSV Starter/Sub Detection | v1.4 | 2/2 | ✓ Complete | 2026-03-25 |
| 13 — Cup Round Capacity | v1.4 | 4/4 | ✓ Complete | 2026-03-25 |
| 14 — Backend & Config | v1.5 | 1/1 | ✓ Complete | 2026-03-26 |
| 15 — Frontend UX Polish | v1.5 | 2/2 | ✓ Complete | 2026-03-26 |
| 16 — CSV Import Guest & Skip Fix | v1.5 | 2/2 | ✓ Complete | 2026-03-26 |
| 17 — MatchEventTable Guest Save Fix | v1.5 | 1/1 | ✓ Complete | 2026-03-27 |
| 999.1 — Cup Bracket Score Input UI | v1.5 | 1/1 | ✓ Complete | 2026-03-27 |
| 18 — Manager Authentication | v1.6 | 2/2 | ✓ Complete | 2026-03-29 |
| 19 — Unified Player Detail & Top Performers | v1.6 | 2/2 | ✓ Complete | 2026-03-31 |
| 20 — Trading Card View | v1.6 | 2/2 | ✓ Complete | 2026-04-02 |
| 21 — Docker Containers | v2.0 | 2/2 | Complete    | 2026-04-04 |
| 22 — Production Configuration | v2.0 | 1/2 | Complete    | 2026-04-05 |
| 23 — CI/CD Pipeline | v2.0 | 1/2 | Complete    | 2026-04-07 |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*
*v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)*
*v1.6 archived: 2026-04-02*
*v2.0 roadmap added: 2026-04-02*
