# Roadmap: Futbold

**Updated:** 2026-09-01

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
- 🚧 **v4.4 Stats Product Pass & Guard Right-Sizing** — Phases 88–91 (in progress)

---

## Phases

_All phases 1–87 (v0.1–v4.3) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v4.3-ROADMAP.md` for the phases 84–87 breakdown._

<details>
<summary>✅ v4.3 Test Gate Integrity & Debt Paydown (Phases 84–87) — SHIPPED 2026-08-31</summary>

**Milestone Goal:** Make the deploy gates actually gate what they claim, and clear the
accumulated todo backlog.

- [x] Phase 84: Failsafe Binding & IT Quarantine (17/17 plans) — completed 2026-08-28
- [x] Phase 85: CI Wiring Integrity (6/6 plans) — completed 2026-08-29
- [x] Phase 86: Deploy Path Consistency (3/3 plans) — completed 2026-08-30
- [x] Phase 87: Frontend Fixes (2/2 plans) — completed 2026-08-31

Full phase detail, success criteria, and the roadmap-structure rationale: `.planning/milestones/v4.3-ROADMAP.md`.
Audit: `.planning/milestones/v4.3-MILESTONE-AUDIT.md`. Requirements: `.planning/milestones/v4.3-REQUIREMENTS.md`.

</details>

### 🚧 v4.4 Stats Product Pass & Guard Right-Sizing (Phases 88–91, in progress)

**Milestone Goal:** Give the Stats page a real product treatment — starting with rethinking how
position minutes are shown — and right-size the guard suite so a `brew upgrade` cannot take down
both deploys.

**Note on structure:** `config.json` sets `granularity: "coarse"` (2–4 phases), and this
milestone's phase boundaries were shaped by explicit hard sequencing constraints from scoping
(2026-09-01), not a generic compression pass:

- **TEST-15 (the `yq` v5 escape hatch) is its own phase, first.** It is the cheapest item in the
  milestone and it protects the deploy gates that every other phase — and every future guard
  edit — relies on. `require_parser()` hard-pins `version v4.` with no escape hatch today, so a
  `brew upgrade` or a runner-image refresh can turn `failsafe-binding.test.sh` into `exit 1` in
  every environment before a single assertion runs.
- **TEST-16/17/18/19 are grouped together** — all four touch `failsafe-binding.test.sh` and the
  guard-proportionality principle, and within that phase's plan ordering, TEST-16 (the per-id
  expected-rule assertion) must land strictly before TEST-17 (retiring redundant corpus ids).
  Same rule signature is evidence of redundancy, not proof — the assertion is what turns the
  reduction from an argument into a measurement. Never retire a corpus id first to buy line-count
  headroom.
- **STAT-11/12/13/14 are grouped as the Stats product pass.** STAT-11 is deliberately
  outcome-shaped and sketch-gated via `/gsd-sketch` + `/gsd-ui-phase` — pitch diagram, stacked
  bars, and a redesigned matrix all enter as candidates, compared against real data, before any
  production visualization code is written. STAT-12/13/14 share the same three components
  (`AggregateStatsTable`, `TopPerformersTable`, `PositionBreakdownTable`) and the same mandatory
  frontend test gate, so splitting them into separate phases would only add churn.
- **DOC-14/15/16 are grouped together.** DOC-16 (repointing STATE.md's `./quick/*-SUMMARY.md`
  links) must land in the *same* commit as DOC-15 (the file moves) — `doc-links.test.sh` gates
  exactly this failure mode, and it broke 11 references across 8 files the last time archival and
  link-repointing were split across commits (the v4.2 close).
- **The product half (Phase 90) and the debt half (Phases 88, 89, 91) are largely independent**
  and could be reordered for convenience. TEST-15 is the one item that must run early, because it
  protects the guard-editing phase (89) that follows it — not because it blocks the product work.
- **Guard work in this milestone shrinks guards, not grows them** (CLAUDE.md calibration rules).
  Phase 89 removes assertions and lines; it does not add new checkers, checkers-for-checkers, or
  extra adversarial review rounds.

- [x] **Phase 88: Guard Portability — yq v5 Escape Hatch** - Remove the hard `version v4.` pin from `failsafe-binding.test.sh`'s `require_parser()` so a `yq` major-version bump can't silently take down both deploy workflows (completed 2026-09-01)
- [x] **Phase 89: Guard Right-Sizing — Corpus Precision & Proportionality** - Make the bypass corpus prove what it claims (per-id expected-rule assertions), retire the resulting redundant ids, replace the global line cap with per-file proportionality, and close NR-87-01 (completed 2026-09-02)
- [x] **Phase 90: Stats Page Product Pass** - Redesign how position minutes are shown (sketch-gated), give Top Performers real visual weight, and bring all three stats tables onto the roster table treatment (completed 2026-09-06)
- [x] **Phase 91: Planning Hygiene — Archive Policy & Execution** - Write down which planning directories are "finished" and archive at milestone close, then execute that policy against the current backlog with links repointed in the same change (completed 2026-09-06)

## Phase Details

### Phase 88: Guard Portability — yq v5 Escape Hatch

**Goal**: The failsafe guard suite survives a `yq` major-version bump instead of failing closed
for the wrong reason — a `brew upgrade` or a runner-image refresh can no longer turn
`failsafe-binding.test.sh` into `exit 1` in every environment before a single assertion runs.
**Depends on**: Nothing — first phase, deliberately, because it protects the guard suite that
Phase 89 edits next.
**Requirements**: TEST-15
**Success Criteria** (what must be TRUE):

  1. `failsafe-binding.test.sh` runs its real assertions (not an immediate preflight abort)
     against a `yq` v5 binary or an equivalent stand-in, not only against the pinned v4.
  2. `require_parser()` still fails closed with a clear error when no supported `yq` is present at
     all — the fix widens the accepted version set, it does not remove the check.
  3. Both CI workflows (`ci-railway.yml`, `ci-cloudrun.yml`) still gate `test-scripts` on this
     suite exactly as before, with no change to the surrounding preflight ordering.
**Plans**: 2/2 plans executed

Plans:
**Wave 1**

- [x] 88-01-PLAN.md — Replace the `require_parser()` version pin with a capability probe, then prove it with three captured `mktemp` PATH-shim runs recorded in `88-VERIFICATION.md` (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 88-02-PLAN.md — Sweep the six doc surfaces the fix falsifies: CLAUDE.md wording + limitation-item removal + calibration pointer, `scripts/__tests__/README.md`, both CI workflow comments as a matched pair, STATE.md's carried-forward gap, and the Phase 89 todo's sequencing section (wave 2)

### Phase 89: Guard Right-Sizing — Corpus Precision & Proportionality

**Goal**: The bypass corpus proves what it claims to prove instead of passing on any offender,
redundant coverage is retired only after being measured rather than argued, and guard size is
judged per-suite instead of by one global number that couples unrelated suites.
**Depends on**: Phase 88 (same file family — edit the guard once an environment change can no
longer break it out from under this work)
**Requirements**: TEST-16, TEST-17, TEST-18, TEST-19
**Success Criteria** (what must be TRUE):

  1. Each of the 48 bypass-corpus ids in `failsafe-binding.test.sh` declares the specific rule
     signature it must trip, and the driver asserts that exact rule fired — replacing
     `offenders >= 1`, under which an id could pass by tripping the wrong rule while the one it
     targets has a hole.
  2. The corpus is reduced to one id per distinct rule signature (measured at 26 today), with zero
     rule-signature coverage lost, and the reduction is justified by criterion 1's assertion —
     never by retiring ids first to buy line-count headroom.
  3. `scripts/__tests__/` is no longer bounded by a single global line-count ceiling; each test
     file's size is instead checked against what it guards — the same principle already used to
     close NR-87-01.
  4. `ImportHistoryTable.test.tsx` is smaller than the 54-line `ImportHistoryTable` component it
     tests, closing NR-87-01.

**Verification note (not a success criterion, by operator decision 2026-09-01):** criterion 1's
per-id assertion must be shown to be load-bearing rather than decorative — an id engineered to
trip a rule other than the one it declares should fail the suite. Do this as a **one-off manual
check recorded in the phase's VERIFICATION.md**, using a `mktemp` copy, never committed. It was
drafted as a permanent negative-control test and demoted: a durable test *of* the per-id assertion
is a checker for the checker (CLAUDE.md calibration rule 5), and this milestone shrinks guards
rather than growing them. The one-off check buys the same confidence at zero durable line cost.
**Plans**: 3/3 plans executed

Plans:
**Wave 1**

- [x] 89-01-PLAN.md — Per-id exact-set assertion for all 48 bypass ids (`expected_offenders()` plus a rewritten driver comparison), the folded Phase 88 WR-01 probe-stderr fix, and the operator-mandated one-off negative control recorded in `89-VERIFICATION.md`. Retires nothing (wave 1)

**Wave 2** *(blocked on Wave 1 — TEST-17 may not precede TEST-16)*

- [x] 89-02-PLAN.md — Retire the measured duplicate corpus ids, convert the non-vacuity floor from a ratchet into an exact pin, and take the funding deletion: the D-08 self-discipline block, with `scripts/__tests__/README.md`'s pinned figure moved in the same commit (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 89-03-PLAN.md — Rewrite CLAUDE.md calibration rule 3 as per-suite proportionality with no number, sweep the TEST-08-guard section and the live planning docs, and close TEST-19 by reconciling NR-87-01 with both counts re-derived (wave 3)

### Phase 90: Stats Page Product Pass

**Goal**: The Stats page reads as a designed product surface — a manager can see at a glance
where each player actually plays, Top Performers carries real visual weight, and all three stats
tables match the rest of the app — verified on a real phone-width browser, not a jsdom assertion.
**Depends on**: Nothing (independent of the guard-work phases; frontend-only, no file overlap
with Phases 88/89/91)
**Requirements**: STAT-11, STAT-12, STAT-13, STAT-14
**Success Criteria** (what must be TRUE):

  1. A human-approved throwaway sketch — produced via `/gsd-sketch` and gated by
     `/gsd-ui-phase`, comparing pitch-diagram, stacked-bar, and redesigned-matrix candidates
     against real data — selects the position-minutes visualization form before any production
     component is written; the requirement stays outcome-shaped and this roadmap does not
     pre-select the form. **Satisfied 2026-09-04**: sketches 006-009 under `.planning/sketches/`;
     the approved form is a heat matrix plus a pitch diagram behind a view toggle, with a
     `%` / `% + minutes` toggle for the cell value. `/gsd-ui-phase 90` still gates planning.
  2. Manager can see at a glance where each player actually plays. The encoded quantity is
     percentage of that player's own minutes, coloured relative to that player's own maximum, with
     the value printed so players stay comparable numerically. **Amended 2026-09-04** — this
     criterion previously called the per-row opacity scaling "the defect" and required values
     "comparable across players and positions"; that inherited a misreading of the original report
     and was corrected after the comparison was sketched against real data and per-row confirmed.
     Full rationale: the `[^stat11]` footnote in `.planning/REQUIREMENTS.md`.
  3. Top Performers renders as a styled, weighted element rather than a bare unstyled
     three-column `<table>`.
  4. **Restated 2026-09-05** — the three stats tables read as the roster treatment: the maroon
     header and row values still have exactly one definition, and every section is usable at
     phone width. This criterion previously required all three tables to carry the app-wide
     roster treatment together with mobile card stacks under the `md` breakpoint (matching
     roster, tournaments, matches, and the import tables) — naming a mechanism deliberately not
     built for two of the three (D-07/D-08, `90-CONTEXT.md`): a matrix with dynamic columns
     cannot card-stack meaningfully, and the Top Performers card row already reflows natively at
     phone width with no `md:hidden` variant needed. `AggregateStatsTable` adopts `BrandTable`
     plus an `md:hidden` stack; `PositionBreakdownTable` and `TopPerformersTable` carry the
     app-light chrome tokens (surface, border, radius) directly instead. Full rationale: the
     `[^stat13]` footnote in `.planning/REQUIREMENTS.md`. Evidence:
     `.planning/phases/90-stats-page-product-pass/90-01-SUMMARY.md`,
     `.planning/phases/90-stats-page-product-pass/90-02-SUMMARY.md`,
     `.planning/phases/90-stats-page-product-pass/90-03-SUMMARY.md`.
  5. A manager can read and use the Stats page at real phone widths in an actual browser —
     verified visually, since jsdom cannot observe overflow/truncation (per CLAUDE.md's
     `truncate`/flex-display lesson).
**Plans**: 7/7 plans executed — 4/4 executed, plus 3 gap-closure plans added 2026-09-05 after phone-width UAT
**UI hint**: yes

Plans:

**Wave 1**

- [x] 90-01-PLAN.md — Tracer: `AggregateStatsTable` adopts `BrandTable` plus an `md:hidden` card stack, dialog tap surviving both renders, pinned by a D-12 negative structural assertion (wave 1)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 90-02-PLAN.md — Top Performers becomes a row of stat cards with ties stacked as avatar rows and a rendered empty state (wave 2)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 90-03-PLAN.md — Position minutes gains a pitch diagram behind a Matrix/Pitch toggle and a `%` / `% + min` value toggle, per-row scale preserved per the `[^stat11]` amendment (wave 3)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 90-04-PLAN.md — Live-browser phone-width capture against the `futbold_demo` seed, and the D-08 in-phase restatement of criterion 4 and STAT-13 (wave 4)

*Gap closure — added 2026-09-05 from the phone-width UAT (G-90-3a/3b/3c/3d) and `90-REVIEW.md`.
Run with `/gsd-execute-phase 90 --gaps-only`; waves restart at 1 within this set.*

**Gap-closure wave 1**

- [x] 90-05-PLAN.md — D-14 vocabulary: `LW`/`RW` replace the wing-back codes across the V14 migration, both drift guards, the group map and the pitch coordinates, plus the CR-01 standings-sequence fix in the demo seed (gap wave 1)

**Gap-closure wave 2** *(blocked on gap-closure wave 1 — the static column order cannot be written against a vocabulary about to change)*

- [x] 90-06-PLAN.md — D-13 static defense-to-offense matrix column order, group-coloured pitch bubbles reusing the roster `POSITION_GROUP` map, and a readable minutes line in `% + min` mode (gap wave 2)

**Gap-closure wave 3** *(blocked on gap-closure wave 2)*

- [x] 90-07-PLAN.md — `90-REVIEW.md` dispositions (WR-01, WR-02, IN-01, IN-02) and the live-browser re-verification of all four gaps at 390px and 360px (gap wave 3)

### Phase 91: Planning Hygiene — Archive Policy & Execution

**Goal**: The repo states, in writing, which planning directories are "finished" and archived at
milestone close versus which stay live, and that policy is executed against the current backlog
in the same change that repoints every link it breaks.
**Depends on**: Nothing (independent of the other three phases; touches `.planning/quick/`,
`.planning/research/`, `.planning/ui-reviews/`, `.planning/STATE.md`, and
CLAUDE.md/complete-milestone guidance only)
**Requirements**: DOC-14, DOC-15, DOC-16
**Success Criteria** (what must be TRUE):

  1. A written policy states which planning directories archive at milestone close (`quick/`,
     `research/`), which stay live (`seeds/` — dormant work is unstarted, not finished), and which
     are deleted rather than archived (`ui-reviews/` screenshots).
  2. `.planning/quick/`'s two completed tasks and the stale `.planning/research/` v4.0 copy are
     archived or removed per that policy, `.planning/ui-reviews/` screenshot directories are
     deleted, and `.planning/seeds/` is left untouched.
  3. `bash scripts/__tests__/doc-links.test.sh` passes in the same commit that moves the files —
     STATE.md's `./quick/*-SUMMARY.md` links resolve to the new locations, never left dangling
     for a follow-up commit.
**Plans**: 2/2 plans executed

Plans:

- [x] 91-01-PLAN.md — Commit 1: the `## Planning Directory Archive Policy` section in CLAUDE.md, the
      two `ALLOW_ABSENT` entries, and the archive destination that makes both green (wave 1)
- [x] 91-02-PLAN.md — Commit 2: archive the five quick tasks, delete the stale research copy and the
      ui-review screenshots, repoint STATE.md's links (wave 2, blocked on 91-01)

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 88 — Guard Portability — yq v5 Escape Hatch | 2/2 | Complete    | 2026-09-01 |
| 89 — Guard Right-Sizing — Corpus Precision & Proportionality | 3/3 | Complete    | 2026-09-02 |
| 90 — Stats Page Product Pass | 8/8 | Complete    | 2026-09-06 |
| 91 — Planning Hygiene — Archive Policy & Execution | 2/2 | Complete    | 2026-09-06 |

Phases 1–87 (v0.1–v4.3): all complete — see `.planning/milestones/` for per-milestone detail.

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
