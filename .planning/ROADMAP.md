# Roadmap: Futbold

**Updated:** 2026-06-05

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
- ✅ **v2.5 Cloud Run & Bug Fixes** — Phases 35–38 (shipped 2026-06-01)
- 🚧 **v2.6 Documentation & Card Redesign** — Phases 39–41 (in progress)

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

<details>
<summary>✅ v2.5 Cloud Run & Bug Fixes (Phases 35–38) — SHIPPED 2026-06-01</summary>

- [x] Phase 35: PlayerTradingCard Bug Fixes — 1/1 plans — completed 2026-05-17
- [x] Phase 36: GCP Bootstrap — 2/2 plans — completed 2026-05-21
- [x] Phase 37: Cloud Run Deployment — 3/3 plans — completed 2026-05-28
- [x] Phase 38: Custom Domains & CI/CD — 2/2 plans — completed 2026-06-01

**Goal:** Fix 3 pending PlayerTradingCard bugs and establish Google Cloud Run as a fully operational alternative production deployment — full stack (backend + frontend + Cloud SQL), with custom domains and a manual GitHub Actions deploy workflow.
**Requirements shipped:** BUG-03, BUG-04, BUG-05, GCR-01, GCR-02, GCR-03, GCR-04, GCR-05, GCR-06

See `.planning/milestones/v2.5-ROADMAP.md` for full phase details.

</details>

### 🚧 v2.6 Documentation & Card Redesign (In Progress)

**Milestone Goal:** Make the app easier to onboard and operate by adding developer docs, and give the player trading card a significantly better visual design.

## Phase Details

### Phase 39: Developer Documentation

**Goal**: A developer can onboard to local dev and understand all production configuration by reading the READMEs alone
**Depends on**: Nothing (first phase of v2.6)
**Requirements**: DOC-01, DOC-02, DOC-03, DOC-04, DOC-05, DOC-06, DOC-07, DOC-08
**Success Criteria** (what must be TRUE):

  1. A developer with no prior context can follow the root README to run the app locally — both the no-Docker path (Homebrew Postgres + dev servers) and the Docker path (docker-compose)
  2. The root README lists every local config file, explains each file's purpose, and points to `frontend/.env.example` as the copy-and-fill-in template
  3. `frontend/README` contains a complete env var table for both Railway and GCP Cloud Run — a developer knows what to set and where
  4. `backend/README` contains a complete env var table covering both platforms, plus the full GCP Cloud Run manual setup procedure (bootstrap script, Secret Manager, domain verification, what CI/CD handles)

**Plans**: 4 plans
Plans:
**Wave 1**

- [x] 39-01-PLAN.md — Consolidate env files: create frontend/.env.example, wire docker-compose to it, delete root .env and root .env.example

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 39-02-PLAN.md — Extend root README: add Configuration section, fix Option A and Option B steps, add Deploy to GCP Cloud Run section
- [x] 39-03-PLAN.md — Rewrite frontend/README.md with Railway and GCP Cloud Run env var tables plus Development section
- [x] 39-04-PLAN.md — Create backend/README.md with unified env var table and script-first GCP Cloud Run runbook

### Phase 40: Card Design Exploration

**Goal**: A human-approved card design direction exists as a throwaway HTML mockup before any React code is touched
**Depends on**: Phase 39
**Requirements**: CARD-15
**Success Criteria** (what must be TRUE):

  1. A self-contained HTML file renders the card design in a browser with the new color palette, no SVG wave, and a frosted-glass stats section
  2. The design direction has been reviewed and approved by the user before Phase 41 begins
  3. The mockup captures the `VITE_CARD_TEMPLATE_URL` background image concept — demonstrating both the image-present and fallback-to-gradient states

**Plans**: 1 plan
Plans:
**Wave 1**

- [x] 40-01-PLAN.md — Build self-contained two-state card mockup (image + fallback) and obtain human design approval (CARD-15)

**UI hint**: yes

### Phase 41: Card React Implementation

**Goal**: PlayerTradingCard renders the approved design in the live app with no visual regressions on existing card consumers
**Depends on**: Phase 40
**Requirements**: CARD-11, CARD-12, CARD-13, CARD-14
**Success Criteria** (what must be TRUE):

  1. The card uses the background image from `VITE_CARD_TEMPLATE_URL` when the env var is set, and falls back cleanly to a gradient when it is not
  2. The SVG wave divider is gone; the stats section renders with a frosted-glass treatment (backdrop-blur + semi-transparent dark panel) that is legible against any background
  3. Player name and jersey number have text shadow and remain readable over any background image content
  4. The new color palette (dark-base + accent) is applied consistently to border, panel background, and accent elements — the flat red gradient is gone
  5. The card looks correct in all three consumers: `/players/:id` (self-managed mode), `/cards` grid (controlled mode), and the public `/p/:token` view

**Plans**: 1 plan
Plans:
**Wave 1**

- [x] 41-01-PLAN.md — Rewrite PlayerTradingCard.tsx to the approved 3-layer design: VITE_CARD_TEMPLATE_URL background + maroon fallback, platinum palette, frosted-glass stats panel, text-shadow; reconcile tests and verify all three consumers (CARD-11..CARD-14)

**UI hint**: yes

## Phases

- [x] **Phase 39: Developer Documentation** - Write root, backend, and frontend READMEs covering local dev, env vars, and GCP Cloud Run setup (completed 2026-06-07)
- [x] **Phase 40: Card Design Exploration** - Build and approve a throwaway HTML mockup validating the new card design direction (completed 2026-06-07)
- [x] **Phase 41: Card React Implementation** - Implement the approved design in PlayerTradingCard.tsx (completed 2026-06-08)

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
| 35 — PlayerTradingCard Bug Fixes | v2.5 | 1/1 | ✓ Complete | 2026-05-17 |
| 36 — GCP Bootstrap | v2.5 | 2/2 | ✓ Complete | 2026-05-21 |
| 37 — Cloud Run Deployment | v2.5 | 3/3 | ✓ Complete | 2026-05-28 |
| 38 — Custom Domains & CI/CD | v2.5 | 2/2 | ✓ Complete | 2026-06-01 |
| 39 — Developer Documentation | v2.6 | 4/4 | Complete    | 2026-06-07 |
| 40 — Card Design Exploration | v2.6 | 1/1 | Complete    | 2026-06-07 |
| 41 — Card React Implementation | v2.6 | 1/1 | Complete   | 2026-06-08 |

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
*v2.5 archived: 2026-06-01*
*v2.6 roadmap created: 2026-06-03*
*Phase 39 planned: 2026-06-05*
*Phase 40 planned: 2026-06-07*
*Phase 41 planned: 2026-06-08*
