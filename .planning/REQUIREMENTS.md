# Requirements: Futbold — v1.5

**Defined:** 2026-03-25
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1.5 Requirements

### Backend

- [x] **BACK-02**: App does not emit HikariPool "Thread starvation or clock leap" housekeeper warnings after idle periods

### Dev Config

- [x] **DEV-01**: `.claude/` directory is listed in `.gitignore` and not tracked by git

### Cup Bracket

- [x] **CUP-05**: In cup bracket match rows, the winning team's name and score are visually distinguished (bold or distinct color) from the losing team

### UX

- [x] **UX-02**: Clicking a numeric input that contains "0" selects the entire value, so typing immediately replaces it
- [x] **UX-03**: Clicking the team logo or name in the app header navigates to the home page (`/`)

### CSV Import

- [x] **IMPT-09**: When "Skip" is selected for an unmatched player, all events (substitutions, goals, cards, etc.) referencing that player are dropped — no "Select player" ghost entries in the match
- [x] **IMPT-10**: A "Guest" option is available for unmatched CSV players — events are kept with the player's CSV name displayed, but no stats are attributed to any roster player; requires `guest_player_name` column on `match_events` (new Flyway migration)

## Future Requirements

_(none deferred — all items are small fixes in scope for v1.5)_

## Out of Scope

| Feature | Reason |
|---------|--------|
| Manager authentication / login | Spring Security auth strategy not yet decided; deferred post-v1 |
| Player RSVP / availability | Adds write-access complexity; not needed yet |
| Multi-team support | Single-team model simplifies all data relationships |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| BACK-02 | Phase 14 | Complete |
| DEV-01 | Phase 14 | Complete |
| CUP-05 | Phase 15 | Complete |
| UX-02 | Phase 15 | Complete |
| UX-03 | Phase 15 | Complete |
| IMPT-09 | Phase 16 | Complete |
| IMPT-10 | Phase 17 | Complete |

**Coverage:**
- v1.5 requirements: 7 total
- Mapped to phases: 7 (100%)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-25*
*Last updated: 2026-03-26 — IMPT-10 moved to Phase 17 (gap closure) after v1.5 audit*
