# Roadmap: Futbold

**Updated:** 2026-06-17

---

## Milestones

- â **v0.1 Roster Management** â Phase 1 (shipped 2026-03-02)
- â **v1.0 Full Product** â Phases 2â4 (shipped 2026-03-08)
- â **v1.1 Player Views** â Phase 5 (shipped 2026-03-13)
- â **v1.2 Polish & Enhancements** â Phases 6â8 (shipped 2026-03-19)
- â **v1.3 Fixes & Improvements** â Phases 9â11 (shipped 2026-03-22)
- â **v1.4 Fixes & Tweaks** â Phases 12â13 (shipped 2026-03-25)
- â **v1.5 UX Polish & Fixes** â Phases 14â17 + 999.1 (shipped 2026-03-27)
- â **v1.6 Auth & Stats** â Phases 18â20 (shipped 2026-04-02)
- â **v2.0 Production Deployment** â Phases 21â23 (shipped 2026-04-11)
- â **v2.1 Fixes & Polish** â Phases 24â26 (shipped 2026-04-15)
- â **v2.2 UX & Prod Fixes** â Phases 27â29 (shipped 2026-04-21)
- â **v2.3 Mobile UX & Cards Grid** â Phases 30â32 (shipped 2026-04-27)
- â **v2.4 Cards UI Polish** â Phases 33â34 (shipped 2026-05-04)
- â **v2.5 Cloud Run & Bug Fixes** â Phases 35â38 (shipped 2026-06-01)
- â **v2.6 Documentation & Card Redesign** â Phases 39â41 (shipped 2026-06-08)
- â **v2.7 Ops Tooling** â Phases 42â43 (shipped 2026-06-12)
- â **v2.8 Filters & Cloud Ops Cleanup** â Phases 44â46 (shipped 2026-06-17)
- ð **v2.9 Ops Docs & Local DB Migration** â Phases 47â49 (active)

---

## Phases

<details>
<summary>â v0.1 Roster Management (Phase 1) â SHIPPED 2026-03-02</summary>

- [x] Phase 1: Foundation â 6/6 plans â completed 2026-03-02

**Goal:** Manager can build and maintain the roster that everything else depends on.
**Requirements shipped:** ROST-01, ROST-02, ROST-03, ROST-04

See `.planning/milestones/v0.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.0 Full Product (Phases 2â4) â SHIPPED 2026-03-08</summary>

- [x] Phase 2: Tournament & Match Structure â 9/9 plans â completed 2026-03-05
- [x] Phase 3: Stats & Standings â 8/8 plans â completed 2026-03-07
- [x] Phase 4: CSV Import Pipeline â 3/3 plans â completed 2026-03-08

**Goal:** Manager can organize the season, track player performance, and import stats from SubTime CSV exports.
**Requirements shipped:** TOUR-01, TOUR-02, TOUR-03, MTCH-01, MTCH-02, MTCH-03, MTCH-04, STAT-01, STAT-02, STAT-03, STAT-04, IMPT-01, IMPT-02, IMPT-03

See `.planning/milestones/v1.0-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.1 Player Views (Phase 5) â SHIPPED 2026-03-13</summary>

- [x] Phase 5: Player Views â 5/5 plans â completed 2026-03-13

**Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.
**Requirements shipped:** PLAY-01, PLAY-02, PLAY-03

See `.planning/milestones/v1.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.2 Polish & Enhancements (Phases 6â8) â SHIPPED 2026-03-19</summary>

- [x] Phase 6: Stats Enhancements â 3/3 plans â completed 2026-03-14
- [x] Phase 7: Cup Round UX â 2/2 plans â completed 2026-03-16
- [x] Phase 8: Import History â 2/2 plans â completed 2026-03-16

**Goal:** Improve the stats experience, standardize cup round UX, add team branding to the nav, and add an import history log.
**Requirements shipped:** NAV-01, TOUR-04, STAT-05, STAT-06, STAT-07, STAT-08, UX-01, TOUR-05, IMPT-04

See `.planning/milestones/v1.2-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.3 Fixes & Improvements (Phases 9â11) â SHIPPED 2026-03-22</summary>

- [x] Phase 9: Backend Connection Pool Fix â 1/1 plans â completed 2026-03-22
- [x] Phase 10: Frontend Display Fixes â 2/2 plans â completed 2026-03-24
- [x] Phase 11: CSV Import Accuracy â 1/1 plans â completed 2026-03-22

**Goal:** Eliminate a backend stability warning, fix display bugs in cup bracket and standings, and sharpen CSV import accuracy.
**Requirements shipped:** BACK-01, ROST-06, CUP-01, STND-01, STAT-09, IMPT-05, IMPT-06, IMPT-07

See `.planning/milestones/v1.3-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.4 Fixes & Tweaks (Phases 12â13) â SHIPPED 2026-03-25</summary>

- [x] Phase 12: CSV Starter/Sub Detection â 2/2 plans â completed 2026-03-25
- [x] Phase 13: Cup Round Capacity â 4/4 plans â completed 2026-03-25

**Goal:** Fix starter/sub detection in CSV import and close two cup round UX gaps (3rd Place round, capacity enforcement).
**Requirements shipped:** IMPT-08, CUP-02, CUP-03, CUP-04

See `.planning/milestones/v1.4-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.5 UX Polish & Fixes (Phases 14â17 + 999.1) â SHIPPED 2026-03-27</summary>

- [x] Phase 14: Backend & Config â 1/1 plans â completed 2026-03-26
- [x] Phase 15: Frontend UX Polish â 2/2 plans â completed 2026-03-26
- [x] Phase 16: CSV Import Guest & Skip Fix â 2/2 plans â completed 2026-03-26
- [x] Phase 17: MatchEventTable Guest Save Fix â 1/1 plans â completed 2026-03-27
- [x] Phase 999.1: Cup Bracket Additional Matches Score Input UI â 1/1 plans â completed 2026-03-27

**Goal:** Close a persistent backend warning, fix several UX friction points, improve CSV import for guest players, and add score input for additional cup bracket matches.
**Requirements shipped:** BACK-02, DEV-01, CUP-05, UX-02, UX-03, IMPT-09, IMPT-10

See `.planning/milestones/v1.5-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v1.6 Auth & Stats (Phases 18â20) â SHIPPED 2026-04-02</summary>

- [x] Phase 18: Manager Authentication â 2/2 plans â completed 2026-03-29
- [x] Phase 19: Unified Player Detail & Top Performers â 2/2 plans â completed 2026-03-31
- [x] Phase 20: Trading Card View â 2/2 plans â completed 2026-04-02

**Goal:** Lock down manager access with username + password login and surface richer per-player stats throughout the app.
**Requirements shipped:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, STAT-10, CARD-01, CARD-02, CARD-03, CARD-04, CARD-05, CARD-06, CARD-07

See `.planning/milestones/v1.6-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.0 Production Deployment (Phases 21â23) â SHIPPED 2026-04-11</summary>

- [x] Phase 21: Docker Containers â 2/2 plans â completed 2026-04-04
- [x] Phase 22: Production Configuration â 2/2 plans â completed 2026-04-05
- [x] Phase 23: CI/CD Pipeline â 2/2 plans â completed 2026-04-07

**Goal:** Deploy Futbold to Railway with frontend on a custom domain, backend on a custom api.* domain, and a GitHub Actions CI/CD pipeline that runs all tests before deploying.
**Requirements shipped:** CONT-01, CONT-02, CONT-03, CONF-01, CONF-02, CONF-03, TEST-01, PIPE-01, PIPE-02, PIPE-03

See `.planning/milestones/v2.0-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.1 Fixes & Polish (Phases 24â26) â SHIPPED 2026-04-15</summary>

- [x] Phase 24: CI & Bracket Quick Fixes â 2/2 plans â completed 2026-04-12
- [x] Phase 25: Top Performers Ties â 1/1 plans â completed 2026-04-13
- [x] Phase 26: Match View UX Refactor â 2/2 plans â completed 2026-04-15

**Goal:** Fix post-launch issues and polish key UX rough edges in the live app.
**Requirements shipped:** CI-01, BUG-01, PERF-01, MATCH-01, MATCH-02, MATCH-03

See `.planning/milestones/v2.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.2 UX & Prod Fixes (Phases 27â29) â SHIPPED 2026-04-21</summary>

- [x] Phase 27: R2 Photo Storage â 3/3 plans â completed 2026-04-17
- [x] Phase 28: Session Auth in Prod â 1/1 plans â completed 2026-04-18
- [x] Phase 29: Player UI Visual Redesign â 2/2 plans â completed 2026-04-21

**Goal:** Fix two production-only bugs (photo persistence, session auth behind Railway proxy) and redesign the player-facing UI with progress bars and a richer trading card.
**Requirements shipped:** PHOTO-01, PHOTO-02, BUG-02, UX-04, CARD-08

See `.planning/milestones/v2.2-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.3 Mobile UX & Cards Grid (Phases 30â32) â SHIPPED 2026-04-27</summary>

- [x] Phase 30: Mobile Navigation â 2/2 plans â completed 2026-04-25
- [x] Phase 31: Mobile Layout Fixes â 1/1 plan â completed 2026-04-26
- [x] Phase 32: Cards Grid Page â 2/2 plans â completed 2026-04-27

**Goal:** Make the app usable on mobile phones and add a manager-facing squad cards grid page.
**Requirements shipped:** MOB-01, MOB-02, MOB-03, MOB-04, MOB-05, MOB-06, MOB-07, MOB-08, GRID-01, GRID-02, GRID-03

See `.planning/milestones/v2.3-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.4 Cards UI Polish (Phases 33â34) â SHIPPED 2026-05-04</summary>

- [x] Phase 33: Cards Page Sticky Fix â 1/1 plans â completed 2026-05-03
- [x] Phase 34: Trading Card Sizing â 1/1 plans â completed 2026-05-04

**Goal:** Fix the /cards page sticky filter bar scroll behavior and improve the trading card visual sizing.
**Requirements shipped:** CARDS-01, CARD-09, CARD-10

See `.planning/milestones/v2.4-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.5 Cloud Run & Bug Fixes (Phases 35â38) â SHIPPED 2026-06-01</summary>

- [x] Phase 35: PlayerTradingCard Bug Fixes â 1/1 plans â completed 2026-05-17
- [x] Phase 36: GCP Bootstrap â 2/2 plans â completed 2026-05-21
- [x] Phase 37: Cloud Run Deployment â 3/3 plans â completed 2026-05-28
- [x] Phase 38: Custom Domains & CI/CD â 2/2 plans â completed 2026-06-01

**Goal:** Fix 3 pending PlayerTradingCard bugs and establish Google Cloud Run as a fully operational alternative production deployment â full stack (backend + frontend + Cloud SQL), with custom domains and a manual GitHub Actions deploy workflow.
**Requirements shipped:** BUG-03, BUG-04, BUG-05, GCR-01, GCR-02, GCR-03, GCR-04, GCR-05, GCR-06

See `.planning/milestones/v2.5-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.6 Documentation & Card Redesign (Phases 39â41) â SHIPPED 2026-06-08</summary>

- [x] Phase 39: Developer Documentation â 4/4 plans â completed 2026-06-07
- [x] Phase 40: Card Design Exploration â 1/1 plans â completed 2026-06-07
- [x] Phase 41: Card React Implementation â 1/1 plans â completed 2026-06-08

**Goal:** Developer onboarding docs (root/frontend/backend READMEs, env var tables, GCP Cloud Run runbook) + PlayerTradingCard visual redesign (platinum palette, VITE_CARD_TEMPLATE_URL background, frosted-glass stats panel).
**Requirements shipped:** DOC-01â08, CARD-11â15

See `.planning/milestones/v2.6-ROADMAP.md` for full phase details.

</details>

<details>
<summary>â v2.7 Ops Tooling (Phases 42â43) â SHIPPED 2026-06-12</summary>

- [x] Phase 42: DB Data Migration â 2/2 plans â completed 2026-06-12
- [x] Phase 43: CSV Cleanup â 1/1 plans â completed 2026-06-12

**Goal:** Shell scripts for Railway â Cloud SQL data migration and Google Sheets CSV normalization so existing importer processes exports without errors.
**Requirements shipped:** OPS-01, OPS-02, OPS-03, OPS-04, OPS-05

See `.planning/milestones/v2.7-phases/` for full phase details.

</details>

---

<details>
<summary>â v2.8 Filters & Cloud Ops Cleanup (Phases 44â46) â SHIPPED 2026-06-17</summary>

- [x] Phase 44: Multi-Select Filters â 4/4 plans â completed 2026-06-15
- [x] Phase 45: Cloud Run Cost & Config â 1/1 plans â completed 2026-06-16
- [x] Phase 46: GCP Docs & Ops Recordkeeping â 1/1 plans â completed 2026-06-17

**Goal:** Multi-select filtering with combined totals across stats/cards, a Cloud Run cost re-estimate (scale-to-zero retained), and a complete standalone GCP setup runbook.
**Requirements shipped:** FILT-01â06, RUN-01â03, DOCS-01â05, OPS-06

See `.planning/milestones/v2.8-phases/` for full phase details and `.planning/milestones/v2.8-ROADMAP.md` for the archived roadmap.

</details>

**ð v2.9 Ops Docs & Local DB Migration (Phases 47â49) â ACTIVE**

- [x] **Phase 47: Cloud Run Cost â Scenario D & Experiment Appendix** â Add Scenario D (min-instances=1 + --cpu-throttling) and the temporary always-warm experiment appendix to docs/CLOUD-RUN-COST.md
- [x] **Phase 48: Railway â Local Postgres Migration** â Add a local import script path and a Railway â local Postgres section in docs/DB-MIGRATION.md (completed 2026-06-18)
- [x] **Phase 49: Default Date-Descending Table Sort** â Set default descending sort by date on the /matches and /tournaments tables (MatchTable.tsx, TournamentTable.tsx) (completed 2026-06-19)


## Phase Details

### Phase 47: Cloud Run Cost â Scenario D & Experiment Appendix
**Goal**: A reader can understand the warm-but-throttled Cloud Run option (Scenario D) and follow steps to run a temporary always-warm experiment from the GCP Console
**Depends on**: Nothing (extends existing docs/CLOUD-RUN-COST.md)
**Requirements**: RUN-04, RUN-05
**Success Criteria** (what must be TRUE):
  1. A reader can find a Scenario D section in docs/CLOUD-RUN-COST.md that explains the min-instances=1 + --cpu-throttling billing mechanism (CPU throttled between requests, reduced idle rate, no JVM cold start), gives a cost estimate, and contrasts it with Scenarios A and B
  2. A reader can see a clearly-marked placeholder in Scenario D for the measured live cost from a real experiment
  3. A reader can follow a "Temporary always-warm experiment" appendix in docs/CLOUD-RUN-COST.md listing GCP Console steps to enable min-instances=1 and the CPU-allocation toggle on the backend service, where to read the cost in Billing, and how to revert
  4. The appendix clearly states that a redeploy from scripts/deploy-cloudrun.sh or ci-cloudrun.yml reverts the change (deploy files remain scale-to-zero)
**Plans**: 1 plan
- [x] 47-01-PLAN.md — Add Scenario D (min-instances=1 + --cpu-throttling) and the temporary always-warm experiment appendix to docs/CLOUD-RUN-COST.md

### Phase 48: Railway â Local Postgres Migration
**Goal**: A manager can import a Railway data export into a local Postgres database without the Cloud SQL proxy, and can find the procedure documented in docs/DB-MIGRATION.md
**Depends on**: Nothing (reuses scripts/db-export.sh as-is; parallel to Phase 47)
**Requirements**: OPS-07, OPS-08
**Success Criteria** (what must be TRUE):
  1. Running scripts/db-export.sh (with RAILWAY_DATABASE_URL set) produces a railway-export-YYYYMMDD.sql file identical in format to the Cloud SQL path
  2. A manager can import that export into a local Postgres database using a new script or command that targets a local database URL, with the same TRUNCATE-and-reload behavior as scripts/db-import.sh
  3. The import is idempotent: running it twice on the same .sql file produces the same end state
  4. A reader can find a "Railway â local Postgres" section in docs/DB-MIGRATION.md covering prerequisites (pg_dump/psql in PATH, local Postgres running), the export step (shared with Cloud SQL path), the local import command, and troubleshooting
**Plans**: 1 plan
- [x] 48-01-PLAN.md — Rename db-import.sh to db-import-cloudsql.sh, add db-import-local.sh, and rewrite docs/DB-MIGRATION.md for both Cloud SQL + local Postgres paths

### Phase 49: Default Date-Descending Table Sort
**Goal**: Users see the most recent matches and tournaments at the top of their respective tables on first load, without having to click to sort
**Depends on**: Nothing (frontend-only; no backend changes)
**Requirements**: UX-05, UX-06
**Success Criteria** (what must be TRUE):
  1. On first load of /matches, the most recent match by date is the top row in MatchTable â no user interaction required
  2. On first load of /tournaments, the most recent tournament by start date is the top row in TournamentTable â no user interaction required
  3. The user can still click a column header to re-sort the table in any direction (sort remains fully user-toggleable)
  4. Frontend lint, unit test suite, and build all pass (`cd frontend && npm run lint && npm run test && npm run build`)
**Plans**: 1 plan
- [x] 49-01-PLAN.md — clickable sort headers on both tables + startDate desc default + default-sort unit tests
**UI hint**: yes

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1 â Foundation | 6/6 | â Complete | 2026-03-02 |
| 2 â Tournament & Match Structure | 9/9 | â Complete | 2026-03-05 |
| 3 â Stats & Standings | 8/8 | â Complete | 2026-03-07 |
| 4 â CSV Import Pipeline | 3/3 | â Complete | 2026-03-08 |
| 5 â Player Views | 5/5 | â Complete | 2026-03-13 |
| 6 â Stats Enhancements | 3/3 | â Complete | 2026-03-14 |
| 7 â Cup Round UX | 2/2 | â Complete | 2026-03-16 |
| 8 â Import History | 2/2 | â Complete | 2026-03-16 |
| 9 â Backend Connection Pool Fix | 1/1 | â Complete | 2026-03-22 |
| 10 â Frontend Display Fixes | 2/2 | â Complete | 2026-03-24 |
| 11 â CSV Import Accuracy | 1/1 | â Complete | 2026-03-22 |
| 12 â CSV Starter/Sub Detection | 2/2 | â Complete | 2026-03-25 |
| 13 â Cup Round Capacity | 4/4 | â Complete | 2026-03-25 |
| 14 â Backend & Config | 1/1 | â Complete | 2026-03-26 |
| 15 â Frontend UX Polish | 2/2 | â Complete | 2026-03-26 |
| 16 â CSV Import Guest & Skip Fix | 2/2 | â Complete | 2026-03-26 |
| 17 â MatchEventTable Guest Save Fix | 1/1 | â Complete | 2026-03-27 |
| 999.1 â Cup Bracket Score Input UI | 1/1 | â Complete | 2026-03-27 |
| 18 â Manager Authentication | 2/2 | â Complete | 2026-03-29 |
| 19 â Unified Player Detail & Top Performers | 2/2 | â Complete | 2026-03-31 |
| 20 â Trading Card View | 2/2 | â Complete | 2026-04-02 |
| 21 â Docker Containers | 2/2 | â Complete | 2026-04-04 |
| 22 â Production Configuration | 2/2 | â Complete | 2026-04-05 |
| 23 â CI/CD Pipeline | 2/2 | â Complete | 2026-04-07 |
| 24 â CI & Bracket Quick Fixes | 2/2 | â Complete | 2026-04-12 |
| 25 â Top Performers Ties | 1/1 | â Complete | 2026-04-13 |
| 26 â Match View UX Refactor | 2/2 | â Complete | 2026-04-15 |
| 27 â R2 Photo Storage | 3/3 | â Complete | 2026-04-17 |
| 28 â Session Auth in Prod | 1/1 | â Complete | 2026-04-18 |
| 29 â Player UI Visual Redesign | 2/2 | â Complete | 2026-04-21 |
| 30 â Mobile Navigation | 2/2 | â Complete | 2026-04-25 |
| 31 â Mobile Layout Fixes | 1/1 | â Complete | 2026-04-26 |
| 32 â Cards Grid Page | 2/2 | â Complete | 2026-04-27 |
| 33 â Cards Page Sticky Fix | 1/1 | â Complete | 2026-05-03 |
| 34 â Trading Card Sizing | 1/1 | â Complete | 2026-05-04 |
| 35 â PlayerTradingCard Bug Fixes | 1/1 | â Complete | 2026-05-17 |
| 36 â GCP Bootstrap | 2/2 | â Complete | 2026-05-21 |
| 37 â Cloud Run Deployment | 3/3 | â Complete | 2026-05-28 |
| 38 â Custom Domains & CI/CD | 2/2 | â Complete | 2026-06-01 |
| 39 â Developer Documentation | 4/4 | â Complete | 2026-06-07 |
| 40 â Card Design Exploration | 1/1 | â Complete | 2026-06-07 |
| 41 â Card React Implementation | 1/1 | â Complete | 2026-06-08 |
| 42 â DB Data Migration | 2/2 | â Complete | 2026-06-12 |
| 43 â CSV Cleanup | 1/1 | â Complete | 2026-06-12 |
| 44 â Multi-Select Filters | 4/4 | â Complete | 2026-06-15 |
| 45 â Cloud Run Cost & Config | 1/1 | â Complete | 2026-06-16 |
| 46 â GCP Docs & Ops Recordkeeping | 1/1 | â Complete | 2026-06-17 |
| 47 â Cloud Run Cost: Scenario D & Experiment Appendix | 1/1 | Complete    | 2026-06-18 |
| 48 â Railway â Local Postgres Migration | 1/1 | Complete    | 2026-06-18 |
| 49 â Default Date-Descending Table Sort | 1/1 | Complete    | 2026-06-19 |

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
*v2.8 archived: 2026-06-17*
