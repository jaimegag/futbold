---
status: complete
phase: 96-position-vocabulary-import-translation
source: [96-VERIFICATION.md]
started: 2026-09-16T16:10:00Z
updated: 2026-09-16T17:35:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Position picker badge colour and selection treatment
expected: LCM and RCM render with the identical green mid-group styling CAM/CM/LM/RM already use, including the selected ring when toggled.
why_human: jsdom has no colour or layout engine. POSITION_GROUP and GROUP_CLASSES are statically verified to map LCM/RCM to the mid group's exact class strings, but the rendered result is unprovable by a vitest assertion.
result: pass
reported: "LCM and RCM render as green badges and color looks good"

### 2. Picker reflow at 360px (UC-3)
expected: At 360px the picker grid reflows by wrapping, in canonical vocabulary order, with the final row fully visible and no horizontal scrollbar — 16 toggle buttons wrapping at the existing gap-2, with no fixed column count clipping the last row.
why_human: Reflow and wrapping at a specific viewport width is a layout property jsdom cannot observe.
result: pass

### 3. Pitch diagram dot placement (UC-1)
expected: On the Stats page pitch diagram, for a player with minutes in those positions, LCM, CAM and RCM sit as exactly three dots on one line — LCM left of CAM, RCM right of it (x=32, 50, 68 at y=31) — while LM and RM stay wider and lower on their own line (x=17, 83 at y=47).
why_human: PITCH coordinates are statically confirmed correct in source, but actual dot placement on the rendered pitch is jsdom-unobservable.
result: pass
test_data_note: >-
  Verified against the throwaway futbold_demo database, not the real futbold DB, which holds zero
  LCM/RCM minutes by design (D-96-02 translation is forward-only, no backfill). LCM/RCM minutes
  were added directly to two seeded demo stat rows (Elias Thorn, Jasper Quinn) so the rendering
  could be observed. The API was independently confirmed to serve all 16 codes via
  GET /api/stats/position-breakdown before the check.

### 4. Matrix column order (UC-2)
expected: In the position-breakdown matrix, the LCM and RCM columns appear between CM and RM in defense-to-offense order, with horizontal scrolling still the only accommodation — all 16 columns render inside the existing overflow-x-auto wrapper, none dropped, stacked or hidden.
why_human: COLUMN_RANK values are statically confirmed correct, but whether all 16 columns actually render without being dropped, stacked or hidden at phone width is jsdom-unobservable.
result: pass

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

None. All four human-verification items passed against their stated expectations.

## Deferred Follow-Ups

- test: 1
  idea: "LCM and RCM render as green badges and color looks good. But this tests helped realize I want to change the order in that list."
  deferred_at: 2026-09-16
  disposition: >-
    Escalated during test 4. The operator confirmed the same reorder should apply to BOTH the
    picker (POSITIONS) and the stats matrix (COLUMN_RANK), and chose to promote it to a real
    ROADMAP phase rather than leave it as a quick task. Tracked in
    .planning/todos/pending/2026-09-16-position-vocabulary-canonical-order-reorder.md until that
    phase exists.
  final_order: "GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST"
  rationale_verified: >-
    The operator's stated rationale ("most granular in defense to offense & left to right; should
    match the pitch diagram better") was checked against the actual PITCH coordinates and holds.
    Sorting PITCH by y descending then x ascending reproduces the requested order exactly, with one
    deliberate refinement: the back line is treated as a single band sorted left-to-right
    (LB 14, LCB 34, CB 50, RCB 66, RB 86) rather than split at y=78 vs y=75 — a 3-unit gap on a
    92-unit pitch, i.e. visually one line.
  not_a_gap_because: >-
    Tests 1 and 4 both PASSED against their stated expectations. The reorder is a new scope request
    raised on seeing the rendered result, not a failure. It contradicts locked decision D-96-07,
    and a POSITIONS reorder additionally changes PlayerTradingCard's indexOf sort,
    PlayerStatsTable's unused-position chips, and the player-view badge order via enum ordinal —
    three surfaces 96-01's own acceptance criteria assert are unmodified.

## Environment Teardown Owed

The UAT environment is NOT the normal dev setup and must be restored:

- Backend is running against `futbold_demo` via a one-shot `SPRING_DATASOURCE_URL` override
  (never exported). It must be restarted against the real `futbold` database.
- `futbold_demo` must be dropped — CLAUDE.md's standing rule, since a live demo DB one override
  away from real data has already caused confusion once.
- The real `futbold` database was verified untouched throughout: 181 position-minute rows and
  zero LCM/RCM at every checkpoint.
