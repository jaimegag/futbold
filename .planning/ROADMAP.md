# Roadmap: Futbold

**Updated:** 2026-03-07

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- 🚧 **v1.0 Full Product** — Phases 2–4 (in progress)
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

### 🚧 v1.0 Full Product (Phases 2–4)

- [x] Phase 2: Tournament & Match Structure — Manager can organize the season — creating tournaments, scheduling matches, entering results, and selecting squads. — 9/9 plans — completed 2026-03-05
- [x] Phase 3: Stats & Standings — Manager can see what players did across matches and how the team is performing in tournaments. — 8/8 plans complete (completed 2026-03-07)
- [ ] Phase 4: CSV Import Pipeline — Manager can import a SubTime CSV file and trust that stats land correctly with full control over the process.

### 📋 v1.1 Player Views (Phase 5)

- [ ] Phase 5: Player Views — Manager can share a private read-only link with each player so they can see their own stats and results.

---

## Phase Details

### Phase 2: Tournament & Match Structure

**Goal:** Manager can organize the season — creating tournaments, scheduling matches, entering results, and selecting squads.

**Requirements:** TOUR-01, MTCH-01, MTCH-02, MTCH-03, MTCH-04

**Success criteria:**
1. Manager can create a tournament specifying name, format (league or cup), and season
2. Manager can create a match within a tournament with date, opponent, and venue
3. Manager can enter a match score and see W/D/L derived automatically
4. Manager can select which players from the roster were in the squad for each match
5. Manager can record match events (goals, cards, substitutions) with the minute they occurred

---

### Phase 3: Stats & Standings

**Goal:** Manager can see what players did across matches and how the team is performing in tournaments.

**Requirements:** STAT-01, STAT-02, STAT-03, STAT-04, TOUR-02, TOUR-03

**Success criteria:**
1. Manager can view per-match player stats (goals, assists, minutes played)
2. Manager can view minutes a player played at each position in a match
3. Manager can view season aggregate stats per player across all matches
4. Manager can manually edit any player stat after a match
5. App displays a live league standings table (points, W/D/L, GF, GA, GD) that updates when results change
6. App displays a cup knockout bracket with winner advancement shown after each round

**Notes:** Standings and aggregate stats are computed via SQL — never stored as cached totals.

**Plans:** 8/8 plans complete

Plans:
- [ ] 03-01-PLAN.md — V3 Flyway migration (source constraint, round column, team_standings, external_matches)
- [ ] 03-02-PLAN.md — Per-match stats backend (PlayerMatchStat entities, StatsService, StatsController, MatchService integration)
- [ ] 03-03-PLAN.md — Standings + bracket backend (TeamStanding, ExternalMatch entities, TournamentService/Controller extensions)
- [ ] 03-04-PLAN.md — Per-match stats frontend (PlayerStatsTable in MatchDetailPage, manual override, position minutes chips)
- [ ] 03-05-PLAN.md — Aggregate stats backend + StatsPage frontend (three-tab filter, player breakdown dialog, nav + route)
- [ ] 03-06-PLAN.md — Standings + bracket frontend (LeagueStandingsTable, CupBracketSection in TournamentDetailPage)

---

### Phase 4: CSV Import Pipeline

**Goal:** Manager can import a SubTime CSV file and trust that stats land correctly with full control over the process.

**Requirements:** IMPT-01, IMPT-02, IMPT-03

**Success criteria:**
1. Manager can upload a SubTime CSV file and see a preview of mapped player stats before any data is committed
2. Import preview shows unmatched CSV player names and lets manager manually map them to roster players before confirming
3. When re-importing a match CSV, the app warns if any stats were manually edited, requiring explicit confirmation before proceeding

**Research flag:** Obtain a real SubTime CSV export before beginning planning for this phase.

---

### Phase 5: Player Views

**Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.

**Requirements:** PLAY-01, PLAY-02, PLAY-03

**Success criteria:**
1. Manager can generate a read-only link for any player — no player registration required
2. Player sees their own per-match and season aggregate stats, scoped server-side to their identity
3. Player can view past match results via their link

**Notes:** Token-based access — UUID resolves to a player server-side. No passwords, no registration in v1.

---

## Progress

| Phase | Milestone | Plans | Status | Completed |
|-------|-----------|-------|--------|-----------|
| 1 — Foundation | v0.1 | 6/6 | ✓ Complete | 2026-03-02 |
| 2 — Tournament & Match Structure | v1.0 | 9/9 | ✓ Complete | 2026-03-05 |
| 3 — Stats & Standings | v1.0 | 8/8 | ✓ Complete | 2026-03-07 |
| 4 — CSV Import Pipeline | v1.0 | 0/? | ○ Not started | — |
| 5 — Player Views | v1.1 | 0/? | ○ Not started | — |

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
