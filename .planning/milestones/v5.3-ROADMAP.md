# Roadmap: Futbold

**Updated:** 2026-09-22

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
- 🚧 **v5.3 Stats Podium, Timeline Filter & Card Cleanup** — Phases 102–104 (in progress)

---

## Phases

_All phases 1–101 (v0.1–v5.2) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.2-ROADMAP.md` for the phases 100–101 breakdown._

**Active milestone: v5.3 Stats Podium, Timeline Filter & Card Cleanup** — Phases 102–104. Next
Flyway migration is **V16** (still free; no schema change expected this milestone).

### 🚧 v5.3 Stats Podium, Timeline Filter & Card Cleanup (In Progress)

**Milestone goal:** Make the stats and match views more informative, and pay down the trading-card
filter debt together with its known defects.

- [x] **Phase 102: Stats Podium** - Top Scorer/Top Assister cards rank up to three places by distinct value, tie-collapse past 3, no overflow at 360px (completed 2026-09-22)
- [x] **Phase 103: Trading Card Filter Consolidation** - CardsPage and PlayerTradingCard share one filter definition (CARD-F1); switching cached players re-seeds the filter correctly (WR-02) (completed 2026-09-23)
- [x] **Phase 104: Match Timeline & Roster Dialog Fixes** - Hide-subs toggle on the match events timeline; PlayerForm dialog-after-close state diagnosed and resolved (completed 2026-09-23)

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

### Phase 102: Stats Podium

**Goal**: A manager on `/stats` sees ranked leaderboards for Top Scorer and Top Assister instead
of a single leader, readable on narrow screens.
**Depends on**: Nothing (first phase of milestone)
**Requirements**: STAT-18, STAT-19
**Success Criteria** (what must be TRUE):

  1. The Top Scorer and Top Assister cards on `/stats` each list up to three ranks (1st, 2nd, 3rd),
     each showing its value and the player(s) at that rank
  2. Ranks are computed by distinct value, not by row position — e.g. values 8, 5, 5, 3 produce
     1st = 8, 2nd = 5 (shared by both players on 5), 3rd = 3
  3. Players with a value of 0 for that stat are never ranked
  4. A card whose stat has fewer than three non-zero distinct values shows only the ranks that
     exist — no empty placeholder ranks
  5. A rank with more than 3 tied players shows the first 3 names plus "+N more", and the card
     renders with no horizontal overflow at a 360px viewport — verified in a real browser (jsdom
     cannot observe layout/overflow)
**Plans:** 1/1 plans complete
**UI hint**: yes

Plans:
**Wave 1**

- [x] 102-01-PLAN.md — `rankPlayers` distinct-value ranking (1st/2nd/3rd) on both Top Performers
  cards, then a per-rank "+N more" / "Show less" button that resets on data change, with a 360px
  real-browser check (STAT-18, STAT-19)

### Phase 103: Trading Card Filter Consolidation

**Goal**: `CardsPage`'s tab bar and `PlayerTradingCard`'s filter `Select` read their options, order,
and season-seeding from one shared definition, and switching between cached players' cards re-seeds
the filter to the new player's defaults.
**Depends on**: Nothing — independent of Phase 102
**Requirements**: CARD-23, CARD-24
**Success Criteria** (what must be TRUE):

  1. `CardsPage`'s tab bar and `PlayerTradingCard`'s `Select` both source their three-way filter
     options (By Tournament / By Season / All Time) and season-seeding logic from one shared
     module — the three previously copy-pasted season-seeding blocks collapse to one
  2. Filter order and default selection are unchanged from shipped v5.2 behavior (By Tournament
     first, active tournament preselected) — re-verified after consolidation, no user-visible
     regression
  3. Switching from one player's card to a different player whose data is already cached in the
     query client re-seeds the filter dropdowns to the new player's defaults, not the prior
     player's
  4. Re-seeding on a cached player switch no longer depends on effect declaration order (seeding
     is keyed to the player/token context, D-103-05), proven by a test that fails on the pre-fix
     code and passes after (red-checked per the WR-02 todo)
**Plans:** 1/1 plans complete
**UI hint**: yes

Plans:
**Wave 1**

- [x] 103-01-PLAN.md — one `useStatsFilterDefaults` hook in `lib/statsFilterOptions.ts` (with the
  relocated `defaultTournamentSelection`) replaces the three seeding copies; the card's one-shots
  are keyed to a `resetKey` so a cached player switch re-seeds (red-checked WR-02 tests); `/stats`
  renders `STATS_FILTER_OPTIONS` and gains the empty-tournament fallback (CARD-23, CARD-24)

### Phase 104: Match Timeline & Roster Dialog Fixes

**Goal**: A viewer of the match events timeline can hide substitution events on demand, and the
`PlayerForm` dialog's observed still-mounted-after-close state is diagnosed and resolved.
**Depends on**: Nothing — independent of Phases 102–103
**Requirements**: MATCH-12, ROST-12
**Success Criteria** (what must be TRUE):

  1. A viewer of the match events timeline, wherever it renders, can toggle a "hide substitutions"
     control that hides and re-shows substitution events, including OUT-only substitutions
  2. Substitutions are visible by default on load; the hide state resets on revisiting or reloading
     the page (no persistence)
  3. Goal and card events are unaffected by the toggle in either state
  4. The `PlayerForm` dialog's `data-state` attribute is checked after a successful create and
     after Cancel — if it reads `"open"` (a real defect) the dialog is fixed to close properly; if
     it reads `"closed"` (expected Radix behaviour) the todo is closed with that evidence recorded
**Plans:** 2/2 plans complete
**UI hint**: yes

Plans:
**Wave 1**

- [x] 104-01-PLAN.md — "Show substitutions" checkbox on the match events timeline: `showSubstitutions`
  state in `MatchEventsSection`, a type-only `isSubstitution` filter applied before the timeline's
  partition, a count in the label while hidden, a line for matches with only substitutions, and a
  display-only guarantee that hidden subs never leave the grid's saved rows (MATCH-12)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 104-02-PLAN.md — ROST-12: real-browser `data-state` readings for all five `PlayerForm` close
  cases (a checkpoint, since the executor has no browser), then either close the todo with the evidence
  (D-12) or fix the defect behind a red-checked regression test (D-13) (ROST-12)

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 102 — Stats Podium | 1/1 | Complete    | 2026-09-22 |
| 103 — Trading Card Filter Consolidation | 1/1 | Complete    | 2026-09-23 |
| 104 — Match Timeline & Roster Dialog Fixes | 2/2 | Complete    | 2026-09-23 |

Phases 1–101 (v0.1–v5.2): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.3** — started 2026-09-22. Next Flyway migration is **V16** (still free).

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
