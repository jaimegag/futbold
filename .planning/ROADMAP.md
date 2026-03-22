# Roadmap: Futbold

**Updated:** 2026-03-21

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- 🚧 **v1.3 Fixes & Improvements** — Phases 9–11 (in progress)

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

---

### 🚧 v1.3 Fixes & Improvements (In Progress)

**Milestone Goal:** Eliminate a backend stability warning, fix display bugs in cup bracket and standings, sharpen CSV import accuracy, and clean up two frontend labels.

#### Phase 9: Backend Connection Pool Fix

- [x] **Phase 9: Backend Connection Pool Fix** - Tune HikariCP to eliminate thread starvation warnings (completed 2026-03-22)

Plans:
- [ ] 09-01-PLAN.md — Add HikariCP pool configuration to application.yml

#### Phase 10: Frontend Display Fixes

- [x] **Phase 10: Frontend Display Fixes** - Fix team name display bugs and label/ordering issues across roster, standings, bracket, and stats (completed 2026-03-22)

**Plans:** 1/1 plans complete

Plans:
- [ ] 10-01-PLAN.md — Fix team names, positions label, and stats tab order

#### Phase 11: CSV Import Accuracy

- [x] **Phase 11: CSV Import Accuracy** - Fix opponent auto-detection and filter out zero-minute players and positions from imports (completed 2026-03-22)

**Plans:** 1/1 plans complete

Plans:
- [ ] 11-01-PLAN.md — Fix opponent parsing, zero-minute player filtering, and zero-minute position stat filtering

---

## Phase Details

### Phase 9: Backend Connection Pool Fix
**Goal**: The app runs without HikariCP thread starvation warnings under normal load
**Depends on**: Phase 8
**Requirements**: BACK-01
**Success Criteria** (what must be TRUE):
  1. App starts and handles normal manager workflows without HikariPool timeout or thread starvation log warnings
  2. HikariCP pool size and timeout configuration is explicitly set in application properties (not relying on defaults)
**Plans**: 1 plan

### Phase 10: Frontend Display Fixes
**Goal**: All team names, labels, and tab ordering are correct throughout the manager UI
**Depends on**: Phase 9
**Requirements**: ROST-06, CUP-01, STND-01, STAT-09
**Success Criteria** (what must be TRUE):
  1. Player add and edit form shows "Main positions" as the field label (not "Positions")
  2. Cup bracket rows show the configured team name from VITE_TEAM_NAME for our team, and the actual opponent name from match data for the opponent
  3. League standings table shows the configured team name from VITE_TEAM_NAME in the our-team row (not a hardcoded value)
  4. Stats page tabs appear in order: Tournament, Season, All Time (left to right)
**Plans**: 1 plan

### Phase 11: CSV Import Accuracy
**Goal**: CSV imports produce clean, accurate squad and stat data with no manual cleanup needed for zero-minute rows
**Depends on**: Phase 10
**Requirements**: IMPT-05, IMPT-06, IMPT-07
**Success Criteria** (what must be TRUE):
  1. The opponent field in the import dialog is pre-filled with the team name parsed from row 2 of the uploaded CSV (no manual entry required for standard SubTime exports)
  2. Players with 0 total minutes across all positions do not appear in the imported match squad
  3. Position stat entries with 0 minutes are not written to the database after confirming an import
**Plans**: 1 plan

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
| 9 — Backend Connection Pool Fix | 1/1 | Complete   | 2026-03-22 | - |
| 10 — Frontend Display Fixes | 1/1 | Complete    | 2026-03-22 | - |
| 11 — CSV Import Accuracy | 1/1 | Complete   | 2026-03-22 | - |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 shipped: 2026-03-19*
*v1.3 roadmap: 2026-03-21*
