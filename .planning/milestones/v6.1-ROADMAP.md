# Roadmap: Futbold

**Updated:** 2026-10-24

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
- 🚧 **v6.1 Security Posture & Dependency Upgrades** — Phases 129–133 (in progress)

---

## Phases

_All phases 1–128 (v0.1–v6.0) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v6.0-ROADMAP.md` for the phases 123–128 breakdown._

### 🚧 v6.1 Security Posture & Dependency Upgrades

**Active milestone: v6.1** (Phases 129–133, started 2026-10-24). No phase adds a Flyway migration, so **V19** stays
the next free one. The order is measure, fix, then gate: Phase 129 records what is exposed, Phases
130 and 131 clear the fixable findings on each stack, and Phase 132 adds the deploy gate only once
the tree is clean, so the gate starts green instead of blocking the first deploy. Phase 133 closes
the carried-forward residual list last, so its fixes land on the upgraded stack.

- [x] **Phase 129: Security Baseline & Review Policy** - Trivy findings for both stacks and both runtime images are recorded and triaged, SEED-001's identity exposure is inventoried with a written go/no-go, and CLAUDE.md says found defects are fixed by default (completed 2026-10-25)
- [x] **Phase 130: Backend Upgrade** - The backend runs the latest Spring Boot 3.5.x with dependencies and base image bumped, all ten ITs green, and a rescan shows no untriaged fixable HIGH/CRITICAL finding (completed 2026-10-27)
- [x] **Phase 131: Frontend Upgrade & Node Wording** - Frontend dependencies and base image are current within their majors, the frontend gate is green, a rescan is clean, and the README leads its Node prerequisite with 24 (completed 2026-10-29)
- [x] **Phase 132: Pre-Deploy Scan Gate & Close Step** - A trivy job gates every Cloud Run deploy at a settled threshold, and the milestone-close procedure records each milestone's security posture (completed 2026-10-29)
- [x] **Phase 133: Carried-Forward Residuals Sweep** - Every residual PROJECT.md carries forward is re-checked and either fixed or closed with a reason, so the list ends empty (completed 2026-10-30)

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

### Phase 129: Security Baseline & Review Policy

**Goal**: The app's exposure is measured before anything is changed. What trivy finds in the backend
and frontend dependencies and in both runtime images, and where real GCP identity values sit in HEAD
and in history, are recorded and triaged into a worklist and a decision. The review policy that
governs the rest of v6.1, found defects are fixed by default, is in place before the next phase's
review findings arrive.

**Depends on**: Nothing (first phase of v6.1)

**Requirements**: SEC-01, SEC-04, DOC-32

**Success Criteria** (what must be TRUE):
  1. A baseline scan record covers all four targets: the backend Maven dependencies, the frontend npm
     lockfile, and the `eclipse-temurin:21-jre-alpine` and `nginx:alpine` runtime images as the repo's
     Dockerfiles build them. It names the tool version and scan date and gives each finding's
     severity, package, installed version and fixed-in version (SEC-01).
  2. Every finding has a disposition, either fix (saying whether DEP-01, DEP-02 or DEP-03 carries it)
     or not-affected with a written reason, so Phases 130 and 131 start from a worklist and nothing is
     left untriaged (SEC-01).
  3. Every GCP identity value SEED-001 names (project id, project number, service-account addresses,
     Cloud SQL instance name, Artifact Registry path) is inventoried in HEAD and in history, per value
     and per path, with the commands that produce the counts so a reader can re-run them (SEC-04).
  4. The scrub options (history rewrite, service-account rotation, a fresh project, doing nothing) are
     compared on cost and reversibility and the assessment ends in a written go/no-go. No history is
     rewritten: every commit that existed before the phase still has the same hash (SEC-04).
  5. CLAUDE.md's calibration rule 2 reads in two parts. The one-round limit still bounds new guards and
     hardening, and found defects (WR/IN review findings, UAT issues) are fixed in the current plan by
     default, with carrying one requiring a written reason. The cheap-prose-fix exemption and the
     named-residuals wording do not contradict it (DOC-32).

**Plans**: 5/5 plans complete

Plans:
**Wave 1**

- [x] 129-01-PLAN.md — Review policy and phase-start safeguards (DOC-32, SEC-04). Tracer: snapshot every pre-phase commit hash into `local/129-pre-phase/`, build the gitignored real-values file from repo discovery, and red-check a pre-commit value gate that refuses any pending line carrying a real GCP identity value (D-08, D-11). Then CLAUDE.md calibration rule 2 split into (a) the guard/hardening round limit and (b) found defects fixed in the current plan by default (D-15), committed through the gate, with doc-links green in a clean worktree

**Wave 2**

- [x] 129-02-PLAN.md — Dependency scans (SEC-01). Tracer: one DB snapshot, `trivy fs --scanners vuln` over `backend/pom.xml`, JSON committed, every finding triaged fix (carrier DEP-01/DEP-02), not-affected with a reachability sketch, or no-fix-upstream, and the `129-SCAN-BASELINE.md` header, triage rules and worklist created; SEC-01's text gains the third disposition (D-01 to D-06). Then the frontend lockfile with dev dependencies, dev-only findings separated with evidence, and DEP-03 filled

**Wave 3**

- [x] 129-03-PLAN.md — Image scans and final worklist (SEC-01). Tracer: base tags pulled with digests recorded, both images built locally under neutral tags (never pushed) and proven on their bases by layer prefix, and the backend image scanned and triaged consistently with backend-deps (D-07). Then the frontend image, the finalized per-carrier worklist, and the whole-record completeness checks across all four targets

**Wave 4**

- [x] 129-04-PLAN.md — SEED-001 assessment (SEC-04). Tracer: PROJECT_ID inventoried by label in HEAD and history with its 2026-08-22 baseline and re-run commands. Then every value and discovered identifier, the unmeasured GitHub-side surfaces, the options compared on cost, breakage and reversibility, the written go/no-go with preconditions, a bare-filename seed pointer (still dormant), and the closing no-rewrite and no-real-value proofs (D-08 to D-14)

**Gap closure** *(from 129-VERIFICATION.md, gaps_found 4/5)*

- [x] 129-05-PLAN.md — Rule 2 dividing line and the phase's review findings (DOC-32). Tracer: CR-01's dividing line lands in rule 2(b): a guard that misses another spelling, route or shape is hardening under (a), screened by rule 1 first, and a guard wrong on input it already documents or tests is a defect under (b). It is committed through the value gate with doc-links green in a clean worktree, the Phase 84 WR-03 example is routed to (a), and CR-01 is recorded fixed. Then WR-02 to WR-04 and IN-01 to IN-03 in CLAUDE.md, WR-01 in the out-of-repo memory mirror (edited, not committed), all eight findings fixed in `129-REVIEW-FIX.md` and the disposition record, and an operator checkpoint on the wording (D-15)

_Scope notes: Order inside the phase is DOC-32 first, so the new policy governs this phase's own
review; then SEC-01, which is the only output Phases 130 and 131 need; then SEC-04, which gates nothing
but Phase 133's SEED-001 bullet. Trivy is on the dev machine already, and Docker Desktop is available
for building the two images. Where the scan record lives is a discuss-phase decision; keep it inside
the phase directory, because a new top-level `.planning/` entry needs a classification-table row
(CLAUDE.md close procedure step 6, enforced by `scripts/__tests__/archive-policy.test.sh`). The
SEED-001 assessment lists real identity values, so whether the written inventory stores the values
or only counts and paths is also a discuss-phase decision, since a document of real values adds one
more place they live. SEED-001's own 2026-08-22 measurement (97 commits for the project id, 23 for
the project number) is the comparison baseline; re-measure, don't trust it. The phase takes no
untrusted external input, so a short register of realistic failure modes is enough._

### Phase 130: Backend Upgrade

**Goal**: The backend runs the latest Spring Boot 3.5.x with its dependencies and runtime base image
current, and a rescan shows nothing fixable and untriaged. Spring Boot 4.0 and Spring Framework 7
stay out of scope.

**Depends on**: Phase 129

**Requirements**: DEP-01, DEP-02

**Success Criteria** (what must be TRUE):
  1. The parent in `backend/pom.xml` is the latest Spring Boot 3.5.x available on the day the phase
     runs, and `cd backend && mvn -B verify` passes with Docker running: all ten ITs CLAUDE.md lists
     pass, none is `@Disabled` or dropped to get green, and the unit-only `mvn -B test` passes too
     (DEP-01).
  2. A rescan of the backend Maven dependencies and the rebuilt backend image shows no HIGH or
     CRITICAL finding with a fix available that is not already triaged not-affected, with a reason, in
     the Phase 129 baseline record or the Phase 130 rescan record (`130-RESCAN.md`). The runtime base
     image reference is bumped or confirmed current (DEP-02).
  3. The Failsafe binding survives the parent bump: `bash scripts/__tests__/failsafe-binding.test.sh`
     passes, and the pom's own Failsafe comment names the version the new parent actually pins
     (DEP-01).
  4. After one push and Cloud Run dispatch the live site works: the manager can log in and open
     `/roster`, a tournament and a match, re-uploading one existing player's photo on `/roster` stores
     it in R2 and it renders, and the backend's startup log shows Flyway at V18 with no migration or
     mapping error (DEP-01).

**Plans**: 4/4 plans complete

Plans:
**Wave 1**

- [x] 130-01-PLAN.md — Spring Boot 3.5.x parent (DEP-01, D-10 step 1). Tracer: parent at the latest 3.5.x from Maven Central, proven by `mvn -B test`, `mvn -B clean verify` with all ten ITs clean and the Failsafe guard green (D-12). Then the Failsafe comment names the effective-POM version with the plugin node unchanged (D-11), ROADMAP criteria 2 and 4 reworded (D-03, D-07) with doc-links green in a clean worktree, and the phase's one trivy DB snapshot plus the post-parent scan that lists the residuals for Plan 02

**Wave 2**

- [x] 130-02-PLAN.md — Explicit bumps and residuals (DEP-01, DEP-02, D-10 step 2). Tracer: the R2 transport slice, AWS SDK to the latest 2.x in lockstep with netty-nio-client excluded, proven by the dependency tree and a packaged-jar boot with R2 configured (D-04, D-06). Then the Cloud SQL connector to the latest 1.x, the Testcontainers BOM import settled on evidence (D-05), BOM property overrides for every within-major residual, the full gate, and a scratch rescan with no fixable HIGH or CRITICAL left apart from D-01's two

**Wave 3**

- [x] 130-03-PLAN.md — Rescan record (DEP-02, D-03, D-08). Tracer: the backend-deps rescan committed and triaged in the new `130-RESCAN.md` under Phase 129's unchanged rules, with D-01's two spring-webmvc CRITICALs not-affected on a re-run reachability grep. Then the base tags pulled with digests beside Phase 129's, the image rebuilt with --pull under a neutral local tag and scanned (brotli gone), the diff against Phase 129 and the worklist, and a blocking D-02 checkpoint raised only for an unclear excluded-major finding

**Wave 4**

- [x] 130-04-PLAN.md — Deploy (DEP-01, D-09, D-07). The interactive session pushes main and dispatches Cloud Run once; the run is checked against the pushed sha, the live revision's log shows the 3.5.x banner and Flyway at V18 with no identity value leaving `local/`, and the operator confirms login, `/roster`, a tournament, a match and an R2 photo re-upload

_Scope notes: Phase 130 needs only SEC-01's triage from Phase 129, and is independent of Phase 131 (a separate stack with a separate suite), so each is revertible on its own. Order inside the phase is the Boot parent first, because its BOM moves most transitive
versions and may clear many Phase 129 findings by itself; then explicit version bumps for what is
left; then the base image. Java 21 stays. The Failsafe plugin and its redundant `integration-tests`
execution must not be touched (CLAUDE.md, "What this guard structurally cannot cover" item 2); the
pom comment that names Failsafe 3.5.2 is the one line a parent bump can make wrong, and it is a prose
fix. Criterion 3 is the dependency-bump accident class from calibration rule 1, not a new guard. The
phase touches `backend/` only, so the frontend gate is not required unless it ends up touching
`frontend/`. Whether the live deploy happens here or once with Phase 131 is a discuss-phase decision,
but the backend must have run on Cloud Run before Phase 132's gate dispatch. No schema change, so V19
stays free._

### Phase 131: Frontend Upgrade & Node Wording

**Goal**: The frontend's dependencies and runtime image are current within their majors, with a major
only where a CVE requires one, a rescan shows nothing fixable and untriaged, and the README tells a
new contributor to use the Node version the project actually runs.

**Depends on**: Phase 129

**Requirements**: DEP-03, DOC-31

**Success Criteria** (what must be TRUE):
  1. `cd frontend && npm run lint && npm run test && npm run build` passes, with no test deleted,
     skipped or weakened to get green (the CLAUDE.md frontend gate) (DEP-03).
  2. A rescan of the npm lockfile and the rebuilt frontend image shows no HIGH or CRITICAL finding with
     a fix available that is not already triaged not-affected, with a reason. Every major-version bump
     names the CVE that forced it, and the `nginx:alpine` and `node:24-alpine` references are bumped
     or confirmed current (DEP-03).
  3. The built bundle is checked in a real browser at desktop width and at 390px: login, `/roster`,
     `/matches`, `/stats`, `/cards` and a token player view render with no new console errors and no
     broken layout. jsdom can observe neither (DEP-03).
  4. README's Prerequisites bullet leads with a bolded Node.js 24 (what CI and the frontend image use),
     then says 20.19+ and 22.13+ are also supported and 21 and 23 are not, keeping the engine-range
     reason. The supported ranges are re-derived from the upgraded toolchain, not copied from the old
     wording (DOC-31).
  5. After one push and Cloud Run dispatch the live site works: the manager can log in and load
     `/roster` and `/stats`, and a player token link opens (DEP-03).

**Plans**: 5/5 plans complete
**UI hint**: no

Plans:
**Wave 1**

- [x] 131-01-PLAN.md — Pre-upgrade baseline (DEP-03, D-09, D-17). Tracer: the frontend gate green on the untouched tree with its test counts recorded, and the built dist served by `vite preview` on :5173 against the local backend (D-08). Then the interactive session captures six surfaces (login, `/roster`, `/matches` plus one match, `/stats`, `/cards`, a token view) at desktop and 390px with Claude-in-Chrome, console errors and warnings recorded, before any `frontend/package.json` change

**Wave 2**

- [x] 131-02-PLAN.md — Bumps and gate (DEP-03, D-01 to D-05). Tracer: zod and react-router-dom past CVE-2023-54404 and CVE-2026-53669, proven by the gate and a scratch scan under the phase's one trivy DB snapshot. Then every other direct dependency to its Wanted version with floors raised and the tree refreshed in place (`npm update --save`, no overrides, no major), the gate green with no test weakened, signatures verified, and a blocking D-04 checkpoint raised only if a runtime fixable HIGH or CRITICAL needs a major

**Wave 3**

- [x] 131-03-PLAN.md — Rescan record (DEP-03, D-06, D-07). Tracer: the lockfile rescan committed and triaged in the new `131-RESCAN.md` under Phase 129's unchanged rules, with the dev-only evidence re-checked (D-03). Then a decision checkpoint if the freshly pulled nginx:alpine still carries brotli-libs 1.2.0-r1, the image rebuilt with --pull under a neutral local tag and scanned, digests beside Phase 129's, the diff and the worklist

**Wave 4**

- [x] 131-04-PLAN.md — Post-upgrade browser check and README (DEP-03, DOC-31, D-12 to D-14). Tracer: the final tree's gate and its dist served on :5173. Then the six-surface matrix re-run and diffed against the baseline (no new console error, no new horizontal scroll, any new defect fixed here, D-18), and the phase's last edit: the README Node bullet led by a bolded Node.js 24 with ranges derived from every `engines.node` in the upgraded lockfile, DOC-31 and criterion 4 matched, doc-links green in a clean worktree

**Wave 5**

- [x] 131-05-PLAN.md — Deploy and live check (DEP-03, D-15, D-16, D-19). The interactive session pushes main and dispatches Cloud Run once; the run is checked against the pushed sha; Claude-in-Chrome checks the six surfaces at desktop in the user's own Chrome, read-only, with the user logging in and supplying the token link; then the folded README todo is closed by hand

_Scope notes: Phase 131 needs only SEC-01's triage from Phase 129 and is independent of Phase 130. DOC-31 lands after the bump on purpose, because the lockfile's engine ranges can move
with it, so the README sentence is the last edit in the phase. The source is the pending todo
`readme-node-24-primary-prerequisite` (cited by name, not by path, because the todo moves to
`todos/completed/` when the phase closes and this file is scanned by the doc-links gate); a phase that
passes through UAT does not close its own todos, so move it by hand. The hint is `no` because a
dependency bump has no design contract to write; the real-browser pass in criterion 3 replaces it.
The CLAUDE.md frontend gate is the verification, run explicitly, not assumed. No `backend/` change._

### Phase 132: Pre-Deploy Scan Gate & Close Step

**Goal**: A Cloud Run deploy cannot start while the tree carries a fixable finding at the threshold,
and every future milestone close records where the security posture stands. The gate starts green
because the upgrades landed first.

**Depends on**: Phases 130 and 131

**Requirements**: SEC-02, SEC-03

**Success Criteria** (what must be TRUE):
  1. A trivy job in `.github/workflows/ci-cloudrun.yml` runs on every deploy run and scans the
     backend dependencies, the frontend dependencies and both runtime images. `deploy` lists it in
     `needs`, so a red scan means no deploy (SEC-02).
  2. The threshold settled in discuss (for example HIGH/CRITICAL with a fix available) is shown to
     bite once: the job goes red against a target that carries a finding at the threshold and green on
     the current tree, with the evidence in the phase summary. This is a one-time red-check, not a
     committed guard (SEC-02).
  3. After a push and a `workflow_dispatch` of Cloud Run CI/CD on a real runner, the scan job is green
     and `deploy` proceeds. `bash scripts/__tests__/failsafe-binding.test.sh` and
     `bash scripts/__tests__/ci-wiring.test.sh` still pass. Railway parity is decided and written
     down: `ci-railway.yml` either carries the same job or says why it does not (SEC-02).
  4. CLAUDE.md's milestone-close procedure has a scan step that names the command, the pass condition
     and where the result is recorded, and MILESTONES.md states the security-posture line every
     milestone entry carries, so v6.1's own entry is the first to record one (SEC-03).

**Plans**: 3/3 plans complete

Plans:
**Wave 1**

- [x] 132-01-PLAN.md — Scan gate (SEC-02; D-01 to D-10, D-12). Tracer: the new scan script, scripts/security-scan.sh (pinned trivy 0.76.1 with sha256 check, fresh DBs, Maven warm-up) over `backend/pom.xml`, the first two `.trivyignore.yaml` entries, a byte-identical `security-scan` job in both workflows that `deploy` needs, and the two failsafe-binding corpus records re-anchored in the same commit (31/0, 41/0). Then the lockfile and both image targets, the zod entry and `--posture`; then the one-time red-check: FOUND in a stripped worktree, PASSED on the real tree, COULD NOT RUN on a bogus DB repository

**Wave 2**

- [x] 132-02-PLAN.md — Close step and docs (SEC-03, SEC-02; D-09, D-11, D-12). CLAUDE.md Close procedure item 0 (`bash scripts/security-scan.sh --posture`, pass condition, ignore-file re-review, posture line recorded in MILESTONES.md), the position-independent MILESTONES.md posture-line rule, the four-job job-set wording in CLAUDE.md, README.md and the Railway runbook; archive-policy, clean-worktree doc-links and the full suite loop green

**Wave 3**

- [x] 132-03-PLAN.md — Real-runner proof (SEC-02 criterion 3). The interactive session pushes main and dispatches Cloud Run CI/CD once; the run is checked against the pushed sha (security-scan and deploy green, all five jobs success, no Railway run) and the scan job's PASSED banner, four clean targets and DB dates are recorded

_Scope notes: The gate is added only after both upgrades so its first run is green instead of blocking the deploy on the baseline findings. `workflow_dispatch` runs the remote workflow, so the push comes first, and a green run
also deploys. The failsafe-binding guard already requires `deploy`'s `needs` to equal the set of every
other job, so adding the job to `needs` is what keeps it green by construction; no new guard or corpus
id is warranted, because a checker over the threshold's shape is the checker for the checker
(calibration rule 5) and the CI job itself fails loudly. `ci-railway.yml` is pinned by the guard
suites, so any change there keeps them green. The scan job must fail when the scanner cannot fetch
its database, never skip, and its output should say which of "found something" and "could not run"
it was. If the close-step result lands in a new top-level `.planning/` entry, CLAUDE.md close
procedure step 6 needs a classification row; keeping it in MILESTONES.md avoids that. The close
procedure's own text is read by `scripts/__tests__/archive-policy.test.sh`, so re-run it after the
CLAUDE.md edit._

### Phase 133: Carried-Forward Residuals Sweep

**Goal**: The residuals PROJECT.md has carried forward are each settled, fixed or closed with a
reason, so v6.1 hands over an empty list instead of a longer one.

**Depends on**: Phase 132

**Requirements**: DEBT-01

**Success Criteria** (what must be TRUE):
  1. Each carried-forward bullet under "Carried forward, not yet scoped" in `.planning/PROJECT.md` was
     re-checked against current code, docs or tooling and carries a disposition: fixed, naming the
     commit or phase, or closed with a written reason. None is left open, and the list ends empty
     (DEBT-01).
  2. Nothing is closed by silence. A bullet that no longer applies says why (already fixed, accepted
     under calibration rules 1 and 5, or upstream behavior and not a repo defect), and a bullet that
     is a real defect is fixed in this phase rather than re-carried, per the DOC-32 default (DEBT-01).
  3. Every fix that touches `frontend/` passes `cd frontend && npm run lint && npm run test && npm run build`,
     and every fix that touches `backend/` passes `cd backend && mvn -B verify` (DEBT-01).
  4. The SEED-001 bullet is closed against Phase 129's written go/no-go, not by re-deciding it, and
     `.planning/STATE.md`'s Open Gaps Carried Forward section lists nothing as open that PROJECT.md
     has closed (DEBT-01).

**Plans**: 3/3 plans complete

Plans:
**Wave 1**

- [x] 133-01-PLAN.md — Get Link residuals (DEBT-01; D-05, D-06, D-07). Tracer: C8's once-queue fix (`vi.resetAllMocks()` first in the top-level `beforeEach`), red-checked in a scratch worktree (C8 unmasked against a regressed component); the frontend gate; then a checkpoint where the interactive session measures the confirm-regenerate and no-token Generate views separately at 360px in Chrome into 133-BROWSER-CHECK.md (an overflow is fixed in the plan under rule 2(b)); IN-03 unchanged
- [x] 133-02-PLAN.md — CLAUDE.md records (DEBT-01; D-09, D-10, D-11). Tracer: gsd-core defect 2 re-probed on the installed version at tag `v6.0` and its version record rewritten, the monitor kept; the REVIEW-FIX/REVIEW-DISPOSITION reading note; clean-worktree doc-links and the full suite loop

**Wave 2**

- [x] 133-03-PLAN.md — The sweep (DEBT-01; D-01 to D-12). Tracer: SEED-001 closed against Phase 129's NO-GO and removed from STATE.md in one commit; the six reasoned strikes, each re-checked against current code; STATE.md Open Gaps down to the two out-of-scope todos; 133-VALIDATION.md seeded and TEST-F1 closed; the list proven empty with history intact; clean-worktree doc-links and the suite loop

_Scope notes: Sequenced last so fixes are verified on the upgraded stack and pass through the new gate; the phase also uses Phase 129's SEED-001 go/no-go and the DOC-32 policy. The open bullets at scoping (2026-10-24), to be re-derived from PROJECT.md at planning:
the v5.8 named residuals (backup atomicity is server-side and unverified; the no-same-basename
test-pair rule held by a comment only; the forward-compat `.d.ts` glob kept by operator decision),
the v5.7 remainder ("V16 is next" going stale, DOC-23), the v5.6 Phase 111 residuals (IN-03, the
combined step-4 360px measurement, C8's mock-queue order dependence), SEED-001, the REVIEW.md
frontmatter going stale after `--fix`, the documentation drift from Phase 87's CR-01, gsd-core
defect 2 (`milestone_name`), and TEST-F1 (the VALIDATION.md habit). Struck-through bullets are
history and stay. The Railway billing check and the gsd-core monitor todo are out of scope by
operator call. Closing a residual as accepted under the calibration rules is a valid disposition,
and no test or guard is built only to close one. If a fix turns out to be a UI change, add the
`**UI hint**` then; the sweep decides at discuss time._

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 129 — Security Baseline & Review Policy | 5/5 | Complete    | 2026-10-25 |
| 130 — Backend Upgrade | 4/4 | Complete    | 2026-10-27 |
| 131 — Frontend Upgrade & Node Wording | 5/5 | Complete    | 2026-10-29 |
| 132 — Pre-Deploy Scan Gate & Close Step | 3/3 | Complete    | 2026-10-29 |
| 133 — Carried-Forward Residuals Sweep | 3/3 | Complete    | 2026-10-30 |

Phases 1–128 (v0.1–v6.0): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v6.1** (started 2026-10-24). Phases 130 and 131 are independent of each other
(separate stacks, separate suites) and both follow 129; 132 follows both; 133 is last. No migration
is planned, so V19 stays the next free one.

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
