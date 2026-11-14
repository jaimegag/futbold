# Roadmap: Futbold

**Updated:** 2026-11-05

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
- 🚧 **v6.2 Minors' Data & Identity History Scrub** — Phases 134–136 (in progress)

---

## Phases

_All phases 1–133 (v0.1–v6.1) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v6.1-ROADMAP.md` for the phases 129–133 breakdown._

### 🚧 v6.2 Minors' Data & Identity History Scrub (In Progress)

**Active milestone: v6.2** (Phases 134–136, started 2026-11-04). No phase adds a Flyway migration, so
**V19** stays the next free one, and repo visibility stays private throughout. The order is measure
and scrub HEAD, rewrite history locally, then publish. Phase 134 builds the counts-only measurement
and takes the real player names and team name out of HEAD as ordinary commits. Phase 135 rewrites
history from a verified backup and repoints the SHA citations in tracked docs. Phase 136 makes the
one force-push (with explicit operator approval at that step), proves a Cloud Run deploy from the
rewritten `main`, settles what GitHub still holds for old SHAs, and cleans up every old copy.

**Standing rule for all three phases:** no real player name, real team name or GCP identity value is
written into any tracked file, commit message or planning artifact. Counts, paths and labels only.
The replacement expressions and the measurement live in `local/`, which is never tracked.

- [x] **Phase 134: HEAD Scrub & Counts-Only Measurement** - The operator can re-run a counts-only measurement from `local/`, and HEAD holds no real player name or team name after green, ordinary commits (completed 2026-11-07)
- [x] **Phase 135: History Rewrite & Reference Repoint** - Rewritten local history holds no real name, team name or project-specific GCP identity value in any blob or commit message, tracked SHA citations resolve against it, and a restorable backup exists first (completed 2026-11-09)
- [x] **Phase 136: Publish, Cleanup & Done Docs** - The rewritten history is force-pushed with approval and deploys green, GitHub-side exposure is known and recorded, every old copy is gone, and the docs say the scrub is done (completed 2026-11-14)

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

### Phase 134: HEAD Scrub & Counts-Only Measurement

**Goal**: The operator can measure, by category and without printing a single value, how much real
player-name, team-name and GCP-identity data the repo holds in HEAD, in every blob of every ref and
in every commit message. The tracked files at HEAD then hold no real player name and no real team
name, because they were replaced with the synthetic Riverbend FC set as ordinary commits on top of
the existing history. No real player name, real team name or GCP identity value is written into any
tracked file, commit message or planning artifact along the way: counts, paths and labels only.

**Depends on**: Nothing (first phase of v6.2)

**Requirements**: PRIV-01, PRIV-02

**Success Criteria** (what must be TRUE):
  1. One command run from `local/` prints counts only, per category (player names, team name and
     derived forms, GCP identity values) and per scope (HEAD, every blob of every ref, every commit
     message). Run before any edit, it reads nonzero wherever the source todo or the Phase 129
     inventory recorded hits, so a later 0 means something, and an empty or missing expressions list
     makes it fail instead of reporting 0. Its output never contains an entry of the expressions
     list, and neither the script nor the list is tracked (`git ls-files` shows neither, and
     `local/` is gitignored) (PRIV-02).
  2. After the scrub, the same measurement reads 0 in HEAD for player names and for the team name and
     its derived forms (abbreviations and the custom-domain slug), across the live tests, CLAUDE.md,
     the archived planning documents, and this phase's own plans, summaries and reviews. Every
     replacement comes from the synthetic Riverbend FC set in `scripts/seed-demo.sql` (PRIV-01).
  3. `cd frontend && npm run lint && npm run test && npm run build` passes, `cd backend && mvn -B verify`
     passes with Docker running, and every `bash scripts/__tests__/*.test.sh` suite passes. No test was
     deleted, skipped or weakened to get green: each edited test asserts the same behavior under
     synthetic data (PRIV-01).
  4. The scrub is ordinary commits on top of the existing `main`: every commit that existed before the
     phase still has the same hash, and the new commit messages measure 0 (PRIV-01).

**Plans**: 6/6 plans complete
**UI hint**: no

Plans:
**Wave 1**
- [x] 134-01-PLAN.md — Counts-only engine, apply and value gate in `local/` (PRIV-02). Tracer: one synthetic needle measured, swapped in a throwaway worktree, re-measured at 0 and refused by the D-11 gate; then the SC4 snapshot, every D-06 scope and D-07 unit with GCP parity in the `git log --all -S` unit, and the three D-08 refusals

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 134-02-PLAN.md — Generator and D-02 classification in `local/` (PRIV-01). Tracer: a synthetic names file generated into a filter-repo list and map, applied in a worktree and re-measured at 0; then classify, exclusions by label and path, `--broad` subtraction and the SC2 replacement-source check

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 134-03-PLAN.md — Operator writes the names file and classifies coincidental hits (checkpoint), then the counts-only baseline and the pre-edit test totals are committed before any scrub edit (PRIV-02, SC1, SC3)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 134-04-PLAN.md — Live-file scrub (PRIV-01). Tracer: LeagueStandingsTable.test.tsx swapped, re-measured at 0, frontend gate green, committed alone; then every other live path, map held to the tests, no test weakened

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 134-05-PLAN.md — Planning docs token-swapped (D-15), CLAUDE.md swapped then reworded, with the D-16 re-fingerprint carve-out and the D-19 v4 note; doc-links green in a clean worktree

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 134-06-PLAN.md — D-16 eligibility counted (already-stale reports, 0 eligible expected), D-19 todo filed, after-table recorded, full gate equal to the baseline, SC4 proven (no pre-phase hash changed, nothing pushed)

**Cross-cutting constraints:** <!-- gsd:generated -->
- D-11: every commit passes `bash local/134-value-gate.sh` before and `--last-commit` after

_Scope notes: Order inside the phase is the measurement first, then the scrub, so the baseline is on
record before the first edit. The real-to-synthetic mapping and the expressions list are written once
into `local/` and are the same input Phase 135's rewrite uses, so HEAD and the rewritten history carry
identical replacements; both stay untracked, because a tracked list would be a list of the names. A
tracked CI guard against re-introduction is out of scope (calibration rules 1 and 5), and an empty-list
failure is a defect class (a wrong directory or a typo), not a guard against the owner. The surface the
source todo measured on 2026-11-03 is names in 18 tracked files (one live test,
`frontend/src/features/roster/PlayerTable.test.tsx`, plus 17 archived planning documents under
`.planning/milestones/`) and the team name in 8 (CLAUDE.md and
`frontend/src/features/tournament/LeagueStandingsTable.test.tsx` among them); re-measure rather than
trust those counts. Which derived forms to list (abbreviations, initials with a surname, the
custom-domain slug) is a discuss-phase decision, settled by checking each against the Phase 129 identity
inventory so the two lists overlap on purpose. Text replacement touches neither file paths, ref names
nor annotated-tag messages, so decide at discuss whether the measurement counts those too: a hit
there is invisible to the three scopes PRIV-02 names, and Phase 135 needs different filter-repo
options to fix one. Editing archived planning documents changes bytes that verification fingerprints
hash, so some archived phases may read stale. Archived phases are history, and whether that matters is
a discuss decision (CLAUDE.md, "Verification fingerprints"). The scrub commits stay local until
Phase 136: an ordinary push would publish a HEAD without names on top of history that still holds
them. The phase touches `frontend/` and `backend/`, so the CLAUDE.md gates are run explicitly; the
full frontend suite is flaky under default parallelism on this box, so a `--no-file-parallelism` run
is the true result. The hint is no: tests, docs and a local script, no screen. No schema change, so
V19 stays free._

### Phase 135: History Rewrite & Reference Repoint

**Goal**: The repo's history is rewritten locally, from a verified backup, so that no blob in any ref
and no commit message holds a real player name, the real team name or a derived form of it, or any of
the 10 project-specific GCP identity values (3 generic resource names stay, Phase 135 D-01), and every commit SHA that a tracked doc cites resolves against the
rewritten history. Nothing is pushed. No real player name, real team name or GCP identity value is
written into any tracked file, commit message or planning artifact along the way: counts, paths and
labels only.

**Depends on**: Phase 134 (its measurement, its expressions list and the scrubbed HEAD)

**Requirements**: PRIV-03, SEC-05, DOC-33

**Success Criteria** (what must be TRUE):
  1. Before any history is rewritten, a mirror backup of the repo (every ref, all 43 tags) exists
     outside the repo and restores into a scratch directory with the same refs. This is a
     precondition of the rewrite, not a deliverable that closes here: OPS-24 is mapped to Phase 136,
     where the backup is deleted once the publish is verified.
  2. The counts-only measurement run against the rewritten repository reads 0 for player names and
     for the team name and its derived forms, in every blob of every ref (branches and all 43 tags)
     and in every commit message (PRIV-03).
  3. Every historical version of the pre-Phase-96 CSV fixtures and of the screenshots under
     `docs/images/` is gone or is the synthetic replacement. The text measurement cannot read pixels,
     so the images are checked by eye, including the earliest versions of the card and stats
     screenshots (PRIV-03).
  4. The same measurement reads 0 for the 10 project-specific GCP identity values (the 3
     generic resource names `SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER` stay, recorded by label, D-01), and straight after the rewrite the
     HEAD tree matches the pre-rewrite tree except in files that held an identity value, so the
     rewrite changed history and not the product. SEED-001 is then marked resolved and archived to
     `.planning/milestones/seeds/` (SEC-05).
  5. Every SHA citation in tracked docs that named a commit before the rewrite names a commit in the
     rewritten history, repointed from filter-repo's commit-map; any that never resolved is listed by
     count and reason, not silently kept. After the last post-rewrite commit,
     `bash scripts/__tests__/doc-links.test.sh` passes in a clean checkout and the measurement still
     reads 0 (DOC-33).

**Plans**: 5/5 plans complete
**UI hint**: no

Plans:
**Wave 1**
- [x] 135-01-PLAN.md — Rewrite inputs in `local/` and the pre-rewrite baseline (PRIV-03, SEC-05). Tracer: the 10 GCP literals and fakes (D-01, D-02), the substitution map and the real filter-repo callback run over every HEAD byte to a predicted HEAD tree measured at 0; then the counts-only baseline, the D-08 verdict and the Setup/Before record

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 135-02-PLAN.md — Mirror backup proven by restore, the 21 branches deleted, checkpoint 1 (package check and go), one in-place `git filter-repo` run, refs and commit-map proven, HEAD tree equal to the prediction (SC1, SC4 tree)

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 135-03-PLAN.md — Post-rewrite measurement in every scope at 0 for names, team forms and the 10 GCP values, kept labels nonzero by design, TEAM_ABBR residual, one version per substituted path, then checkpoint 2 with the D-12 eye check of every image (SC2, SC3, SC4)

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 135-04-PLAN.md — SHA repoint through the commit-map (DOC-33). Tracer: CLAUDE.md end to end; then every tracked file, byte-level proof per repoint commit, the full regression gate, the Phase 134 D-16 carve-out and the record

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 135-05-PLAN.md — Checkpoint 3 and the SEED-001 resolve-and-archive commit under the archive policy (SEC-05), all suites, then the closing measurement and the clean-checkout doc-links run as the last steps (SC5)

_Scope notes: Order inside the phase is the backup first and proven restorable, then the rewrite, then
the measurement, then the SHA repoint and the SEED-001 archive as ordinary commits on the rewritten
`main`, then a final measurement and the clean-checkout doc-links run. Everything committed after the
rewrite is part of what Phase 136 publishes, so the last measurement comes last. `git filter-repo` is
not installed (`brew install git-filter-repo`). Its inputs all live in `local/`: a `--replace-text`
expressions file mapping each real name, the team name and the 10 project-specific identity values to the Phase 134
synthetic replacements, and `--replace-message` for commit and tag messages. Old screenshots and CSV
blobs have to be dropped or substituted, because text replacement cannot clean pixels, and replacing
text inside a binary blob can corrupt it, which the tree comparison in criterion 4 would catch.
filter-repo expects a fresh clone and refuses an in-place run without `--force`, removes the `origin`
remote (Phase 136 re-adds it), and writes the old-to-new map to `.git/filter-repo/commit-map` with
full 40-character SHAs. Tracked docs cite 7- and 8-character forms, so the repoint needs a prefix
lookup, and SHA-shaped strings that are not commits (digests, fingerprints) are left alone. Whether to
rewrite a fresh clone or this repo in place is a discuss decision, tied to what happens to the 22 local
branches (OPS-26, Phase 136). The repoint edits archived SUMMARY files, so verification fingerprints may
read stale, the same call as Phase 134 (CLAUDE.md, "Verification fingerprints"). The SEED-001 move
follows the CLAUDE.md archive policy: the source todo cites the seed by path, so repoint that citation
in the same commit as the move, and re-run `bash scripts/__tests__/archive-policy.test.sh` because the
repoint also edits CLAUDE.md. The seed's `resolved:` record names this phase as the delivering phase;
the push that ends the exposure on GitHub is Phase 136. Run the other `scripts/__tests__` suites after
the repoint too. If Phase 134's baseline shows an identity value in a HEAD file whose behavior
depends on it, replace it at the source in an ordinary commit before the rewrite instead of letting the
rewrite change it. The phase takes no untrusted external input, so a short register of realistic
failure modes (a missed spelling, a corrupted binary, a dangling SHA) is enough. The hint is no: no
screen is built._

### Phase 136: Publish, Cleanup & Done Docs

**Goal**: The rewritten history is the only history that exists anywhere the operator controls or can
reach. The remote carries it, the live app deploys from it, the backup and every old local copy are
gone, and what GitHub may still hold for old SHAs is known and written down. CLAUDE.md, the SEED-001
assessment and the source todo describe the scrub as done. No real player name, real team name or GCP
identity value is written into any tracked file, commit message or planning artifact along the way:
counts, paths and labels only.

**Depends on**: Phase 135

**Requirements**: OPS-25, OPS-27, OPS-28, OPS-24, OPS-26, DOC-34

**Success Criteria** (what must be TRUE):
  1. Rewritten `main` and all 43 tags are force-pushed only after the operator gives explicit approval
     at the push step itself. Afterwards `git ls-remote` shows every remote ref (branch and tag) at a
     commit of the rewritten history, none at a pre-rewrite SHA, and 43 tags (OPS-25).
  2. One Cloud Run CI/CD `workflow_dispatch` from the rewritten `main` runs its test, scan and
     deploy jobs green, and on the live site the manager can log in and open `/roster` (OPS-27).
  3. The operator knows whether old commits are still fetchable from GitHub by SHA (a sample of
     pre-rewrite SHAs from the commit-map probed against the remote, result recorded as counts), and
     one of two things is true: a GitHub Support purge is requested and confirmed, or the remaining
     exposure is written down as a precondition to making the repo public (OPS-28).
  4. Only after criteria 1 and 2 hold, the Phase 135 backup is deleted (OPS-24 closes here, because
     "deleted once the publish is verified" is only true after the deletion). Afterwards no
     operator-controlled copy holds the old objects: the 22 local branches are deleted or rewritten,
     the reflog is expired and unreachable objects are pruned, any other clone is deleted or
     re-cloned from the rewritten remote, and the counts-only measurement over every object in the
     local object store, not only the reachable ones, reads 0 in every category (OPS-24, OPS-26).
  5. CLAUDE.md, the SEED-001 assessment from Phase 129 and the source todo describe the scrub as done:
     what was rewritten, that pre-rewrite SHAs no longer exist, the force-push as the one-time
     exception to the push policy, and the GitHub-side exposure from criterion 3. The doc-links gate
     passes in a clean checkout of the final `main` (DOC-34).

**Plans**: 6/6 plans complete
**UI hint**: no

Plans:
**Wave 1**
- [x] 136-01-PLAN.md — Publish (OPS-25). Tracer: the commit to push measured at 0, origin re-added, GitHub protection re-checked, a dry run whose counts equal an independent expectation; then the approval at the push step (D-04), one atomic force-push of main and the 43 tags, and every remote ref proven at a rewritten object

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 136-06-PLAN.md — Fix plan for the red first dispatch (OPS-27, calibration rule 2(b)). Tracer: the failing import statement reproduced with a pg_dump 18 client and the PostgreSQL 16 client recipe proven on ubuntu 26.04; then that client step in test-scripts of both workflows, the libxslt upgrade in the frontend image, every local gate green, and an ordinary push of main at the operator's go

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 136-02-PLAN.md — Deploy (OPS-27). Tracer: one Cloud Run CI/CD dispatch on the pushed commit, five jobs green; then the operator's live `/roster` check (D-05) and the record

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 136-03-PLAN.md — GitHub-side exposure (OPS-28). Tracer: commit-map kept in `local/` (D-07), about 100 pre-rewrite SHAs probed with controls, counts only (D-02); then the operator files the Support purge request, not awaited (D-01), and the make-public todo gains two preconditions (D-03)

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 136-04-PLAN.md — Cleanup (OPS-24, OPS-26). Tracer: `--scope objects` in the local measurement and a clone search; then the deletion go (D-06), backup and `.git/filter-repo/` removed, reflog expired, unreachable objects pruned, every object measured at 0 (D-08)

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 136-05-PLAN.md — Done-docs (DOC-34). Tracer: the CLAUDE.md section through the value gate and a clean-checkout doc-links run (D-10); then the SEED-001 Outcome (D-11), the source todo closed (D-12), the final measurement and an ordinary push (D-13)

_Scope notes: Order inside the phase is approval and push, the ref check, the dispatch, the GitHub-side
probe, backup deletion, local cleanup, then docs. The backup is the way back until criteria 1 and 2
hold, so its deletion is deliberately late, and after it there is no rollback. The force-push breaks
the "only push main + tags, never force" policy once. Approval is asked at the push step itself,
showing the ref list and counts, and cannot be given in advance by approving this milestone. Check
first whether `main` or the tags are protected on GitHub; if so, lifting and restoring that
protection belongs to the same approved step. filter-repo removed `origin` in Phase 135, so the remote
is re-added before the push. `workflow_dispatch` runs the remote workflow, so the dispatch must follow
the push, and a green run also deploys, so what goes live is the rewritten tree. OPS-28 has two
branches: a Support purge can take days to be confirmed, so decide at discuss whether to wait or to take
the written-down branch with the request recorded as pending; both meet the requirement as worded.
The later make-the-repo-public todo already points at OPS-28's record, so the DOC-34 text is where it
must be findable. DOC-34 waits for the probe, because the remaining exposure is what it describes, so
its commit is an ordinary push on top of the rewritten `main` (the force-push is the only exception),
measured counts-only before it is pushed. Other clones include worktrees, other machines and any
scratch clone from Phase 135. Close the source todo by hand: its `resolves_phase` is null, so no phase
close moves it. The phase changes no application code, so the frontend gate is not required unless it
ends up touching `frontend/`; the dispatch's own jobs are the deploy gate. The hint is no: no screen is
built._

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 134 — HEAD Scrub & Counts-Only Measurement | 6/6 | Complete    | 2026-11-07 |
| 135 — History Rewrite & Reference Repoint | 5/5 | Complete    | 2026-11-09 |
| 136 — Publish, Cleanup & Done Docs | 6/6 | Complete    | 2026-11-14 |

Phases 1–133 (v0.1–v6.1): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v6.2** (started 2026-11-04). The three phases run in sequence: 135 needs 134's
measurement, expressions list and scrubbed HEAD, and 136 publishes what 135 rewrote. No migration is
planned, so V19 stays the next free one.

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
