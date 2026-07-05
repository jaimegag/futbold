# Roadmap: Futbold

**Updated:** 2026-06-28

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
- 🔄 **v3.4 Tech Debt & Sharing Explorations** — Phases 59–62 (active)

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

---

## v3.4 Tech Debt & Sharing Explorations (Phases 59–62)

- [x] **Phase 59: CSV Import Hardening** — Malformed/edited CSV returns a descriptive 400 (never a raw 500), with friendly numeric-cell messages (completed 2026-07-02)
- [x] **Phase 60: Centralize Frontend Query Keys** — Single `queryKeys` factory; no raw-literal cache-key duplicates (completed 2026-07-02)
- [x] **Phase 61: Card Image Export** — Download a player's trading card as an image (card only), mobile share where supported (desktop + mobile Web Share verified on prod 2026-07-05) (completed 2026-07-05)
- [x] **Phase 62: Shareable QR Code** — QR code of the existing player share link on the Get-Link surface (implemented 2026-07-05; pending human QR-scan UAT + secure-phase) (completed 2026-07-05)

## Phase Details

### Phase 59: CSV Import Hardening

**Goal**: Every malformed or hand-edited CSV upload fails gracefully with a descriptive 400, closing the raw-500 paths v3.3 left after hardening only the date parse
**Depends on**: —
**Requirements**: IMPT-11, IMPT-12
**Success Criteria** (what must be TRUE):

  1. Uploading a CSV whose metadata line is missing or has a garbled `Score:` field returns HTTP 400 with a clear message (not a 500)
  2. Uploading a CSV with a `Subs` line that lacks the ` IN ` separator returns HTTP 400 with a clear message (not a 500)
  3. A non-numeric value in a numeric cell (minutes, score digit) returns a friendly message identifying the problem, not the raw Java `For input string: "x"` text
  4. Well-formed CSVs continue to import unchanged (no regression to the parse/confirm flow)
  5. Backend suite green (`cd backend && mvn -B test`), with new CsvParser unit tests covering the score/sub/numeric failure cases

**Plans**: 1 plan

Plans:

- [x] 59-01-PLAN.md — Harden all CsvParser parseInt/split sites (score, sub ` IN `, numeric cells) to throw friendly IllegalArgumentException → 400; add score/sub/numeric failure-case unit tests

### Phase 60: Centralize Frontend Query Keys

**Goal**: All TanStack Query cache keys derive from one shared factory, so a key change can never silently desync a mutation's invalidation
**Depends on**: —
**Requirements**: DX-01
**Success Criteria** (what must be TRUE):

  1. A single `queryKeys` factory module is the source of truth for every query key currently in use (players, matches, tournaments, standings, bracket, stats, player-detail/-view, seasons, import-log, squad, etc.)
  2. No `useQuery`/`useMutation`/`invalidateQueries` call in `frontend/src` addresses a keyed cache entry via a raw string-array literal (e.g. `['tournaments']`, `['matches']`) — all go through the factory
  3. Manager create/edit/delete flows still invalidate and refresh their lists correctly (no stale-UI regression)
  4. Frontend gate green (`cd frontend && npm run lint && npm run test && npm run build`)

**Plans**: 7 plans

Plans:
**Wave 1**

- [x] 60-01-PLAN.md — Create the hierarchical `queryKeys` factory module (+ parity unit tests)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 60-02-PLAN.md — Migrate match-feature consumers (pages, tables, pickers) to the factory
- [x] 60-03-PLAN.md — Migrate tournament + roster consumers (bracket x5, standings, get-link)
- [x] 60-04-PLAN.md — Migrate dual manager/token keys + compound/test-pinned stats/card keys
- [x] 60-05-PLAN.md — Migrate import + cards consumers (drop cross-feature constant imports)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 60-06-PLAN.md — Migrate mutation hooks, delete legacy key constants, fix D-04 stats desync

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 60-07-PLAN.md — Add ESLint no-restricted-syntax guardrail + run full frontend gate

**Cross-cutting constraints:**

- No raw string-array literal query key remains in these six files

### Phase 61: Card Image Export

**Goal**: A user can download a player's trading card as a clean image (card only, no page chrome), rendered client-side
**Depends on**: —
**Requirements**: SHARE-01
**Success Criteria** (what must be TRUE):

  1. From a player's card view (manager and token viewer), a "Download"/"Save card" control produces an image file of just the 357×476 card — no nav bar or filter chrome
  2. The image includes all the card's data (photo, name, jersey, position badges, and the current stat selection); the frosted stats panel exporting as a flat tinted strip is accepted
  3. Cross-origin R2 images (player photo + card background) do not taint the canvas — a Cloudflare R2 bucket CORS policy is configured and the export succeeds against a real prod R2 URL
  4. On supported mobile browsers the native share sheet is offered (Web Share API, feature-detected); download is the desktop fallback; `pixelRatio` is set for a crisp, bounded file
  5. Frontend gate green (`cd frontend && npm run lint && npm run test && npm run build`)

**Research flag**: begin with a ~10-min `html-to-image` spike against the real component to confirm the only fidelity gap is the known blur and to set `pixelRatio`.
**UI hint**: yes

**Plans**: 4 plans in 4 waves

Plans:
**Wave 1** *(parallel — no file overlap)*

- [x] 61-01-PLAN.md — html-to-image spike: install + lock pixelRatio / warm-up / fidelity decision (autonomous: false)
- [x] 61-02-PLAN.md — R2 CORS policy: verify against real prod r2.dev URL, configure, document (autonomous: false)

**Wave 2** *(blocked on 61-01)*

- [x] 61-03-PLAN.md — Implement export control in PlayerTradingCard + slugify + full export test suite

**Wave 3** *(blocked on 61-02 + 61-03)*

- [x] 61-04-PLAN.md — End-to-end real-device verification (manager + token, desktop download + mobile share, prod R2 no-taint) (autonomous: false)

### Phase 62: Shareable QR Code

**Goal**: The player-link surface offers a QR code of the existing share URL so it can be shared or printed without copying the long link — no shortener, no token leaves the app
**Depends on**: Phase 61 (shared "share/export" surface work; may reuse Web Share plumbing)
**Requirements**: SHARE-02
**Success Criteria** (what must be TRUE):

  1. The "Get Link" surface displays a QR code encoding the exact existing `/players/:id?token=` URL
  2. Scanning the QR opens the working token player view (valid token round-trips)
  3. The QR is rendered fully client-side; the token is never sent to any third-party service
  4. Frontend gate green (`cd frontend && npm run lint && npm run test && npm run build`)

**UI hint**: yes

**Plans**: 2 plans in 2 waves

Plans:
**Wave 1** *(package legitimacy gate — not autonomous)*

- [x] 62-01-PLAN.md — Verify qrcode.react legitimacy (blocking-human checkpoint) + install the pinned dependency

**Wave 2** *(blocked on 62-01)*

- [x] 62-02-PLAN.md — Add client-side QR render + Download-QR (`{slug}-qr.png`) to GetLinkDialog + test suite + frontend gate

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

## Backlog

_(empty — the three v3.3-review items 999.1/999.2/999.3 were promoted into v3.4 Phases 59–60 on 2026-07-01.)_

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
