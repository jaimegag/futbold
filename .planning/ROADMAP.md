# Roadmap: Futbold

**Updated:** 2026-11-25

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
- ✅ **v6.4 Mobile Stats Sort & Tournament Top Performers** — Phases 141–142 (shipped 2026-11-24)
- 🚧 **v6.5 Residuals & Publish Prep** — Phases 143–145 (in progress)

---

## Phases

_All phases 1–142 (v0.1–v6.4) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v6.4-ROADMAP.md` for the phases 141–142 breakdown._

### 🚧 v6.5 Residuals & Publish Prep (Phases 143–145)

**Active milestone: v6.5** (Phases 143–145, started 2026-11-25). No new features: every phase closes a
carried-forward residual by operator call. No phase adds a Flyway migration, so **V19** stays the next
free one. The three phases are independent and may run in any order; each closes against its own gate.
Phase 143 changes a screen, so it needs a real-browser pass at 390px and 360px (jsdom cannot observe
layout) and closes only on `cd frontend && npm run lint && npm run test && npm run build` passing.
Phase 144 is backend work whose both-direction behavior is IT-backed, so it is proven with
`cd backend && mvn -B verify` (Docker). Phase 145 touches operator scripts, both deploy workflows and
`docs/DB-MIGRATION.md`, so it is proven with the `scripts/__tests__/` suites it touches, including
`bash scripts/__tests__/db-migration.integration.test.sh` (Docker; host `psql`/`pg_dump` major 16).
The calibration rules apply: the new checks are the CI step, the preflight and the ITs themselves, not
new guard suites.

- [x] **Phase 143: Frontend Residuals** - The `/stats` sort survives clearing and reselecting every tournament or season, and the Top Scorers / Top Assisters "+N more" button has an accessible name that starts with its visible text (completed 2026-11-27)
- [x] **Phase 144: Token Tournament Scope & POM Project Info** - A token holder reads a tournament's five detail endpoints only where their player has a squad row, and `backend/pom.xml` names this project and its maintainer instead of Spring Boot's (completed 2026-11-29)
- [x] **Phase 145: Import Refusals & Client-Major Checks** - The three import scripts refuse a too-new or pre-V18 dump before the TRUNCATE, and CI and the local migration test both fail on a Postgres client that is not major 16, all reading one named major (completed 2026-11-29)

<details>
<summary>✅ v6.4 Mobile Stats Sort & Tournament Top Performers (Phases 141–142) — SHIPPED 2026-11-24</summary>

- [x] Phase 141: Mobile Stats Sort (2/2 plans) — completed 2026-11-24
- [x] Phase 142: Tournament Top Performers (3/3 plans) — completed 2026-11-24

Full phase detail: `.planning/milestones/v6.4-ROADMAP.md`.
Requirements (8/8): `.planning/milestones/v6.4-REQUIREMENTS.md`.
Milestone audit (passed, 8/8 requirements): `.planning/milestones/v6.4-MILESTONE-AUDIT.md`.

</details>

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

### Phase 143: Frontend Residuals

**Goal**: A manager's chosen `/stats` sort stays put when they clear every tournament or season and
reselect one, and the Top Scorers / Top Assisters "+N more" button can be triggered by speaking the
text printed on it.

**Depends on**: Nothing (first phase of v6.5; independent of Phases 144 and 145)

**Requirements**: STAT-28, STAT-29

**Success Criteria** (what must be TRUE):
  1. On desktop `/stats`, pick a sort that is not the default (for example Assists ascending), clear
     every tournament selection, reselect one, and the table is sorted by the same column and direction
     as before the clear. The same holds when the season selection is cleared and reselected
     (STAT-28).
  2. At 390px and 360px the "Sort by" select and the direction button read the chosen sort after the
     same clear-and-reselect, the cards keep that order, and nothing scrolls horizontally (STAT-28).
  3. On `/stats`, the "+N more" toggle under Top Scorers and under Top Assisters has an accessible name
     that starts with the text it shows (a button showing "+4 more" is named exactly "+4 more", with its
     card and rank in the accessible description, per UAT gap G-143-2), so a voice-control user can say
     "click plus 4 more" (STAT-29).
  4. On `/tournaments/:id` the same two toggles carry the same label-in-name property, and each still
     expands and collapses its list (STAT-29).

**Plans**: 3/3 plans complete
**UI hint**: yes

Plans:
- [x] 143-01-PLAN.md — STAT-28: the `/stats` SortingState moves from `AggregateStatsTable` up to `StatsPage`, so a sort survives clearing and reselecting every tournament or season (D-01); a column the new tab lacks still resets to Goals descending and is not remembered (D-02); nothing else about the 141 sort changes (D-03). Tracer: tournament clear-and-reselect, red then green; then the season path and the D-02 worked case, red-checked, with the full frontend gate; then a real-browser check on synthetic futbold_demo at 1024, 390 and 360px (checkpoint), layout facts only
- [x] 143-02-PLAN.md — STAT-29: the collapsed "+N more" toggle is named "+N more {noun} tied at {value} {unit}", so its accessible name starts with its visible text (D-04); the expanded form is unchanged (D-05), the comment states the new rule (D-06), and a `/tournaments/:id` test proves the same property there (D-07). Tracer: TopPerformersTable on both variants, red then green; then the tournament-page test and the full frontend gate

**Wave 2** *(gap closure, G-143-2)*
- [x] 143-03-PLAN.md — Voice Control fix (UAT gap G-143-2). The toggle's accessible name becomes exactly its visible text ('+N more' / 'Show less'), and the card and rank context moves to an accessible description through aria-describedby to a hidden span with a useId-derived id. This supersedes D-04/D-05 for the name only. Tracer: TopPerformersTable on both variants and on `/tournaments/:id`, red then green, with 143-CONTEXT.md and 143-UI-SPEC.md amended and the full frontend gate; then the operator re-runs the Voice Control check on synthetic futbold_demo (checkpoint); then the demo servers stop, futbold_demo is dropped and local/143 is removed

_Both items finish earlier decisions: 141 WR-01's second part (the emptied selection resets the sort,
a named residual in `141-REVIEW-DISPOSITION.md`) and 105 D-04 (which kept the toggle's current name).
141 D-05, the same-render reset when a sorted column genuinely disappears, still stands; discuss-phase
decides how an emptied selection is told apart from it. Phone widths are 390px and 360px only. Verify
in a real browser on the throwaway synthetic demo database, record layout facts only, and never put
real player names in a screenshot or note: the names are minors'._

### Phase 144: Token Tournament Scope & POM Project Info

**Goal**: A token holder can read a tournament's detail, standings, bracket, matches and top performers
only for tournaments their player has a squad row in, and the backend POM credits this project and its
maintainer instead of Spring Boot.

**Depends on**: Nothing (independent of Phases 143 and 145)

**Requirements**: VIEW-21, LIC-4

**Success Criteria** (what must be TRUE):
  1. For a tournament where the token's player has no squad row, each of the five token tournament
     endpoints (`/api/player/{token}/tournaments/{id}`, `/standings`, `/bracket`, `/matches` and
     `/top-performers`) answers 404 (VIEW-21).
  2. For a tournament where the token's player has a squad row, all five answer 200 as before, and
     `/matches` still returns every match of that tournament, including ones the player did not play
     (D-09 kept). Both this and criterion 1 are pinned in `PlayerViewControllerIT` (VIEW-21).
  3. Manager endpoints are unchanged: a manager session still reads any tournament's detail,
     standings, bracket, matches and top performers, whether or not a given player has a squad row in
     it (VIEW-21).
  4. `mvn -B help:effective-pom` from `backend/` shows this project's own `<url>`, `<scm>` and
     `<developers>`, with Jaime Gonzalez Aguilar as the maintainer and none of the Spring Boot parent's
     entries left in those three blocks (LIC-4).
  5. `bash scripts/__tests__/failsafe-binding.test.sh` stays green on the edited POM, and step 6 of
     `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` is marked done, with steps
     3 to 5 left open (LIC-4).

**Plans**: 2/2 plans complete
**UI hint**: no

Plans:
- [x] 144-01-PLAN.md — VIEW-21: a `TournamentRepository` exists query over the list query's join (D-02), one `TournamentService.requirePlayerInTournament` helper that throws the unknown-id 404 (D-01), called first in all five token tournament handlers, with the 93-02 D-08 and 142 D-10 comments rewritten; manager routes and the frontend unchanged (D-03). Tracer: the detail read end to end, red then green in `PlayerViewControllerIT`; then the other four endpoints, the empty, adjacency and check-order edges and a manager-side contrast test, red then green (42 to 44 tests)

**Wave 2** *(shares `backend/target` and Docker with 144-01)*
- [x] 144-02-PLAN.md — LIC-4: `backend/pom.xml` declares its own `<url>`, one `<developer>` (id and name only) and `<scm>` (D-04 to D-06), proven verbatim in `mvn -B help:effective-pom` with no Spring entry left (D-07); `failsafe-binding.test.sh` green; make-public step 6 marked done with steps 3 to 5 open. Ends with the phase's one full `mvn -B verify` covering both requirements

_VIEW-21 reverses 93-02 D-08 and 142 D-10 and closes AR-142-01; AR-142-02, AR-142-03 and AR-142-04 stay
accepted in `142-SECURITY.md`. No migration: V19 stays free. LIC-4 sits here because it is the only
other `backend/` change: one `mvn -B verify` run covers both, and it is metadata only. The visibility
flip (make-public steps 3 to 5) stays blocked on the GitHub Support purge._

### Phase 145: Import Refusals & Client-Major Checks

**Goal**: A dump the target cannot load (written by a `pg_dump` newer than 16, or a pre-V18 export) is
refused before the TRUNCATE can empty the database, and both CI and the local migration test go red on
a `psql` or `pg_dump` that is not major 16, all of them reading one named expected major.

**Depends on**: Nothing (independent of Phases 143 and 144)

**Requirements**: OPS-30, OPS-31, DOC-35, TEST-29, TEST-30

**Success Criteria** (what must be TRUE):
  1. Given a dump written by a `pg_dump` newer than 16, each of `db-import-cloudsql.sh`,
     `db-import-railway.sh` and `db-import-local.sh` exits non-zero before the TRUNCATE with a message
     naming the dump's version and 16, and the target's rows are unchanged (OPS-30).
  2. Given a pre-V18 dump holding a `COPY public.player_positions` block, each of the three scripts
     refuses before the TRUNCATE, points to the strip step in `docs/DB-MIGRATION.md`, and leaves the
     target unchanged; a major-16 dump without that block still imports as before (OPS-31).
  3. `docs/DB-MIGRATION.md`'s troubleshooting entries for a too-new dump and a pre-V18 dump say the
     import now refuses them up front, not that the TRUNCATE has run and the target is left empty
     (DOC-35).
  4. In both deploy workflows the `test-scripts` version step fails when `psql` or `pg_dump` is not
     major 16, and the preflight of `scripts/__tests__/db-migration.integration.test.sh` fails, naming
     the found and the expected major, when the client is not 16 (it already fails when the client is
     absent) (TEST-29, TEST-30).
  5. The expected client major (16) is written in one place that the import refusals, the CI step and
     the test preflight all read, so the Postgres 18 revisit changes one value.

**Plans**: 2/2 plans complete
**UI hint**: no

Plans:
- [x] 145-01-PLAN.md — OPS-30, OPS-31: a new sourced library, `lib/pg-major.sh` under scripts, writes `PG_EXPECTED_MAJOR=16` once and holds the file-only dump checks (D-01, D-07 to D-09); all three importers refuse a too-new, header-less or pre-V18 dump before any database contact or prompt (D-04, D-06). Tracer: db-import-local.sh refusing both dumps against the real `postgres:16` with the target unchanged; then railway through the type-to-confirm path, then cloudsql DB-free in `confirm-target.test.sh` (D-10, D-11), every new assertion red-checked (D-12)

**Wave 2** *(edits the library, the integration test and the tests README that 145-01 creates or changes)*
- [x] 145-02-PLAN.md — TEST-29, TEST-30, DOC-35: one shared client-major check in the library, read by the integration-test preflight (before Docker) and by the `test-scripts` version step in both workflows, red-checked by a PATH shim (D-01 to D-03, D-12); the DB-MIGRATION.md Shared entries, Prerequisites and Test Coverage, two CLAUDE.md bullets and the Postgres 18 todo rewritten; plus a rule 2(b) fix to `doc-links.test.sh`, which reds a clean checkout on a gitignored build directory

_The real scripts run against an ephemeral `postgres:16` on host port 55432 in
`db-migration.integration.test.sh`: Docker required, it prints a `SKIPPED` banner locally without
Docker and hard-fails under `CI=true`, so a local green is not the CI leg. Both workflows' `test-scripts`
jobs are pinned by `failsafe-binding.test.sh` and `ci-wiring.test.sh`: keep both green when editing the
version step. Run `bash scripts/__tests__/doc-links.test.sh` after the docs edit. Where the shared major
lives is a discuss-phase call; the CI step runs after checkout, so it can read a repo file. No new guard
suite (calibration rules 1 and 5): the CI step and the preflight fail loudly on their own._

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 143 — Frontend Residuals | 3/3 | Complete    | 2026-11-27 |
| 144 — Token Tournament Scope & POM Project Info | 2/2 | Complete    | 2026-11-29 |
| 145 — Import Refusals & Client-Major Checks | 2/2 | Complete    | 2026-11-29 |

Phases 1–142 (v0.1–v6.4): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v6.5** (started 2026-11-25). The three phases are independent and may run in any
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
- v6.4 archived: 2026-11-24
- v6.5 started: 2026-11-25
