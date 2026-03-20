# Roadmap: Futbold

**Updated:** 2026-03-16

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- 🚧 **v1.2 Polish & Enhancements** — Phases 6–8 (in progress)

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

---

### 🚧 v1.2 Polish & Enhancements (In Progress)

**Milestone Goal:** Improve the stats experience, standardize cup round UX, add team branding to the nav, and add an import history log.

#### Phase 6: Stats Enhancements

**Goal**: Stats view and tournament data model are polished — new columns, position breakdown, correct labels, and team branding in the nav.
**Depends on**: Phase 5
**Requirements**: NAV-01, TOUR-04, STAT-05, STAT-06, STAT-07, STAT-08, UX-01
**Success Criteria** (what must be TRUE):
  1. Team name and logo appear in the manager nav bar, sourced from env vars
  2. Stats table shows a Min/Game column with the correct value (total minutes ÷ games played) for each player
  3. Tournament stats table shows a % Min column computed from games played × tournament game duration; game duration is configurable on the tournament create/edit form
  4. A position breakdown table appears below the main stats table showing each player's % time per position with per-player gradient coloring, and it updates when the Season/Tournament tab changes
  5. The label "Apps" no longer appears anywhere in the Stats or Player views — it reads "Games" throughout; match breakdown modal is wide enough that dates never wrap
**Plans**: 3 plans

Plans:
- [ ] 06-01-PLAN.md — Backend: game_duration migration + aggregate stats computed fields + position breakdown endpoint
- [ ] 06-02-PLAN.md — Stats UI: column updates, rename, position breakdown table, dialog widen
- [ ] 06-03-PLAN.md — Nav branding + tournament form game_duration field

#### Phase 7: Cup Round UX

**Goal**: Cup tournament match creation uses a structured round dropdown (Round of 16, Quarter-Final, Semi-Final, Final) instead of free-text; field is hidden for LEAGUE tournaments; all 4 rounds always available.
**Depends on**: Phase 5
**Requirements**: TOUR-05
**Success Criteria** (what must be TRUE):
  1. Creating a match in a cup tournament shows a round dropdown (Round of 16, Quarter-Final, Semi-Final, Final) instead of a free-text field
  2. All 4 round options are always shown; no dynamic unlocking logic
  3. Round field is hidden entirely for LEAGUE tournaments; optional even for CUP
  4. Existing match display is unaffected (round stored as enum string in DB)
**Plans**: 2 plans

Plans:
- [ ] 07-01-PLAN.md — Backend: CupRound enum + V7 Flyway migration + Match entity/DTO/service + integration tests
- [ ] 07-02-PLAN.md — Frontend: match.ts type narrowing + MatchForm conditional round Select + human verify

#### Phase 8: Import History

**Goal**: Manager can review a log of all past CSV imports — what was imported, when, which match it linked to, and how many rows were processed.
**Depends on**: Phase 5
**Requirements**: IMPT-04
**Success Criteria** (what must be TRUE):
  1. An import history page (or section) lists all past imports with import date, filename, linked match, and row count
  2. The log is read-only — no delete, undo, or re-trigger actions are present
  3. New imports performed after this phase append a record to the history automatically
**Plans**: 2 plans

Plans:
- [ ] 08-01-PLAN.md — Backend: V9 import_log migration + ImportLog entity/repo/DTO/controller + confirm() hook point
- [ ] 08-02-PLAN.md — Frontend: ImportLogEntry type + API + ImportHistoryTable component + ImportPage wiring + verify

---

## Phase Details

### Phase 6: Stats Enhancements
**Goal**: Stats view and tournament data model are polished — new columns, position breakdown, correct labels, and team branding in the nav.
**Depends on**: Phase 5
**Requirements**: NAV-01, TOUR-04, STAT-05, STAT-06, STAT-07, STAT-08, UX-01
**Success Criteria** (what must be TRUE):
  1. Team name and logo appear in the manager nav bar, sourced from env vars
  2. Stats table shows a Min/Game column with the correct value (total minutes ÷ games played) for each player
  3. Tournament stats table shows a % Min column computed from games played × tournament game duration; game duration is configurable on the tournament create/edit form
  4. A position breakdown table appears below the main stats table showing each player's % time per position with per-player gradient coloring, and it updates when the Season/Tournament tab changes
  5. The label "Apps" no longer appears anywhere in the Stats or Player views — it reads "Games" throughout; match breakdown modal is wide enough that dates never wrap
**Plans**: 3 plans

### Phase 7: Cup Round UX
**Goal**: Cup tournament match creation uses a structured round dropdown (Round of 16, Quarter-Final, Semi-Final, Final) instead of free-text; field is hidden for LEAGUE tournaments; all 4 rounds always available.
**Depends on**: Phase 5
**Requirements**: TOUR-05
**Success Criteria** (what must be TRUE):
  1. Creating a match in a cup tournament shows a round dropdown (Round of 16, Quarter-Final, Semi-Final, Final) instead of a free-text field
  2. All 4 round options are always shown; no dynamic unlocking logic
  3. Round field is hidden entirely for LEAGUE tournaments; optional even for CUP
  4. Existing match display is unaffected (round stored as enum string in DB)
**Plans**: 2 plans

### Phase 8: Import History
**Goal**: Manager can review a log of all past CSV imports — what was imported, when, which match it linked to, and how many rows were processed.
**Depends on**: Phase 5
**Requirements**: IMPT-04
**Success Criteria** (what must be TRUE):
  1. An import history page (or section) lists all past imports with import date, filename, linked match, and row count
  2. The log is read-only — no delete, undo, or re-trigger actions are present
  3. New imports performed after this phase append a record to the history automatically
**Plans**: 2 plans

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 1 — Foundation | v0.1 | 6/6 | ✓ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | v1.0 | 9/9 | ✓ Complete | 2026-03-05 |
| 3 — Stats & Standings | v1.0 | 8/8 | ✓ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | v1.0 | 3/3 | ✓ Complete | 2026-03-08 |
| 5 — Player Views | v1.1 | 5/5 | ✓ Complete | 2026-03-13 |
| 6 — Stats Enhancements | v1.2 | 1/3 | In Progress | - |
| 7 — Cup Round UX | v1.2 | 2/2 | Complete | 2026-03-16 |
| 8 — Import History | 2/2 | Complete   | 2026-03-16 | - |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 roadmap added: 2026-03-12*
*Phase 6 planned: 2026-03-14*
*Phase 7 planned: 2026-03-15*
*Phase 8 planned: 2026-03-16*
