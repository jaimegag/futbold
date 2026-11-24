# Roadmap: Futbold

**Updated:** 2026-11-23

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
- ✅ **v4.0 Product Redesign — Roster, Positions & Match View** — Phases 70–74 (shipped 2026-07-26)
- ✅ **v4.1 Design Consistency, Match Events UX & Guard Extraction** — Phases 75–77 (shipped 2026-08-03)
- ✅ **v4.2 Debt Paydown, Ops Hardening & UX Fixes** — Phases 78–83 (shipped 2026-08-22)
- ✅ **v4.3 Test Gate Integrity & Debt Paydown** — Phases 84–87 (shipped 2026-08-31)
- ✅ **v4.4 Stats Product Pass & Guard Right-Sizing** — Phases 88–91 (shipped 2026-09-07)
- ✅ **v5.0 Player-Facing Views, Stats Defaults & Matches Rework** — Phases 92–95 (shipped 2026-09-14)
- ✅ **v5.1 Positions, Import Fixes & Mobile Polish** — Phases 96–99 (shipped 2026-09-19)
- ✅ **v5.2 Filter Defaults, Roster Ordering & Validation Backfill** — Phases 100–101 (shipped 2026-09-22)
- ✅ **v5.3 Stats Podium, Timeline Filter & Card Cleanup** — Phases 102–104 (shipped 2026-09-24)
- ✅ **v5.4 v5.3 Residuals & GSD Notes Refresh** — Phases 105–107 (shipped 2026-09-26)
- ✅ **v5.5 Player View Polish & Pitch** — Phases 108–109 (shipped 2026-09-27)
- ✅ **v5.6 Player Page Responsive Polish** — Phases 110–111 (shipped 2026-09-30)
- ✅ **v5.7 Roster Photo Link & Docs Refresh** — Phases 112–113 (shipped 2026-10-02)
- ✅ **v5.8 Backups & Test Types** — Phases 114–115 (shipped 2026-10-04)
- ✅ **v5.9 Position Roles, Formation Import & gsd-core 1.16** — Phases 116–119 (shipped 2026-10-09)
- ✅ **v5.10 Import Guard, Card Badges & Position Map** — Phases 120–122 (shipped 2026-10-16)
- ✅ **v6.0 Roster Rework, Residuals & Railway Off** — Phases 123–128 (shipped 2026-10-23)
- ✅ **v6.1 Security Posture & Dependency Upgrades** — Phases 129–133 (shipped 2026-11-01)
- ✅ **v6.2 Minors' Data & Identity History Scrub** — Phases 134–136 (shipped 2026-11-15)
- ✅ **v6.3 Top 5 Performers, Import Fit & Housekeeping** — Phases 137–140 (shipped 2026-11-21)
- 🚧 **v6.4 Mobile Stats Sort & Tournament Top Performers** — Phases 141–142 (in progress)

---

## Phases

_All phases 1–140 (v0.1–v6.3) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v6.3-ROADMAP.md` for the phases 137–140 breakdown._

### 🚧 v6.4 Mobile Stats Sort & Tournament Top Performers (In Progress)

**Active milestone: v6.4** (Phases 141–142, started 2026-11-23). No phase adds a Flyway migration, so
**V19** stays the next free one. Both phases change a screen, so each needs a real-browser pass at 390px
and 360px (jsdom cannot observe layout), and each closes only on `cd frontend && npm run lint && npm run test && npm run build`
passing; Phase 142 also touches the backend, so its IT-backed behavior is proven with `cd backend && mvn -B verify`
(Docker). The two phases are independent: Phase 141 edits the `/stats` player cards, Phase 142 edits the
tournament detail page and adds one token endpoint. Phase 142 holds both audiences (manager and token
holder) because they render the same cards through the same page component and one shared row shape.

- [x] **Phase 141: Mobile Stats Sort** - A phone user sorts the `/stats` player cards by any table column and flips the direction, sharing one sort state with the desktop table (completed 2026-11-24)
- [x] **Phase 142: Tournament Top Performers** - A manager, and a token holder through a new minimal token-scoped endpoint, sees Top Scorers and Top Assisters for one tournament on its page (completed 2026-11-24)

<details>
<summary>✅ v6.3 Top 5 Performers, Import Fit & Housekeeping (Phases 137–140) — SHIPPED 2026-11-21</summary>

- [x] Phase 137: Top 5 Performers (2/2 plans) — completed 2026-11-16
- [x] Phase 138: Import Dialog Phone Fit (3/3 plans) — completed 2026-11-18
- [x] Phase 139: License & Asset Rights (2/2 plans) — completed 2026-11-19
- [x] Phase 140: Verification Records & Postgres 18 Assessment (2/2 plans) — completed 2026-11-20

Full phase detail: `.planning/milestones/v6.3-ROADMAP.md`.
Milestone audit (passed, 10/10 requirements): `.planning/milestones/v6.3-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v6.2 Minors' Data & Identity History Scrub (Phases 134–136) — SHIPPED 2026-11-15</summary>

- [x] Phase 134: HEAD Scrub & Counts-Only Measurement (6/6 plans) — completed 2026-11-07
- [x] Phase 135: History Rewrite & Reference Repoint (5/5 plans) — completed 2026-11-09
- [x] Phase 136: Publish, Cleanup & Done Docs (6/6 plans) — completed 2026-11-14

Full phase detail: `.planning/milestones/v6.2-ROADMAP.md`.
Milestone audit (passed, 11/11 requirements): `.planning/milestones/v6.2-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v6.1 Security Posture & Dependency Upgrades (Phases 129–133) — SHIPPED 2026-11-01</summary>

- [x] Phase 129: Security Baseline & Review Policy (5/5 plans) — completed 2026-10-25
- [x] Phase 130: Backend Upgrade (4/4 plans) — completed 2026-10-27
- [x] Phase 131: Frontend Upgrade & Node Wording (5/5 plans) — completed 2026-10-29
- [x] Phase 132: Pre-Deploy Scan Gate & Close Step (3/3 plans) — completed 2026-10-29
- [x] Phase 133: Carried-Forward Residuals Sweep (3/3 plans) — completed 2026-10-30

**Milestone goal (delivered):** Trivy findings for both stacks and both runtime images are recorded
and triaged, the backend runs Spring Boot 3.5.16 and the frontend is current within its majors with
no fixable HIGH/CRITICAL finding left untriaged, a `security-scan` job gates every deploy and the
close procedure records each milestone's posture, CLAUDE.md fixes found defects by default, SEED-001
has a written NO-GO, and the carried-forward residual list is empty.

Full phase detail: `.planning/milestones/v6.1-ROADMAP.md`.
Requirements (10/10): `.planning/milestones/v6.1-REQUIREMENTS.md`.
Milestone audit (passed after same-day cleanup; first issued as tech_debt): `.planning/milestones/v6.1-MILESTONE-AUDIT.md`.

</details>


<details>
<summary>✅ v6.0 Roster Rework, Residuals & Railway Off (Phases 123–128) — SHIPPED 2026-10-23</summary>

- [x] Phase 123: Preferred Positions Removal (4/4 plans) — completed 2026-10-18
- [x] Phase 124: Roster Rework (3/3 plans) — completed 2026-10-19
- [x] Phase 125: Railway Teardown & Paused Docs (2/2 plans) — completed 2026-10-20
- [x] Phase 126: Residuals Paydown (5/5 plans) — completed 2026-10-21
- [x] Phase 127: Roster Actual Positions by Last Season (2/2 plans) — completed 2026-10-22
- [x] Phase 128: Address tech debt: v6.0 review residuals (4/4 plans) — completed 2026-10-23

**Milestone goal (delivered):** Preferred positions are removed end to end and Flyway V18 drops
their table, `/roster` is rebuilt around last-season actual positions with activity columns and
labeled actions, Railway is torn down and documented as paused with Cloud Run the only live
deploy, and the v5.9/v5.10 named residuals plus the v6.0 review residuals are closed.

Full phase detail: `.planning/milestones/v6.0-ROADMAP.md`.
Requirements (20/20): `.planning/milestones/v6.0-REQUIREMENTS.md`.
Milestone audit (passed; one dated operator check left, the 2026-10-28 Railway billing todo): `.planning/milestones/v6.0-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.10 Import Guard, Card Badges & Position Map (Phases 120–122) — SHIPPED 2026-10-16</summary>

- [x] Phase 120: Import Guard for Non-9v9 Tournaments (1/1 plans) — completed 2026-10-15
- [x] Phase 121: Trading Card Badge Cap (1/1 plans) — completed 2026-10-15
- [x] Phase 122: Position Mapping Doc (1/1 plans) — completed 2026-10-16

**Milestone goal (delivered):** A 9v9 SubTime export confirmed into a 7v7 tournament is refused
with a 400 before any write while real 7v7 exports import as before, the trading card shows at most
6 position badges on one row, and `docs/POSITION-MAPPING.md` maps every SubTime column to its stored
position per format and formation, linked from the README.

Full phase detail: `.planning/milestones/v5.10-ROADMAP.md`.
Requirements (6/6): `.planning/milestones/v5.10-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers; remaining items deferred or record-only): `.planning/milestones/v5.10-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.9 Position Roles, Formation Import & gsd-core 1.16 (Phases 116–119) — SHIPPED 2026-10-09</summary>

- [x] Phase 116: Position Roles & Format-Aware Translation (4/4 plans) — completed 2026-10-06
- [x] Phase 117: Formation-Aware 9v9 Import (6/6 plans) — completed 2026-10-07
- [x] Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh (4/4 plans) — completed 2026-10-08
- [x] Phase 119: Residuals Paydown (5/5 plans) — completed 2026-10-09

**Milestone goal (delivered):** Recorded positions match the roles the team plays in 7v7 and 9v9
(V16), a 9v9 import stores the roles of the formation the manager picked (V17), the toolchain is on
gsd-core 1.16.0 with every CLAUDE.md claim about it re-checked, and four v5.6–v5.8 residuals are
closed, including a fresh GCP bootstrap proven on a throwaway project.

Full phase detail: `.planning/milestones/v5.9-ROADMAP.md`.
Requirements (14/14): `.planning/milestones/v5.9-REQUIREMENTS.md`.
Milestone audit (passed after same-day cleanup; first issued as tech_debt): `.planning/milestones/v5.9-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.8 Backups & Test Types (Phases 114–115) — SHIPPED 2026-10-04</summary>

- [x] Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc (1/1 plans) — completed 2026-10-04
- [x] Phase 115: Frontend Test Type-Checking & CI Proof (2/2 plans) — completed 2026-10-04

**Milestone goal (delivered):** A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with
Cloud SQL daily backups on, documented in the setup doc; `tsc -b` type-checks every frontend test
file, with the latent errors fixed and the result proven green on a cold Cloud Run CI runner.

Full phase detail: `.planning/milestones/v5.8-ROADMAP.md`.
Requirements (5/5): `.planning/milestones/v5.8-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers; both pre-close items resolved): `.planning/milestones/v5.8-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.7 Roster Photo Link & Docs Refresh (Phases 112–113) — SHIPPED 2026-10-02</summary>

- [x] Phase 112: Roster Avatar Link (1/1 plans) — completed 2026-09-30
- [x] Phase 113: README & CLAUDE.md Docs Refresh (3/3 plans) — completed 2026-10-02

**Milestone goal (delivered):** A player's photo or initials on `/roster` opens their player page
like the name does, with no second tab stop; README and CLAUDE.md are back in line with the product,
with screenshots retaken on the synthetic Riverbend FC dataset.

Full phase detail: `.planning/milestones/v5.7-ROADMAP.md`.
Requirements (9/9): `.planning/milestones/v5.7-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers; debt paid down by quick task 261002-0rt): `.planning/milestones/v5.7-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.6 Player Page Responsive Polish (Phases 110–111) — SHIPPED 2026-09-30</summary>

- [x] Phase 110: Player Page Responsive Layout (3/3 plans) — completed 2026-09-27
- [x] Phase 111: Copy Link Feedback (2/2 plans) — completed 2026-09-30

**Milestone goal (delivered):** The `/players/{id}` Tournament dropdown fits at 360px, the position
pitch card sizes relative to itself at every width on the player page and `/stats`, and Copy in the
Get Link dialog confirms success or failure inline.

Full phase detail: `.planning/milestones/v5.6-ROADMAP.md`.
Requirements (4/4): `.planning/milestones/v5.6-REQUIREMENTS.md`.
Milestone audit (passed): `.planning/milestones/v5.6-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.5 Player View Polish & Pitch (Phases 108–109) — SHIPPED 2026-09-27</summary>

- [x] Phase 108: Token View Header (1/1 plans) — completed 2026-09-26
- [x] Phase 109: Pitch View (2/2 plans) — completed 2026-09-27

**Milestone goal (delivered):** A real player heading and a phone-width-safe header in the token
view, plus a Pitch view on every player page, with one shared By Tournament / By Season / All Time
filter across Stats, Card and Pitch.

Full phase detail: `.planning/milestones/v5.5-ROADMAP.md`.
Requirements (6/6): `.planning/milestones/v5.5-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers): `.planning/milestones/v5.5-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.4 v5.3 Residuals & GSD Notes Refresh (Phases 105–107) — SHIPPED 2026-09-26</summary>

- [x] Phase 105: Top Performers Podium Cleanup (1/1 plans) — completed 2026-09-24
- [x] Phase 106: Match Timeline Substitution Accessibility & Refactor (2/2 plans) — completed 2026-09-25
- [x] Phase 107: GSD Core Notes Refresh (2/2 plans) — completed 2026-09-26

**Milestone goal (delivered):** Pay down the v5.3 accessibility and maintainability residuals, and
re-check the stale gsd-core claims in CLAUDE.md against the installed 1.14.0 tree.

Full phase detail: `.planning/milestones/v5.4-ROADMAP.md`.
Requirements (7/7): `.planning/milestones/v5.4-REQUIREMENTS.md`.
Milestone audit (passed, 0 blockers): `.planning/milestones/v5.4-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.3 Stats Podium, Timeline Filter & Card Cleanup (Phases 102–104) — SHIPPED 2026-09-24</summary>

- [x] Phase 102: Stats Podium (1/1 plans) — completed 2026-09-22
- [x] Phase 103: Trading Card Filter Consolidation (1/1 plans) — completed 2026-09-23
- [x] Phase 104: Match Timeline & Roster Dialog Fixes (2/2 plans) — completed 2026-09-23

**Milestone goal (delivered):** Make the stats and match views more informative, and pay down the
trading-card filter debt together with its known defects.

Full phase detail: `.planning/milestones/v5.3-ROADMAP.md`.
Requirements (6/6): `.planning/milestones/v5.3-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers): `.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.2 Filter Defaults, Roster Ordering & Validation Backfill (Phases 100–101) — SHIPPED 2026-09-22</summary>

- [x] Phase 100: Filter Defaults & Roster Ordering (3/3 plans) — completed 2026-09-20
- [x] Phase 101: Validation Backfill & Planning Hygiene (4/4 plans) — completed 2026-09-21

**Milestone goal (delivered):** Fix two filter/ordering defaults that read wrong, and close the
validation-traceability ledger carried forward since v4.2.

Full phase detail: `.planning/milestones/v5.2-ROADMAP.md`.
Requirements (5/5): `.planning/milestones/v5.2-REQUIREMENTS.md`.
Milestone audit: `.planning/milestones/v5.2-MILESTONE-AUDIT.md` — three Phase 100 blockers found
and all closed in place before the close (see its appended resolution note).

</details>

<details>
<summary>✅ v5.1 Positions, Import Fixes & Mobile Polish (Phases 96–99) — SHIPPED 2026-09-19</summary>

- [x] Phase 96: Position Vocabulary & Import Translation (2/2 plans) — completed 2026-09-16
- [x] Phase 97: CSV Import — OUT-only Substitution (2/2 plans) — completed 2026-09-17
- [x] Phase 98: Player Card & Mobile Polish (3/3 plans) — completed 2026-09-19
- [x] Phase 99: Position Vocabulary Reorder (4/4 plans) — completed 2026-09-19

**Milestone goal (delivered):** Fit the position vocabulary and CSV import to the team's 9v9
reality, and clear a handful of player- and manager-facing rough edges.

Full phase detail: `.planning/milestones/v5.1-ROADMAP.md`.
Requirements (8/8): `.planning/milestones/v5.1-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers): `.planning/milestones/v5.1-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.0 Player-Facing Views, Stats Defaults & Matches Rework (Phases 92–95) — SHIPPED 2026-09-14</summary>

- [x] Phase 92: Stats Page Defaults & Mobile Readability (4/4 plans) — completed 2026-09-10
- [x] Phase 93: Player-Facing Tournament Access (4/4 plans) — completed 2026-09-12
- [x] Phase 94: Matches View Rework (5/5 plans) — completed 2026-09-14
- [x] Phase 95: Failsafe Corpus Paydown (3/3 plans) — completed 2026-09-14

Full phase detail: `.planning/milestones/v5.0-ROADMAP.md`.
Milestone audit (passed, 9/9 requirements): `.planning/milestones/v5.0-MILESTONE-AUDIT.md`.

</details>

---

## Phase Details

### Phase 141: Mobile Stats Sort

**Goal**: A manager on a phone can put the `/stats` player cards in the order they want. A "Sort by"
select and a direction toggle sit above the cards, and they drive the same sort the desktop table's
column headers drive, so the order never changes when the screen is resized or rotated across `md`.

**Depends on**: Nothing (first phase of v6.4; independent of Phase 142)

**Requirements**: STAT-25, STAT-26, STAT-27

**Success Criteria** (what must be TRUE):
  1. At 390px and 360px, `/stats` shows a "Sort by" select above the player cards. It lists every column
     the desktop table currently shows (Player, Games, Goals, Assists, Minutes, plus Min/Game and % Min
     when those are shown), and choosing one reorders the cards by it, with no horizontal scroll
     (STAT-25).
  2. A toggle beside the select flips the order between ascending and descending, the cards reverse,
     and the current direction is visible without opening the select (STAT-26).
  3. On first load the cards are ordered by Goals, descending, the select reads "Goals" and the toggle
     reads descending, matching the desktop table's default (STAT-27).
  4. The phone control and the desktop column headers are one sort: sort by Assists with the select,
     widen the window past `md`, and the table is sorted by Assists in the same order; click another
     column header on desktop, narrow below `md`, and the select, the toggle and the card order all
     show that sort (STAT-27).

**Plans**: 2/2 plans complete
**UI hint**: yes

Plans:
**Wave 1**
- [x] 141-01-PLAN.md — Phone "Sort by" select and direction button over the one shared SortingState (STAT-25, STAT-26, STAT-27, D-01 to D-06). Tracer: the select drives the cards and desktop headers, with no empty sort (D-01), one column, and the D-03 first directions; then the direction button and sr-only status; then the D-04 tile swap, the D-05 same-render reset and D-06 nulls-last, with red-checked regression tests and the full frontend gate

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 141-02-PLAN.md — Real-browser check on synthetic futbold_demo. Tracer: futbold_demo seeded and migrated through a backend bound to it, dataset proven by query, harness written; then the interactive session measures 390 and 360px, crosses md to 1024px and back, checks the D-05 tab reset (checkpoint), records layout facts only and drops futbold_demo

_The sort state lives inside `AggregateStatsTable` today (`useState<SortingState>`, default Goals
descending), and the `md:hidden` card stack reads the same rows; discuss-phase decides how the control
and the table share it. Phone widths are 390px and 360px only. Verify in a real browser on the throwaway
synthetic demo database, record layout facts only, and never put real player names in a screenshot or
note: the names are minors'._

### Phase 142: Tournament Top Performers

**Goal**: A manager opening `/tournaments/:id` sees who scored and who assisted in that tournament, as
Top Scorers and Top Assisters cards ranked by the same rules as `/stats`. A player opening the same
tournament through their link sees the same cards, served by a new token endpoint that returns only what
the cards need.

**Depends on**: Nothing (independent of Phase 141)

**Requirements**: TOUR-07, TOUR-08, TOUR-09, VIEW-19, VIEW-20

**Success Criteria** (what must be TRUE):
  1. A manager opening a tournament sees Top Scorers and Top Assisters cards counting only that
     tournament's matches. They sit last on the page, after every existing section, which keeps its
     current order: on a league tournament after the matches list, on a cup tournament after the
     bracket (TOUR-07; placement amended by 142-CONTEXT D-01).
  2. The cards follow the `/stats` ranking rules: five places, players tied on a total share a place,
     players on 0 are never ranked, and a player who scored or assisted in that tournament and has since
     been deactivated is still ranked (TOUR-07, TOUR-09).
  3. A tournament with no goals or assists yet shows "No goals or assists recorded yet." in place of the
     rankings (TOUR-08).
  4. A token holder opening `/tournaments/:id?token=` sees the same two cards in the same place, with
     teammates' names shown as plain text and not as links, without logging in, and with no horizontal
     overflow at 390px and 360px (VIEW-19).
  5. The new token endpoint refuses an invalid or expired token exactly as the sibling
     `/api/player/{token}/tournaments/{id}/...` endpoints do, answers 404 for an unknown tournament, and for a
     tournament the holder can open returns only player id, name, goals and assists, for players with at
     least one goal or assist, and no minutes, games or positions (VIEW-20).

**Plans**: 3/3 plans complete
**UI hint**: yes

Plans:
**Wave 1**
- [x] 142-01-PLAN.md — Token endpoint `GET /api/player/{token}/tournaments/{tournamentId}/top-performers` (VIEW-20, TOUR-09, D-08, D-10, D-11). Tracer: one real request through the interceptor, handler, service (reusing getAggregateStats, filtered to non-zero rows, four fields) and Postgres, red first; then the 404/401/empty edges, the deactivated pin on both the token and the manager side (red-checked against a temporary active filter) and the full `mvn -B verify`
- [x] 142-02-PLAN.md — Top Performers as the tournament page's last section in both modes (TOUR-07, TOUR-08, TOUR-09, VIEW-19, D-01 to D-07, D-09). Tracer: a manager sees it from `/api/stats?tournamentIds=<id>` through the narrow `TopPerformerRow` type and an opt-in `variant="section"`; then the token branch with session-wins; then the D-05 console.error, the cup/empty/loading/error coverage, the /stats non-regression pins and the full frontend gate

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 142-03-PLAN.md — Real-browser check on synthetic futbold_demo. Tracer: futbold_demo seeded, migrated through a backend bound to it, topped up in `local/142` (long name, 4-way inactive tie, fixture-less tournament), token endpoint proven by curl, harness written; then the interactive session measures both modes at 390 and 360px plus 1024px (checkpoint), records layout facts only and drops futbold_demo

_The manager side can reuse `TopPerformersTable` and `rankPlayers` with the existing `/api/stats` endpoint
filtered by `tournamentIds`; confirm it includes deactivated players and pin that with a test (TOUR-09).
The token response is narrower than the manager's `AggregateStat` rows, so discuss-phase settles one row
shape both modes feed the shared cards, rather than a second ranking path (server-side top-5 is out of
scope). The token endpoint sits beside the existing tournament endpoints in `PlayerViewController`,
repeats their `resolvedPlayer` defense-in-depth check, and is covered by an integration test (`mvn -B
verify`). No migration: V19 stays free. Check both modes in a real browser on the throwaway synthetic demo
database at 390px and 360px, recording layout facts only (the names are minors')._

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 141 — Mobile Stats Sort | 2/2 | Complete    | 2026-11-24 |
| 142 — Tournament Top Performers | 3/3 | Complete    | 2026-11-24 |

Phases 1–140 (v0.1–v6.3): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v6.4** (started 2026-11-23). The two phases are independent and may run in either
order. No migration is planned, so V19 stays the next free one.

---

## Backlog

_(empty)_

## Milestone Log

- Roadmap created: 2026-02-27
- v0.1 archived: 2026-03-02
- v1.0 archived: 2026-03-08
- v1.1 archived: 2026-03-13
- v1.2 archived: 2026-03-19
- v1.3 archived: 2026-03-22
- v1.4 archived: 2026-03-25
- v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)
- v1.6 archived: 2026-04-02
- v2.0 archived: 2026-04-11
- v2.1 archived: 2026-04-15
- v2.2 archived: 2026-04-21
- v2.3 archived: 2026-04-27
- v2.4 archived: 2026-05-04
- v2.5 archived: 2026-06-01
- v2.6 archived: 2026-06-08
- v2.7 archived: 2026-06-12
- v2.8 archived: 2026-06-17
- v2.9 archived: 2026-06-19
- v3.0 archived: 2026-06-23
- v3.1 archived: 2026-06-25
- v3.2 archived: 2026-06-27
- v3.3 archived: 2026-07-01
- v3.4 started: 2026-07-01
- v3.4 archived: 2026-07-05
- v3.5 started: 2026-07-07
- v3.5 archived: 2026-07-12
- v3.6 started: 2026-07-12
- v3.6 archived: 2026-07-16
- v4.0 started: 2026-07-18
- v4.0 archived: 2026-07-26
- v4.1 started: 2026-07-27
- v4.1 archived: 2026-08-03
- v4.2 started: 2026-08-04
- v4.2 archived: 2026-08-22
- v4.3 started: 2026-08-23
- v4.3 archived: 2026-08-31
- v4.4 started: 2026-09-01
- v4.4 archived: 2026-09-07
- v5.0 started: 2026-09-08
- v5.0 archived: 2026-09-14
- v5.1 started: 2026-09-15
- v5.1 archived: 2026-09-19
- v5.2 started: 2026-09-20
- v5.2 archived: 2026-09-22
- v5.3 started: 2026-09-22
- v5.3 archived: 2026-09-24
- v5.4 started: 2026-09-24
- v5.4 archived: 2026-09-26
- v5.5 started: 2026-09-26
- v5.5 archived: 2026-09-27
- v5.6 started: 2026-09-27
- v5.6 archived: 2026-09-30
- v5.7 started: 2026-09-30
- v5.7 archived: 2026-10-02
- v5.8 started: 2026-10-04
- v5.8 archived: 2026-10-04
- v5.9 started: 2026-10-05
- v5.9 archived: 2026-10-09
- v5.10 started: 2026-10-14
- v5.10 archived: 2026-10-16
- v6.0 started: 2026-10-17
- v6.0 archived: 2026-10-23
- v6.1 started: 2026-10-24
- v6.1 archived: 2026-11-01
- v6.2 started: 2026-11-04
- v6.2 archived: 2026-11-15
- v6.3 started: 2026-11-15
- v6.3 archived: 2026-11-21
- v6.4 started: 2026-11-23
