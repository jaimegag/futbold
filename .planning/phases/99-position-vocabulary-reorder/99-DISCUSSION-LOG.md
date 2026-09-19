# Phase 99: Position Vocabulary Reorder - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-19
**Phase:** 99-Position Vocabulary Reorder
**Areas discussed:** Roster badge order, Derive COLUMN_RANK from POSITIONS, Geometry-derivation guard, Browser-check data strategy

**Area selection:** four gray areas were presented; the operator selected **all four**.

---

## Roster badge order

Raised by a scout finding, not by the roadmap: `/roster`'s Preferred Positions column renders in
HashSet order (`PlayerService.toResponse()` → `Collectors.toSet()`), while `PlayerViewService:90,140`
sorts by enum ordinal — so the same player's badges disagree across the two surfaces, and the
reorder alone would not touch `/roster`. POS-08 names five surfaces and the roster table is not one
of them, so scope was a genuine question rather than an assumption.

### Q1 — Where should the fix live, if anywhere?

| Option | Description | Selected |
|--------|-------------|----------|
| Sort in the backend DTO | `toResponse()` returns a sorted `List<String>`, mirroring what `PlayerViewService` already does. One place; every manager surface inherits it. Frontend already types the field `string[]`; no test asserts order today. | ✓ |
| Sort in the frontend render sites | Sort against `POSITIONS` in `columns.tsx:56` and `PlayerTable.tsx:127`. Keeps the API honest that it IS a set, but duplicates ordering knowledge per render site. | |
| Leave it — name it a residual | Ship the permutation only; record the divergence as a named residual. | |

**User's choice:** Sort in the backend DTO.
**Notes:** Recorded as D-99-04. Implementation caveat surfaced during discussion — the sort must run
on `Set<Position>` **before** `.map(Position::name)`, or it yields alphabetical rather than pitch
ordinal.

### Q2 — Should the minutes-ranked surfaces follow pitch order too?

| Option | Description | Selected |
|--------|-------------|----------|
| Leave them minutes-ranked | They answer a different question. `deriveActualRoles` caps top-3 BY minutes (D-08) and `PositionBars` uses `sorted[0].minutes` as its bar-scale max, so both encode ranking intent structurally. | ✓ |
| Pitch-order the Actual column only | Keep top-3 selection by minutes, then sort those ≤3 codes by vocabulary. Cheap, but diverges from `PositionBars`. | |
| Pitch-order Actual and PositionBars | Fully consistent, but `PositionBars` would need `maxMinutes` computed independently of display order and its bars would stop reading as a ranking. | |

**User's choice:** Leave them minutes-ranked.
**Notes:** Recorded as D-99-05, including the explicit note that the resulting side-by-side
difference on `/roster` is intended, so it is not later filed as an inconsistency.

---

## Derive COLUMN_RANK from POSITIONS

### Q1 — Explicit map, or derived?

| Option | Description | Selected |
|--------|-------------|----------|
| Derive from POSITIONS | `columnRank()` becomes `POSITIONS.indexOf(pos)` with `-1 → 99`, preserving T-90-21 and the `localeCompare` tiebreak. Deletes a 4-line duplicate; criterion 2 holds by construction. Net code removed. | ✓ |
| Keep the explicit map | `Record<Position, number>` forces a deliberate rank assignment via `tsc` when a code is added. Deriving removes that prompt. | |
| Derive, but only alongside a geometry guard | Couple it to Area C — give up the `tsc` prompt only if a replacement guard lands in the same phase. | |

**User's choice:** Derive from POSITIONS — **unconditionally**, not coupled to the geometry guard.
**Notes:** Recorded as D-99-06 with the lost `tsc` exhaustiveness prompt named as an accepted cost.
This answer also pre-signalled the Area C outcome.

### Q2 — Re-fixture the D-13 matrix-order test?

| Option | Description | Selected |
|--------|-------------|----------|
| Re-fixture with a flipping pair | Rebuild fixtures from codes whose order actually changes (`CDM`/`LM`, `RM` vs `LCM`, `RW`/`ST`), so the test goes red against the old order instead of passing coincidentally. | ✓ |
| Leave it — the derivation makes it redundant | Once derived, the matrix is transitively pinned by the two byte-exact vocabulary drift guards, which do discriminate this change. | |
| You decide | Planner discretion, reasoning recorded either way. | |

**User's choice:** Re-fixture with a flipping pair.
**Notes:** Measured during discussion — **all four** of Test E's fixtures rank identically under old
and new orders, so it is currently a green light proving nothing, despite its own comment claiming
otherwise. A mid-discussion correction: I first reported three fixtures; a follow-up grep found a
fourth (`LB/CM/ST`), also blind. Recorded as D-99-07.

---

## Geometry-derivation guard

### Q1 — Add a standing test deriving the order from PITCH?

| Option | Description | Selected |
|--------|-------------|----------|
| No standing test — record the proof | Put the derivation result in CONTEXT.md plus a one-line rationale comment in the vocabulary sources. Calibration rule 5; vocabulary changed twice in ~100 phases; 64 lines already guard two one-line lists; and such a test would have blocked this very phase. | ✓ |
| Add the geometry-derivation test | Derive expected order from `PITCH` with an explicit band table and assert it equals `POSITIONS`. Catches a future code inserted at a geometrically wrong slot — the accident the lost `tsc` prompt no longer covers. ~25-40 lines encoding a banding judgment. | |
| You decide | Planner discretion under the calibration rules. | |

**User's choice:** No standing test — record the proof.
**Notes:** The decisive argument, put to the operator explicitly: Phase 99 exists *because* the
operator overrode a prior order decision (D-96-07) after seeing it rendered. A geometry test would
have failed this change, so shipping would have meant editing the guard — it encodes "geometry wins"
when the real authority is the operator. Recorded as D-99-08. The derivation itself was re-run
independently rather than taken from the todo: strict `y`-desc/`x`-asc does **not** reproduce the
requested order; only banding the back line does.

### Q2 — How should D-96-07 be superseded in writing (criterion 4)?

| Option | Description | Selected |
|--------|-------------|----------|
| Superseded-by note in 96-CONTEXT.md | Append a one-line pointer to D-96-07, original text intact, full replacement decision in 99-CONTEXT.md. Matches the project norm that drift is recorded, not silently rewritten. | ✓ |
| Record it only in 99-CONTEXT.md | Leave 96-CONTEXT.md as a closed phase's historical artifact — real precedent here, since REQUIREMENTS.md deliberately did not amend Phase 96's ROADMAP entry after TEST-21. Cost: a locked decision the code contradicts, with no pointer out. | |
| You decide | Planner discretion, choice recorded. | |

**User's choice:** Superseded-by note in 96-CONTEXT.md.
**Notes:** A grep established the exact scope: **one** shipped-code citation must change
(`PositionTest.java:13`), the live planning docs already describe the change correctly and need no
edit, and all other D-96-07 citations are historical phase artifacts left untouched. Recorded as
D-99-09.

---

## Browser-check data strategy

### Q1 — How should the real-browser verification be set up?

| Option | Description | Selected |
|--------|-------------|----------|
| Use futbold_demo as-is, edit one player in the UI | Matrix and card badges work immediately (all 16 codes already have minutes). Preferred-position surfaces covered by editing one demo player through the app to span the flipped regions. Reversible, no SQL, never touches the real dev DB. | ✓ |
| Extend seed-demo.sql to all 16 codes first, then re-seed | Makes the demo DB reproducible and closes the trap permanently, but is scope beyond POS-08 and rewrites the fixture Phase 98's STAT-17 proof was measured against. | |
| Seed a throwaway player directly via SQL | Total coverage in one row, but an out-of-band DB write the app's validation never sees, leaving no trace. | |

**User's choice:** Use futbold_demo as-is, edit one player in the UI.
**Notes:** Two alternatives were ruled out on measured evidence rather than preference — the real dev
DB holds 7 position-minute codes whose relative order is *identical* before and after the
permutation (so the matrix would render unchanged), and `seed-demo.sh` performs a destructive
`TRUNCATE` via a 14-code seed file. Recorded as D-99-10.

### Q2 — What about the seed-demo.sql gap that re-seeding would expose?

| Option | Description | Selected |
|--------|-------------|----------|
| Defer it — record the warning | Out of POS-08's scope. Capture as a deferred idea plus an explicit warning so nobody re-seeds mid-verification. The minutes block has documented sum invariants this phase has no business editing, and a half-fixed seed file risks reading as complete coverage. | ✓ |
| Fold in the cheap half only | Add `LCM`/`RCM` to `player_positions` (~2 lines) and fix the stale "14-code vocabulary" comment, leaving the calibrated minutes block alone. Trap only half closed. | |
| Fold in both halves | Full 16-code coverage including recalibrated minute rows. Closes the trap, at the cost of surgery on a block with explicit sum invariants. | |

**User's choice:** Defer it — record the warning.
**Notes:** The cost split was measured before asking: the `player_positions` half is ~2 lines, but
the `player_match_position_minutes` block carries documented invariants (minutes per `stat_id` must
sum to `minutes_played`) and named per-player calibration properties set for Phase 90, with an
explicit "do not flatten this back" warning in the file.

---

## Claude's Discretion

**The operator delegated nothing.** A "You decide" option was offered three times (Test E
re-fixturing, the geometry guard, the D-96-07 supersession) and declined every time in favour of a
concrete choice.

The discretion items listed in CONTEXT.md are therefore ones *Claude* identified as implementation
details under the calibration rules, not decisions the operator deferred:

- Exact wording of the D-99-08 rationale comment, and whether it lands in one vocabulary source or
  both.
- Whether to memoize `POSITIONS.indexOf` into a lookup `Map` (16 elements).
- Updating the stale D-13 comment wording at `PositionBreakdownTable.tsx:33-36`.
- The specific fixture codes for the re-fixtured Test E, provided each pair actually flips.
- Which demo player is edited for the browser check, and which positions are assigned.

## Deferred Ideas

- **`scripts/seed-demo.sql` covers only 14 codes** — no `LCM`/`RCM` in `player_positions` (stale
  "14-code vocabulary" comment at `:27`) and none in the calibrated minutes block, so the live
  `futbold_demo` has drifted from its own seed file and re-running the script destroys the rows
  Phase 98 hand-seeded. Deferred as out of POS-08 scope; a half-fix was considered and rejected as
  worse than none.
- **Show position labels in the CSV import preview** so a manager sees `LF` become `LCM` before
  confirming — carried forward from 96-CONTEXT.md, still unbuilt, still its own phase.
