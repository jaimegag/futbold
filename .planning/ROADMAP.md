# Roadmap: Futbold

**Created:** 2026-02-27
**Depth:** Quick (5 phases)
**Requirements coverage:** 21/21 ✓

---

## Phase Overview

| # | Phase | Goal | Requirements | Success Criteria |
|---|-------|------|--------------|-----------------|
| 1 | Foundation | Manager can build and maintain the roster that everything else depends on | ROST-01, ROST-02, ROST-03, ROST-04 | 4 |
| 2 | Tournament & Match Structure | Manager can organize the season — tournaments, matches, results, squads | TOUR-01, MTCH-01, MTCH-02, MTCH-03, MTCH-04 | 5 |
| 3 | Stats & Standings | Manager can see what players did and how the team is performing | STAT-01, STAT-02, STAT-03, STAT-04, TOUR-02, TOUR-03 | 6 |
| 4 | CSV Import Pipeline | Manager can import SubTime CSV and trust the stats land correctly | IMPT-01, IMPT-02, IMPT-03 | 3 |
| 5 | Player Views | Manager can give each player a private read-only link to their stats | PLAY-01, PLAY-02, PLAY-03 | 3 |

---

## Phase Details

### Phase 1: Foundation

**Goal:** Manager can build and maintain the roster that everything else depends on.

**Requirements:** ROST-01, ROST-02, ROST-03, ROST-04

**Status: GAP CLOSURE** — 3/3 plans complete + 2 gap closure plans from UAT

- [x] 01-01-PLAN.md — Scaffold Spring Boot backend + React frontend + Flyway full schema
- [x] 01-02-PLAN.md — Player REST API (entity, service, controller, integration tests)
- [x] 01-03-PLAN.md — Roster UI (DataTable, PlayerForm, mutations, human verification)
- [ ] 01-04-PLAN.md — Reactivate + Delete actions (backend endpoints + full frontend stack)
- [ ] 01-05-PLAN.md — Form reset on re-open + avatar color distribution fix

**Success criteria:**
1. Manager can add a new player with name, jersey number, position(s), and an optional photo
2. Manager can edit any player's profile and see changes reflected immediately
3. Manager can deactivate a player, removing them from active roster selection without losing historical data
4. Manager can reactivate a deactivated player restoring them to active status
5. Manager can permanently delete a player from the roster (with confirmation)
6. The database schema supports both LEAGUE and CUP formats, squad selection, per-match stats with source tracking, and player access tokens from day one

**Notes:** Schema is built here — designed from the start for both tournament formats, stat source tracking, and token-based player access. Getting this right prevents expensive rework in later phases.

---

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

---

### Phase 4: CSV Import Pipeline

**Goal:** Manager can import a SubTime CSV file and trust that stats land correctly with full control over the process.

**Requirements:** IMPT-01, IMPT-02, IMPT-03

**Success criteria:**
1. Manager can upload a SubTime CSV file and see a preview of mapped player stats before any data is committed
2. Import preview shows unmatched CSV player names and lets manager manually map them to roster players before confirming
3. When re-importing a match CSV, the app warns if any stats were manually edited, requiring explicit confirmation before proceeding

**Research flag:** Obtain a real SubTime CSV export before beginning planning for this phase. Column names, event types, and encoding are unknown until a real sample is analyzed.

---

### Phase 5: Player Views

**Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.

**Requirements:** PLAY-01, PLAY-02, PLAY-03

**Success criteria:**
1. Manager can generate a read-only link for any player — no player registration required
2. Player sees their own per-match and season aggregate stats, scoped server-side to their identity
3. Player can view past match results via their link

**Notes:** Token-based access — UUID resolves to a player server-side. All queries scoped server-side to that player. No passwords, no registration in v1.

---

## Coverage Validation

| Requirement | Phase | Status |
|-------------|-------|--------|
| ROST-01 | Phase 1 | Complete |
| ROST-02 | Phase 1 | Complete |
| ROST-03 | Phase 1 | Complete |
| ROST-04 | Phase 1 | Complete |
| TOUR-01 | Phase 2 | Pending |
| MTCH-01 | Phase 2 | Pending |
| MTCH-02 | Phase 2 | Pending |
| MTCH-03 | Phase 2 | Pending |
| MTCH-04 | Phase 2 | Pending |
| STAT-01 | Phase 3 | Pending |
| STAT-02 | Phase 3 | Pending |
| STAT-03 | Phase 3 | Pending |
| STAT-04 | Phase 3 | Pending |
| TOUR-02 | Phase 3 | Pending |
| TOUR-03 | Phase 3 | Pending |
| IMPT-01 | Phase 4 | Pending |
| IMPT-02 | Phase 4 | Pending |
| IMPT-03 | Phase 4 | Pending |
| PLAY-01 | Phase 5 | Pending |
| PLAY-02 | Phase 5 | Pending |
| PLAY-03 | Phase 5 | Pending |

**v1 requirements: 21 total | Mapped: 21 | Unmapped: 0 ✓**

---
*Roadmap created: 2026-02-27*
*Phase 1 plans added: 2026-02-27*
*Phase 1 gap closure plans added: 2026-03-01*
