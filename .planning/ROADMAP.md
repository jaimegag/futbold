# Roadmap: Futbold

**Updated:** 2026-05-16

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
- ✅ **v2.0 Production Deployment** — Phases 21–23 (shipped 2026-04-11)
- ✅ **v2.1 Fixes & Polish** — Phases 24–26 (shipped 2026-04-15)
- ✅ **v2.2 UX & Prod Fixes** — Phases 27–29 (shipped 2026-04-21)
- ✅ **v2.3 Mobile UX & Cards Grid** — Phases 30–32 (shipped 2026-04-27)
- ✅ **v2.4 Cards UI Polish** — Phases 33–34 (shipped 2026-05-04)
- 🚧 **v2.5 Cloud Run & Bug Fixes** — Phases 35–38 (in progress)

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

<details>
<summary>✅ v2.0 Production Deployment (Phases 21–23) — SHIPPED 2026-04-11</summary>

- [x] Phase 21: Docker Containers — 2/2 plans — completed 2026-04-04
- [x] Phase 22: Production Configuration — 2/2 plans — completed 2026-04-05
- [x] Phase 23: CI/CD Pipeline — 2/2 plans — completed 2026-04-07

**Goal:** Deploy Futbold to Railway with frontend on a custom domain, backend on a custom api.* domain, and a GitHub Actions CI/CD pipeline that runs all tests before deploying.
**Requirements shipped:** CONT-01, CONT-02, CONT-03, CONF-01, CONF-02, CONF-03, TEST-01, PIPE-01, PIPE-02, PIPE-03

See `.planning/milestones/v2.0-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v2.1 Fixes & Polish (Phases 24–26) — SHIPPED 2026-04-15</summary>

- [x] Phase 24: CI & Bracket Quick Fixes — 2/2 plans — completed 2026-04-12
- [x] Phase 25: Top Performers Ties — 1/1 plans — completed 2026-04-13
- [x] Phase 26: Match View UX Refactor — 2/2 plans — completed 2026-04-15

**Goal:** Fix post-launch issues and polish key UX rough edges in the live app.
**Requirements shipped:** CI-01, BUG-01, PERF-01, MATCH-01, MATCH-02, MATCH-03

See `.planning/milestones/v2.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v2.2 UX & Prod Fixes (Phases 27–29) — SHIPPED 2026-04-21</summary>

- [x] Phase 27: R2 Photo Storage — 3/3 plans — completed 2026-04-17
- [x] Phase 28: Session Auth in Prod — 1/1 plans — completed 2026-04-18
- [x] Phase 29: Player UI Visual Redesign — 2/2 plans — completed 2026-04-21

**Goal:** Fix two production-only bugs (photo persistence, session auth behind Railway proxy) and redesign the player-facing UI with progress bars and a richer trading card.
**Requirements shipped:** PHOTO-01, PHOTO-02, BUG-02, UX-04, CARD-08

See `.planning/milestones/v2.2-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v2.3 Mobile UX & Cards Grid (Phases 30–32) — SHIPPED 2026-04-27</summary>

- [x] Phase 30: Mobile Navigation — 2/2 plans — completed 2026-04-25
- [x] Phase 31: Mobile Layout Fixes — 1/1 plan — completed 2026-04-26
- [x] Phase 32: Cards Grid Page — 2/2 plans — completed 2026-04-27

**Goal:** Make the app usable on mobile phones and add a manager-facing squad cards grid page.
**Requirements shipped:** MOB-01, MOB-02, MOB-03, MOB-04, MOB-05, MOB-06, MOB-07, MOB-08, GRID-01, GRID-02, GRID-03

See `.planning/milestones/v2.3-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v2.4 Cards UI Polish (Phases 33–34) — SHIPPED 2026-05-04</summary>

- [x] Phase 33: Cards Page Sticky Fix — 1/1 plans — completed 2026-05-03
- [x] Phase 34: Trading Card Sizing — 1/1 plans — completed 2026-05-04

**Goal:** Fix the /cards page sticky filter bar scroll behavior and improve the trading card visual sizing.
**Requirements shipped:** CARDS-01, CARD-09, CARD-10

See `.planning/milestones/v2.4-ROADMAP.md` for full phase details.

</details>

### 🚧 v2.5 Cloud Run & Bug Fixes (In Progress)

**Milestone Goal:** Fix 3 pending PlayerTradingCard bugs and establish Google Cloud Run as a fully operational alternative production deployment — full stack (backend + frontend + Cloud SQL), with custom domains and a manual GitHub Actions deploy workflow.

- [x] **Phase 35: PlayerTradingCard Bug Fixes** — Fix 3 pre-existing query bugs in the trading card component (completed 2026-05-17)
- [x] **Phase 36: GCP Bootstrap** — Provision all GCP infrastructure needed before any deployment (completed 2026-05-21)
- [x] **Phase 37: Cloud Run Deployment** — Deploy backend + frontend to Cloud Run with secrets from Secret Manager (completed 2026-05-28)
- [ ] **Phase 38: Custom Domains & CI/CD** — Map custom domains and create the GitHub Actions deploy workflow

## Phase Details

### Phase 35: PlayerTradingCard Bug Fixes

**Goal**: The trading card component fetches the correct data in every context — manager view, public token view, and the /cards grid — without stale data, redundant network calls, or silent cache collisions
**Depends on**: Nothing (independent frontend fixes)
**Requirements**: BUG-03, BUG-04, BUG-05
**Success Criteria** (what must be TRUE):

  1. A manager viewing their own card and a visitor viewing the same card via public token never share the same TanStack Query cache entry — each sees their own data
  2. Seasons and tournaments dropdown queries do not fire network requests when PlayerTradingCard is rendered in controlled (grid) mode on the /cards page
  3. Switching tabs on a trading card shows a loading indicator while refetching — no stale stats are silently displayed during the transition

**Plans**: 1 plan
Plans:

- [x] 35-01-PLAN.md — Fix BUG-03/04/05 in PlayerTradingCard (token cache discriminant, enabled guard on secondary queries, isFetching dim on refetch)

**UI hint**: yes

### Phase 36: GCP Bootstrap

**Goal**: All GCP infrastructure prerequisites are in place so that a backend or frontend container can be deployed to Cloud Run at any time — APIs enabled, IAM roles granted, Workload Identity Federation wired to GitHub Actions, Artifact Registry ready to receive images, Cloud SQL instance running, and domain ownership verified
**Depends on**: Phase 35
**Requirements**: GCR-01
**Success Criteria** (what must be TRUE):

  1. Cloud Run, Artifact Registry, Cloud SQL, and Secret Manager APIs are enabled in the GCP project
  2. A runtime service account and a deployer service account exist with the correct IAM roles; a GitHub Actions workflow can authenticate to GCP via Workload Identity Federation without a stored service account key
  3. An Artifact Registry Docker repository exists and a test image can be pushed and pulled from it
  4. A Cloud SQL Postgres 16 instance is running with an empty database and a dedicated database user ready to accept a Flyway migration
  5. Domain ownership is verified in Google Search Console for the domains to be mapped in Phase 38

**Plans**: 2 plans
Plans:
**Wave 1**

- [x] 36-01-PLAN.md — Add postgres-socket-factory to pom.xml, author scripts/bootstrap-gcp.sh, start example-project-000000.co domain verification

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 36-02-PLAN.md — Execute bootstrap script, create Cloud SQL DB/user, verify all GCP resources, test Artifact Registry image push/pull

### Phase 37: Cloud Run Deployment

**Goal**: The full Futbold stack runs on Cloud Run — Spring Boot backend connected to Cloud SQL with all secrets injected from Secret Manager, and React/Nginx frontend serving the SPA and successfully calling the backend API
**Depends on**: Phase 36
**Requirements**: GCR-02, GCR-03, GCR-04
**Success Criteria** (what must be TRUE):

  1. The backend Cloud Run service starts cleanly — Flyway runs V1–V11 migrations on the fresh Cloud SQL database and the Spring Boot app serves API requests
  2. All 9 production secrets are stored in Google Secret Manager and mounted into the backend Cloud Run service via `--set-secrets` — no plaintext credentials appear in service configuration or deploy commands
  3. The frontend Cloud Run service serves the React SPA at its Cloud Run URL and API calls from the browser reach the backend service successfully
  4. The backend service runs with `--min-instances 1` (no cold starts) and `--max-instances 3` (bounded Cloud SQL connections)

**Plans**: 3 plans
Plans:
**Wave 1**

- [x] 37-01-PLAN.md — Update frontend/nginx.conf to nginx.conf.template (listen ${PORT}) and frontend/Dockerfile CMD with envsubst '$PORT' (D-07)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 37-02-PLAN.md — Author scripts/deploy-cloudrun.sh: build+push both images and gcloud run deploy both services with all mandatory flags (D-05, D-01, D-03)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 37-03-PLAN.md — Create 9 Secret Manager secrets and execute deploy script; verify backend health, Flyway V1-V11 ran, 9 secrets mounted, frontend SPA loads (GCR-02, GCR-03, GCR-04, D-08)

### Phase 38: Custom Domains & CI/CD

**Goal**: The Cloud Run deployment is production-ready — both services are reachable at custom domains with auto-TLS, CORS is updated to the real frontend domain, and a `workflow_dispatch` GitHub Actions workflow can rebuild and redeploy the full stack to Cloud Run on demand
**Depends on**: Phase 37
**Requirements**: GCR-05, GCR-06
**Success Criteria** (what must be TRUE):

  1. The backend Cloud Run service is reachable at its custom domain (mirroring the Railway api.* topology) with GCP-provisioned TLS
  2. The frontend Cloud Run service is reachable at its custom domain with GCP-provisioned TLS; the manager can log in and use the full app
  3. The Cloud Run backend's `ALLOWED_ORIGIN` secret is set to the Cloud Run frontend custom domain — no CORS errors when the Cloud Run frontend calls the Cloud Run backend
  4. Running the `workflow_dispatch` GitHub Actions workflow builds both Docker images, pushes them to Artifact Registry, and deploys both Cloud Run services — authenticated via Workload Identity Federation without stored keys
  5. The new `ci-cloudrun.yml` workflow is independent of the existing `ci.yml` Railway workflow — triggering one does not affect the other

**Plans**: 2 plans
Plans:
**Wave 1** *(parallel — disjoint file ownership)*

- [ ] 38-01-PLAN.md — Map custom domains to Cloud Run services (manual gcloud + registrar DNS + auto-TLS) and verify end-to-end CORS via browser session at custom domains (GCR-05, D-03, D-04)
- [ ] 38-02-PLAN.md — Author .github/workflows/ci-cloudrun.yml (workflow_dispatch only, WIF auth, build+push+deploy both services), configure GCP_PROJECT_NUMBER secret and VITE_* repository variables, trigger and verify first workflow_dispatch run (GCR-06, D-01, D-02)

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
| 21 — Docker Containers | v2.0 | 2/2 | ✓ Complete | 2026-04-04 |
| 22 — Production Configuration | v2.0 | 2/2 | ✓ Complete | 2026-04-05 |
| 23 — CI/CD Pipeline | v2.0 | 2/2 | ✓ Complete | 2026-04-07 |
| 24 — CI & Bracket Quick Fixes | v2.1 | 2/2 | ✓ Complete | 2026-04-12 |
| 25 — Top Performers Ties | v2.1 | 1/1 | ✓ Complete | 2026-04-13 |
| 26 — Match View UX Refactor | v2.1 | 2/2 | ✓ Complete | 2026-04-15 |
| 27 — R2 Photo Storage | v2.2 | 3/3 | ✓ Complete | 2026-04-17 |
| 28 — Session Auth in Prod | v2.2 | 1/1 | ✓ Complete | 2026-04-18 |
| 29 — Player UI Visual Redesign | v2.2 | 2/2 | ✓ Complete | 2026-04-21 |
| 30 — Mobile Navigation | v2.3 | 2/2 | ✓ Complete | 2026-04-25 |
| 31 — Mobile Layout Fixes | v2.3 | 1/1 | ✓ Complete | 2026-04-26 |
| 32 — Cards Grid Page | v2.3 | 2/2 | ✓ Complete | 2026-04-27 |
| 33 — Cards Page Sticky Fix | v2.4 | 1/1 | ✓ Complete | 2026-05-03 |
| 34 — Trading Card Sizing | v2.4 | 1/1 | ✓ Complete | 2026-05-04 |
| 35 — PlayerTradingCard Bug Fixes | v2.5 | 1/1 | Complete   | 2026-05-17 |
| 36 — GCP Bootstrap | v2.5 | 2/2 | Complete   | 2026-05-21 |
| 37 — Cloud Run Deployment | v2.5 | 3/3 | Complete    | 2026-05-28 |
| 38 — Custom Domains & CI/CD | v2.5 | 0/2 | Planned    | - |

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
*v2.0 archived: 2026-04-11*
*v2.1 archived: 2026-04-15*
*v2.2 archived: 2026-04-21*
*v2.3 archived: 2026-04-27*
*v2.4 archived: 2026-05-04*
