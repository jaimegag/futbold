# Roadmap: Futbold

**Updated:** 2026-09-15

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
- 🚧 **v5.1 Positions, Import Fixes & Mobile Polish** — Phases 96–98 (in progress)

---

## Phases

_All phases 1–95 (v0.1–v5.0) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.0-ROADMAP.md` for the phases 92–95 breakdown._

<details>
<summary>✅ v5.0 Player-Facing Views, Stats Defaults & Matches Rework (Phases 92–95) — SHIPPED 2026-09-14</summary>

- [x] Phase 92: Stats Page Defaults & Mobile Readability (4/4 plans) — completed 2026-09-10
- [x] Phase 93: Player-Facing Tournament Access (4/4 plans) — completed 2026-09-12
- [x] Phase 94: Matches View Rework (5/5 plans) — completed 2026-09-14
- [x] Phase 95: Failsafe Corpus Paydown (3/3 plans) — completed 2026-09-14

Full phase detail: `.planning/milestones/v5.0-ROADMAP.md`.
Milestone audit (passed, 9/9 requirements): `.planning/milestones/v5.0-MILESTONE-AUDIT.md`.

</details>

### 🚧 v5.1 Positions, Import Fixes & Mobile Polish (In Progress)

**Milestone Goal:** Fit the position vocabulary and CSV import to the team's 9v9 reality, and clear
a handful of player- and manager-facing rough edges.

- [x] **Phase 96: Position Vocabulary & Import Translation** - Add `LCM`/`RCM` advanced-midfield (completed 2026-09-16)
  codes across both vocabulary sources and translate SubTime `LF`/`RF` import rows into them
- [x] **Phase 97: CSV Import — OUT-only Substitution** - Accept a substitution CSV line with no (completed 2026-09-17)
  incoming player and render it as a player-off event in the match timeline
- [x] **Phase 98: Player Card & Mobile Polish** - Scope the trading card's tournament filter to (completed 2026-09-19)
  played-in tournaments only, and fix two phone-layout rough edges
- [x] **Phase 99: Position Vocabulary Reorder** - Apply one pitch-faithful defense-to-offense, (completed 2026-09-19)
  left-to-right order to both the canonical vocabulary and the stats matrix column ranking

## Phase Details

### Phase 96: Position Vocabulary & Import Translation

**Goal**: The position vocabulary includes `LCM`/`RCM` as advanced midfielders, and SubTime CSV
imports translate `LF`/`RF` rows into them, so the app's position data matches the team's actual
9v9 formation.
**Depends on**: Phase 95 (last shipped phase — nothing earlier in v5.1 precedes it)
**Requirements**: POS-07, IMPT-13
**Success Criteria** (what must be TRUE):

  1. Manager can select `LCM` and `RCM` in the player add/edit form's position picker; both render
     as green midfield badges, matching the existing badge treatment for CAM/CM/LM/RM.
  2. `LCM` and `RCM` appear beside CAM — as advanced midfielders — in the Stats page's pitch
     diagram and in the position-breakdown matrix's static defense→offense column order.
  3. Importing a SubTime CSV whose lineup/substitution rows carry `LF` or `RF` position-minutes
     records those minutes as `LCM`/`RCM` in `player_match_position_minutes`; rows carrying
     `LM`/`RM` continue to import unchanged as `LM`/`RM`.
  4. Both position-vocabulary drift guards (the backend `Position.java` test and the frontend
     `types/player.ts` test) pass against the expanded code list, proving the two independently
     maintained sources didn't diverge.

  Open decision for `/gsd-discuss-phase 96`, not pre-decided here: whether to backfill existing
  production `player_match_position_minutes` rows that already hold raw `LF`/`RF` values, or leave
  historical rows as-is and translate only new imports going forward (see REQUIREMENTS.md scope
  notes). Likely touches Flyway migration **V16** (following the V14 `LW`/`RW` precedent) plus
  `POSITION_GROUP`, `PITCH` coordinates, and `COLUMN_RANK` on the frontend.
  **Resolved in `/gsd-discuss-phase 96`** as D-96-02: no backfill, translation is forward-only, and
  **no Flyway migration ships in this phase** — V16 stays free for a later phase.
**UI hint**: yes
**Plans**: 2/2 plans executed
Plans:

- [x] 96-01-PLAN.md — 16-code vocabulary across both sources, both drift guards and all three
  derived frontend maps, plus the LF/RF→LCM/RCM translation at the preview-DTO build
- [x] 96-02-PLAN.md — anonymized 9v9 CSV fixture proving the translation end-to-end, and the
  refreshed current-format 7v7 fixture with its re-keyed parser assertions

### Phase 97: CSV Import — OUT-only Substitution

**Goal**: A manager can import a SubTime CSV containing a substitution line with only an outgoing
player, and see that player leave the match in the timeline instead of hitting an import error.
**Depends on**: Phase 95 (independent of Phase 96 — no shared vocabulary, coordinate, or file
overlap; order relative to Phase 96 doesn't matter)
**Requirements**: IMPT-14
**Success Criteria** (what must be TRUE):

  1. Importing a CSV with a substitution line such as `53:49, Sub: Archie OUT` (no incoming
     player) succeeds instead of failing with a `missing ' IN '` error.
  2. The match's event timeline shows that player going off alone, with no incoming player
     rendered on the same entry.
  3. A CSV with a normal IN/OUT substitution line still imports and renders exactly as it does
     today — no regression to the existing substitution path.
**UI hint**: yes
**Plans**: 2/2 plans executed

Plans:

- [x] 97-01-PLAN.md — Import path: the OUT-only line parses, flows through the preview DTO, and renders in the timeline as the outgoing player alone
- [x] 97-02-PLAN.md — Edit grid: a player-off-only substitution row is valid, and an empty `On:` selection reads as "None"

### Phase 98: Player Card & Mobile Polish

**Goal**: The trading card's tournament filter only ever offers tournaments the player actually
played in, and two known phone-layout rough edges — the pitch diagram and the roster table's
Actions header — read correctly on a real phone.
**Depends on**: Phase 96 (STAT-17 verifies the pitch diagram Phase 96 adds the `LCM`/`RCM` dots
to, so it should be checked after those dots exist)
**Requirements**: CARD-20, STAT-17, ROST-10
**Success Criteria** (what must be TRUE):

  1. The trading card's By Tournament filter, for both a manager viewing via session and a token
     viewer, lists only tournaments the player has an appearance in — pinned by one test file
     that exercises both auth modes.
  2. On a phone (360px and 390px), verified in a real browser (jsdom cannot observe layout), the
     pitch diagram's position circles read as large relative to the pitch and the text inside
     them is legible, including the `LCM`/`RCM` dots Phase 96 adds.
  3. At ≥768px, verified in a real browser, the roster table's "Actions" column header sits
     visually aligned above the row's action icon buttons beneath it.
     (Amended 2026-09-19 during execution: the original wording read "On a phone", but the roster
     table is `hidden md:block` — at 360px and 390px no table renders at all, so the header is
     unobservable there and the criterion as written could never be satisfied. Verified instead at
     900px: header right edge 861px vs rightmost action button 861px — delta 0px — with the
     aligning element a `div.text-right` wrapper inside the `th`, not the bare header cell.)
**UI hint**: yes
**Plans**: 3/3 plans executed (2 executed; 1 gap-closure plan open)

Plans:

- [x] 98-01-PLAN.md — CARD-20: session-gated `GET /api/players/{playerId}/view/tournaments` manager mirror, converging the trading card's By Tournament filter on the player-scoped list for both auth modes
- [x] 98-02-PLAN.md — STAT-17 + ROST-10: container-relative pitch dot sizing below 640px (desktop byte-unchanged) and the roster Actions header right-aligned over its row buttons
- [x] 98-03-PLAN.md — STAT-17 gap closure: raise the phone pitch dot base from 12 to 17cqw so the smallest position code clears 7px at the pitch card's structural 142px minimum (it floored at 5.11px), delete the dead label floor, and pin the true minimum with a unit test; folds in code-review WR-01 (manager tournaments key never invalidated on squad save) and WR-02 (missing query-key drift guard)

**Cross-cutting constraints:**

- At exactly 640px the desktop fixed-px formula applies, never a blended or interpolated value

---

### Phase 99: Position Vocabulary Reorder

**Goal**: The position vocabulary and the stats matrix both present positions in one
pitch-faithful order — defense to offense, left to right — so the picker, the matrix, the trading
card and the player-view badges all agree with what the pitch diagram shows.
**Depends on**: Phase 96 (it establishes the 16-code vocabulary and both drift guards this phase
reorders; nothing here is meaningful until those exist)
**Requirements**: POS-08
**Success Criteria** (what must be TRUE):

  1. `POSITIONS` and the `Position` enum both read
     `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST`, and remain
     byte-for-byte identical to each other and to both drift guards' `EXPECTED` lists.
  2. `COLUMN_RANK` ranks the same 16 codes in that same order, so the matrix columns and the
     picker no longer disagree.
  3. The three order-sensitive consumers are verified, not assumed: `PlayerTradingCard`'s
     `POSITIONS.indexOf` sort, `PlayerStatsTable`'s unused-position chips, and the player-view
     badge order that `PlayerViewService` derives from enum ordinal via `.sorted()`. Each is
     checked in a real browser — jsdom cannot observe rendered sequence.
  4. Locked decision D-96-07 is amended or superseded in writing, not silently contradicted.

  Origin: raised by the operator during Phase 96 UAT (tests 1 and 4), on seeing the picker and
  matrix rendered for the first time. Both tests PASSED — this is a change of mind about the order,
  not a defect. The requested order was verified against the actual `PITCH` coordinates: sorting by
  y descending then x ascending reproduces it exactly, with the back line treated as one band
  (`LB 14, LCB 34, CB 50, RCB 66, RB 86`) rather than split at y=78 vs y=75 — a 3-unit gap on a
  92-unit pitch. So the order is derivable from pitch geometry rather than a matter of taste.
**UI hint**: yes
**Plans**: 4/4 plans executed

Plans:
**Wave 1**

- [x] 99-01-PLAN.md — Tracer: canonical order through both vocabulary sources and both drift guards, plus the written D-96-07 supersession

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 99-02-PLAN.md — Derive the stats matrix column rank from POSITIONS and re-fixture the D-13 matrix-order test on codes that actually flip
- [x] 99-03-PLAN.md — Sort preferred positions by enum ordinal in the players API so /roster and the player view agree (D-99-04)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 99-04-PLAN.md — Real-browser verification of all five order-sensitive surfaces against futbold_demo

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 92 — Stats Page Defaults & Mobile Readability | 4/4 | Complete    | 2026-09-10 |
| 93 — Player-Facing Tournament Access | 4/4 | Complete    | 2026-09-12 |
| 94 — Matches View Rework | 5/5 | Complete    | 2026-09-14 |
| 95 — Failsafe Corpus Paydown | 3/3 | Complete    | 2026-09-14 |
| 96 — Position Vocabulary & Import Translation | 2/2 | Complete    | 2026-09-16 |
| 97 — CSV Import — OUT-only Substitution | 2/2 | Complete    | 2026-09-17 |
| 98 — Player Card & Mobile Polish | 3/3 | Complete    | 2026-09-19 |
| 99 — Position Vocabulary Reorder | 4/4 | Complete    | 2026-09-19 |

Phases 1–95 (v0.1–v5.0): all complete — see `.planning/milestones/` for per-milestone detail.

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
