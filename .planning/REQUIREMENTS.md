# Requirements: Futbold v1.4 Fixes & Tweaks

**Milestone:** v1.4
**Status:** Active
**Created:** 2026-03-23

---

## v1.4 Requirements

### CSV Import

- [ ] **IMPT-08**: Import correctly assigns STARTER vs SUB role per player based on the "Starting Lineup" section of the SubTime CSV — players listed under "Starting Lineup" get `STARTER`, all other squad members get `SUB`

### Cup Round Management

- [ ] **CUP-02**: Manager can set a cup match round to "3rd Place" (added alongside Round of 16 / Quarter-Final / Semi-Final / Final)
- [ ] **CUP-03**: "+ Add additional match" button is hidden when a bracket round section is already at max capacity (Final=1, 3rd Place=1, Semi-final=2, Quarter-final=4, Round of 16=8)
- [ ] **CUP-04**: Round dropdown disables (greyed out, unselectable) any round already at capacity when creating or editing a cup match

---

## Future Requirements

- Cup round dynamic unlocking (e.g. only unlock Semi-Final after Round of 16 is filled) — deferred; static dropdown sufficient for now

---

## Out of Scope

- Changing the round capacity values — counts are fixed by tournament format rules (a final always has 1 game)
- Filtering/searching cup rounds — only 5 rounds; dropdown is adequate
- Automatic bracket progression — out of scope for v1

---

## Traceability

| REQ-ID  | Phase | Plan |
|---------|-------|------|
| IMPT-08 | Phase 12 | TBD |
| CUP-02  | Phase 13 | TBD |
| CUP-03  | Phase 13 | TBD |
| CUP-04  | Phase 13 | TBD |
