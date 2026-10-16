# Requirements: Futbold

**Defined:** 2026-10-14
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.10 Requirements

Requirements for milestone v5.10 Import Guard, Card Badges & Position Map. Each maps to a roadmap phase.

### Import

- [x] **IMPT-19**: When a manager confirms a SubTime import into a 7v7 tournament whose CSV carries a 9v9 signature, the import is refused with a 400 before any write, and the message names the tournament's format and tells the manager to pick a 9v9 tournament
- [x] **IMPT-20**: A real 7v7 SubTime export still imports into a 7v7 tournament exactly as before — the 9v9 signature is chosen against the columns a real 7v7 export carries, pinned by a unit test

### Card

- [x] **CARD-25**: The trading card shows at most 6 position badges — the 6 with the most minutes, in GK→ST pitch order, a 6th-place tie broken by pitch order, no "+N" marker — so the badges stay on one row and the card's bottom labels do not shift
- [x] **CARD-26**: Top-4 tier colouring by share of minutes is unchanged, and a player with 6 or fewer positions sees exactly the same badges as today

### Docs

- [x] **DOC-27**: `docs/POSITION-MAPPING.md` gives one table per observed scenario (7v7, 9v9 1-2-1-2-2-1, 9v9 1-3-2-3; 11v11 deferred until a real export exists, D-122-04) mapping each SubTime label to the stored app position, notes the 1-3-2-3 LM+RM→CM merge, verbatim pass-through labels and the formation-signature refusal, with every row checked against `PositionLabelTranslator`
- [x] **DOC-28**: README's SubTime import section links to `docs/POSITION-MAPPING.md`

## Future Requirements

None deferred.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Formation change at half time | One-off (Fort Lee, 2026-10-04); handled by a hand-edited CSV plus match-page position edits — operator does not want the complexity |
| "+N" marker for hidden card badges | Operator choice; the full breakdown stays on the Stats tab and Stats page |
| Schema change | Not needed; Flyway V18 stays free |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| IMPT-19 | Phase 120 | Complete |
| IMPT-20 | Phase 120 | Complete |
| CARD-25 | Phase 121 | Complete |
| CARD-26 | Phase 121 | Complete |
| DOC-27 | Phase 122 | Complete |
| DOC-28 | Phase 122 | Complete |

**Coverage:**
- v5.10 requirements: 6 total
- Mapped to phases: 6
- Unmapped: 0

---
*Requirements defined: 2026-10-14*
*Last updated: 2026-10-14 after roadmap creation (Phases 120–122)*
