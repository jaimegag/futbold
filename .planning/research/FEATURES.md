# Feature Landscape

**Domain:** Soccer team management web app (amateur/semi-pro, single-team, manager + player roles)
**Researched:** 2026-02-27
**Confidence:** MEDIUM — based on domain knowledge of soccer management apps (TeamSnap, SportsEngine, Spond, LeagueApps, Goalkeeper). WebSearch unavailable during research session.

---

## Table Stakes

Features users expect from any team management tool. Missing or broken = users revert to spreadsheets.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Roster management | Foundation for everything; every team tool has this | Low | Add/edit/deactivate players; name, number, position(s) |
| Player profiles | Coaches track who plays where; context for stats | Low | Position(s), jersey number |
| Match creation | Can't track results without structured matches | Low | Date, opponent, location, tournament linkage |
| Match results entry | Win/loss/draw, score — minimum viable result | Low | Goals for/against; W/D/L derived automatically |
| Season roster vs match squad | Not every player plays every game | Medium | Select from roster per match; track who was in the squad |
| Tournament/competition structure | Teams play in leagues or cups, not isolated matches | Medium | Group matches under a named competition |
| League standings table | Standard output of round-robin; checked constantly | Medium | Points, W/D/L, GD, GF, GA — computed from results |
| Player stats per match | Goals, assists, minutes played — standard tracking | Medium | Per-match granularity; aggregated to season totals |
| Season aggregate stats | Per-player totals across all matches | Low | Computed from per-match stats |
| Shareable player view | Players want to see their data without full access | Medium | Read-only; schedule, results, own stats |
| Schedule view | Players and manager need upcoming matches | Low | Ordered list with date/opponent/location |
| Results history | Past match outcomes | Low | Completed matches with score; links to match detail |
| CSV import for stats | Manager uses SubTime — double-entry is a dealbreaker | High | SubTime CSV per match; parse event log + player stats |
| Manual stat editing | CSV won't always be perfect; corrections essential | Medium | Edit imported stats per player per match |

---

## Differentiators

Features that make this tool meaningfully better than a spreadsheet or generic team app.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| SubTime CSV auto-parse | Zero-friction stats from existing workflow; no re-keying | High | Parse SubTime's specific CSV schema; map to internal model |
| Minutes-per-position tracking | SubTime tracks position by minute; most tools don't expose this | Medium | Surface as "played X min at CB, Y min at LB" |
| Cup bracket visualization | Knockout brackets are painful in spreadsheets | High | Render bracket from match structure; advance winners automatically |
| Per-match squad selector | Quick UI to mark who plays | Medium | Multi-select from roster; saves to match record |
| Import conflict detection | Warn when CSV data conflicts with manual edits | Medium | Track import vs manual override; prevent silent overwrites |
| Match event log | Goals, cards, substitutions with minute | Medium | SubTime CSV contains events; store and display them |

---

## Anti-Features

Features to explicitly NOT build in v1.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| Player availability / RSVP | Adds player write-access complexity | Out of scope per PROJECT.md |
| In-app messaging | Communication tools have high failure modes; WhatsApp covers this | Share schedule/results link |
| Deep analytics (heatmaps, xG) | SubTime doesn't export this; overkill for target user | Track basic stats only |
| Mobile native app | Web-first correct for v1; native doubles build cost | Responsive web |
| Multi-team support | Adds data modeling complexity; target user has one team | Single-team model |
| Financial tracking | Different product category | Out of scope |
| Video upload | Storage costs and complexity | Out of scope |

---

## Feature Dependencies

```
Roster
  └── Match squad selection
        └── Player match stats
              ├── SubTime CSV import (populates stats)
              │     └── Manual stat editing (corrections)
              └── Season aggregate stats
                    └── Player-facing stats view

Tournament structure
  └── Match creation
        └── Match results
              ├── League standings (computed)
              └── Cup bracket (structural + results)

Schedule view ← Tournament + Matches
Player-facing view ← Schedule + Results + Player stats
```

---

## MVP Recommendation

**Core loop:** Create tournament → Add matches → Import SubTime CSV → See results + stats → Share with players

**Prioritize for v1:**
1. Roster management
2. Tournament structure (league + cup)
3. Match creation and results
4. Per-match squad selection
5. SubTime CSV import
6. Manual stat editing
7. Player stats (per-match + season aggregate)
8. League standings (computed from results)
9. Cup bracket
10. Player-facing read-only view

**Defer to v2:**
- Player availability / RSVP (explicitly out of scope)
- Import conflict detection (start with "import overwrites" model)
- Match event log display (store in v1, surface in v2)
- Unified manager dashboard

---

## SubTime CSV Notes

SubTime is a substitution-tracking app used on the sideline. Its CSV export (MEDIUM confidence — verify against a real CSV sample before building the parser):

- One CSV file per match
- Contains: player roster for match, time-on/time-off events, position events per interval, goal/assist events, card events
- Stats derivable: minutes played (total), minutes per position, goals, assists, yellow/red cards
- Match result derivable from goal events but should be confirmable by manager

**Import design implications:**
- Build parser against a real CSV sample before designing the data model
- Players in CSV must be matched to roster (name matching or manual mapping UI)
- Import should be idempotent: re-importing same match CSV should not create duplicate records
- Player name mismatches are a likely friction point — needs a mapping/confirmation step

---

## Sources

- Project requirements: `.planning/PROJECT.md`
- Domain knowledge: TeamSnap, Spond, SportsEngine, LeagueApps, Goalkeeper (training data, MEDIUM confidence)
- SubTime knowledge: training data (MEDIUM — verify against actual CSV export before building parser)

---
*Feature research for: soccer team management web app*
*Researched: 2026-02-27*
