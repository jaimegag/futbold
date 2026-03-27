# Roadmap: Futbold

**Updated:** 2026-03-27

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- 🚧 **v1.5 UX Polish & Fixes** — Phases 14–16 (in progress)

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

<details>
<summary>✅ v1.4 Fixes & Tweaks (Phases 12–13) — SHIPPED 2026-03-25</summary>

- [x] Phase 12: CSV Starter/Sub Detection — 2/2 plans — completed 2026-03-25
- [x] Phase 13: Cup Round Capacity — 4/4 plans — completed 2026-03-25

**Goal:** Fix starter/sub detection in CSV import and close two cup round UX gaps (3rd Place round, capacity enforcement).
**Requirements shipped:** IMPT-08, CUP-02, CUP-03, CUP-04

See `.planning/milestones/v1.4-ROADMAP.md` for full phase details.

</details>

---

### v1.5 UX Polish & Fixes (In Progress)

**Milestone Goal:** Close a persistent backend warning, fix several UX friction points, and improve CSV import for guest players.

#### Phase Details

### Phase 14: Backend & Config
**Goal**: The app runs without HikariPool housekeeper warnings and the `.claude/` directory is excluded from version control
**Depends on**: Phase 13
**Requirements**: BACK-02, DEV-01
**Success Criteria** (what must be TRUE):
  1. App server logs show no "Thread starvation or clock leap" warnings after sitting idle
  2. `.claude/` directory is listed in `.gitignore` and does not appear as an untracked file in git status
**Plans**: 1 plan
Plans:
- [ ] 14-01-PLAN.md — HikariCP minimum-idle fix and .gitignore update

### Phase 15: Frontend UX Polish
**Goal**: Users experience less friction with numeric inputs, the cup bracket winner is visually clear, and the header logo navigates home
**Depends on**: Phase 13
**Requirements**: CUP-05, UX-02, UX-03
**Success Criteria** (what must be TRUE):
  1. Clicking a numeric input containing "0" selects the entire value so typing immediately replaces it
  2. In a completed cup bracket match row, the winning team's name and score are visually distinguished (bold or distinct color) from the losing team
  3. Clicking the team logo or name in the app header navigates to the home page
**Plans**: 2 plans
Plans:
- [x] 15-00-PLAN.md — Wave 0: Vitest config, test script, test stubs
- [x] 15-01-PLAN.md — Numeric select-on-focus, cup bracket winner styling, header home link

### Phase 16: CSV Import Guest & Skip Fix
**Goal**: CSV import handles unmatched players cleanly — Skip drops all related events, Guest keeps events attributed to the CSV name without touching roster stats
**Depends on**: Phase 15
**Requirements**: IMPT-09, IMPT-10
**Success Criteria** (what must be TRUE):
  1. Selecting "Skip" for an unmatched CSV player removes all events referencing that player from the import preview — no ghost "Select player" entries appear after confirming
  2. A "Guest" option is available in the player mapping dropdown for unmatched CSV names
  3. Confirming an import with a Guest-mapped player records the events with the CSV player name displayed, but no stats are attributed to any roster player
  4. The `guest_player_name` column exists on `match_events` (new Flyway migration) and stores the CSV name for guest-mapped players
**Plans**: 2 plans
Plans:
- [x] 16-01-PLAN.md — Backend: V11 migration, guest name DTOs, service write logic, response mapping
- [ ] 16-02-PLAN.md — Frontend: Skip event filtering, Guest option in dropdown, guest name display

### Phase 17: MatchEventTable Guest Save Fix
**Goal**: Editing and saving events on a match with CSV-imported guest players works correctly — guest substitution rows pass validation and guest names are preserved through the manual save path
**Depends on**: Phase 16
**Requirements**: IMPT-10
**Gap Closure**: Closes gaps from v1.5 milestone audit
**Success Criteria** (what must be TRUE):
  1. Clicking "Save events" on a match with guest substitutions does not show a validation error for those rows
  2. After saving events manually, guest player names remain visible as italic labels in the event table (not lost)
  3. `MatchEventRequest` type includes `guestPlayerName`, `assistGuestName`, and `playerOutGuestName` optional fields
**Plans**: 1 plan

Plans:
- [ ] 17-01-PLAN.md — Backend DTO + service fix, frontend type + validate + rowToRequest fix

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
| 12 — CSV Starter/Sub Detection | v1.4 | 2/2 | ✓ Complete | 2026-03-25 |
| 13 — Cup Round Capacity | v1.4 | 4/4 | ✓ Complete | 2026-03-25 |
| 14 — Backend & Config | v1.5 | 0/1 | Complete    | 2026-03-26 |
| 15 — Frontend UX Polish | v1.5 | 2/2 | Complete    | 2026-03-26 |
| 16 — CSV Import Guest & Skip Fix | v1.5 | 1/2 | Complete    | 2026-03-26 |
| 17 — MatchEventTable Guest Save Fix | v1.5 | 0/1 | Complete    | 2026-03-27 |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*

---

## Backlog

### Phase 999.1: Cup Bracket Additional Matches Score Input UI (BACKLOG)

**Goal:** Add score input UI for additional matches added to cup brackets — currently these matches have no way to enter scores, which also blocks winner styling verification
**Requirements:** TBD
**Plans:** 1/1 plans complete

Plans:
- [ ] 999.1-01-PLAN.md — Type + API method for PUT endpoint, inline score edit on MatchCard, new-round form score inputs
*v1.5 roadmap added: 2026-03-25*
