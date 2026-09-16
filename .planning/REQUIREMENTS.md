# Requirements: Futbold

**Defined:** 2026-09-15
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.1 Requirements

Milestone v5.1 Positions, Import Fixes & Mobile Polish. Each maps to exactly one roadmap phase.

### Positions

- [x] **POS-07**: Manager can select `LCM` and `RCM` as preferred positions; both render as midfield (green) badges and sit beside CAM, as advanced midfielders, in the pitch diagram and the matrix's static defense→offense column order

### Import

- [ ] **IMPT-13**: Importing a SubTime CSV records `LF`/`RF` position minutes as `LCM`/`RCM`; `LM`/`RM` minutes continue to import as `LM`/`RM`
- [ ] **IMPT-14**: Manager can import a CSV containing an OUT-only substitution line (e.g. `53:49, Sub: Archie OUT`) without an error, and the match timeline shows that player going off with no one coming on

### Player Card

- [ ] **CARD-20**: The trading card's By Tournament filter offers only tournaments the player played in, for both manager and token viewers, pinned by a test covering both auth modes

### Stats

- [ ] **STAT-17**: On a phone (360px and 390px), the pitch diagram's position circles are large relative to the pitch and the text inside them is readable — verified in a real browser

### Roster

- [ ] **ROST-10**: The roster table's "Actions" header is aligned over the row action buttons — verified in a real browser

## Future Requirements

None deferred from this scoping.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Remapping SubTime `LM`/`RM` to `LW`/`RW` | Operator call 2026-09-15 — `LM`/`RM` stay as codes; they also match the 7v7 formation |
| Stats visualization beyond the phone pitch diagram | Operator narrowed the carried-forward "stats visualization" ask to pitch-diagram phone readability |
| `SEED-001` GCP identity history scrub | Dormant; trigger (repo leaves private) has not fired |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| POS-07 | Phase 96 | Complete |
| IMPT-13 | Phase 96 | Pending |
| IMPT-14 | Phase 97 | Pending |
| CARD-20 | Phase 98 | Pending |
| STAT-17 | Phase 98 | Pending |
| ROST-10 | Phase 98 | Pending |

**Coverage:**

- v5.1 requirements: 6 total
- Mapped to phases: 6/6
- Unmapped: 0

**Scope notes:**

- **Import stores position labels verbatim today.** `CsvParser` copies each CSV position header straight into `player_match_position_minutes`, with no translation layer. Local dev data holds only 7v7 codes (GK, LB, RB, CM, LM, RM, ST), but production may already hold raw `LF`/`RF` rows from a 9v9 import. Whether IMPT-13 backfills existing rows is a `/gsd-discuss-phase` decision.
- **POS-07 follows the V14 `LW`/`RW` precedent** — both vocabulary sources (`Position.java`, `types/player.ts`), both drift guards, `POSITION_GROUP`, `PITCH` coordinates, `COLUMN_RANK`, and likely Flyway V16.
- **IMPT-14's minutes already come from the CSV stats rows**, so the change is the event model and timeline rendering, not minute accounting. The existing substitution event currently assumes a player on.
- **CARD-20 closes** `.planning/todos/pending/2026-09-14-tradingcard-tournament-filter-auth-divergence.md` (option 2, converge on player-scoped).
- **STAT-17 and ROST-10 are layout fixes** — jsdom cannot observe layout, so each needs a real-browser check (CLAUDE.md UI Components rules).

---
*Requirements defined: 2026-09-15*
*Last updated: 2026-09-15 after roadmap creation (6/6 requirements mapped to phases 96-98)*
