# Roadmap: Futbold

**Updated:** 2026-04-14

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
- 🚧 **v2.1 Fixes & Polish** — Phases 24–26 (in progress)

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

<details>
<summary>✅ v1.6 Auth & Stats (Phases 18–20) — SHIPPED 2026-04-02</summary>

- [x] Phase 18: Manager Authentication — 2/2 plans — completed 2026-03-29
- [x] Phase 19: Unified Player Detail & Top Performers — 2/2 plans — completed 2026-03-31
- [x] Phase 20: Trading Card View — 2/2 plans — completed 2026-04-02

**Goal:** Lock down manager access with username + password login and surface richer per-player stats throughout the app.
**Requirements shipped:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, STAT-10, CARD-01, CARD-02, CARD-03, CARD-04, CARD-05, CARD-06, CARD-07

See `.planning/milestones/v1.6-ROADMAP.md` for full phase details.

</details>

<details>
<summary>✅ v2.0 Production Deployment (Phases 21–23) — SHIPPED 2026-04-11</summary>

- [x] Phase 21: Docker Containers — 2/2 plans — completed 2026-04-04
- [x] Phase 22: Production Configuration — 2/2 plans — completed 2026-04-05
- [x] Phase 23: CI/CD Pipeline — 2/2 plans — completed 2026-04-07

**Goal:** Deploy Futbold to Railway with frontend on a custom domain, backend on a custom api.* domain, and a GitHub Actions CI/CD pipeline that runs all tests before deploying.
**Requirements shipped:** CONT-01, CONT-02, CONT-03, CONF-01, CONF-02, CONF-03, TEST-01, PIPE-01, PIPE-02, PIPE-03

See `.planning/milestones/v2.0-ROADMAP.md` for full phase details.

</details>

---

### v2.1 Fixes & Polish (Phases 24–26)

**Milestone Goal:** Fix post-launch issues and polish key UX rough edges in the live app.

- [x] **Phase 24: CI & Bracket Quick Fixes** — Silence CI Node.js deprecation warnings and fix bracket query invalidation (completed 2026-04-12)
- [x] **Phase 25: Top Performers Ties** — Show all tied players in the top performers section (completed 2026-04-13)
- [x] **Phase 26: Match View UX Refactor** — Consolidate match detail and edit into a coherent editing experience (completed 2026-04-15)

## Phase Details

### Phase 24: CI & Bracket Quick Fixes
**Goal**: The CI pipeline runs silently on current Node.js tooling and the bracket view reflects reality immediately after changes
**Depends on**: Phase 23
**Requirements**: CI-01, BUG-01
**Success Criteria** (what must be TRUE):
  1. GitHub Actions workflow runs with no Node.js deprecation warnings for checkout, setup-java, or setup-node actions
  2. After adding a round to a cup tournament, the bracket updates on screen without requiring a manual browser reload
  3. The bracket query invalidation fires on the same user action that creates the round (no extra steps required)
**Plans:** 2/2 plans complete
Plans:
- [x] 24-01-PLAN.md — Bump GitHub Actions to Node 24-native versions
- [x] 24-02-PLAN.md — Fix bracket query invalidation on match create/edit

### Phase 25: Top Performers Ties
**Goal**: The top performers section accurately reflects ties — every player sharing the top value is shown, not just one
**Depends on**: Phase 24
**Requirements**: PERF-01
**Success Criteria** (what must be TRUE):
  1. When two or more players share the highest goal count, all tied players appear in the top scorer row
  2. When two or more players share the highest assist count, all tied players appear in the top assister row
  3. When a single player leads with no tie, the display is unchanged from current behavior
**Plans:** 1/1 plans complete
Plans:
- [x] 25-01-PLAN.md — Fix tie logic, label pluralization, zero-value row hiding
**UI hint**: yes

### Phase 26: Match View UX Refactor
**Goal**: Editing match information follows a single, predictable model — the manager always knows where to make a change and how
**Depends on**: Phase 25
**Requirements**: MATCH-01, MATCH-02, MATCH-03
**Success Criteria** (what must be TRUE):
  1. Every editable field in the match view is reachable from one consistent entry point (no fields scattered across detail and edit form with no pattern)
  2. The chosen editing model (inline, separate form, or hybrid) is documented in a decision record before implementation begins
  3. After implementation, the match detail and edit experience behaves consistently — no duplicate fields, no fields that appear editable but aren't
  4. The manager can complete a typical match edit without switching between views unexpectedly
**Plans:** 2/2 plans complete
Plans:
- [x] 26-01-PLAN.md — Add Edit match button to MatchDetailPage + consolidate Result section
- [x] 26-02-PLAN.md — Remove Edit button from MatchTable and clean up MatchesPage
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
| 18 — Manager Authentication | v1.6 | 2/2 | ✓ Complete | 2026-03-29 |
| 19 — Unified Player Detail & Top Performers | v1.6 | 2/2 | ✓ Complete | 2026-03-31 |
| 20 — Trading Card View | v1.6 | 2/2 | ✓ Complete | 2026-04-02 |
| 21 — Docker Containers | v2.0 | 2/2 | ✓ Complete | 2026-04-04 |
| 22 — Production Configuration | v2.0 | 2/2 | ✓ Complete | 2026-04-05 |
| 23 — CI/CD Pipeline | v2.0 | 2/2 | ✓ Complete | 2026-04-07 |
| 24 — CI & Bracket Quick Fixes | v2.1 | 2/2 | Complete   | 2026-04-12 |
| 25 — Top Performers Ties | v2.1 | 1/1 | Complete    | 2026-04-13 |
| 26 — Match View UX Refactor | v2.1 | 2/2 | Complete   | 2026-04-15 |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*
*v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)*
*v1.6 archived: 2026-04-02*
*v2.0 archived: 2026-04-11*
*v2.1 roadmap created: 2026-04-12*
