# Roadmap: Futbold

**Updated:** 2026-09-08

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
- 🚧 **v5.0 Player-Facing Views, Stats Defaults & Matches Rework** — Phases 92–95 (in progress)

---

## Phases

_All phases 1–91 (v0.1–v4.4) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v4.4-ROADMAP.md` for the phases 88–91 breakdown._

### 🚧 v5.0 Player-Facing Views, Stats Defaults & Matches Rework (Phases 92–95, in progress)

**Milestone Goal:** Open the tournament views to players read-only, make the Stats page open on
the right data by default, and rework the global `/matches` view — the first milestone that puts
a manager-built surface in front of players.

**Note on structure:** `config.json` sets `granularity: "coarse"` (2–4 phases). The four phases
below were derived from this milestone's 9 requirements and the operator's scoping notes
(2026-09-07), not a generic compression pass:

- **TOUR-06, STAT-15, STAT-16 and UX-14 are grouped into one phase.** TOUR-06 (the active-tournament
  flag) and STAT-15 (the dropdown that consumes it) are tightly coupled by construction. STAT-16 and
  UX-14 are independent defects, but both live in the same file the other two touch (`StatsPage.tsx`
  seeds the "By Season" dropdown; `PlayerMatchBreakdownDialog` is rendered from that page) and both
  are frontend fixes gated on the same mandatory `lint && test && build` run — grouping avoids
  repeating that gate three times for unrelated single-requirement phases.
- **STAT-16 is scoped reproduce-then-fix inside that phase, not as a known fix.** The existing sort
  and seed already look correct (`ORDER BY t.season DESC`, seeds `[0]`); the probable cause is that
  `findDistinctSeasons()` reads from `PlayerMatchStat`, so a season with a tournament but no
  imported stats never enters the list. Diagnosis against live data comes first.
- **UX-14 needs a real browser, not a vitest assertion.** Both of its causes (the inert `sm:`
  viewport variants; the `overflow-x-auto` child that can't shrink inside a `grid` `DialogContent`)
  are layout facts jsdom cannot observe — verification is 360px/390px in an actual browser.
- **VIEW-07, VIEW-08, VIEW-09 are their own phase** — the milestone's biggest and riskiest track,
  since it is the first surface built for unauthenticated token holders rather than the manager.
  VIEW-09 depends only on the surfaces VIEW-07/VIEW-08 create, and those land in the same phase, so
  no cross-phase sequencing is needed.
  **⚠ Open decision, not yet made:** VIEW-07 carries a reversal of shipped behaviour — D-02 on
  `PlayerViewController.java:99,110` currently returns the full tournament list to any token holder;
  the operator's stated ideal is player-scoped ("only tournaments they have played in"), with the
  full list as an explicit fallback. **This must be settled with a written rationale in
  `/gsd-discuss-phase 93` before Phase 93 is planned** — it is not a silent flip either way.
- **UX-15 (the `/matches` rework) is its own phase**, promoted ahead of its own SEED-002 trigger
  (2 tournaments, 5 matches — "actually unusable" has not fired) because VIEW-07/08/09 change how
  matches are reached. The seed's three recorded options — filter+group, a recency-scoped default,
  or remove-and-redirect — stay open for `/gsd-discuss-phase`; this roadmap does not pre-select one.
  Option 3 now costs more than it did in v3.5, because Phase 82 built origin-aware back navigation
  through `/matches`.
- **TEST-20 is its own phase, independent of everything else.** Per CLAUDE.md's calibration rules,
  this phase pays guard debt down — it must shrink the corpus machinery (mutation appliers, fixture
  helpers, corpus drivers), and must not touch the verdict functions
  (`pom_binding_offenders`, `workflow_gate_offenders`, `ledger_offenders`) or add a new corpus id for
  anything short of a new rule signature or an accident-class regression.
- **Sequencing is a suggestion, not a dependency.** All four phases touch disjoint files and could
  run in any order; they are numbered in the order the requirements were scoped (Stats defaults,
  then player access, then matches, then guard paydown).

- [x] **Phase 92: Stats Page Defaults & Mobile Readability** - Drive the Stats page's default tournament and season off a manager-flagged active tournament and a diagnosed season-list defect, and fix the mobile match-breakdown overlay's overflow (completed 2026-09-10)
- [x] **Phase 93: Player-Facing Tournament Access** - Let a token-holding player browse tournaments read-only — list, detail, standings, matches, bracket — with no path to match detail (completed 2026-09-12)
- [x] **Phase 94: Matches View Rework** - Keep the global `/matches` view usable as seasons and tournaments accumulate (completed 2026-09-14)
- [x] **Phase 95: Failsafe Corpus Paydown** - Shrink `failsafe-binding.test.sh`'s corpus machinery without weakening any verdict it reaches (completed 2026-09-14)

## Phase Details

### Phase 92: Stats Page Defaults & Mobile Readability

**Goal**: The Stats page opens on the correct data by default — driven by a manager-flagged active
tournament rather than creation order — and its mobile match-breakdown overlay is fully readable at
phone widths.
**Depends on**: Nothing (first phase of v5.0; independent of Phases 93–95)
**Requirements**: TOUR-06, STAT-15, STAT-16, UX-14
**Success Criteria** (what must be TRUE):

  1. Manager can mark any one tournament as the active tournament, and can change which tournament
     is active, **from the tournaments list** (a row action, `PATCH /api/tournaments/{id}/activate`
     and `/deactivate`).
     *Restated in-phase 2026-09-09 per `92-CONTEXT.md` D-01, on the Phase 90 D-08 / Phase 87 D-05
     precedent. This criterion previously read "from the tournament form". The operator's ruling,
     verbatim: "Simplicity and better fit trumps whatever was said before in the roadmap." A
     standalone reversible PATCH verb pair is the shape this codebase already uses for
     player deactivate/reactivate (CLAUDE.md § API Conventions); a form checkbox would bury a state
     toggle inside a full `PUT`. Do not reopen this on the grounds that the roadmap once said
     "form".*
  2. At most one tournament is ever active — activating a tournament deactivates whichever one was
     previously active, enforced by the backend rather than only by the UI.
  3. The Stats "By Tournament" dropdown opens on the active tournament rather than the most
     recently created one.
  4. The Stats "By Season" dropdown opens on the newest season, including a season whose
     tournament exists but has no imported match stats yet — confirmed against live data first,
     since the existing sort and seed code already looks correct and the true defect is diagnosed
     rather than assumed.
  5. In a real browser at 360px and 390px, **nothing in the player match-breakdown overlay escapes
     the dialog to the right, and the per-match data is readable without horizontal scrolling.**
     *Restated in-phase 2026-09-09 per `92-CONTEXT.md` D-13, same precedent as criterion 1. This
     criterion previously read "the overlay's stats table stays fully inside the dialog". Below the
     `sm` breakpoint there will be no table: the six-column grid is replaced by a one-card-per-match
     stack, because Phase 90 D-09 already ruled that side-scrolling a grid on a phone is "the
     canonical example of not usable". The clipped-horizontal-scroll alternative satisfies the old
     wording's letter and leaves the defect.*

**Plans**: 4/4 plans executed

Plans:
**Wave 1**

- [x] 92-01-PLAN.md — Active-tournament flag end-to-end: V15 migration + partial unique index, the two PATCH verbs, and the tournaments-list badge and row control (TOUR-06)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 92-02-PLAN.md — Season list reproduce-then-fix: stage the gap against live dev data, then re-source `GET /api/stats/seasons` from `tournaments.season` (STAT-16)
- [x] 92-03-PLAN.md — Stats "By Tournament" dropdown seeds on the flagged active tournament, with today's fallback when none is flagged (STAT-15)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 92-04-PLAN.md — Mobile breakdown overlay: delete the width override, clip the table wrapper, card stack below `sm`, proven in a real browser at 360/390px (UX-14)

**UI hint**: yes

### Phase 93: Player-Facing Tournament Access

**Goal**: A player holding a valid access token can browse tournaments read-only — list, detail,
standings, matches, bracket — with no path from a match row to match detail.
**Depends on**: Nothing (independent of Phase 92; new `/api/player/{token}/**` surface plus route
changes only). **Carries an open decision — see the milestone-level note above: VIEW-07's scope
(global list vs. player-scoped list) must be settled in `/gsd-discuss-phase 93` before planning.**
**Requirements**: VIEW-07, VIEW-08, VIEW-09
**Success Criteria** (what must be TRUE):

  1. A player holding a valid access token can open the tournaments list without a manager
     session. The exact scope — every tournament (the currently shipped D-02 behaviour) or only
     tournaments the player has played in (the operator's stated ideal) — is the subject of the
     open decision above, not pre-selected by this roadmap.
  2. A player holding a valid access token can open a tournament's detail view — standings,
     matches, and bracket — fully read-only, with no write controls rendered. `useCanWrite()`
     already returns false for a non-manager and `TournamentDetailPage` already threads it into
     all three sections, so this is a routing/reachability fix, not new read-only UI.
  3. On every surface a token user can reach (the tournaments list, a tournament's matches tab,
     and its bracket), match rows do not link through to match detail.

  **Criterion 1's open decision is CLOSED.** `93-CONTEXT.md` D-01 chose the player-scoped list,
  reversing the shipped D-02, with the written rationale the milestone-level note above required.
  Planning must not reopen it.

**Plans**: 4/4 plans executed
**Wave 1**

- [x] 93-01-PLAN.md — VIEW-07 end to end: player-scoped token tournaments list, routes out of `ProtectedRoute`, player chrome and entry link, folded seasons todo

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 93-02-PLAN.md — VIEW-08: four token GETs for tournament detail / standings / bracket / matches, dual-auth `TournamentDetailPage`, read-only copy fixes

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 93-03-PLAN.md — VIEW-09: inert match rows and bracket cards for token users, proven by negative assertions

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 93-04-PLAN.md — browser proof at 360px against a staged `futbold_demo`, then teardown

**UI hint**: yes

### Phase 94: Matches View Rework

**Goal**: The global `/matches` view remains usable as seasons and tournaments accumulate, instead
of presenting every match ever recorded as one flat list.
**Depends on**: Nothing (independent of Phases 92, 93 and 95; touches the existing `/matches` route
only). **The choice of approach is an open decision — see the milestone-level note above — left to
`/gsd-discuss-phase 94`, not pre-selected by this roadmap.**
**Requirements**: UX-15
**Success Criteria** (what must be TRUE):

  1. Viewing `/matches` with matches spanning multiple tournaments and seasons no longer presents
     them as one undifferentiated flat list. Which of the three recorded options (filter+group, a
     recency-scoped default, or remove-and-redirect) delivers this is a discussion decision, not a
     roadmap decision.
  2. A manager can find matches belonging to a specific season or tournament without manually
     scanning the full match history.
  3. Whichever approach is chosen preserves — or deliberately and documentedly replaces — the
     origin-aware back-navigation into `/matches` that Phase 82 built.

**Plans**: 5 plans — 3/3 original plans executed, plus 2 gap-closure plans for G-94-4
**Wave 1**

- [x] 94-01-PLAN.md — Tracer: season-scoped `/matches` end to end — client-side season join, URL-addressable scope, Season control, and the widened origin/back-label contract

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 94-02-PLAN.md — Tournament filter axis: season-constrained options, selection pruning, and the shared dropdown-trigger truncation fix

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 94-03-PLAN.md — Filtered-to-zero empty state plus the live-browser UX-15 proof against a staged, then dropped, `futbold_demo`

**Gap closure — G-94-4** *(UAT test 4; run with `/gsd-execute-phase 94 --gaps-only`. Wave numbers below are scoped to this run, matching each plan's own frontmatter.)*

- [x] 94-04-PLAN.md — wave 1 — Compose the field identity into every `MultiSelectDropdown` trigger's accessible name across all four surfaces, so the selected value is announced again
- [x] 94-05-PLAN.md — wave 2 *(blocked on 94-04)* — Live-browser proof of the computed accessible name, plus the two named review residuals (IN-01, IN-03)

**UI hint**: yes

### Phase 95: Failsafe Corpus Paydown

**Goal**: `failsafe-binding.test.sh`'s corpus machinery (mutation appliers, fixture helpers, corpus
drivers) is smaller, while every verdict the guard reaches today is unchanged.
**Depends on**: Nothing (independent of Phases 92–94; touches
`scripts/__tests__/failsafe-binding.test.sh` only)
**Requirements**: TEST-20
**Success Criteria** (what must be TRUE):

  1. The corpus machinery — mutation appliers, fixture helpers, corpus drivers — is measurably
     smaller, while the verdict functions (`pom_binding_offenders`, `workflow_gate_offenders`,
     `ledger_offenders`) are untouched.
  2. Every existing `BYPASS_CORPUS`/`HEALTHY_CORPUS` id still asserts the exact same
     expected-offender set it did before the paydown — no rule signature loses coverage, no verdict
     changes.
  3. `test-scripts` stays green in both `ci-cloudrun.yml` and `ci-railway.yml` after the change,
     and no new corpus id is added except for a genuinely new rule signature or an accident-class
     regression — never another spelling, per CLAUDE.md's calibration rules.

**Plans**: 3/3 plans executed

Plans:
**Wave 1**

- [x] 95-01-PLAN.md — D-07 one-way gate, D-12 before-capture and D-11 baseline, then a tracer slice proving the record table end-to-end on three ids

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 95-02-PLAN.md — convert the remaining 39 ids onto four generic ops, merge the appliers, and land the D-14 doc updates in the same commit

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 95-03-PLAN.md — full local script-suite run, then the D-13 CI proof against the pushed commit

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 92 — Stats Page Defaults & Mobile Readability | 4/4 | Complete    | 2026-09-10 |
| 93 — Player-Facing Tournament Access | 4/4 | Complete    | 2026-09-12 |
| 94 — Matches View Rework | 5/5 | Complete    | 2026-09-14 |
| 95 — Failsafe Corpus Paydown | 3/3 | Complete    | 2026-09-14 |

Phases 1–91 (v0.1–v4.4): all complete — see `.planning/milestones/` for per-milestone detail.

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
