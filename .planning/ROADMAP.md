# Roadmap: Futbold

**Updated:** 2026-10-04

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
- 🚧 **v5.8 Backups & Test Types** — Phases 114–115 (in progress)

---

## Phases

_Phases 1–113 (v0.1–v5.7) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.7-ROADMAP.md` for the phases 112–113 breakdown._

**Active milestone: v5.8 Backups & Test Types** (Phases 114–115). Next Flyway migration is
**V16** — still free, since this milestone is ops, docs and test-config only (no product, backend
or schema change).

- [x] **Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc** - A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with Cloud SQL daily backups on, and the setup doc says so, shows how to verify it, and carries the same flag in its manual `create` fallback (completed 2026-10-04)
- [x] **Phase 115: Frontend Test Type-Checking & CI Proof** - `tsc -b` type-checks every frontend test file, the latent errors are fixed, and one real Cloud Run workflow run shows `test-frontend` green on a cold runner (completed 2026-10-04)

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

### Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc

**Goal**: A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with Cloud SQL daily
automated backups turned on, and `docs/CLOUD-RUN-SETUP.md` tells the operator that bootstrap does
this, how to verify it, and carries the same flag in its manual `create` fallback, so neither path
can recreate the instance with backups off.

**Depends on**: Nothing (first phase of v5.8)

**Requirements**: OPS-19, DOC-24

**Success Criteria** (what must be TRUE):
  1. The `gcloud sql instances create` command in `scripts/bootstrap-gcp.sh` carries
     `--backup-start-time=10:00` (daily backups, the default 7 retained), its other flags are
     unchanged, and `bash -n scripts/bootstrap-gcp.sh` still exits 0. No test or guard is added over
     the script (CLAUDE.md calibration rule 1).
  2. `docs/CLOUD-RUN-SETUP.md` Part A tells the operator that bootstrap turns automated backups on,
     and gives a verify step with its expected output: `gcloud sql instances describe futbold-db
     --format="yaml(settings.backupConfiguration)"` shows `enabled: true`, and after the first
     10:00 UTC run `gcloud sql backups list --instance=futbold-db` lists a backup.
  3. The manual `gcloud sql instances create` command in the troubleshooting table (the "edition
     not supported" row) carries the same `--backup-start-time=10:00` flag.
  4. `bash scripts/__tests__/doc-links.test.sh` prints "Results: N passed, 0 failed" when run in a
     clean throwaway worktree (not the working tree), since the phase edits a live doc.

**Plans**: 1/1 plans complete

Plans:
**Wave 1**

- [x] 114-01-PLAN.md — Cloud SQL daily backups in bootstrap and the setup doc (OPS-19, DOC-24). Tracer: `--backup-start-time=10:00` in the script's create command, with a comment explaining why it is load-bearing, plus the A-2 table row (D-01, D-02). Then the A-2 verify block with its describe excerpt, first-window wait, backups-list command, Troubleshooting pointer and cost line (D-02 to D-04, D-07), the new patch row and the flag in the manual create (D-05, D-06), nothing on restore (D-08), and the doc-link and identity-scrub suites green in a clean throwaway worktree (D-09)

**UI hint**: no

### Phase 115: Frontend Test Type-Checking & CI Proof

**Goal**: A frontend test fixture can no longer drift from its type without a compiler error,
because `tsc -b` (the step behind `npm run build` and CI's Type-check) covers the test files, and
one real run of the Cloud Run workflow proves that wider check, along with v5.7's `tsc -b` fix, on
a cold runner.

**Depends on**: Nothing (independent of Phase 114)

**Requirements**: TEST-24, TEST-25, TEST-26

**Success Criteria** (what must be TRUE):
  1. A new `tsconfig.test.json` (in the `frontend` directory) is referenced from `frontend/tsconfig.json`, so
     `cd frontend && npx tsc -b` type-checks every `*.test.ts` and `*.test.tsx` file, and neither
     workflow file is edited.
  2. A deliberate type error added to one test file makes `npx tsc -b` exit non-zero, and removing
     it returns the check to green (red-check, then reverted so no error is committed).
  3. The latent test-file type errors are fixed, mostly by completing stale fixtures (27 in 8 files
     at the 2026-10-02 probe; re-count at execution), and
     `cd frontend && npm run lint && npm run test && npm run build` all pass (CLAUDE.md frontend
     test gate).
  4. After 1 to 3 are committed, one operator-run push and one `workflow_dispatch` of the Cloud Run
     workflow shows `test-frontend` green on a real runner, and the run URL is recorded in the phase
     summary. A green run also deploys to production, which is an accepted consequence.

**Plans**: 2/2 plans complete

Plans:
**Wave 1**

- [x] 115-01-PLAN.md — Test files under `tsc -b` (TEST-24, TEST-25). Tracer: new `frontend/tsconfig.test.json` (extends the app config; `vitest/globals` + `node` types; `"exclude": []`; a literal `files` entry for `CupBracketSection.test.tsx`, which TypeScript's same-basename `.ts`/`.tsx` rule otherwise drops) as the third reference, proven to list 46/46 test files and report exactly the known errors, plus the TS1484 import and one double cast (D-01 to D-04, D-07, D-10). Then the stale fixtures and remaining casts to green (D-05 to D-07), `vitest.config.ts` into the node project (D-08), the red-check (D-09), and `npm run lint && npm run test && npm run build` (D-11)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 115-02-PLAN.md — Cloud Run CI proof (TEST-26, D-12). Operator checkpoint: push main, dispatch `ci-cloudrun.yml` once (no Railway), then `gh` confirms `test-frontend` and its Type-check step green on a run whose headSha carries this phase's frontend tree, and records the URL

**UI hint**: no

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 114 — Cloud SQL Backups in Bootstrap & Setup Doc | 1/1 | Complete    | 2026-10-04 |
| 115 — Frontend Test Type-Checking & CI Proof | 2/2 | Complete    | 2026-10-04 |

Phases 1–113 (v0.1–v5.7): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.8** (started 2026-10-04). Next Flyway migration is **V16** (still free — this
milestone has no schema change in scope).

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
