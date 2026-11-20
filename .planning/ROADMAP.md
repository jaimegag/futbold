# Roadmap: Futbold

**Updated:** 2026-11-15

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
- 🚧 **v6.3 Top 5 Performers, Import Fit & Housekeeping** — Phases 137–140 (in progress)

---

## Phases

_All phases 1–136 (v0.1–v6.2) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v6.2-ROADMAP.md` for the phases 134–136 breakdown._

### 🚧 v6.3 Top 5 Performers, Import Fit & Housekeeping (In Progress)

**Active milestone: v6.3** (Phases 137–140, started 2026-11-15). No phase adds a Flyway migration, so
**V19** stays the next free one, and repo visibility stays private throughout (the flip waits on the
GitHub Support purge). Phases 137 and 138 are the two screens that change. Each sits on its own page
and its own files, so they are independent, and each needs a real-browser pass at 390px and 360px
because jsdom cannot observe layout. Phase 139 is the license and the asset-rights check. Phase 140
is the two records, the re-verified archived reports and the written Postgres 18 go/no-go, and it
runs last so nothing else in the milestone can re-stale what it regenerates.

- [x] **Phase 137: Top 5 Performers** - The Top Scorers and Top Assisters cards on `/stats` list five places with today's tie rules, and read cleanly on desktop and at 390px and 360px (completed 2026-11-16)
- [x] **Phase 138: Import Dialog Phone Fit** - The CSV import's name-matching step and the rest of the dialog fit a 390px or 360px phone, with no sideways scroll and nothing cut off (completed 2026-11-18)
- [x] **Phase 139: License & Asset Rights** - A root LICENSE, the same license declared in `frontend/package.json` and `backend/pom.xml`, a README line, and a recorded check that no committed image, font or fixture is beyond its reach (completed 2026-11-19)
- [x] **Phase 140: Verification Records & Postgres 18 Assessment** - The five stale archived verification reports (phases 97, 100, 112, 124 and 136) read current again, and a written Postgres 16 to 18 assessment ends in a go or no-go with nothing upgraded (completed 2026-11-20)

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

### Phase 137: Top 5 Performers

**Goal**: A manager looking at `/stats` sees the five best scorers and the five best assisters, each
in its own card, with tied players sharing a place exactly as they do for the top three today. Both
cards read cleanly on a desktop and on a 390px or 360px phone.

**Depends on**: Nothing (first phase of v6.3; independent of Phase 138)

**Requirements**: STAT-22, STAT-23, STAT-24

**Success Criteria** (what must be TRUE):
  1. The Top Scorers card lists up to five places, 1st through 5th, instead of three. Players tied on
     a goal total share one place, each place names up to 3 players and shows "+N more" for the rest,
     and a team with fewer than five distinct goal totals sees only the places that exist, as today
     (STAT-22).
  2. The Top Assisters card does the same for assists under the same tie rules, independently of the
     Top Scorers card (STAT-23).
  3. In a real browser on `/stats` at a desktop width, 390px and 360px, both 5-place cards show no
     horizontal overflow, no clipped or overlapping names and no broken "+N more" control, including
     with a place expanded, and the 4th and 5th places are as legible as the first three (STAT-24).
  4. `cd frontend && npm run lint && npm run test && npm run build` passes, and the existing
     tie-sharing and "+N more" tests still assert the same behavior over five places: none deleted,
     skipped or weakened (STAT-22, STAT-23).

**Plans**: 2/2 plans complete
**UI hint**: yes

Plans:
**Wave 1**
- [x] 137-01-PLAN.md — Five places in both cards (STAT-22, STAT-23). Tracer: the two restated cap tests go red, then RANK_ORDINALS gains '4th' and '5th' and 1st-5th render end to end; then the enumerating tests cover five places, one red-checked STAT-23 test for a four-way tie at 4th, and the full frontend gate

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 137-02-PLAN.md — STAT-24 real-browser check. Tracer: futbold_demo seeded, migrated and topped up from an untracked scratch SQL file, shape proven by query; then the interactive session measures both cards at 1280, 390 and 360px, collapsed and expanded (checkpoint), records layout facts only and drops futbold_demo

_The real-browser check needs data that exercises a tied place of four or more names, so "+N more"
shows; discuss-phase picks the source (the throwaway synthetic demo database is the safe one, dropped
afterwards per CLAUDE.md). Record findings as measurements and row indices, never real player names or
screenshots of the live stats page: the names are minors'. Phone widths are 390px and 360px only._

### Phase 138: Import Dialog Phone Fit

**Goal**: On a 390px or 360px phone the manager can import a SubTime CSV from the first field to
Confirm. Every row of the name-matching step can be read and changed, and the rest of the dialog sits
inside the screen width, with no sideways scrolling and nothing cut off. The name-matching step
restacks to fit; it does not scroll sideways.

**Depends on**: Nothing (independent of Phase 137)

**Requirements**: IMPT-22, IMPT-23

**Success Criteria** (what must be TRUE):
  1. At 390px and 360px, every row of the name-matching step shows its CSV name, its status and its
     player dropdown, and each dropdown can be opened and set (a player, guest or skip). There is no
     horizontal scroll inside the dialog or on the page, and nothing is cut off (IMPT-22).
  2. A row with a long CSV name or a long player name stays inside its row: the text wraps or ends in
     an ellipsis and never pushes the status or the dropdown off-screen (IMPT-22).
  3. At 390px and 360px, the rest of the dialog is reachable within the screen width, scrolling only
     vertically: the opponent and date fields, the re-import warning when it shows, and Confirm and
     Cancel (IMPT-23).
  4. At desktop width the dialog looks and behaves as it does today, and
     `cd frontend && npm run lint && npm run test && npm run build` passes with no existing import
     test deleted, skipped or weakened (IMPT-22, IMPT-23).

**Plans**: 3/3 plans complete
**UI hint**: yes

Plans:
**Wave 1**
- [x] 138-01-PLAN.md — Phone card stack and dialog height cap (IMPT-22, IMPT-23). Tracer: a shared PlayerSelect drives a md:hidden card per CSV row and the unchanged md+ table, inside a DialogContent capped at max-h-[calc(100dvh-2rem)] overflow-y-auto, proven by a card-to-confirm test; then the long-name expansion (CSV name wraps, picked name ellipsizes on an inner span), one option list (rule 2(b) fix for a skipped MATCHED row), and the full frontend gate

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 138-02-PLAN.md — IMPT-22/IMPT-23 real-browser check. Tracer: futbold_demo seeded, migrated and reshaped by a guarded scratch SQL file, a fabricated CSV derived from the tracked 9v9 fixture, parse proven by request; then the interactive session walks the dialog at 1280, 390 and 360px in five states (checkpoint), records layout facts only and drops futbold_demo

**Wave 3** *(gap closure, G-138-4)*
- [x] 138-03-PLAN.md — Import history table at 360px (UAT gap G-138-4). Tracer: the overflow-hidden shell gets min-w-[560px] so the overflow-x-auto parent scrolls instead of clipping (LeagueStandingsTable precedent), and the File cell trades its hover-only ellipsis for wrap-anywhere, proven red-first by one regression test and the frontend gate; then the interactive session measures the table at 1280, 390 and 360px on synthetic futbold_demo data (checkpoint) and drops futbold_demo

_Layout is checked in a real browser at 390px, 360px and one desktop width, because jsdom has no
layout engine. Any text bounding here follows CLAUDE.md's computed-display rule (never `truncate` on a
button or a flex container; check the display, not the tag, and assert the negative in the test). The
check uses a synthetic export, never a real one; record findings without real player names or
screenshots of a real export._

### Phase 139: License & Asset Rights

**Goal**: The repo states in one place, and the same way everywhere, which license its code is under,
and every committed image, font and fixture is confirmed to be something that license can cover. A
later visibility flip then cannot publish the code as "all rights reserved" or ship an asset nobody
can license. Repo visibility stays private.

**Depends on**: Nothing (independent of Phases 137 and 138)

**Requirements**: LIC-01, LIC-02, LIC-03

**Success Criteria** (what must be TRUE):
  1. A root LICENSE file holds the full text of the license the operator chose in discuss-phase
     (LIC-01).
  2. `frontend/package.json` and `backend/pom.xml` declare that same license, and the README has a
     line naming it (LIC-02).
  3. A recorded check lists the committed images, fonts and fixtures and states, for each group, that
     the chosen license covers it or that it was replaced or removed. Nothing the license cannot
     cover stays committed, and the check notes that the card template and team logo are
     env-supplied URLs rather than repo files (LIC-03).
  4. The manifest edits break nothing: `cd frontend && npm run lint && npm run test && npm run build`
     passes, `cd backend && mvn -B verify` passes with Docker running, and the script suites pass,
     including the doc-links gate and the guard that parses `backend/pom.xml`. The repo is still
     private.

**Plans**: 2/2 plans complete
**UI hint**: no

Plans:
**Wave 1**
- [x] 139-01-PLAN.md — Declare MIT everywhere (LIC-01, LIC-02, LIC-03). Tracer: one commit adds the root LICENSE (MIT text, D-02 copyright line, pinned by sha256), the license field in package.json and its lock root, a licenses block in pom.xml and a closing README License section, proven byte-equal across all four and green on the pom guard; then remove the unused Vite starter react.svg and run the full success-criterion-4 gate set (frontend lint/test/build, mvn -B verify, all script suites, doc-links in a clean worktree)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 139-02-PLAN.md — Asset-rights check (LIC-03). Tracer: the D-12 inventory, the fixture, diagram, font and env checks and the agent's look at all 14 PNGs, written to 139-ASSET-RIGHTS.md with a covered or removed verdict per group; the operator confirms the images at the tracer gate, the reply is recorded verbatim, and the folded todo's steps 1 and 2 are marked done (it stays pending)

_Which license is the operator's call in discuss-phase; the options and the source-available
trade-off are in the make-the-repo-public todo, which also holds the visibility flip itself and the
purge preconditions and stays out of this milestone. Reading the rights of a binary asset is a human
judgment; the record names the group and the verdict, not a per-file checker (calibration rule 5)._

### Phase 140: Verification Records & Postgres 18 Assessment

**Goal**: The five archived verification reports that read stale (phases 97, 100, 112, 124 and 136)
are re-verified so they stop reading stale, and the operator has a written answer, ending in go or no-go, to whether Postgres 16 should
move to 18 as one coordinated change. Nothing is upgraded.

**Depends on**: Nothing (independent; last by choice, so no other v6.3 edit re-stales its reports)

**Requirements**: VER-01, OPS-29

**Success Criteria** (what must be TRUE):
  1. After re-verifying phases 97, 100, 112, 124 and 136 through the verifier route, which regenerates
     each report and its digest (never a hand-written one), `verification.status` no longer reads
     `stale` for any of the five, and the pending todo about them is closed (VER-01).
  2. A written Postgres 16 to 18 assessment exists and ends in an explicit go or no-go (OPS-29).
  3. The assessment covers Cloud SQL (whether 18 is offered in the region, the expected downtime and
     the backup plan), local Homebrew, the docker-compose and Testcontainers images, and the pinned CI
     clients (the client pin in both workflows and the postgres container in the DB-migration test),
     and treats them as one coordinated move: what must change together, or why it cannot (OPS-29).
  4. No upgrade ships: no database, image, CI pin or Flyway migration changes (V19 stays free), and
     the CI client stays pinned to the server's major (OPS-29).

**Plans**: 2/2 plans complete
**UI hint**: no

Plans:
- [x] 140-01-PLAN.md — Re-verify the five archived reports (VER-01). Tracer: prove the execute-phase route in a throwaway worktree (D-03), then gsd-verifier regenerates 124's report and it reads passed from a clean checkout; then the interactive session spawns verifiers for 97, 100, 112 and 136, the D-02 regression rule applies, VER-01 and this section are reworded to five (D-06), and the folded todo closes. Not autonomous: gsd-executor cannot spawn gsd-verifier, so run it with --interactive or let the session do the spawns at the checkpoints
- [x] 140-02-PLAN.md — Postgres 16 to 18 assessment (OPS-29). Tracer: the six-place inventory, a read-only Cloud SQL probe, tooling and incompatibility checks and the D-11 gain test, written to 140-PG18-ASSESSMENT.md ending in Go/no-go; then the D-08 trial only on a GO lean, the D-12 follow-up (revisit-trigger todo or seed), the folded todo closed, and proof that no pin or migration changed

_Flag for discuss-phase on VER-01: the 2026-11-15 note on the stale-reports todo says that on
gsd-core 1.21.0 the archive move alone turns a passed report stale (`verification.status` names
CLAUDE.md in `moved_files`) with every covered file byte-identical. If re-verifying an archived
report cannot read non-stale for that reason, criterion 1 needs the operator's call on what "no
longer stale" means before planning, never a hand-written digest. Reports keep CLAUDE.md,
REQUIREMENTS.md, ROADMAP.md and STATE.md out of `covered_files`, except that 136 keeps CLAUDE.md
covered by D-07. The assessment's probes are
read-only; any command that changes the Cloud SQL instance is out of scope. The Postgres 18 todo carries
`resolves_phase: 140`, and Plan 02 closes it per D-12._

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 137 — Top 5 Performers | 2/2 | Complete    | 2026-11-16 |
| 138 — Import Dialog Phone Fit | 3/3 | Complete    | 2026-11-18 |
| 139 — License & Asset Rights | 2/2 | Complete    | 2026-11-19 |
| 140 — Verification Records & Postgres 18 Assessment | 2/2 | Complete    | 2026-11-20 |

Phases 1–136 (v0.1–v6.2): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v6.3** (started 2026-11-15). The four phases are independent of one another and
may run in any order; 140 is last by choice, not by dependency. No migration is planned, so V19 stays
the next free one.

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
