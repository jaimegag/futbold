# Requirements: Futbold

**Defined:** 2026-11-23
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v6.4 Requirements

Milestone v6.4 Mobile Stats Sort & Tournament Top Performers. Each maps to one roadmap phase.

### Stats — mobile sort

- [x] **STAT-25**: On `/stats` below `md`, a phone user can choose the sort column from a "Sort by" select listing every column the desktop table currently shows (Player, Games, Goals, Assists, Minutes, plus Min/Game and % Min when those are shown)
- [x] **STAT-26**: A phone user can flip the sort direction between ascending and descending with a toggle beside the select
- [x] **STAT-27**: The phone control and the desktop column headers share one sort state (default Goals, descending), so resizing or rotating across `md` keeps the same order

### Tournament — top performers

- [x] **TOUR-07**: A manager sees Top Scorers and Top Assisters cards on `/tournaments/:id`, scoped to that tournament, with the `/stats` ranking rules (5 places, ties share a place, players on 0 never ranked), placed last on the page, after the existing sections (league: after the matches list; cup: after the bracket)
- [x] **TOUR-08**: A tournament with no goals or assists yet shows "No goals or assists recorded yet." in place of the rankings
- [x] **TOUR-09**: Deactivated players who scored or assisted in that tournament are still ranked on its leaderboard

### Token view

- [x] **VIEW-19**: A token holder sees the same Top Scorers and Top Assisters cards on `/tournaments/:id?token=`
- [x] **VIEW-20**: A new token-scoped endpoint serves those cards: reachable only for a tournament the token holder can already open, returning only player id, name, goals and assists for players with at least one goal or assist (no minutes, games or positions)

## Future Requirements

None deferred from this milestone's scoping.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Make the repo public | GitHub Support purge still pending (operator call 2026-11-23) |
| Postgres 16 → 18 upgrade | No revisit trigger has fired (operator call 2026-11-23) |
| gsd-core `milestone_name` monitor | 1.22.0 still installed, nothing new to probe |
| Server-side top-5 ranking | Would duplicate `rankPlayers`; the client keeps the single ranking rule |
| Links from performer names | Names are not links on `/stats` today; a token holder cannot open other players |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| STAT-25 | Phase 141 | Complete |
| STAT-26 | Phase 141 | Complete |
| STAT-27 | Phase 141 | Complete |
| TOUR-07 | Phase 142 | Complete |
| TOUR-08 | Phase 142 | Complete |
| TOUR-09 | Phase 142 | Complete |
| VIEW-19 | Phase 142 | Complete |
| VIEW-20 | Phase 142 | Complete |

**Coverage:**
- v6.4 requirements: 8 total
- Mapped to phases: 8 (Phases 141–142)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-11-23*
*Last updated: 2026-11-23 after roadmap creation (Phases 141–142)*
