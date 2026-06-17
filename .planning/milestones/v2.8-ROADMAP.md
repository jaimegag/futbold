# Roadmap: Futbold

**Updated:** 2026-06-13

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
- ✅ **v2.6 Documentation & Card Redesign** — Phases 39–41 (shipped 2026-06-08)
- ✅ **v2.7 Ops Tooling** — Phases 42–43 (shipped 2026-06-12)
- [ ] **v2.8 Filters & Cloud Ops Cleanup** — Phases 44–46 (in progress)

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

<details>
<summary>✅ v2.6 Documentation & Card Redesign (Phases 39–41) — SHIPPED 2026-06-08</summary>

- [x] Phase 39: Developer Documentation — 4/4 plans — completed 2026-06-07
- [x] Phase 40: Card Design Exploration — 1/1 plans — completed 2026-06-07
- [x] Phase 41: Card React Implementation — 1/1 plans — completed 2026-06-08

**Goal:** Developer onboarding docs (root/frontend/backend READMEs, env var tables, GCP Cloud Run runbook) + PlayerTradingCard visual redesign (platinum palette, VITE_CARD_TEMPLATE_URL background, frosted-glass stats panel).
**Requirements shipped:** DOC-01–08, CARD-11–15

See `.planning/milestones/v2.6-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v2.7 Ops Tooling (Phases 42–43) — SHIPPED 2026-06-12</summary>

- [x] Phase 42: DB Data Migration — 2/2 plans — completed 2026-06-12
- [x] Phase 43: CSV Cleanup — 1/1 plans — completed 2026-06-12

**Goal:** Shell scripts for Railway → Cloud SQL data migration and Google Sheets CSV normalization so existing importer processes exports without errors.
**Requirements shipped:** OPS-01, OPS-02, OPS-03, OPS-04, OPS-05

See `.planning/milestones/v2.7-phases/` for full phase details.

</details>

---

## v2.8 Filters & Cloud Ops Cleanup

- [x] **Phase 44: Multi-Select Filters** - Multi-select filtering across Stats By Tournament, Stats By Season, Cards filter bar, and Player detail card with combined aggregated totals (completed 2026-06-15)
- [x] **Phase 45: Cloud Run Cost & Config** - Re-estimate Cloud Run monthly cost at scale-to-0 vs min-instances=1 and apply decision to deploy scripts (completed 2026-06-16)
- [x] **Phase 46: GCP Docs & Ops Recordkeeping** - Extract Cloud Run setup into standalone doc, backfill missing gcloud commands, verify CREATE DATABASE step, and record admin password rotation procedure (completed 2026-06-16)

## Phase Details

### Phase 44: Multi-Select Filters
**Goal**: Manager can select multiple tournaments or seasons simultaneously and see accurate combined stats across all selected options on Stats, Cards, and Player detail pages
**Depends on**: Nothing (builds on existing filter infrastructure)
**Requirements**: FILT-01, FILT-02, FILT-03, FILT-04, FILT-05, FILT-06
**Success Criteria** (what must be TRUE):
  1. Manager selects two tournaments in Stats By Tournament and the table shows combined goals/assists/minutes across both — no row is double-counted
  2. Manager selects two seasons in Stats By Season and the table shows combined totals; Min/Game and %Min are recomputed against the combined total minutes rather than averaged
  3. Manager selects multiple options in the Cards filter bar and every card on the /cards page simultaneously reflects the combined aggregate
  4. Manager opens a Player detail card and selects multiple tournaments/seasons; the card stats reflect the combined aggregate
  5. Whenever more than one option is selected, a count indicator (e.g. "2 selected") is visible in the filter control
**Plans**: 4 plans
- [x] 44-01-PLAN.md — Backend list-param IN-clause queries + weighted %Min + Testcontainers IT
- [x] 44-02-PLAN.md — shadcn popover/checkbox primitives + reusable MultiSelectDropdown + array API client/types
- [x] 44-03-PLAN.md — StatsPage + CardsPage multi-select wiring (combined totals, empty-state, count indicator)
- [x] 44-04-PLAN.md — PlayerTradingCard array controlled/self-managed multi-select + card-stats key
**UI hint**: yes
**Technical note**: Backend stat queries currently accept a single optional tournamentId/season via JPQL `(:param IS NULL OR ...)`. Multi-select requires accepting a list of IDs and aggregating across all — goals/assists/minutes sum additively; derived metrics (Min/Game, %Min) must recompute against combined totals. Ensure the IN-clause approach does not produce double-counting if a player appears in multiple tournaments.

### Phase 45: Cloud Run Cost & Config
**Goal**: Developer has a documented cost re-estimate comparing scale-to-0 vs min-instances=1, and the deploy configuration reflects the chosen setting
**Depends on**: Nothing (standalone analysis + config change)
**Requirements**: RUN-01, RUN-02, RUN-03
**Success Criteria** (what must be TRUE):
  1. A written cost breakdown exists comparing min-instances=0 and min-instances=1 for the backend Cloud Run service, covering CPU/memory always-on cost vs request-based billing
  2. If the re-estimate is acceptable, deploy-cloudrun.sh and ci-cloudrun.yml both include min-instances=1 for the backend service
  3. The final decision (chosen setting and rationale) is recorded in a reference doc for future ops work
**Plans**: 1 plan
- [x] 45-01-PLAN.md — Write docs/CLOUD-RUN-COST.md cost re-estimate (min=0 vs min=1) + record scale-to-0 decision; verify deploy files unchanged

### Phase 46: GCP Docs & Ops Recordkeeping
**Goal**: A developer following docs/CLOUD-RUN-SETUP.md can complete a fresh GCP Cloud Run setup without referencing external sources or recalling undocumented steps; the admin password rotation procedure is captured for repeatability
**Depends on**: Nothing (pure documentation work)
**Requirements**: DOCS-01, DOCS-02, DOCS-03, DOCS-04, DOCS-05, OPS-06
**Success Criteria** (what must be TRUE):
  1. docs/CLOUD-RUN-SETUP.md exists as a standalone file parallel to docs/RAILWAY-SETUP.md; backend/README.md links to it rather than embedding the runbook
  2. The setup doc includes all initial gcloud auth and config commands (auth login, application-default login, set-quota-project, config set project) in the correct order
  3. The doc includes the Cloud SQL password rotation procedure with exact commands (openssl rand + gcloud sql users set-password)
  4. The doc includes the gcloud auth configure-docker step required before running deploy-cloudrun.sh
  5. The CREATE DATABASE instruction reflects the actual mechanism used (manual gcloud sql databases create or Flyway-managed) and is verified against live Cloud SQL behavior
  6. The admin (manager) password rotation procedure for Cloud Run is recorded with exact steps so it can be repeated without guesswork
**Plans**: 1 plan
- [x] 46-01-PLAN.md — Write docs/CLOUD-RUN-SETUP.md standalone runbook (corrected gcloud-sql DB creation, auth/config order, configure-docker, both password rotations, cost cross-link) + replace backend/README.md GCP section with one-line pointer

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1 — Foundation | 6/6 | ✓ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | 9/9 | ✓ Complete | 2026-03-05 |
| 3 — Stats & Standings | 8/8 | ✓ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | 3/3 | ✓ Complete | 2026-03-08 |
| 5 — Player Views | 5/5 | ✓ Complete | 2026-03-13 |
| 6 — Stats Enhancements | 3/3 | ✓ Complete | 2026-03-14 |
| 7 — Cup Round UX | 2/2 | ✓ Complete | 2026-03-16 |
| 8 — Import History | 2/2 | ✓ Complete | 2026-03-16 |
| 9 — Backend Connection Pool Fix | 1/1 | ✓ Complete | 2026-03-22 |
| 10 — Frontend Display Fixes | 2/2 | ✓ Complete | 2026-03-24 |
| 11 — CSV Import Accuracy | 1/1 | ✓ Complete | 2026-03-22 |
| 12 — CSV Starter/Sub Detection | 2/2 | ✓ Complete | 2026-03-25 |
| 13 — Cup Round Capacity | 4/4 | ✓ Complete | 2026-03-25 |
| 14 — Backend & Config | 1/1 | ✓ Complete | 2026-03-26 |
| 15 — Frontend UX Polish | 2/2 | ✓ Complete | 2026-03-26 |
| 16 — CSV Import Guest & Skip Fix | 2/2 | ✓ Complete | 2026-03-26 |
| 17 — MatchEventTable Guest Save Fix | 1/1 | ✓ Complete | 2026-03-27 |
| 999.1 — Cup Bracket Score Input UI | 1/1 | ✓ Complete | 2026-03-27 |
| 18 — Manager Authentication | 2/2 | ✓ Complete | 2026-03-29 |
| 19 — Unified Player Detail & Top Performers | 2/2 | ✓ Complete | 2026-03-31 |
| 20 — Trading Card View | 2/2 | ✓ Complete | 2026-04-02 |
| 21 — Docker Containers | 2/2 | ✓ Complete | 2026-04-04 |
| 22 — Production Configuration | 2/2 | ✓ Complete | 2026-04-05 |
| 23 — CI/CD Pipeline | 2/2 | ✓ Complete | 2026-04-07 |
| 24 — CI & Bracket Quick Fixes | 2/2 | ✓ Complete | 2026-04-12 |
| 25 — Top Performers Ties | 1/1 | ✓ Complete | 2026-04-13 |
| 26 — Match View UX Refactor | 2/2 | ✓ Complete | 2026-04-15 |
| 27 — R2 Photo Storage | 3/3 | ✓ Complete | 2026-04-17 |
| 28 — Session Auth in Prod | 1/1 | ✓ Complete | 2026-04-18 |
| 29 — Player UI Visual Redesign | 2/2 | ✓ Complete | 2026-04-21 |
| 30 — Mobile Navigation | 2/2 | ✓ Complete | 2026-04-25 |
| 31 — Mobile Layout Fixes | 1/1 | ✓ Complete | 2026-04-26 |
| 32 — Cards Grid Page | 2/2 | ✓ Complete | 2026-04-27 |
| 33 — Cards Page Sticky Fix | 1/1 | ✓ Complete | 2026-05-03 |
| 34 — Trading Card Sizing | 1/1 | ✓ Complete | 2026-05-04 |
| 35 — PlayerTradingCard Bug Fixes | 1/1 | ✓ Complete | 2026-05-17 |
| 36 — GCP Bootstrap | 2/2 | ✓ Complete | 2026-05-21 |
| 37 — Cloud Run Deployment | 3/3 | ✓ Complete | 2026-05-28 |
| 38 — Custom Domains & CI/CD | 2/2 | ✓ Complete | 2026-06-01 |
| 39 — Developer Documentation | 4/4 | ✓ Complete | 2026-06-07 |
| 40 — Card Design Exploration | 1/1 | ✓ Complete | 2026-06-07 |
| 41 — Card React Implementation | 1/1 | ✓ Complete | 2026-06-08 |
| 42 — DB Data Migration | 2/2 | ✓ Complete | 2026-06-12 |
| 43 — CSV Cleanup | 1/1 | ✓ Complete | 2026-06-12 |
| 44 — Multi-Select Filters | 4/4 | Complete    | 2026-06-15 |
| 45 — Cloud Run Cost & Config | 1/1 | Complete    | 2026-06-16 |
| 46 — GCP Docs & Ops Recordkeeping | 1/1 | Complete    | 2026-06-17 |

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
*v2.6 archived: 2026-06-08*
*v2.7 archived: 2026-06-12*
*v2.8 roadmap created: 2026-06-13*
