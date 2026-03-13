# Roadmap: Futbold

**Updated:** 2026-03-09

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- 📋 **v1.1 Player Views** — Phase 5 (planned)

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

### 📋 v1.1 Player Views (Planned)

- [x] Phase 5: Player Views — **5 plans** (completed 2026-03-13)

Plans:
- [x] 05-01-PLAN.md — Wave 0: test scaffolds (interceptor unit stubs + controller IT stubs) — complete 2026-03-09
- [ ] 05-02-PLAN.md — Backend: V2 migration, entity, interceptor, service, controller
- [ ] 05-03-PLAN.md — Frontend foundation: tabs.tsx, playerViewApi, GetLinkDialog, roster wiring
- [ ] 05-04-PLAN.md — Frontend player page: PlayerViewPage, header, StatsTab, MatchHistoryTab, route
- [ ] 05-05-PLAN.md — Human verification checkpoint

---

## Phase Details

### Phase 5: Player Views

**Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.

**Requirements:** PLAY-01, PLAY-02, PLAY-03

**Success criteria:**
1. Manager can generate a read-only link for any player — no player registration required
2. Player sees their own per-match and season aggregate stats, scoped server-side to their identity
3. Player can view past match results via their link

**Notes:** Token-based access — UUID resolves to a player server-side. No passwords, no registration in v1. Custom HandlerInterceptor (no Spring Security) registered only for /api/player/**.

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 1 — Foundation | v0.1 | 6/6 | ✓ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | v1.0 | 9/9 | ✓ Complete | 2026-03-05 |
| 3 — Stats & Standings | v1.0 | 8/8 | ✓ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | v1.0 | 3/3 | ✓ Complete | 2026-03-08 |
| 5 — Player Views | 5/5 | Complete   | 2026-03-13 | — |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
