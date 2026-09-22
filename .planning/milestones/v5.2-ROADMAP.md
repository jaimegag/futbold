# Roadmap: Futbold

**Updated:** 2026-09-20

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
- 🚧 **v5.2 Filter Defaults, Roster Ordering & Validation Backfill** — Phases 100–101 (in progress)

---

## Phases

_All phases 1–99 (v0.1–v5.1) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.1-ROADMAP.md` for the phases 96–99 breakdown._

### 🚧 v5.2 Filter Defaults, Roster Ordering & Validation Backfill (In Progress)

**Milestone goal:** Fix two filter/ordering defaults that read wrong, and close the
validation-traceability ledger carried forward since v4.2.

- [x] **Phase 100: Filter Defaults & Roster Ordering** (completed 2026-09-20)
- [x] **Phase 101: Validation Backfill & Planning Hygiene** (completed 2026-09-21)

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

### Phase 100: Filter Defaults & Roster Ordering

**Goal**: The cards filter controls and roster sort order behave correctly by default and in
every reachable state, for both auth modes and both breakpoints.
**Depends on**: Nothing (independent of Phase 101)
**Requirements**: CARD-21, CARD-22, ROST-11
**Success Criteria** (what must be TRUE):

  1. On `/cards`, the filter tabs read **By Tournament**, **By Season**, **All Time** left-to-right,
     and the page loads with **By Tournament** selected and a tournament preselected (not All Time)
     (amended in-phase per D-100-10).
  2. The trading card's own filter select — as seen by a token viewer opening their share link and
     by a manager on the player-detail page (uncontrolled mode) — offers the same three options in
     the same order and opens on By Tournament, confirmed under both a token URL and a manager
     session (amended in-phase per D-100-10).
  3. On `/roster` at ≥768px (the desktop `BrandTable`), clicking any sortable column header keeps
     every deactivated player below every active player, with the clicked column's ordering applied
     within each group.
  4. On `/roster` below 768px (the `md:hidden` card stack), the same deactivated-below-active
     grouping holds under every sort state reachable from the desktop control — verified in a real
     browser, since jsdom cannot observe rendered row order.
  5. `cd frontend && npm run lint && npm run test && npm run build` all pass.

**Plans:** 3/3 plans complete
**UI hint**: yes

Plans:
**Wave 1**

- [x] 100-01-PLAN.md — Shared ordered option list, By Tournament default, tournament preselection via `defaultTournamentSelection`, and the All-Time empty-list fallback on both card surfaces (CARD-21, CARD-22)
- [x] 100-02-PLAN.md — Deactivated players sort below every active player under every sort state and direction, in the desktop table and the `md:hidden` stack (ROST-11)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 100-03-PLAN.md — D-100-10 amendment of CARD-21/CARD-22 and criteria 1–2, the mandatory frontend gate, and the real-browser plus dev-database verification

### Phase 101: Validation Backfill & Planning Hygiene

**Goal**: Close the retroactive Nyquist audit and the two planning-hygiene items carried since the
v4.2/v5.1 close notes.
**Depends on**: Nothing (independent of Phase 100)
**Requirements**: TEST-22, DOC-17
**Success Criteria** (what must be TRUE):

  1. Each of the 10 phases in {79, 81, 82, 83, 84, 85, 87, 92, 94, 95} has a recorded audit
     outcome — either a new `VALIDATION.md` for a phase where a genuine coverage gap was found and
     closed, or a written note that its existing coverage is already sufficient.
  2. Every genuine gap the audit finds is closed with a real, passing automated test before the
     round ends, not just documented; any gap deferred instead is named as a residual with a stated
     reason, per CLAUDE.md's one-gap-closure-round rule — no second round without a specific,
     user-approved reason.
  3. `.planning/seeds/` no longer contains `SEED-002`; CLAUDE.md's archive-policy classification
     table gives a dormant seed and a resolved seed distinct verdicts (stays live vs. archives).
  4. Any live citation of the old `SEED-002` path is repointed in the same commit as the move,
     confirmed by a clean-checkout run of `bash scripts/__tests__/doc-links.test.sh`.
  5. If any closed gap touches `frontend/`, `cd frontend && npm run lint && npm run test && npm run build`
     all pass before the phase closes.
**Plans:** 4/4 plans complete

Plans:
**Wave 1**

- [x] 101-01-PLAN.md — Ten-phase Nyquist triage against each phase's own artifacts, the
  `101-VALIDATION-LEDGER.md` record, and the measured flag count that sizes the deep pass (TEST-22)
- [x] 101-02-PLAN.md — `SEED-002` archived out of `.planning/seeds/` into the unversioned milestones
  seeds bucket, and CLAUDE.md's classification table split into distinct dormant-seed and
  resolved-seed rows (DOC-17)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 101-03-PLAN.md — Folded todo at partial depth: four mechanical re-checks against the installed
  gsd-core tree, the CLAUDE.md corrections they justify, and explicit residual markers on the rest
- [x] 101-04-PLAN.md — Deep pass on the flagged phases, genuine gaps closed with real passing tests,
  the `{NN}-VALIDATION.md` records, and the `MILESTONES.md` stale-set correction (TEST-22)

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 100 — Filter Defaults & Roster Ordering | 3/3 | Complete    | 2026-09-20 |
| 101 — Validation Backfill & Planning Hygiene | 4/4 | Complete    | 2026-09-21 |

Phases 1–99 (v0.1–v5.1): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.2** (Phases 100–101). Next Flyway migration is **V16** (no schema change is
in scope for v5.2 — V16 stays free).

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
