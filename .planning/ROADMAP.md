# Roadmap: Futbold

**Updated:** 2026-07-18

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
- ✅ **v2.8 Filters & Cloud Ops Cleanup** — Phases 44–46 (shipped 2026-06-17)
- ✅ **v2.9 Ops Docs & Local DB Migration** — Phases 47–49 (shipped 2026-06-19)
- ✅ **v3.0 Viewer Access & Cup Penalties** — Phases 50–52 (shipped 2026-06-23)
- ✅ **v3.1 Deployment Doc Fixes** — Phases 53–54 (shipped 2026-06-25)
- ✅ **v3.2 Frontend Fixes — Auth Redirect & Penalty Display** — Phase 55 (shipped 2026-06-27)
- ✅ **v3.3 Player View Fixes & Polish** — Phases 56–58 (shipped 2026-07-01)
- ✅ **v3.4 Tech Debt & Sharing Explorations** — Phases 59–62 (shipped 2026-07-05)
- ✅ **v3.5 Cloud Cost Finalize & Tournament Polish** — Phases 63–65 (shipped 2026-07-12)
- ✅ **v3.6 Cloud-Primary Transition & Architecture Docs** — Phases 66–69 (shipped 2026-07-16)
- 🚧 **v4.0 Product Redesign — Roster, Positions & Match View** — Phases 70–74 (in progress)

---

## Phases

### 🚧 v4.0 Product Redesign — Roster, Positions & Match View (Phases 70–74) — IN PROGRESS

**Milestone Goal:** Return to product/UI work after three ops milestones — redesign the roster and match-view experiences, rework position labels to reflect real on-pitch data, and support the team's 7v7 → 9v9 transition. Phase numbering continues from 69 (does not reset).

- [x] **Phase 70: Position Model** — Centralize the position vocabulary, add LWB/RWB + `tournaments.squad_size` (V13), and derive/display preferred-vs-actual position on the roster and player detail page — 5 plans ✓ 2026-07-19
- [x] **Phase 71: Roster Redesign** — Sketch-first visual + structural redesign of `/players`, preserving table behaviors and surfacing Phase 70's position info without merging into `/cards` — 3 plans ✓ 2026-07-22
- [x] **Phase 72: Match-View Redesign** — Extract a centered-score `MatchScoreboard` component, relocate (not remove) match status, keep Squad/Events/Stats untouched and the header mobile-responsive — 2 plans ✓ 2026-07-25
- [x] **Phase 73: README Screenshot Refresh** — Recapture all README screenshots against fully synthetic data (fixing a real PII leak), including an anonymous card in the newest design
- [x] **Phase 74: DB-Migration Ephemeral-Postgres Test** — Bash integration tests against an ephemeral `postgres:16` on a distinct port, wired into CI (independent track — carried forward from v3.6) — 5 plans ✓ 2026-07-26

**Requirements:** POS-01, POS-02, POS-03, POS-04, POS-05, POS-06, ROST-07, ROST-08, ROST-09, MATCH-04, MATCH-05, MATCH-06, DOC-10, DOC-11, DOC-12, TEST-02, TEST-03 (17/17 mapped)

---

## Phase Details

### Phase 70: Position Model

**Goal**: Position labels reflect real on-pitch data, the vocabulary supports 9v9 without duplication drift, and tournaments carry a squad-size format.
**Depends on**: Nothing (first v4.0 phase)
**Requirements**: POS-01, POS-02, POS-03, POS-04, POS-05, POS-06
**Success Criteria** (what must be TRUE):

  1. Every tournament records a `squad_size` (7/9/11); a V13 Flyway migration backfills every existing tournament to 7 (all history to date is 7v7).
  2. The position vocabulary includes LWB, RWB, LCB and RCB (14 codes total) defined in a single authoritative location, with a guard (test or generation step) that fails if `Position.java`, `types/player.ts`, `PlayerForm.tsx`, and `PositionBadge.tsx` ever drift out of sync.
  3. A player's actual on-pitch role is derived from `player_match_position_minutes` at read time (reusing the existing division-by-zero guard, no summing of pre-rounded percentages) and exposed for display.
  4. The roster table and the player detail page/card each show a player's preferred (manual) positions alongside their derived actual role — the roster as a compact indicator, the detail page/card as a fuller preferred-vs-actual bar breakdown (no pitch heatmap).
  5. Frontend lint + vitest + build all pass green.

**Plans**: 5 plans

  - [x] 70-01-PLAN.md — Backend vocabulary (LWB/RWB) + V13 squad_size migration & CRUD wiring
  - [x] 70-02-PLAN.md — Frontend vocabulary centralization + drift-guard test
  - [x] 70-03-PLAN.md — Tournament form Squad Size selector
  - [x] 70-04-PLAN.md — Roster actual-role derivation + Actual Role column
  - [x] 70-05-PLAN.md — Detail-page Preferred Positions element (+ PlayerInfo.positions)

**UI hint**: yes

### Phase 71: Roster Redesign

**Goal**: The roster (`/players`) is visually and structurally redesigned through an approved sketch, without regressing existing table behaviors or the position conventions Phase 70 established.
**Depends on**: Phase 70 (consumes the centralized position vocabulary and preferred-vs-actual derivation)
**Requirements**: ROST-07, ROST-08, ROST-09
**Success Criteria** (what must be TRUE):

  1. A throwaway sketch/mockup of the redesigned roster is human-approved (via the `sketch-findings-futbold` skill) before any React implementation begins.
  2. The redesigned `/players` stays table-first and distinct from `/cards` (no merge into a hybrid view).
  3. Sorting, active/inactive dimming, and jersey-number display all still work after the redesign; any card-style context uses `player.id % PALETTE.length` for avatar color, never `row.index`.
  4. The redesigned roster surfaces Phase 70's preferred-vs-actual position info without regressing the position-badge red-scale gradient or `selected` ring conventions.
  5. Frontend lint + vitest + build all pass green.

**Plans**: 3 plans

  - [x] 71-01-PLAN.md — Throwaway sketch of the redesigned roster + human-approval gate (SC-1)
  - [x] 71-02-PLAN.md — Page shell + table container restyle (maroon header accent, roomier rows, active-row tint, mobile treatment)
  - [x] 71-03-PLAN.md — Avatar + columns + badges restyle (id-seeded ringed avatars, row actions, two position columns)

**UI hint**: yes

### Phase 72: Match-View Redesign

**Goal**: The match view has a redesigned, centered scoreboard header with status relocated (not removed), and every other section keeps working.
**Depends on**: Phase 71 (sequenced after roster so the two visual-redesign passes don't collide on shared primitives)
**Requirements**: MATCH-04, MATCH-05, MATCH-06
**Success Criteria** (what must be TRUE):

  1. The match detail page renders a new `MatchScoreboard` component with the score centered and the two team names side-by-side, replacing the current in-body "Result" presentation.
  2. The match status is relocated to a secondary metadata area — still visible and functional, not removed — and every other place that reads `match.status` (squad-lock banner, penalty-reveal gating) keeps working correctly.
  3. The Squad, Events, and per-player Stats sections remain intact and fully functional below the new header.
  4. The new header is legible and usable at mobile viewport widths.
  5. Frontend lint + vitest + build all pass green.

**Plans**: 2 plans

- [x] 72-01-PLAN.md — Scoreboard sketch-first gate: throwaway HTML mockup (both orientations, W/L/D badge, no-score placeholder, muted status pill) + human approval + APPROVED-SKETCH.md contract
- [x] 72-02-PLAN.md — React build: new MatchScoreboard component + MatchDetailPage integration (read-only status pill, 2-option status Select w/ legacy CANCELLED, restyled inline controls, no-regress) + frontend gate

**UI hint**: yes

### Phase 73: README Screenshot Refresh

**Goal**: The README's screenshots reflect the shipped v4.0 redesigns and contain zero real player/team data.
**Depends on**: Phase 71, Phase 72 (hard dependency — screenshots must postdate both redesigns or the README re-stales immediately)
**Requirements**: DOC-10, DOC-11, DOC-12
**Success Criteria** (what must be TRUE):

  1. All README screenshots (roster, match view, and any others currently committed) are recaptured against the shipped v4.0 UI, replacing the stale images.
  2. Every screenshot uses fully synthetic data (invented team name, player names, fabricated stats) — no real player/team PII remains anywhere in the repo, closing the existing leak in `roster.png` and `match-view.png`.
  3. The README includes an anonymous player trading card in the newest card design, using the same fully-synthetic identity/data.

**Plans**: 3 plans

  - [x] 73-01-PLAN.md — Committed synthetic demo seed (`scripts/seed-demo.sql` + guarded `seed-demo.sh`) applied to a local `futbold_demo` database
  - [x] 73-02-PLAN.md — Recapture all four README screenshots from the demo stack at exact retina dimensions (includes the DOC-12 anonymous card)
  - [x] 73-03-PLAN.md — User pre-approval gate, PII/boundary sweep, replace-forward commit and demo-stack teardown

### Phase 74: DB-Migration Ephemeral-Postgres Test

**Goal**: The DB-migration bash scripts are integration-tested end-to-end against a safe, ephemeral database, closing the carried-forward v3.6 debt item.
**Depends on**: Nothing (independent track — touches ops scripts, not product code; schedulable anywhere in the milestone)
**Requirements**: TEST-02, TEST-03
**Success Criteria** (what must be TRUE):

  1. Bash tests in `scripts/__tests__/` exercise the real, unmodified `db-export-*.sh` / `db-import-*.sh` scripts end-to-end against an ephemeral `postgres:16` container on a distinct, non-default port, so the destructive `TRUNCATE`/import can never touch a real dev/prod database.
  2. The test drives every confirmation prompt non-interactively via stdin (no hang in non-TTY CI) and asserts on actual restored row/field data, not merely exit codes.
  3. The test is wired into the CI backend job, with an explicit check that `psql`/`pg_dump` are present on the runner PATH.

**Plans**: 5 plans

Plans:
**Wave 1**

- [x] 74-01-PLAN.md — Shared bash assert-helper library + purpose-built DB fixture (D-05, D-11, D-12)
- [x] 74-02-PLAN.md — Cloud SQL coverage-gap note in docs/DB-MIGRATION.md + test command in CLAUDE.md (D-02)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 74-03-PLAN.md — Ephemeral-Postgres harness: preflight, container lifecycle on port 55432, two Flyway-migrated DBs, marker-based target guard (D-04, D-06, D-07, D-09, D-10)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 74-04-PLAN.md — Export→import scenario with all four assertion classes: data fidelity, idempotency, guard-abort evidence, cross-DB portability (D-01, D-03)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 74-05-PLAN.md — `test-scripts` CI job in both workflows + Cloud Run deploy gate, closing gate and unmodified-scripts proof (D-08, D-13)

---

<details>
<summary>✅ v3.6 Cloud-Primary Transition & Architecture Docs (Phases 66–69) — SHIPPED 2026-07-16</summary>

- [x] **Phase 66: Deploy Repositioning** — 1/1 plans — completed 2026-07-12
- [x] **Phase 67: Reverse Data Migration (Cloud SQL → Railway)** — 1/1 plans — completed 2026-07-13
- [x] **Phase 68: Architecture Diagram Set** — 1/1 plans — completed 2026-07-15
- [x] **Phase 69: UAT Debt Closure** — 1/1 plans — completed 2026-07-15

**Goal:** Reposition Google Cloud Run as the primary deploy target (Railway maintained as a manual-only secondary), redesign the architecture docs into a three-diagram set, add a reverse Cloud SQL → Railway data-copy path, and formally close the last carried-forward UAT debt.
**Requirements shipped:** CD-01, CD-02, CD-03, OPS-09, DIAG-01, DIAG-02, DIAG-03, DEBT-01 (8/8)

See `.planning/milestones/v3.6-ROADMAP.md` for full phase details and `.planning/milestones/v3.6-MILESTONE-AUDIT.md` for the audit (passed, 8/8).

</details>

---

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

<details>
<summary>✅ v2.8 Filters & Cloud Ops Cleanup (Phases 44–46) — SHIPPED 2026-06-17</summary>

- [x] Phase 44: Multi-Select Filters — 4/4 plans — completed 2026-06-15
- [x] Phase 45: Cloud Run Cost & Config — 1/1 plans — completed 2026-06-16
- [x] Phase 46: GCP Docs & Ops Recordkeeping — 1/1 plans — completed 2026-06-17

**Goal:** Multi-select filtering with combined totals across stats/cards, a Cloud Run cost re-estimate (scale-to-zero retained), and a complete standalone GCP setup runbook.
**Requirements shipped:** FILT-01–06, RUN-01–03, DOCS-01–05, OPS-06

See `.planning/milestones/v2.8-phases/` for full phase details and `.planning/milestones/v2.8-ROADMAP.md` for the archived roadmap.

</details>

<details>
<summary>✅ v2.9 Ops Docs & Local DB Migration (Phases 47–49) — SHIPPED 2026-06-19</summary>

- [x] Phase 47: Cloud Run Cost — Scenario D & Experiment Appendix — 1/1 plans — completed 2026-06-18
- [x] Phase 48: Railway → Local Postgres Migration — 1/1 plans — completed 2026-06-18
- [x] Phase 49: Default Date-Descending Table Sort — 1/1 plans — completed 2026-06-19

**Goal:** Cloud Run warm-but-throttled cost docs (Scenario D + live-experiment appendix), a Railway → local Postgres import path, and default date-descending sort on the /matches and /tournaments tables.
**Requirements shipped:** RUN-04, RUN-05, OPS-07, OPS-08, UX-05, UX-06

See `.planning/milestones/v2.9-phases/` for full phase details and `.planning/milestones/v2.9-ROADMAP.md` for the archived roadmap.

</details>

---

<details>
<summary>✅ v3.0 Viewer Access & Cup Penalties (Phases 50–52) — SHIPPED 2026-06-23</summary>

- [x] Phase 50: Viewer Role — 2/2 plans — completed 2026-06-22
- [x] Phase 51: Cup Penalty Shootouts — 6/6 plans — completed 2026-06-23
- [x] Phase 52: Full-Roster Cards & Direct Player Route — 3/3 plans — completed 2026-06-23

**Goal:** Open the app to a read-only viewer, decide cup knockout ties by penalty shootout, and make /cards represent the full active roster with direct access to any player's card.
**Requirements shipped:** VIEW-01, VIEW-02, VIEW-03, VIEW-04, VIEW-05, CUP-01, CUP-02, CUP-03, CUP-04, CARD-01, CARD-02, CARD-03, CARD-04, CARD-05

See `.planning/milestones/v3.0-phases/` for full phase details and `.planning/milestones/v3.0-ROADMAP.md` for the archived roadmap.

</details>

---

<details>
<summary>✅ v3.1 Deployment Doc Fixes (Phases 53–54) — SHIPPED 2026-06-25</summary>

- [x] **Phase 53: Viewer Account Documentation & Pipeline Wiring** — Document opt-in viewer env vars across all deployment surfaces and wire them into the Cloud Run deploy pipeline (completed 2026-06-25)
- [x] **Phase 54: Cloud Run Cost Doc Corrections** — Fix scenario ordering and GCP Console step accuracy in docs/CLOUD-RUN-COST.md (completed 2026-06-25)

See `.planning/milestones/v3.1-phases/` for full phase details and `.planning/milestones/v3.1-ROADMAP.md` for the archived roadmap.

</details>

---

<details>
<summary>✅ v3.2 Frontend Fixes — Auth Redirect & Penalty Display (Phase 55) — SHIPPED 2026-06-27</summary>

- [x] Phase 55: Frontend Defect Fixes — Auth Redirect & Penalty Display — 2/2 plans — completed 2026-06-27

**Goal:** An expired or absent session bounces the user to login from any protected screen without a manual refresh, and the tournament detail matches table shows penalty scores in the same notation as the /matches table.
**Requirements shipped:** AUTH-05, CUP-06

See `.planning/milestones/v3.2-phases/` for full phase details and `.planning/milestones/v3.2-ROADMAP.md` for the archived roadmap.

</details>

---

<details>
<summary>✅ v3.3 Player View Fixes & Polish (Phases 56–58) — SHIPPED 2026-07-01</summary>

- [x] **Phase 56: Token Card-View Auth Fix** — Token viewers can use the trading card's filter dropdowns without a login bounce — 3/3 plans — completed 2026-06-29
- [x] **Phase 57: Player View UX & Penalty Notation** — Explicit labeled Stats/Card toggle defaults to Card; Match History on its own control; MatchHistoryTab shows penalty scores — 1/1 plans — completed 2026-06-30
- [x] **Phase 58: Table A11Y & Null-Date Sort** — Sortable headers are keyboard-operable with aria-sort; null-date rows sort deterministically last — 3/3 plans — completed 2026-06-30

**Goal:** The token-viewer player experience — token-scoped card filters without a login bounce, a Card-first labeled view toggle with consistent penalty notation, and keyboard-accessible / null-date-safe sortable tables app-wide.
**Requirements shipped:** AUTH-06, AUTH-07, UX-07, CUP-07, A11Y-01, SORT-01

See `.planning/milestones/v3.3-ROADMAP.md` for full phase details and `.planning/milestones/v3.3-MILESTONE-AUDIT.md` for the audit (passed, 6/6).

</details>

<details>
<summary>✅ v3.4 Tech Debt & Sharing Explorations (Phases 59–62) — SHIPPED 2026-07-05</summary>

- [x] Phase 59: CSV Import Hardening — 1/1 plans — completed 2026-07-02
- [x] Phase 60: Centralize Frontend Query Keys — 7/7 plans — completed 2026-07-02
- [x] Phase 61: Card Image Export — 4/4 plans — completed 2026-07-05
- [x] Phase 62: Shareable QR Code — 2/2 plans — completed 2026-07-05

**Goal:** Pay down CSV/query-key tech debt and ship two client-side player-sharing features (card image export + shareable QR of the player link).
**Requirements shipped:** IMPT-11, IMPT-12, DX-01, SHARE-01, SHARE-02

See `.planning/milestones/v3.4-ROADMAP.md` for full phase details.

</details>

---

<details>
<summary>✅ v3.5 Cloud Cost Finalize & Tournament Polish (Phases 63–65) — SHIPPED 2026-07-12</summary>

**Milestone Goal:** Close out the two parked cloud/docs items — collapse the runbook indirection and finish the always-warm cost measurement — and reorder league tournament pages to lead with standings.

- [x] Phase 63: League Standings-First Reorder — 1/1 plans — completed 2026-07-08
- [x] Phase 64: Runbook Indirection Collapse — 1/1 plans — completed 2026-07-08
- [x] Phase 65: Always-Warm Cost Measurement — 1/1 plans — completed 2026-07-12

**Requirements shipped:** UX-08, DOC-09, RUN-04

**Scope note:** RUN-04 shipped with an approved deviation — the measured always-warm cost was negligible (~$0/mo free-tier-absorbed; ~$2–3/mo steady-state), so the backend was **kept warm** (`min-instances=1`, Scenario D) instead of reverting, and both deploy files were updated. See `milestones/v3.5-REQUIREMENTS.md` (Scope Deviation) and `milestones/v3.5-MILESTONE-AUDIT.md`.

See `.planning/milestones/v3.5-ROADMAP.md` for full phase details.

</details>

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1 — Foundation | 6/6 | ✅ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | 9/9 | ✅ Complete | 2026-03-05 |
| 3 — Stats & Standings | 8/8 | ✅ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | 3/3 | ✅ Complete | 2026-03-08 |
| 5 — Player Views | 5/5 | ✅ Complete | 2026-03-13 |
| 6 — Stats Enhancements | 3/3 | ✅ Complete | 2026-03-14 |
| 7 — Cup Round UX | 2/2 | ✅ Complete | 2026-03-16 |
| 8 — Import History | 2/2 | ✅ Complete | 2026-03-16 |
| 9 — Backend Connection Pool Fix | 1/1 | ✅ Complete | 2026-03-22 |
| 10 — Frontend Display Fixes | 2/2 | ✅ Complete | 2026-03-24 |
| 11 — CSV Import Accuracy | 1/1 | ✅ Complete | 2026-03-22 |
| 12 — CSV Starter/Sub Detection | 2/2 | ✅ Complete | 2026-03-25 |
| 13 — Cup Round Capacity | 4/4 | ✅ Complete | 2026-03-25 |
| 14 — Backend & Config | 1/1 | ✅ Complete | 2026-03-26 |
| 15 — Frontend UX Polish | 2/2 | ✅ Complete | 2026-03-26 |
| 16 — CSV Import Guest & Skip Fix | 2/2 | ✅ Complete | 2026-03-26 |
| 17 — MatchEventTable Guest Save Fix | 1/1 | ✅ Complete | 2026-03-27 |
| 999.1 — Cup Bracket Score Input UI | 1/1 | ✅ Complete | 2026-03-27 |
| 18 — Manager Authentication | 2/2 | ✅ Complete | 2026-03-29 |
| 19 — Unified Player Detail & Top Performers | 2/2 | ✅ Complete | 2026-03-31 |
| 20 — Trading Card View | 2/2 | ✅ Complete | 2026-04-02 |
| 21 — Docker Containers | 2/2 | ✅ Complete | 2026-04-04 |
| 22 — Production Configuration | 2/2 | ✅ Complete | 2026-04-05 |
| 23 — CI/CD Pipeline | 2/2 | ✅ Complete | 2026-04-07 |
| 24 — CI & Bracket Quick Fixes | 2/2 | ✅ Complete | 2026-04-12 |
| 25 — Top Performers Ties | 1/1 | ✅ Complete | 2026-04-13 |
| 26 — Match View UX Refactor | 2/2 | ✅ Complete | 2026-04-15 |
| 27 — R2 Photo Storage | 3/3 | ✅ Complete | 2026-04-17 |
| 28 — Session Auth in Prod | 1/1 | ✅ Complete | 2026-04-18 |
| 29 — Player UI Visual Redesign | 2/2 | ✅ Complete | 2026-04-21 |
| 30 — Mobile Navigation | 2/2 | ✅ Complete | 2026-04-25 |
| 31 — Mobile Layout Fixes | 1/1 | ✅ Complete | 2026-04-26 |
| 32 — Cards Grid Page | 2/2 | ✅ Complete | 2026-04-27 |
| 33 — Cards Page Sticky Fix | 1/1 | ✅ Complete | 2026-05-03 |
| 34 — Trading Card Sizing | 1/1 | ✅ Complete | 2026-05-04 |
| 35 — PlayerTradingCard Bug Fixes | 1/1 | ✅ Complete | 2026-05-17 |
| 36 — GCP Bootstrap | 2/2 | ✅ Complete | 2026-05-21 |
| 37 — Cloud Run Deployment | 3/3 | ✅ Complete | 2026-05-28 |
| 38 — Custom Domains & CI/CD | 2/2 | ✅ Complete | 2026-06-01 |
| 39 — Developer Documentation | 4/4 | ✅ Complete | 2026-06-07 |
| 40 — Card Design Exploration | 1/1 | ✅ Complete | 2026-06-07 |
| 41 — Card React Implementation | 1/1 | ✅ Complete | 2026-06-08 |
| 42 — DB Data Migration | 2/2 | ✅ Complete | 2026-06-12 |
| 43 — CSV Cleanup | 1/1 | ✅ Complete | 2026-06-12 |
| 44 — Multi-Select Filters | 4/4 | ✅ Complete | 2026-06-15 |
| 45 — Cloud Run Cost & Config | 1/1 | ✅ Complete | 2026-06-16 |
| 46 — GCP Docs & Ops Recordkeeping | 1/1 | ✅ Complete | 2026-06-17 |
| 47 — Cloud Run Cost: Scenario D & Experiment Appendix | 1/1 | ✅ Complete | 2026-06-18 |
| 48 — Railway → Local Postgres Migration | 1/1 | ✅ Complete | 2026-06-18 |
| 49 — Default Date-Descending Table Sort | 1/1 | ✅ Complete | 2026-06-19 |
| 50 — Viewer Role | 2/2 | ✅ Complete | 2026-06-23 |
| 51 — Cup Penalty Shootouts | 6/6 | ✅ Complete | 2026-06-23 |
| 52 — Full-Roster Cards & Direct Player Route | 3/3 | ✅ Complete | 2026-06-23 |
| 53 — Viewer Account Documentation & Pipeline Wiring | 1/1 | ✅ Complete | 2026-06-25 |
| 54 — Cloud Run Cost Doc Corrections | 1/1 | ✅ Complete | 2026-06-25 |
| 55 — Frontend Defect Fixes (Auth Redirect & Penalty Display) | 2/2 | ✅ Complete | 2026-06-27 |
| 56 — Token Card-View Auth Fix | 3/3 | ✅ Complete | 2026-06-29 |
| 57 — Player View UX & Penalty Notation | 1/1 | ✅ Complete | 2026-06-30 |
| 58 — Table A11Y & Null-Date Sort | 3/3 | ✅ Complete | 2026-06-30 |
| 59 — CSV Import Hardening | 1/1 | Complete    | 2026-07-02 |
| 60 — Centralize Frontend Query Keys | 7/7 | Complete    | 2026-07-02 |
| 61 — Card Image Export | 4/4 | Complete    | 2026-07-05 |
| 62 — Shareable QR Code | 2/2 | Complete    | 2026-07-05 |
| 63 — League Standings-First Reorder | 1/1 | Complete    | 2026-07-08 |
| 64 — Runbook Indirection Collapse | 1/1 | Complete    | 2026-07-08 |
| 65 — Always-Warm Cost Measurement | 1/1 | Complete   | 2026-07-12 |
| 66 — Deploy Repositioning | 1/1 | Complete    | 2026-07-12 |
| 67 — Reverse Data Migration (Cloud SQL → Railway) | 1/1 | Complete    | 2026-07-13 |
| 68 — Architecture Diagram Set | 1/1 | Complete    | 2026-07-15 |
| 69 — UAT Debt Closure | 1/1 | Complete    | 2026-07-15 |
| 70 — Position Model | 5/5 | Complete    | 2026-07-19 |
| 71 — Roster Redesign | 3/3 | Complete   | 2026-07-22 |
| 72 — Match-View Redesign | 2/2 | Complete    | 2026-07-25 |
| 73 — README Screenshot Refresh | 3/3 | Complete    | 2026-07-26 |
| 74 — DB-Migration Ephemeral-Postgres Test | 5/5 | Complete    | 2026-07-26 |

## Backlog

_(empty)_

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
*v2.9 archived: 2026-06-19*
*v3.0 archived: 2026-06-23*
*v3.1 archived: 2026-06-25*
*v3.2 archived: 2026-06-27*
*v3.3 archived: 2026-07-01*
*v3.4 started: 2026-07-01*
*v3.4 archived: 2026-07-05*
*v3.5 started: 2026-07-07*
*v3.5 archived: 2026-07-12*
*v3.6 started: 2026-07-12*
*v3.6 archived: 2026-07-16*
*v4.0 started: 2026-07-18*
</content>
