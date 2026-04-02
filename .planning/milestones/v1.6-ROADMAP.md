# Roadmap: Futbold

**Updated:** 2026-03-31

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- ✅ **v1.5 UX Polish & Fixes** — Phases 14–17 + 999.1 (shipped 2026-03-27)
- 🚧 **v1.6 Auth & Stats** — Phases 18–20 (in progress)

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

<details>
<summary>✅ v1.5 UX Polish & Fixes (Phases 14–17 + 999.1) — SHIPPED 2026-03-27</summary>

- [x] Phase 14: Backend & Config — 1/1 plans — completed 2026-03-26
- [x] Phase 15: Frontend UX Polish — 2/2 plans — completed 2026-03-26
- [x] Phase 16: CSV Import Guest & Skip Fix — 2/2 plans — completed 2026-03-26
- [x] Phase 17: MatchEventTable Guest Save Fix — 1/1 plans — completed 2026-03-27
- [x] Phase 999.1: Cup Bracket Additional Matches Score Input UI — 1/1 plans — completed 2026-03-27

**Goal:** Close a persistent backend warning, fix several UX friction points, improve CSV import for guest players, and add score input for additional cup bracket matches.
**Requirements shipped:** BACK-02, DEV-01, CUP-05, UX-02, UX-03, IMPT-09, IMPT-10

See `.planning/milestones/v1.5-ROADMAP.md` for full phase details.

</details>

### 🚧 v1.6 Auth & Stats (In Progress)

**Milestone Goal:** Lock down manager access with username + password login and surface richer per-player stats throughout the app.

- [x] **Phase 18: Manager Authentication** — Username + password login protecting all manager routes (completed 2026-03-29)
- [x] **Phase 19: Unified Player Detail & Top Performers** — /players/:id as canonical player URL (token + session), top performers dashboard (completed 2026-03-31)
- [x] **Phase 20: Trading Card View** — Manager-facing card view with trading card UI and per-season/tournament stat breakdown (completed 2026-04-01)

## Phase Details

### Phase 18: Manager Authentication
**Goal**: Manager can securely log in and all manager routes are protected from unauthenticated access
**Depends on**: Phase 17 (v1.5 complete)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04
**Success Criteria** (what must be TRUE):
  1. Manager can navigate to /login and authenticate with username + password configured via environment variables
  2. After login, the session persists when the browser is refreshed — manager is not logged out
  3. Any manager route visited without a valid session redirects to /login
  4. Manager can log out from within the app and subsequent navigation to protected routes redirects to /login
**Plans**: 2 plans
Plans:
- [x] 18-01-PLAN.md — Spring Security backend: SecurityConfig, AuthController (login/me/logout), env var credentials
- [x] 18-02-PLAN.md — Frontend auth: LoginPage, AuthContext, ProtectedRoute, AppNav user menu with logout
**UI hint**: yes

### Phase 19: Unified Player Detail & Top Performers
**Goal**: /players/:id is the single canonical URL for player detail — accessible to managers via session and to players/parents via ?token=uuid — and the stats page shows top performers at a glance
**Depends on**: Phase 18
**Requirements**: CARD-01, CARD-02, CARD-03, STAT-10
**Success Criteria** (what must be TRUE):
  1. Manager navigates to /players/:id via session and sees the full player detail page (same content as before, now at this URL)
  2. An external user opens /players/:id?token=uuid and sees read-only stats and match history with no manager actions visible
  3. "Get Link" in the roster table generates a /players/:id?token=uuid URL; the old /p/:token route no longer applies
  4. Stats page shows a top performers section — top scorer, top assister, most minutes — that responds to the existing tournament tab filter
**Plans**: 2 plans
Plans:
- [x] 19-01-PLAN.md — Unified player detail page with dual-auth routing, roster name links, GetLink URL format
- [x] 19-02-PLAN.md — Top performers mini-table on Stats page (top scorer + top assister)
**UI hint**: yes

### Phase 20: Trading Card View
**Goal**: Manager can switch any player's detail page to a trading card view that displays a visually distinctive portrait card with photo, key stats, and a season/tournament breakdown selector
**Depends on**: Phase 19
**Requirements**: CARD-04, CARD-05, CARD-06, CARD-07
**Success Criteria** (what must be TRUE):
  1. On /players/:id, manager sees a toggle that switches between table view (existing stats/match history) and card view
  2. Card view displays a portrait-ratio trading card with player photo, name, jersey number, goals, assists, minutes played, and % time per position
  3. A dropdown above the card lets the manager switch displayed stats between season totals and per-tournament breakdown
  4. The card has a visually distinctive design that looks like a trading card, clearly different from the table view
**Plans**: 2 plans
Plans:
- [x] 20-01-PLAN.md — Backend: extend stats endpoint with optional tournamentId/season filter params
- [x] 20-02-PLAN.md — Frontend: PlayerTradingCard component, toggle in PlayerDetailPage, stats selector
**UI hint**: yes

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
| 14 — Backend & Config | v1.5 | 1/1 | ✓ Complete | 2026-03-26 |
| 15 — Frontend UX Polish | v1.5 | 2/2 | ✓ Complete | 2026-03-26 |
| 16 — CSV Import Guest & Skip Fix | v1.5 | 2/2 | ✓ Complete | 2026-03-26 |
| 17 — MatchEventTable Guest Save Fix | v1.5 | 1/1 | ✓ Complete | 2026-03-27 |
| 999.1 — Cup Bracket Score Input UI | v1.5 | 1/1 | ✓ Complete | 2026-03-27 |
| 18 — Manager Authentication | v1.6 | 2/2 | Complete   | 2026-03-29 |
| 19 — Unified Player Detail & Top Performers | v1.6 | 2/2 | Complete    | 2026-03-31 |
| 20 — Trading Card View | v1.6 | 2/2 | Complete    | 2026-04-02 |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*
*v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)*
*v1.6 roadmap added: 2026-03-27*
