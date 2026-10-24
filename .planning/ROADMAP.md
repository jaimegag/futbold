# Roadmap: Futbold

**Updated:** 2026-10-17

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
- 🚧 **v6.0 Roster Rework, Residuals & Railway Off** — Phases 123–127 (in progress)

---

## Phases

_All phases 1–122 (v0.1–v5.10) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.10-ROADMAP.md` for the phases 120–122 breakdown._

**Active milestone: v6.0 Roster Rework, Residuals & Railway Off** (Phases 123–128). Phase 123 takes
Flyway **V18** (it drops the `player_positions` table), so **V19** is the next free migration once it
lands; Phases 124–126 make no schema change (127's is a discuss-phase decision). v6.0 rather than v5.11 by operator call, since a table
is dropped.

- [x] **Phase 123: Preferred Positions Removal** - A manager adds and edits players with no position choice, preferred positions are gone from the roster, the player view and the player API, and Flyway V18 drops `player_positions` after its data is exported to a local file (completed 2026-10-18)
- [x] **Phase 124: Roster Rework** - `/roster` is built around actual positions: color-coded group badges, labeled text-pill actions under a centered header, a sortable Last appeared column, a season tag, and no keyboard route to a deactivated player's name (completed 2026-10-19)
- [x] **Phase 125: Railway Teardown & Paused Docs** - A runbook takes Railway to $0, and the workflow, setup doc, README and CLAUDE.md all describe Railway as paused with Cloud Run as the only live deploy target (completed 2026-10-20)
- [x] **Phase 126: Residuals Paydown** - The v5.9 and v5.10 named residuals this milestone took on are closed: 7v7 import refusal wording, a NULL-squad-size test, the card tier tie-break, squad size locked once matches exist, a failed-Regenerate test, and two doc fixes (completed 2026-10-21)
- [x] **Phase 127: Roster Actual Positions by Last Season** - Each player's Actual Positions badges on `/roster` come from their own last season played instead of all time (completed 2026-10-22)
- [x] **Phase 128: Address tech debt: v6.0 review residuals** - The v6.0 audit's tech debt is fixed or deferred with a reason: review findings left open (126 WR-01 first) and three stale verification reports (completed 2026-10-23)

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

### Phase 123: Preferred Positions Removal

**Goal**: A manager manages players without ever choosing preferred positions, and the data and table
behind them are gone. Actual positions, which come from the minutes a player played, are the only
positions the app shows. The `Position` vocabulary stays, because imports and actual positions use it.

**Depends on**: Nothing (first phase of v6.0)

**Requirements**: POS-12, POS-13, POS-14

**Success Criteria** (what must be TRUE):
  1. A manager can add a player with just a name and a jersey number, and edit an existing player,
     with no "Main positions" field on the form and no position-related validation error (POS-12).
  2. `/roster` shows no Preferred Positions in the desktop table or the mobile card stack, the player
     view's Stats tab shows no preferred-position badges, and the player API responses carry no
     `positions` field. The Actual Positions column, the trading card and the SubTime import behave
     exactly as before (POS-13).
  3. Before V18 runs, the existing preferred-position rows are written to a local file the operator
     can open, and that file is not committed to the repo. After V18 the `player_positions` table is
     gone and the app boots on a database that held the pre-V18 data (POS-14).
  4. What touched the old table still works on the V18 schema: the DB-migration integration test
     (`scripts/__tests__/db-migration.integration.test.sh`, which today hard-codes 12 application
     tables and a `player_positions` row count) passes with Docker running, and the demo seed
     (`scripts/seed-demo.sql`) still loads.
  5. CLAUDE.md's Database section matches the schema: the table count is right, `player_positions` is
     no longer listed, V18 is described as dropping it, and V19 is named as the next migration.
     `cd backend && mvn -B verify` and `cd frontend && npm run lint && npm run test && npm run build`
     pass (CLAUDE.md test gates).

**Plans**: 4/4 plans complete

Plans:
**Wave 1**

- [x] 123-01-PLAN.md — Backend and schema (POS-12, POS-13, POS-14). Tracer: create and edit a player with name and jersey only, over raw JSON, through the trimmed `PlayerDto`/`PlayerService`/`Player` and the V18 schema (`DROP TABLE player_positions`), red-checked in `PlayerControllerIT` with a `PlayerViewControllerIT` no-`positions` assertion (D-05). Then the DB-migration suite at 11 tables with its fixture and self-checked README figure, the demo seed loading on V18, the CLAUDE.md/README/DB-MIGRATION wording, and full `mvn -B verify`
- [x] 123-02-PLAN.md — Frontend (POS-12, POS-13). Tracer: the Add/Edit player dialogs save exactly `{name, jerseyNumber}` through the real form, mutation and fetch (new `PlayerForm.test.tsx`, D-10). Then `/roster` without the Preferred column and the mobile `Pref` row, keeping `Actual` (D-08), and the Stats tab without its Preferred Positions block (D-07). `PositionBadge.tsx` is kept for Phase 124. Frontend gate

**Wave 2**

- [x] 123-03-PLAN.md — Export and ship (POS-14). Operator `psql \copy` of Cloud SQL to the untracked `local/preferred-positions-<YYYYMMDD>.csv`, with counts cross-checked and the file proven gitignored (D-01–D-04). Then a blocking-human approval of the one-way deploy, then the interactive session pushes main and dispatches Cloud Run once (D-05, D-06)

**Wave 3**

- [x] 123-04-PLAN.md — Prod confirmation (POS-13, POS-14). Run provenance and all four jobs green, no Railway run, and the operator's Cloud SQL read showing V18 with the table gone. Prod `/roster`, the Add Player dialog and the Stats tab load with no preferred positions (D-06)

**UI hint**: yes

_Scope notes: Order inside the phase is stop reading and writing preferred positions, then export,
then add V18, so no code path touches the table when it drops. The export has to run against the real
database before V18 reaches it; which database or databases (local dev, Cloud SQL), and the file's
location and format, are discuss-phase decisions, and the file must live somewhere untracked. Code
that reads preferred positions today: `Player.java`, `PlayerDto`, `PlayerService`, `PlayerViewDto`
and `PlayerViewService` on the backend; `PlayerForm`, the roster columns and the player-view
`StatsTab` on the frontend. Criterion 4 is an accident class, not a threat: the integration test's
fixture inserts into the table and asserts its count, and removing that assertion changes the suite's
self-checked assertion count, which `scripts/__tests__/README.md` must match. `docs/DB-MIGRATION.md`
row counts are a dated run record, left as written._

### Phase 124: Roster Rework

**Goal**: `/roster` is built around the positions a player has actually played. The width preferred
positions freed holds labeled action pills and two new columns, so a manager sees at a glance who
plays where, who played last, and which season a player joined.

**Depends on**: Phase 123

**Requirements**: ROST-19, ROST-20, ROST-21, ROST-22, ROST-23, ROST-24

**Success Criteria** (what must be TRUE):
  1. Each Actual Positions badge carries the GK/DEF/MID/FWD group color that preferred positions used
     to have, in the desktop table and in the mobile card stack (ROST-19).
  2. Row actions are labeled text pills (Edit, Deactivate or Reactivate, Get Link, Delete) instead of
     icon buttons, and the Actions header is centered over them. The mobile card stack still fits at
     360px with no horizontal scroll (ROST-20, ROST-21).
  3. A sortable "Last appeared" column shows the date of each player's most recent match and is blank
     for a player who has never played. A season tag shows the season of the earliest tournament the
     player was in a squad for, and is blank until their first squad (ROST-22, ROST-23).
  4. A deactivated player's name cannot be reached by keyboard: it is not in the tab order and is not
     exposed as a link, while active players' names still are (ROST-24).
  5. The layout claims are confirmed in a real browser, since jsdom cannot observe layout: header
     centering at desktop width, pill fit, and the 360px card stack. `cd frontend && npm run lint &&
     npm run test && npm run build` passes (CLAUDE.md test gate), plus `mvn -B verify` if the roster
     API gains fields.

**Plans**: 3/3 plans complete

Plans:
**Wave 1**

- [x] 124-01-PLAN.md — Backend (ROST-22, ROST-23). Tracer: `lastAppeared` on `GET /api/players`, the latest match date with recorded minutes (D-01–D-03), red-checked in `PlayerControllerIT` over seeded squads and stats. Then `joinedSeason`, the lowest non-null season of any squad, SCHEDULED included (D-09–D-12), on the list and every single-player response, from two aggregate queries keyed by player id. Full `mvn -B verify`
- [x] 124-02-PLAN.md — Frontend data columns (ROST-22, ROST-23). Tracer: a new `RosterPage.test.tsx` renders the backend's JSON through the real players query into a "Last appeared" date (D-03, D-04). Then the Joined column, null-last sorting in both directions under the pinned active grouping (D-05, D-11), and the mobile `Last: … · season` line (D-06–D-08). Frontend gate

**Wave 2**

- [x] 124-03-PLAN.md — Frontend visual rework (ROST-19, ROST-20, ROST-21, ROST-24). Tracer: labeled outline pills from one `PlayerRowActions`, centred under a centred Actions header on desktop and on their own card row on mobile (D-13–D-16). Then group-coloured `PositionBadge` for Actual Positions with the neutral badge deleted (D-17–D-19), and a deactivated name as plain text out of the tab order (D-20). CLAUDE.md badge bullet, frontend gate; real-browser layout checks are handed to `/gsd-verify-work`

**UI hint**: yes

_Scope notes: Phase 124 follows 123 because the color coding moves to Actual Positions once Preferred
Positions is gone, and the freed width is what the pills and new columns use. The roster table is
hidden below `md` and the card stack takes over (Phase 98 finding), so header centering is only
checkable at 768px and up, while the pills must fit the card stack at 360px. Pills are buttons, so CLAUDE.md's notes on `truncate` and computed `display` apply. The data
behind Last appeared and the season tag is not in the roster payload today; whether it arrives as
new player API fields or is derived client-side from data the page already loads is a discuss-phase
decision, as is what counts as having "appeared" (squad membership or recorded minutes). ROST-24 is
the v5.7 Phase 112 residual: the avatar link was made pointer-only, but a deactivated player's name
stayed focusable. The feature lives in `frontend/src/features/roster/`._

### Phase 125: Railway Teardown & Paused Docs

**Goal**: Railway costs nothing and the repo says so plainly. Cloud Run is the only live deploy
target, Railway is paused, and a runbook says how to bring it back. The Railway artifacts stay in the
repo so a restart needs no rebuild.

**Depends on**: Nothing (independent of Phases 123 and 124)

**Requirements**: OPS-21, OPS-22, OPS-23

**Success Criteria** (what must be TRUE):
  1. docs/RAILWAY-TEARDOWN.md exists and walks an operator through deleting the Railway project with
     its services and Postgres, removing the `RAILWAY_TOKEN` GitHub secret, downgrading or cancelling
     the plan so cost reaches $0, and restarting Railway later (OPS-21).
  2. The runbook deletes the project in the Railway dashboard (which itself asks for the project
     name) and removes the `RAILWAY_TOKEN` secret with one `gh secret delete` command. No teardown
     script ships: the operator has no Railway CLI and will not install one (OPS-22, amended at
     discuss).
  3. `.github/workflows/ci-railway.yml`, `docs/RAILWAY-SETUP.md`, the README and CLAUDE.md all describe
     Railway as paused with Cloud Run as the only live deploy target, and the script guards stay green:
     the failsafe-binding and ci-wiring suites, and `bash scripts/__tests__/doc-links.test.sh` in a
     clean checkout (OPS-23).
  4. The operator has run the teardown against the live project: the Railway dashboard shows no
     project and a $0 plan, and `RAILWAY_TOKEN` is gone from the repo's GitHub secrets. This is an
     operator-run checkpoint (the milestone goal's "cost reaches $0"), proving the artifacts above
     work on the real account.

**Plans**: 2/2 plans complete

Plans:
**Wave 1**

- [x] 125-01-PLAN.md — Runbook and paused docs (OPS-21, OPS-22, OPS-23). Tracer: the teardown runbook (D-01–D-04), the paused header on `.github/workflows/ci-railway.yml` (D-05, byte-identical below it) and the README's `## Railway (paused)` section, committed and green through failsafe-binding, ci-wiring and doc-links in a clean worktree. Then the README, setup-runbook banner, CLAUDE.md and PROJECT.md wording (D-06–D-08), and paused notes in the DB-migration, R2, frontend and backend docs (D-07). No script, no test

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 125-02-PLAN.md — Live teardown, operator checkpoint (OPS-21, OPS-22; SC4). Read-only pre-flight, then the operator runs the runbook's steps 0–4 (dashboard delete, `gh secret delete RAILWAY_TOKEN`, plan to $0, DNS cleanup), then a read-only health check that Cloud Run, its secrets and its environment are untouched

**UI hint**: no

_Scope notes: The two CI guard suites parse `ci-railway.yml` (identical job set, deploy gating), so
"paused" is a comment or description change, never a job or trigger change. `scripts/db-export-railway.sh`
and `scripts/db-import-railway.sh` stay; the DB-migration integration test runs them. Discuss
dropped the teardown script (no Railway CLI on the operator's machine), so no committed test is added.
The new doc is not yet on disk, so this file keeps its path un-backticked (ROADMAP.md and STATE.md are
scanned by the doc-links gate). Railway
Postgres is deleted without an export by operator decision, since Cloud SQL holds the real data._

### Phase 126: Residuals Paydown

**Goal**: The v5.9 and v5.10 named residuals this milestone took on are closed rather than carried
forward, each with the smallest change that closes it and no new guard.

**Depends on**: Nothing (independent of Phases 123, 124 and 125)

**Requirements**: IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28, DOC-29, DOC-30

**Success Criteria** (what must be TRUE):
  1. Attaching a 9v9 CSV to a match in a 7v7 tournament is refused with a message that tells the
     operator to use a 9v9 tournament's match (IMPT-21). A confirm-level test again proves a NULL
     squad size is treated as 7, by adding `null` to an existing parameterized case rather than a new
     test (TEST-27).
  2. On the trading card, when two positions tie on rounded percentage, the one with more raw minutes
     ranks first and pitch order only breaks a remaining tie, so a position with fewer minutes cannot
     take the primary tier (CARD-27).
  3. A tournament with no matches lets the manager change its squad size. Once it has a match, the
     Edit form shows squad size read-only with the note "Squad size is fixed once matches exist —
     delete the matches to change it", and the backend refuses a changed size with 409 (MATCH-16).
     Confirmed in a real browser.
  4. A committed test covers a Get Link Regenerate that fails within the same session (TEST-28).
  5. The position-mapping doc's two 11v11 sentences are reworded and IMPT-15's 1-3-2-3 LB/RB carve-out
     is written down (DOC-29). The four archived SUMMARY files that use the `requirements-addressed`
     key use `requirements-completed` instead, so `summary-extract` reads them (DOC-30).

**Plans**: 5/5 plans complete

Plans:
**Wave 1**

- [x] 126-01-PLAN.md — Squad size locked once matches exist, backend (MATCH-16). Tracer: `hasMatches` on every tournament response from a derived `existsByTournamentId`, pinned on raw JSON (D-126-04). Then the 409 on a changed size once matches exist, same size accepted and a stored NULL read as 7 (D-126-06), the two formation-gate ITs moved onto direct repository writes, the two round-trip comments reworded (D-126-08), and `mvn -B verify`. No migration
- [x] 126-02-PLAN.md — Import residuals (IMPT-21, TEST-27). Tracer: the attach-mode 7v7 refusal wording with each mode's exact string asserted (D-126-01). Then `null` on the existing attach-mode parameterized test, red-checked, no new test method (D-126-02), and `mvn -B verify`
- [x] 126-03-PLAN.md — Card tie-break and Get Link test (CARD-27, TEST-28). Tracer: the tier ranking breaks a rounded-pct tie on raw minutes before pitch order, CB 331 vs ST 334 making ST primary (D-126-03). Then R7, a same-session failed Regenerate keeping the confirm step re-enabled, red-checked against two broken gates (D-126-11), and the frontend gate

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 126-04-PLAN.md — Squad size locked once matches exist, Edit form (MATCH-16). Tracer: the `Tournament` type's `hasMatches` drives a disabled Squad Size Select with the fixed-size note (D-126-04, D-126-05). Then the unlocked Edit, Add and stale-form 409 cases, the fixture field in eleven typed test fixtures, the frontend gate, and the real-browser check for a tournament with and without matches (D-126-07, end-of-phase UAT)
- [x] 126-05-PLAN.md — Doc fixes (DOC-29, DOC-30). Tracer: the position-mapping doc's two 11v11 sentences, the 1-3-2-3 LB/RB carve-out, both 7v7 refusal texts and the squad-size lock, green through doc-links in a clean worktree (D-126-09). Then a decision checkpoint on the SUMMARY key (`summary-extract` reads `requirements-completed`, not the `requirements` that D-126-10 names) and the four-file rename read back through `summary-extract` (D-126-10)

**UI hint**: yes

_Scope notes: Gates are `cd backend && mvn -B verify`, the frontend gate (`npm run lint && npm run
test && npm run build`) and `bash scripts/__tests__/doc-links.test.sh` in a clean checkout.
MATCH-16 closes the v5.9 `matches.all` cache window and leftover-formation residuals by removing the
edit path rather than re-translating existing matches (see Out of Scope in the milestone's
requirements); it also leaves the Phase 117 behavior "squad size leaving 9 clears the match
formations" unreachable whenever matches exist. The Edit form is the only UI in the phase. DOC-30's
four files are the 118-01, 118-02, 118-03 and 120-01 SUMMARY files under `.planning/milestones/`,
which the doc-links gate does not scan. Every item is a small fix or a doc edit, so CLAUDE.md
calibration rules 1, 2 and 5 apply: no new guard, and findings after the first gap-closure round are
recorded as named residuals._

### Phase 127: Roster Actual Positions by Last Season

**Goal**: The Actual Positions badges on `/roster` show where each player has played in their own
most recent season, not across their whole history. A player who sat out the team's newest season
keeps the badges from the last season they actually played.

**Depends on**: Phase 124 (builds on its group-coloured Actual Positions badges, ROST-19)

**Requirements**: ROST-25

**Success Criteria** (what must be TRUE):
  1. Each player's Actual Positions badges come from their position minutes in their own last
     season played, the latest season in which they have recorded minutes. The existing selection
     rules are unchanged: 10% share floor, top 3 (ROST-25).
  2. A player whose last season differs from the team's newest season still shows that season's
     badges, and a player with no minutes in any season shows none, as today.
  3. The desktop table and the mobile card stack show the same badges in the GK/DEF/MID/FWD group
     colours. The player-view API gains no field (T-124-01 boundary).
  4. A test proves two players with different last seasons are each scored on their own season.
     The frontend gate passes, plus `mvn -B verify` if the backend changes.

**Plans**: 2/2 plans complete

Plans:
**Wave 1**

- [x] 127-01-PLAN.md — Last-season position minutes on the player API (ROST-25). Tracer: `lastSeasonPositionMinutes` on `GET /api/players` from one aggregate query and a service-side pick, two players with different last seasons each scored on his own season, pinned on raw JSON (D-127-01, D-127-02, D-127-05, D-127-06). Then the null-season rules (D-127-03, D-127-04), zero-minute seasons never chosen, the empty list, the player-view no-key assertion (D-127-08) and `mvn -B verify`. No migration

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 127-02-PLAN.md — Roster badges from the new field (ROST-25). Tracer: `/roster`'s Actual Positions from the players query's `lastSeasonPositionMinutes` in the table and the card stack, with the all-time breakdown request removed, red-checked against a disagreeing all-time stub (D-127-06, D-127-07). Then the field in seven typed `Player` fixtures, the `actualRole.ts` header comment, the frontend gate and the real-browser check (D-127-09, D-127-10, end-of-phase UAT)

**UI hint**: no

_Scope notes: Filed from Phase 124 UAT
(.planning/todos/pending/2026-10-19-roster-actual-positions-from-each-players-last-season.md). The
operator chose "each player's own last season" over "the team's latest season for everyone". Today
`frontend/src/features/roster/RosterPage.tsx` makes one all-time position-breakdown query.
`StatsService.getPositionBreakdown`'s season filter applies to the whole team, so getting each
player's season needs a new aggregate or a per-player pick (compare `findJoinedSeasons`, Phase
124's earliest-season query). Discuss-phase decides:
- the null-season fallback (all time, or no badges);
- whether a lexical MAX of the `2025-26` format is the right ordering;
- that the player Stats tab and `/cards` stay all-time.

The UI hint is no because the badge markup is unchanged; only the data behind it changes._

### Phase 128: Address tech debt: v6.0 review residuals

**Goal**: v6.0 closes with a clean slate. The review findings and the stale verification reports
that the v6.0 milestone audit carried as tech debt are fixed, or deferred with a written reason.

**Depends on**: Phase 127

**Requirements**: None. Tracked by review-finding ids and D-128-01..13 (`128-CONTEXT.md`)

**UI hint**: no (D-128-13; plan with `--skip-ui`)

**Plans:** 4/4 plans complete

Plans:
**Wave 1**

- [x] 128-01-PLAN.md — List caches refresh after match, squad, stats, import and season writes (126 WR-01). Tracer: useDeleteMatch invalidates tournaments.all and players.all, pinned by a red-checked spy test (D-128-01, D-128-02, D-128-03). Then create, update, squad update, import confirm, stats save and reset, and tournament update, each with its spy test, and the frontend gate
- [x] 128-02-PLAN.md — Roster table residuals (124 IN-01, IN-04, IN-05). Tracer: Last appeared and Joined sort through one consistent nulls-last comparator with a pinned jersey tiebreak, S3/S4 tightened and S5/S6 added (D-128-04). Then the divider and Delete grouped, the confirm tests looped over both action surfaces, the frontend gate and a 360px/768px browser check (D-128-07, D-128-08, D-128-13)
- [x] 128-03-PLAN.md — Backend and copy residuals (124 IN-02, IN-03, 126 IN-02, IN-03). Tracer: player create answers from an empty NO_ACTIVITY snapshot, pinned on the POST response (D-128-05). Then the IT seeds on database-assigned ids with mvn -B verify (D-128-06), the tier comparator comment (D-128-09) and the byte-identical lock message (D-128-10)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 128-04-PLAN.md — Dispositions set to fixed with their commits, then every stale v6.0 verification report refreshed through /gsd-execute-phase NNN, with all five reading passed and planning state restored (D-128-11, D-128-12). Not autonomous: the operator runs the refreshes in a second session

_Scope notes: Filed from the v6.0 milestone audit (`.planning/v6.0-MILESTONE-AUDIT.md`, tech-debt
decision list). Candidates for discuss-phase to bound:
- 126 WR-01: match create/delete/import mutations don't invalidate `tournaments.all`, so the Squad
  Size select can look editable for up to 60s and then fail on save with the 409;
- the untriaged info findings, 124 IN-01..IN-05 and 126 IN-02/IN-03: fix each, or set `deferred`
  with a reason;
- the `players.all` 60s lag after match entry (optional; existing pattern);
- re-verify Phases 123, 124 and 126, whose VERIFICATION.md reads stale after later v6.0 phases
  edited files they cover.

The Railway billing check (2026-10-28) stays a dated operator todo and is out of scope._

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 123 — Preferred Positions Removal | 4/4 | Complete    | 2026-10-18 |
| 124 — Roster Rework | 3/3 | Complete    | 2026-10-19 |
| 125 — Railway Teardown & Paused Docs | 2/2 | Complete    | 2026-10-20 |
| 126 — Residuals Paydown | 5/5 | Complete    | 2026-10-21 |
| 127 — Roster Actual Positions by Last Season | 2/2 | Complete    | 2026-10-22 |
| 128 — Address tech debt: v6.0 review residuals | 4/4 | Complete    | 2026-10-23 |

Phases 1–122 (v0.1–v5.10): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v6.0** (started 2026-10-17). Phase 123 takes Flyway V18; V19 is the next free
migration after it. Phases 125 and 126 are independent of 123 and 124 and of each other.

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
