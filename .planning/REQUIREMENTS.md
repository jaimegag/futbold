# Requirements: Futbold

**Defined:** 2026-09-15
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.1 Requirements

Milestone v5.1 Positions, Import Fixes & Mobile Polish. Each maps to exactly one roadmap phase.

### Positions

- [x] **POS-07**: Manager can select `LCM` and `RCM` as preferred positions; both render as midfield (green) badges and sit beside CAM, as advanced midfielders, in the pitch diagram and the matrix's static defense→offense column order
- [ ] **POS-08**: Positions read in one pitch-faithful order — `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` — in the player form's picker, the stats matrix columns, the trading card, the match stats table and the player-view badges, with both vocabulary drift guards still byte-identical to each other

### Import

- [x] **IMPT-13**: Importing a SubTime CSV records `LF`/`RF` position minutes as `LCM`/`RCM`; `LM`/`RM` minutes continue to import as `LM`/`RM`
- [x] **IMPT-14**: Manager can import a CSV containing an OUT-only substitution line (e.g. `53:49, Sub: Archie OUT`) without an error, and the match timeline shows that player going off with no one coming on

### Player Card

- [x] **CARD-20**: The trading card's By Tournament filter offers only tournaments the player played in, for both manager and token viewers, pinned by a test covering both auth modes

### Stats

- [ ] **STAT-17**: On a phone (360px and 390px), the pitch diagram's position circles are large relative to the pitch and the text inside them is readable — verified in a real browser

### Roster

- [ ] **ROST-10**: The roster table's "Actions" header is aligned over the row action buttons — verified in a real browser

### Testing

- [x] **TEST-21**: Both committed SubTime CSV fixtures carry fabricated names, a fictional opponent and date, and scrubbed jersey numbers, and `test-game.csv` matches the format SubTime emits today (verbose-block `Number` column), so the repo has current-format parser coverage and no real player data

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
| IMPT-13 | Phase 96 | Complete |
| IMPT-14 | Phase 97 | Complete |
| CARD-20 | Phase 98 | Complete |
| STAT-17 | Phase 98 | In Progress |
| ROST-10 | Phase 98 | In Progress |
| TEST-21 | Phase 96 | Complete |
| POS-08 | Phase 99 | Pending |

**Coverage:**

- v5.1 requirements: 8 total
- Mapped to phases: 8/8
- Unmapped: 0

**Scope notes:**

- **Import stores position labels verbatim today.** `CsvParser` copies each CSV position header straight into `player_match_position_minutes`, with no translation layer. Local dev data holds only 7v7 codes (GK, LB, RB, CM, LM, RM, ST), but production may already hold raw `LF`/`RF` rows from a 9v9 import. Whether IMPT-13 backfills existing rows is a `/gsd-discuss-phase` decision.
- **POS-07 follows the V14 `LW`/`RW` precedent** — both vocabulary sources (`Position.java`, `types/player.ts`), both drift guards, `POSITION_GROUP`, `PITCH` coordinates, `COLUMN_RANK`, and likely Flyway V16.
- **IMPT-14's minutes already come from the CSV stats rows**, so the change is the event model and timeline rendering, not minute accounting. The existing substitution event currently assumes a player on.
- **CARD-20 closes** `.planning/todos/pending/2026-09-14-tradingcard-tournament-filter-auth-divergence.md` (option 2, converge on player-scoped).
- **STAT-17 and ROST-10 are layout fixes** — jsdom cannot observe layout, so each needs a real-browser check (CLAUDE.md UI Components rules). `98-02-PLAN.md`'s implementation and mechanism-level tests are both complete and committed, but the real-browser proof at 360px/390px could not run in the executing agent's context (no `mcp__claude-in-chrome__*` tool access) — deliberately left `In Progress`, not `Complete`, until a Chrome-capable session performs it, matching the precedent set for STAT-12/13/14 in Phase 90.
- **TEST-21 was added mid-phase**, not at initial v5.1 scoping. `96-CONTEXT.md`'s D-96-09 locked the `test-game.csv` refresh as accepted work but carried an explicit SCOPE NOTE asking the planner to confirm whether it wanted its own requirement line. `96-02-PLAN.md`'s Task 2 checkpoint put that question to the developer, who selected Option A ("Refresh, and add a requirement line") — this row is that requirement, added by plan 96-02 rather than by the original requirements-definition pass. The ROADMAP Phase 96 entry predates TEST-21 and still lists only POS-07/IMPT-13; it is not amended here since the phase's ROADMAP wording is a historical planning artifact, not a live requirement source.
- **POS-08 and Phase 99 were both added mid-milestone**, not at initial v5.1 scoping. The operator raised the reorder during Phase 96's UAT (tests 1 and 4) on seeing the picker and matrix rendered for the first time — both tests PASSED, so this is a change of mind about ordering, not a defect. It was deliberately kept out of Phase 96: it contradicts locked decision D-96-07, and reordering `POSITIONS` changes `PlayerTradingCard`'s `indexOf` sort, `PlayerStatsTable`'s chips and the player-view badge order via enum ordinal — three surfaces `96-01-PLAN.md`'s own acceptance criteria assert are unmodified. The requested order was verified against the live `PITCH` coordinates rather than accepted on preference: sorting by y descending then x ascending reproduces it exactly, with the back line treated as a single band. Tracked by `.planning/todos/pending/2026-09-16-position-vocabulary-canonical-order-reorder.md` (`resolves_phase: 99`).

---
*Requirements defined: 2026-09-15*
*Last updated: 2026-09-16 — TEST-21 added mid-phase by Phase 96 Plan 02 Task 2 decision (Option A)*
