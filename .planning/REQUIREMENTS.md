# Requirements: Futbold

**Defined:** 2026-03-21
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1.3 Requirements

### Backend

- [x] **BACK-01**: App connection pool is tuned to eliminate HikariPool thread starvation warnings under normal load

### Roster

- [x] **ROST-06**: Positions field in player add/edit form is labelled "Main positions"

### CSV Import

- [x] **IMPT-05**: CSV import auto-detects the opponent team name from row 2 of the file (first token before the comma) — pre-fills the opponent field without manual entry
- [x] **IMPT-06**: Players with 0 total minutes across all positions are excluded from the imported match squad
- [x] **IMPT-07**: Position stats entries with 0 minutes are not written to the database during import confirm

### Cup Bracket

- [x] **CUP-01**: Cup bracket rows display the correct team names — our team name from the `VITE_TEAM_NAME` env var, opponent name from the match data

### League Standings

- [x] **STND-01**: League standings table shows our team name sourced from the `VITE_TEAM_NAME` env var instead of a hardcoded value

### Stats

- [x] **STAT-09**: Stats page tabs are ordered: Tournament (first) → Season → All Time

## Future Requirements

*(None identified — all items scoped to v1.3)*

## Out of Scope

| Feature | Reason |
|---------|--------|
| Full Spring Security manager auth | Deferred — pending auth strategy decision (JWT vs session) |
| Multi-team support | Architectural change, out of scope for this milestone |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| BACK-01 | Phase 9 | Complete |
| ROST-06 | Phase 10 | Complete |
| CUP-01 | Phase 10 | Complete |
| STND-01 | Phase 10 | Complete |
| STAT-09 | Phase 10 | Complete |
| IMPT-05 | Phase 11 | Complete |
| IMPT-06 | Phase 11 | Complete |
| IMPT-07 | Phase 11 | Complete |

**Coverage:**
- v1.3 requirements: 8 total
- Mapped to phases: 8
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-21*
*Last updated: 2026-03-21 after v1.3 roadmap creation*
