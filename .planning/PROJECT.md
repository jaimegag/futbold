# Futbold

## What This Is

A web application for a soccer team manager/coach to organize their team — managing the roster, planning tournaments and matches, and tracking results and player stats. Players get a read-only view of the schedule, results, and their own stats. It replaces spreadsheets with a structured, shareable tool.

## Core Value

A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Manager can create and manage the team roster (player profiles)
- [ ] Manager can select a per-match squad from the season roster
- [ ] Manager can create tournaments in both league and cup formats
- [ ] Manager can create matches within a tournament in advance
- [ ] Manager can import a SubTime CSV file to populate match stats and events
- [ ] Manager can edit match data after CSV import
- [ ] App tracks match results (win/loss/draw, goals scored/conceded)
- [ ] App tracks player performance stats (goals, assists, minutes played per position)
- [ ] Players can view schedule, results, and their own stats (read-only)

### Out of Scope

- Player availability / RSVP — not needed for v1
- In-app communication — view-only sharing is sufficient
- Deep analytics (passing accuracy, heatmaps) — basic stats cover the need
- Mobile app — web-first

## Context

- Manager currently tracks everything in spreadsheets — the app must be clearly easier to use
- Primary stats source is SubTime (third-party app) — each CSV export represents a single match and contains full event log + player stats including minutes played per position
- Manual editing of imported data is required as a fallback/correction flow
- Two tournament formats needed: league (round-robin, standings, points table) and cup (knockout brackets)

## Constraints

- **Data entry**: SubTime CSV import is the primary stats path — manual entry is secondary
- **Access model**: Single manager role (full control) + player role (read-only)
- **Format**: Web application

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| SubTime CSV as primary stats input | Manager already uses SubTime; import avoids double entry | — Pending |
| Read-only player access for v1 | Keeps app simple; no auth complexity for players yet | — Pending |
| Support both league and cup formats | Manager runs both types of tournaments | — Pending |

---
*Last updated: 2026-02-27 after initialization*
