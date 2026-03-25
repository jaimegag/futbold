# Roadmap: Futbold

**Updated:** 2026-03-25

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- 🚧 **v1.4 Fixes & Tweaks** — Phases 12–13 (in progress)

---

## Phases

<details>
<summary>✅ v0.1 Roster Management (Phase 1) — SHIPPED 2026-03-02</summary>

- [x] Phase 1: Foundation — 6/6 plans — completed 2026-03-02

**Goal:** Manager can build and maintain the roster that everything else depends on.
**Requirements shipped:** ROST-01, ROST-02, ROST-03, ROST-04

See `.planning/milestones/v0.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.0 Full Product (Phases 2–4) — SHIPPED 2026-03-08</summary>

- [x] Phase 2: Tournament & Match Structure — 9/9 plans — completed 2026-03-05
- [x] Phase 3: Stats & Standings — 8/8 plans — completed 2026-03-07
- [x] Phase 4: CSV Import Pipeline — 3/3 plans — completed 2026-03-08

**Goal:** Manager can organize the season, track player performance, and import stats from SubTime CSV exports.
**Requirements shipped:** TOUR-01, TOUR-02, TOUR-03, MTCH-01, MTCH-02, MTCH-03, MTCH-04, STAT-01, STAT-02, STAT-03, STAT-04, IMPT-01, IMPT-02, IMPT-03

See `.planning/milestones/v1.0-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.1 Player Views (Phase 5) — SHIPPED 2026-03-13</summary>

- [x] Phase 5: Player Views — 5/5 plans — completed 2026-03-13

**Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.
**Requirements shipped:** PLAY-01, PLAY-02, PLAY-03

See `.planning/milestones/v1.1-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.2 Polish & Enhancements (Phases 6–8) — SHIPPED 2026-03-19</summary>

- [x] Phase 6: Stats Enhancements — 3/3 plans — completed 2026-03-14
- [x] Phase 7: Cup Round UX — 2/2 plans — completed 2026-03-16
- [x] Phase 8: Import History — 2/2 plans — completed 2026-03-16

**Goal:** Improve the stats experience, standardize cup round UX, add team branding to the nav, and add an import history log.
**Requirements shipped:** NAV-01, TOUR-04, STAT-05, STAT-06, STAT-07, STAT-08, UX-01, TOUR-05, IMPT-04

See `.planning/milestones/v1.2-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v1.3 Fixes & Improvements (Phases 9–11) — SHIPPED 2026-03-22</summary>

- [x] Phase 9: Backend Connection Pool Fix — 1/1 plans — completed 2026-03-22
- [x] Phase 10: Frontend Display Fixes — 2/2 plans — completed 2026-03-24
- [x] Phase 11: CSV Import Accuracy — 1/1 plans — completed 2026-03-22

**Goal:** Eliminate a backend stability warning, fix display bugs in cup bracket and standings, and sharpen CSV import accuracy.
**Requirements shipped:** BACK-01, ROST-06, CUP-01, STND-01, STAT-09, IMPT-05, IMPT-06, IMPT-07

See `.planning/milestones/v1.3-ROADMAP.md` for full phase details.

</details>

### 🚧 v1.4 Fixes & Tweaks (In Progress)

**Milestone Goal:** Fix starter/sub detection in CSV import and close two cup round UX gaps (3rd Place round, capacity enforcement).

- [x] **Phase 12: CSV Starter/Sub Detection** — Correctly identify STARTER vs SUB role from SubTime CSV (completed 2026-03-25)
- [x] **Phase 13: Cup Round Capacity** — Add 3rd Place round and enforce per-round match limits (completed 2026-03-25)

---

## Phase Details

### Phase 12: CSV Starter/Sub Detection
**Goal**: CSV import correctly identifies which players started the match vs came on as substitutes
**Depends on**: Phase 11
**Requirements**: IMPT-08
**Success Criteria** (what must be TRUE):
  1. After importing a SubTime CSV, players listed under "Starting Lineup" have role STARTER in match_squads
  2. After importing a SubTime CSV, all other squad members (not in "Starting Lineup") have role SUB
  3. Existing import behavior for stats, minutes, and opponent detection is unchanged
**Plans:** 2/2 plans complete

Plans:
- [x] 12-01-PLAN.md — Backend: parse Starting Lineup, propagate isStarter through DTOs, fix SquadRole assignment
- [ ] 12-02-PLAN.md — Frontend: add isStarter to types, Role badge column in preview table

### Phase 13: Cup Round Capacity
**Goal**: Manager can assign a cup match to "3rd Place" and the UI prevents adding matches beyond each round's capacity
**Depends on**: Phase 12
**Requirements**: CUP-02, CUP-03, CUP-04
**Success Criteria** (what must be TRUE):
  1. "3rd Place" appears as a selectable option in the cup round dropdown alongside the existing four rounds
  2. The "+ Add additional match" button is hidden on any bracket section that has reached its maximum game count (Final=1, 3rd Place=1, Semi-final=2, Quarter-final=4, Round of 16=8)
  3. When creating or editing a cup match, any round already at capacity appears greyed out and cannot be selected in the dropdown
**Plans:** 4 plans (3 complete, 1 gap closure)

Plans:
- [x] 13-01-PLAN.md — Add THIRD_PLACE to backend enum, frontend types, MatchForm dropdown, and bracket ordering
- [x] 13-02-PLAN.md — Enforce per-round capacity in bracket add-button and MatchForm round dropdown
- [x] 13-03-PLAN.md — Gap fix: add THIRD_PLACE to DB CHECK constraint via V10 migration
- [ ] 13-04-PLAN.md — Gap fix: replace free-text Input with Select dropdown in bracket new-round form

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 1 — Foundation | v0.1 | 6/6 | ✓ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | v1.0 | 9/9 | ✓ Complete | 2026-03-05 |
| 3 — Stats & Standings | v1.0 | 8/8 | ✓ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | v1.0 | 3/3 | ✓ Complete | 2026-03-08 |
| 5 — Player Views | v1.1 | 5/5 | ✓ Complete | 2026-03-13 |
| 6 — Stats Enhancements | v1.2 | 3/3 | ✓ Complete | 2026-03-14 |
| 7 — Cup Round UX | v1.2 | 2/2 | ✓ Complete | 2026-03-16 |
| 8 — Import History | v1.2 | 2/2 | ✓ Complete | 2026-03-16 |
| 9 — Backend Connection Pool Fix | v1.3 | 1/1 | ✓ Complete | 2026-03-22 |
| 10 — Frontend Display Fixes | v1.3 | 2/2 | ✓ Complete | 2026-03-24 |
| 11 — CSV Import Accuracy | v1.3 | 1/1 | ✓ Complete | 2026-03-22 |
| 12 — CSV Starter/Sub Detection | v1.4 | 1/2 | Complete    | 2026-03-25 |
| 13 — Cup Round Capacity | v1.4 | 3/4 | In progress | — |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 started: 2026-03-23*
