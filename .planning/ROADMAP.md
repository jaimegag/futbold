# Roadmap: Futbold

**Updated:** 2026-10-05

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
- 🚧 **v5.9 Position Roles, Formation Import & gsd-core 1.16** — Phases 116–119 (in progress)

---

## Phases

_Phases 1–115 (v0.1–v5.8) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.8-ROADMAP.md` for the phases 114–115 breakdown._

**Active milestone: v5.9 Position Roles, Formation Import & gsd-core 1.16** (Phases 116–119). The
next Flyway migration is **V16**, and Phase 116 takes it (the POS-10/POS-11 match-history
backfill), so V17 is next after that.

- [x] **Phase 116: Position Roles & Format-Aware Translation** - LW/RW read as forwards, and match history and SubTime imports read LB/RB as LCB/RCB everywhere and CM as CDM in 9v9 only, via Flyway V16 (completed 2026-10-06)
- [x] **Phase 117: Formation-Aware 9v9 Import** - The operator picks a formation-aware import option from a written assessment, then a 9v9 import translates SubTime labels per the chosen formation (1-2-1-2-2-1 default, 1-3-2-3) with no CSV hand-editing (completed 2026-10-07)
- [x] **Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh** - gsd-core is on 1.16.0 with the standing probes re-run and recorded, defect 2 re-probed, and every CLAUDE.md section and memory note the changelog touches re-verified and updated, shrunk or retired (completed 2026-10-08)
- [x] **Phase 119: Residuals Paydown** - The fresh GCP rebuild proven on a throwaway project, README's frontend command matching CI, a 44px roster avatar tap target at phone width, and no second token POST from a closed-and-reopened Get Link dialog (completed 2026-10-09)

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

### Phase 116: Position Roles & Format-Aware Translation

**Goal**: What the app records and shows for where players played matches the roles the team
actually uses in 7v7 and 9v9: LW and RW read as forwards, LB/RB history and imports read as LCB/RCB,
and 9v9 central midfield reads as CDM. 7v7 CM history and every player's Preferred Positions are left
alone.

**Depends on**: Nothing (first phase of v5.9)

**Requirements**: POS-09, POS-10, POS-11, IMPT-15, IMPT-16

**Success Criteria** (what must be TRUE):
  1. LW and RW show in the forward group colour on every surface that colours or groups by position
     group (roster badges, player cards, the stats chips and position breakdown, the player-view
     badges), and the forward line reads LW, ST, RW everywhere positions are ordered. The backend and
     frontend vocabulary sources and their drift guards agree on the new order. Confirmed in a real
     browser, since jsdom cannot observe colour or layout.
  2. After Flyway V16, a match whose minutes were recorded as LB or RB reads LCB or RCB in the match
     view and in the stats position breakdown and pitch, in every format. CM minutes in a 9v9
     tournament (`tournaments.squad_size` 9) read CDM, and CM minutes in a 7v7 tournament are
     unchanged. No player's Preferred Positions change, and LB, RB and CM remain in the vocabulary.
     Proven by running V16 over a seeded database holding both formats (the `V13BackfillMigrationIT`
     precedent).
  3. A SubTime import into a 7v7 or 9v9 match records LB/RB minutes as LCB/RCB. A 9v9 import records
     CM minutes as CDM, and a 7v7 import keeps CM. LF/RF still translate to LCM/RCM as in D-96-04.
  4. In create mode the CSV is parsed before a tournament is picked, so the format is not known at
     parse time. The translation follows the tournament finally chosen: a 9v9 tournament gives CDM, a
     7v7 tournament keeps CM, changing the tournament before confirming changes the result, and
     whatever the preview shows for those positions is what gets saved. Attach mode, where the
     match's tournament is already known, behaves the same way.
  5. `cd backend && mvn -B verify` and `cd frontend && npm run lint && npm run test && npm run build`
     all pass (CLAUDE.md test gates), and CLAUDE.md's Database section says V17 is the next migration.

**Plans**: 4/4 plans complete

Plans:
**Wave 1**

- [x] 116-01-PLAN.md — Flyway V16 match-history rewrite (POS-10, POS-11). An operator gate first: the read-only prod collision pre-check, with V16 written only on a count of 0 (D-116-04). Tracer: V16 (LB/RB to LCB/RCB for squad_size 7/9 with NULL as 7, CM to CDM for 9; 11v11 and `player_positions` untouched; D-116-06 to D-116-08) proven by the new `V16PositionRewriteMigrationIT` over a database seeded at V15 with all formats. Then a mutation red-check, CLAUDE.md naming V17 as next with eight ITs, the demo seed's position minutes rewritten into post-V16 codes (no LB/RB/CM, stats 5/6 re-distributed, `player_positions` untouched), and `mvn -B verify`
- [x] 116-02-PLAN.md — SubTime import translation at confirm (IMPT-15, IMPT-16). Tracer: parse returns labels verbatim, and confirm translates via the new `PositionLabelTranslator.translate(label, squadSize)` using the resolved match's tournament, proven by the real 9v9 fixture round trip (D-116-01, D-116-02; supersedes D-96-03). Then the 7/9/11/NULL matrix, tournament-follows and attach parity, the D-116-05 collision 400, the D-96-03 pointer, and `mvn -B test`
- [x] 116-03-PLAN.md — LW/RW as forwards (POS-09). Tracer: the lockstep reorder to `…, LW, ST, RW` across `Position.java`, `POSITIONS` and both drift guards, plus the Test E flip pair (D-116-11). Then LW/RW to `'fwd'` (D-116-09), the PITCH front-three arc (D-116-10), and the frontend and backend unit gates

**Wave 2**

- [x] 116-04-PLAN.md — Real-browser and real-database verification on `futbold_demo` (POS-09, IMPT-15, IMPT-16): V16 applied (an old-seed `futbold_demo` records V16's loud failure once, then is repaired by re-running the fixed seed before V16 boots), forward colour and LW, ST, RW order on every named surface, the pitch arc without overlap at 168px and desktop, the D-116-05 message wrapping with no partial write, and an end-to-end import that follows the tournament finally chosen (7v7 keeps CM, 9v9 gives CDM)

**UI hint**: yes

### Phase 117: Formation-Aware 9v9 Import

**Goal**: A manager importing a 9v9 SubTime CSV can say which formation the team played, and the
position minutes land under that formation's roles with no hand-editing of the CSV. The phase opens
with an options assessment and an operator decision, and builds only the option the operator picks.

**Depends on**: Phase 116 (builds on its format-aware translation and its V16)

**Requirements**: IMPT-17, IMPT-18

**Success Criteria** (what must be TRUE):
  1. Before any build task, a written options assessment exists. It weighs a formation picker at
     import against at least one alternative, and says where translation applies given that create
     mode parses the CSV before a tournament is picked. The operator picks one option, and the choice
     is recorded in the phase's context before any import code changes.
  2. Importing a 9v9 match, the manager can choose the formation in the import flow. 1-2-1-2-2-1 is
     the default, and its result is exactly Phase 116's: LF/RF to LCM/RCM (D-96-04), LB/RB to
     LCB/RCB, CM to CDM.
  3. Choosing 1-3-2-3 translates LF/RF to LW/RW, plus any other label differences pinned down in
     discuss-phase, with no hand-editing of the CSV. A 9v9 CSV whose own columns contradict the
     chosen formation (non-zero minutes in CB or CF under 1-2-1-2-2-1,
     or in CM or ST under 1-3-2-3) is refused with a 400 that names the column and
     points at the Formation picker, and nothing is stored (D-117-14).
  4. A 7v7 import behaves exactly as after Phase 116 (the formation choice does not change its
     output), and in create mode the chosen formation applies once the tournament is known. The import
     flow stays usable at 360 to 390px, confirmed in a real browser, since jsdom cannot observe
     layout.
  5. `cd backend && mvn -B verify` and `cd frontend && npm run lint && npm run test && npm run build`
     all pass. If the chosen option stores a formation on a match or tournament, it takes Flyway V17
     (V16 is Phase 116's).

**Plans**: 6/6 plans complete
**UI hint**: yes

Plans:
**Wave 1**

- [x] 117-01-PLAN.md — Store the formation on the match (IMPT-17's Option B per D-117-01, IMPT-18). Tracer: Flyway V17 adds a nullable `matches.formation` (CHECK on `1-2-1-2-2-1`/`1-3-2-3`), backfilled to `1-2-1-2-2-1` for 9v9 matches only (D-117-02), carried through `Match` and `MatchResponse` to `GET /api/matches`, proven by MatchControllerIT on a real Postgres; the match form neither sets nor clears it (D-117-03). Then the new `V17MatchFormationMigrationIT` (exact per-match backfill, red-checked), CLAUDE.md naming nine ITs and V18 as next, and `mvn -B verify`
- [x] 117-03-PLAN.md — Formation picker in the import dialog (IMPT-18). Tracer: create mode, 9v9 tournament, a shadcn Select under Tournament reading `1-2-1-2-2-1 (default)` / `1-3-2-3`, its value sent at confirm (D-117-08, D-117-10). Then attach mode starting on the stored formation, re-derivation on every selection change, absent for 7v7/11v11/unresolved formats and never sent there (D-117-09, D-117-11), the new `ImportDialog.test.tsx`, red-checks and the frontend gate

**Wave 2**

- [x] 117-02-PLAN.md — Formation-aware confirm-time translation (IMPT-17 where translation applies, IMPT-18). Tracer: a 9v9 create-mode confirm under 1-3-2-3 saves LW/RW, full-back LB/RB, CM mids and ST through the single `PositionLabelTranslator.translate(label, squadSize, formation)` (D-117-04, D-117-05, D-117-07) and stores the formation (D-117-03). Then, test-first, the D-117-12 400s before any write, D-117-13 keep-stored/default, NULL outside 9v9, idempotent re-import and the LM+RM merge (D-117-06); then the (squadSize, formation) matrix, the new synthetic `test-game-9v9-1323.csv` under both formations, mutation red-checks and `mvn -B test`

**Wave 3**

- [x] 117-04-PLAN.md — Real-browser and real-database verification on futbold_demo. V17 applied behind a one-shot datasource (real dev DB untouched); the same unedited fixture stores different roles under each formation and the 7v7 roles with no picker; attach mode opens on the stored formation; idempotent re-import; a rolled-back 400; the picker at 360px and 390px in both modes (scroll fix on ImportDialog only if the footer is unreachable); final `mvn -B verify` and frontend gate

**Wave 4** (gap closure: D-117-14, review WR-01)

- [x] 117-05-PLAN.md — CSV-signature 400 in confirm (IMPT-18, D-117-14). Tracer: the committed 1-3-2-3 fixture confirmed under the default formation is refused before any write, with a 400 naming its CB column and the Formation picker, and still saves under 1-3-2-3. Then the reverse fixture (CM/ST under 1-3-2-3), the create/attach/keep-stored/fallback matrix, zero-minute columns ignored, a non-pair collision under 1-3-2-3, ROADMAP criterion 3 reworded; review IN-01 (a squad-size edit away from 9 clears that tournament's match formations, proven in TournamentControllerIT); red-checks, the review disposition (WR-01, IN-01, IN-02 fixed) and `mvn -B verify` last

**Wave 5** (gap closure)

- [x] 117-06-PLAN.md — Real-app check on futbold_demo (browser task run by the orchestrator, or routed to UAT). A rolled-back API probe proves the live backend serves D-117-14; then WR-01's create-mode repro and an attach-mode mismatch both show the 400 verbatim in the dialog's error paragraph, with every match's rows, formation and import_log unchanged

### Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh

**Goal**: The installed GSD toolchain is 1.16.0, and every claim CLAUDE.md and the memory notes make
about it is true on 1.16.0: re-verified, then updated, shrunk or retired, with the standing
regression probes re-run and recorded. Docs and probes only, no new guards (CLAUDE.md calibration
rules 1 and 5).

**Depends on**: Nothing (independent of Phases 116 and 117; Phase 107 is the worked example)

**Requirements**: TOOL-03, TOOL-04, DOC-25

**Success Criteria** (what must be TRUE):
  1. gsd-core 1.15.0 to 1.16.0 is installed, and the installer output is captured in the phase
     summary, including whether it printed a local-patches notice (CLAUDE.md predicts none, since
     `gsd-local-patches/` was deleted 2026-09-27).
  2. The three standing regression probes are re-run on 1.16.0 with their results recorded:
     `83-audit-count-sweep.sh` (10/10 expected), the `init.phase-op 87` probe, and the 33-hook
     manifest hash check.
  3. Defect 2 (the `milestone_name` read path) is re-probed on 1.16.0 in a throwaway worktree at the
     v5.8 close commit, the only state where it reproduces. The standing monitor todo is closed if it
     is fixed, or re-stamped with the 1.16.0 result if not.
  4. Every CLAUDE.md section and memory note touched by the 1.16.0 changelog is re-verified by source
     read or a throwaway-worktree probe, then updated, shrunk or retired, with its version stamp
     refreshed. That includes a recorded probe of whether `gates.confirm_transition: false` lets
     `/gsd-verify-work` write the phase checkbox, which would remove the "Phase completion is NOT
     automatic" wall. The result is recorded either way.
  5. `bash scripts/__tests__/doc-links.test.sh` prints "Results: N passed, 0 failed" in a clean
     throwaway worktree (CLAUDE.md is a live doc), and the scratch worktrees are removed afterwards.

**Plans**: 4/4 plans complete
**UI hint**: no

Plans:
**Wave 1**

- [x] 118-01-PLAN.md — Upgrade and standing probes (TOOL-03, TOOL-04). An operator `checkpoint:human-action` first: the executor snapshots the 1.15.0 tree outside the repo, then the operator runs `/gsd-update` and pastes the installer output (D-09). Tracer: install health checks or a D-11 rollback, then the audit-count sweep run, recorded verbatim, restamped in CLAUDE.md and committed behind a clean-worktree doc-links run. Then `init.phase-op 87`, the hook manifest hashes (count taken from the manifest), the local-patches outcome, a changed-file index, and defect 2 probed in a throwaway worktree at tag v5.8 (D-19), with the monitor todo closed or restamped to the eighth version

**Wave 2**

- [x] 118-02-PLAN.md — `gates.confirm_transition` probe and the changelog sweep (DOC-25). Tracer: an installed-source read plus a throwaway-worktree `config-set`/`config-get`/`phase.complete 118` run decides whether to adopt the flag (live `config.json` key added, wall section shrunk) or restamp the section as still broken (D-12, D-13). `close_phase_todos` is re-grepped separately (D-13a). Then the full changelog read from 1.15.0 to the installed version, intersected with a fresh claim grep (D-14), each touched CLAUDE.md claim re-verified with content anchors (D-15, D-04), and the gate-verb exit-code grep (D-16)

**Wave 3**

- [x] 118-03-PLAN.md — Memory notes and close-out (DOC-25). Tracer: `gsd-phase-completion-not-automatic.md` taken from the 118-02 verdict through to the D-17 table. Then the D-18 duplicates (including MEMORY.md's inline archival block), the record-session note re-verified per state verb in a throwaway worktree, and every ledger-routed note. Then the D-10 text amendment (or a recorded no-op), the folded todo closed with `git mv` (D-08), and the final clean-HEAD doc-links gate with scratch cleanup (D-07)

**Wave 4** (gap closure: 118-VERIFICATION gap, review WR-01)

- [x] 118-04-PLAN.md — Correct the `gates.confirm_transition` routing side effect in CLAUDE.md (DOC-25). Tracer: the installed 1.16.0 verify-work.md and transition.md anchors quoted first, then the "Phase completion" sentence rewritten to say the flag skips the only CONTEXT-aware Next Up block and verify-work's own list leads with `/gsd-plan-phase {next}`, to be overridden by the discuss-first `ls` check, and the routing paragraph's sole-signal clause replaced with both remaining signals pointing at planning; CLAUDE.md committed alone behind a clean-HEAD doc-links run. Then the discuss-first memory note, WR-01 set to fixed, and the phase-close hand-offs. Prose only, no guard

### Phase 119: Residuals Paydown

**Goal**: Four named residuals carried out of v5.6 to v5.8 are closed, each against its own
evidence: a fresh GCP bootstrap proven on a throwaway project, a README verification command that
matches CI, a roster avatar tap target that fits a thumb, and a Get Link dialog that cannot mint a
second token.

**Depends on**: Nothing (independent of Phases 116 to 118)

**Requirements**: OPS-20, DOC-26, ROST-17, ROST-18

**Success Criteria** (what must be TRUE):
  1. A fresh `scripts/bootstrap-gcp.sh` run on a throwaway GCP project brings Cloud SQL up with
     automated backups enabled (`gcloud sql instances describe futbold-db
     --format="yaml(settings.backupConfiguration)"` shows `enabled: true`), and the throwaway project
     is deleted afterwards, with the deletion confirmed. This is an operator-run checkpoint: it needs
     a billing-linked project the operator owns.
  2. README's frontend verification command matches what CI's `test-frontend` job runs, or says what
     the extra `vite build` adds, and `bash scripts/__tests__/doc-links.test.sh` prints "Results: N
     passed, 0 failed" in a clean throwaway worktree.
  3. On `/roster` at phone width (360 to 390px), the avatar link offers a tap target of at least
     44x44px with no visual layout change to the row or card, and it is still a pointer-only
     duplicate of the name link (one tab stop per player). Confirmed in a real browser, since jsdom
     cannot observe layout.
  4. Closing and reopening the Get Link dialog while a token request is in flight cannot fire a
     second token-generation POST, proven by a regression test that was red-checked against the
     unfixed component.
  5. `cd frontend && npm run lint && npm run test && npm run build` all pass (CLAUDE.md frontend
     test gate).

**Plans**: 5/5 plans complete
**UI hint**: yes

Plans:
**Wave 1**

- [x] 119-01-PLAN.md — Frontend residuals (ROST-18, ROST-17). Tracer: three ROST-18 reopen tests written first and red against the unfixed GetLinkDialog. The fix reads per-player in-flight state from the MutationCache (useMutationState on a shared mutation key, compared with the open player at render), and onSuccess returns its pinned-id invalidation so "Generating..." holds until the link lands. The test is red-checked against 9264ed54's component (D-12), and M1 gives the per-player case its teeth. Then a 44px invisible `before:` hit area inside PlayerAvatarLink and the frontend gate with `--no-file-parallelism`. Last, a checkpoint where Claude in the interactive session runs measurement M through a same-origin iframe at 360, 390 and 1280px: hit box, 8/8 edge probes, layout A/B and Tab order (D-15)
- [x] 119-02-PLAN.md — README vs CI (DOC-26). Tracer: quote both workflows' test-frontend jobs, the Dockerfile's `npm run build` and both deploy paths (Cloud Run docker build, Railway builder) before the edit (D-08). Then one clause under the unchanged frontend command, saying CI runs only tsc -b, lint and unit tests and that the bundle is first built in the deploy-time Docker image build (D-07). Doc-links runs in a clean throwaway worktree before the commit
- [x] 119-03-PLAN.md — Throwaway GCP bootstrap (OPS-20), all cloud commands run by Claude in the interactive session. Gate 1 (`checkpoint:decision`): a read-only pre-flight records the gcloud default and picks a fresh `futbold-ops20-<yymmdd>` id, the billing account and a nonexistent-repo GITHUB_REPO, then the operator confirms the create. Tracer: create, billing link, bootstrap as shipped with every override unset, and the backupConfiguration describe quoted verbatim. Gate 2: the operator confirms the delete, then DELETE_REQUESTED is proven, the gcloud default restored (MATCH) and the phase directory leak-scanned for real ids (D-01 to D-06)

**Wave 2** (gap closure: 119-VERIFICATION gap OPS-20, review WR-01, WR-03, IN-01, IN-05)

- [x] 119-04-PLAN.md — Review fixes (ROST-18, DOC-26). Tracer: R4 written first and red against the unfixed GetLinkDialog. A pending Regenerate, carried as a `regenerate` mutation variable and read per player from the MutationCache, shows the existing disabled confirm step instead of the link it will revoke; the confirm flag clears when the player's token changes (WR-01). IN-01's comment is corrected. R4 is red-checked against 3615cdb0, and M2 gives its per-player step teeth. Then WR-03: SHARE-03 restores spies before real timers, ROST-18 moves after C16, a red-check proves the leak was real, and the frontend gate runs with `--no-file-parallelism`. Last, IN-05 splits README's frontend sentence and qualifies the Railway clause behind a clean-worktree doc-links run, and the four findings are set to fixed
- [x] 119-05-PLAN.md — OPS-20 re-run. Tracer: a bounded IAM-readiness wait (30 read-only WIF list probes, 10s apart, fail loud) before the pool create in `bootstrap-gcp.sh`, proven both ways against a stub gcloud with CLOUDSDK_CONFIG isolated, and committed. Then 119-03's throwaway procedure against the fixed script: gate 1 and the run (backupConfiguration describe quoted verbatim, readiness attempt recorded), gate 2 with DELETE_REQUESTED, MATCH and a clean leak scan (D-01 to D-06)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 116 — Position Roles & Format-Aware Translation | 4/4 | Complete    | 2026-10-06 |
| 117 — Formation-Aware 9v9 Import | 6/6 | Complete    | 2026-10-07 |
| 118 — gsd-core 1.16.0 Upgrade & Notes Refresh | 4/4 | Complete    | 2026-10-08 |
| 119 — Residuals Paydown | 5/5 | Complete    | 2026-10-09 |

Phases 1–115 (v0.1–v5.8): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.9** (started 2026-10-05). Phase 116 takes Flyway **V16**; the next free
migration after it is **V17**.

---

## Backlog

_(empty)_

---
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
