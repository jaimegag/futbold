# Requirements: Futbold

**Defined:** 2026-02-27
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1 Requirements

### Roster

- [x] **ROST-01**: Manager can add a player to the roster with name, jersey number, and position(s)
- [x] **ROST-02**: Manager can edit a player's profile details
- [x] **ROST-03**: Manager can deactivate a player (removed from active roster without deleting history)
- [x] **ROST-04**: Manager can upload a photo for each player

### Tournament

- [ ] **TOUR-01**: Manager can create a tournament with name, format (league or cup), and season
- [ ] **TOUR-02**: App displays a league standings table (points, W/D/L, GF, GA, GD) auto-computed from match results
- [ ] **TOUR-03**: App displays a cup knockout bracket with winner advancement after each round

### Match

- [ ] **MTCH-01**: Manager can create a match with date, opponent, venue, and linked tournament
- [ ] **MTCH-02**: Manager can enter a match result (goals for, goals against; W/D/L derived automatically)
- [ ] **MTCH-03**: Manager can select which players are in the squad for each match
- [ ] **MTCH-04**: Manager can record match events (goals, cards, substitutions) with the minute they occurred

### Stats

- [ ] **STAT-01**: App tracks per-match player stats (goals, assists, minutes played)
- [ ] **STAT-02**: App tracks minutes played per position per match (e.g. 45 min at CB, 45 min at LB)
- [ ] **STAT-03**: App displays season aggregate stats per player (total goals, assists, appearances across all matches)
- [ ] **STAT-04**: Manager can manually edit any player stat after a match

### Import

- [ ] **IMPT-01**: Manager can upload a SubTime CSV file for a match and preview the mapped player stats before confirming import
- [ ] **IMPT-02**: Import preview identifies unmatched players (SubTime name vs roster) and lets manager map them manually
- [ ] **IMPT-03**: App warns manager when re-importing a match CSV would overwrite stats that were manually edited

### Player View

- [ ] **PLAY-01**: Manager can generate a read-only link per player (token-based, no player registration required)
- [ ] **PLAY-02**: Player can view their own stats (per-match and season aggregates) via their link
- [ ] **PLAY-03**: Player can view past match results via their link

---

## v2 Requirements

### Player View

- **PLAY-v2-01**: Player can view the upcoming match schedule
- **PLAY-v2-02**: Player can confirm availability for matches (RSVP)

### Import

- **IMPT-v2-01**: Full import conflict resolution UI (diff view of CSV vs manual values; per-field override control)

### Stats

- **STAT-v2-01**: Match event log displayed per match (timeline of goals, cards, substitutions)

### Manager

- **MGR-v2-01**: Unified manager dashboard (next match, recent results, top scorers at a glance)

---

## Out of Scope

| Feature | Reason |
|---------|--------|
| Player availability / RSVP | Adds player write-access complexity; not needed for manager's core workflow |
| In-app messaging / notifications | WhatsApp covers this for most teams; not core value |
| Deep analytics (heatmaps, xG, passing accuracy) | SubTime doesn't export this data; overkill for target user |
| Mobile native app | Web-first; responsive web is sufficient for sideline use |
| Multi-team support | Single-team model; simplifies all data relationships |
| Financial tracking | Different product category |
| Video upload / highlights | Storage costs and complexity |
| OAuth / social login | Email/magic link sufficient for single manager |

---

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ROST-01 | Phase 1 | Complete |
| ROST-02 | Phase 1 | Complete |
| ROST-03 | Phase 1 | Complete |
| ROST-04 | Phase 1 | Complete |
| TOUR-01 | Phase 2 | Pending |
| TOUR-02 | Phase 3 | Pending |
| TOUR-03 | Phase 3 | Pending |
| MTCH-01 | Phase 2 | Pending |
| MTCH-02 | Phase 2 | Pending |
| MTCH-03 | Phase 2 | Pending |
| MTCH-04 | Phase 2 | Pending |
| STAT-01 | Phase 3 | Pending |
| STAT-02 | Phase 3 | Pending |
| STAT-03 | Phase 3 | Pending |
| STAT-04 | Phase 3 | Pending |
| IMPT-01 | Phase 4 | Pending |
| IMPT-02 | Phase 4 | Pending |
| IMPT-03 | Phase 4 | Pending |
| PLAY-01 | Phase 5 | Pending |
| PLAY-02 | Phase 5 | Pending |
| PLAY-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 21 total
- Mapped to phases: 21
- Unmapped: 0 ✓

---
*Requirements defined: 2026-02-27*
*Last updated: 2026-02-27 after initial definition*
