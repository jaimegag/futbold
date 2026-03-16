# Requirements: Futbold

**Defined:** 2026-03-12
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1.2 Requirements

### Navigation & Branding

- [x] **NAV-01**: Manager sees team name and logo in the navigation bar (sourced from existing `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` env vars)

### Stats Enhancements

- [x] **STAT-05**: Stats table shows a "Min/Game" column (total minutes ÷ games played) for each player
- [x] **STAT-06**: Tournament stats table shows a "% Min" column — percentage of available minutes played per player, computed as `total_minutes ÷ (games_played × tournament.game_duration) × 100`
- [x] **STAT-07**: Stats view shows an additional position breakdown table below the existing stats table, with each player's % time per position shown with per-player gradient coloring; table updates when Season vs Tournament tab changes
- [x] **STAT-08**: "Apps" label is renamed to "Games" across the Stats view and the Player view

### Tournament Enhancements

- [x] **TOUR-04**: Manager can set game duration (in minutes) when creating or editing a tournament (used to calculate STAT-06)
- [x] **TOUR-05**: Cup tournament match creation uses a round dropdown (Round of 16, Quarter-Final, Semi-Final, Final); available options are determined dynamically — a round only appears once at least one match has already been assigned to it, with Final always available as the starting point

### UX Fixes

- [x] **UX-01**: Match breakdown modal is wider, and the date column is wide enough that match dates are never wrapped to a second line

### Import History

- [x] **IMPT-04**: Manager can view a read-only import history log showing import date, filename, linked match, and number of player rows processed for each past CSV import

## Future Requirements

*(None captured yet)*

## Out of Scope

| Feature | Reason |
|---------|--------|
| Import rollback / undo | Log-only for now; reversibility adds significant complexity |
| Import re-trigger from history | Out of scope for v1.2; use the existing import flow |
| In-app team settings page | Env vars sufficient; no DB config endpoint needed for v1 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| NAV-01 | Phase 6 | Complete |
| STAT-05 | Phase 6 | Complete |
| STAT-06 | Phase 6 | Complete |
| STAT-07 | Phase 6 | Complete |
| STAT-08 | Phase 6 | Complete |
| TOUR-04 | Phase 6 | Complete |
| UX-01 | Phase 6 | Complete |
| TOUR-05 | Phase 7 | Complete |
| IMPT-04 | Phase 8 | Complete |

**Coverage:**
- v1.2 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-12*
*Last updated: 2026-03-12 — traceability populated after roadmap creation*
