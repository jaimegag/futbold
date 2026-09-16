---
created: 2026-09-16T00:00:00.000Z
title: "Reorder the canonical 16-code position vocabulary to the operator's preferred defense-to-offense sequence"
area: fullstack
resolves_phase: null
do_at: >-
  Raised by the operator during Phase 96 UAT (test 1) after seeing the picker rendered for the
  first time. Deliberately NOT done inside Phase 96: it contradicts locked decision D-96-07 and
  changes three surfaces Phase 96's own acceptance criteria assert are unmodified. Phase 98 is a
  plausible home since it already touches PlayerTradingCard (CARD-20) and the roster (ROST-10),
  but that is a suggestion, not a decision — resolves_phase is deliberately null. Whoever picks
  this up must put the three order-sensitive consumers IN scope so their behaviour change is
  verified rather than silent.
files:
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/match/PlayerStatsTable.tsx
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
origin:
  milestone: v5.1
  finding: Phase 96 UAT test 1 — operator request, not a defect
  recorded_in:
    - .planning/phases/96-position-vocabulary-import-translation/96-UAT.md
---

## Request

Change the canonical vocabulary order from:

```
GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST
```

to:

```
GK, LCB, CB, RCB, LB, RB, CDM, CM, LM, RM, LCM, CAM, RCM, LW, RW, ST
```

This is a **pure permutation** — the same 16 codes, nothing added or removed — so no vocabulary
membership changes and the two drift guards stay structurally valid. Only the sequence changes.

Operator's words, verbatim, during Phase 96 UAT test 1:

> "LCM and RCM render as green badges and color looks good. But this tests helped realize I want
> to change the order in that list."

## Why it was not done in Phase 96

1. **It contradicts locked decision D-96-07**, which fixed the canonical order during
   `/gsd-discuss-phase 96`. Phase 96 delivered exactly what was decided; this is a change of mind
   after seeing it rendered, not a defect. Test 1 passed against its stated expectation.
2. **It silently changes three surfaces Phase 96 asserts it did not touch.** `96-01-PLAN.md`'s
   acceptance criteria explicitly verify `PlayerTradingCard.tsx`, `PlayerStatsTable.tsx` and
   `PlayerForm.tsx` are unmodified. A `POSITIONS` reorder changes their *behaviour* without
   modifying their files — the harder kind of change to notice in review.
3. CLAUDE.md's calibration rules cap a phase at one gap-closure round. Phase 96 had already been
   widened twice (the TEST-21 fixture refresh, and the out-of-scope `csv-cleanup-dirty.csv` PII
   fix).

## What a reorder actually touches

`POSITIONS` order is not just the picker. Four consumers depend on it:

| Consumer | Mechanism | Effect |
|---|---|---|
| `PlayerForm.tsx:148` | `POSITIONS.map` | The picker order — the intended change |
| `PlayerTradingCard.tsx:248-249` | `POSITIONS.indexOf` sort | Trading-card position sort changes |
| `PlayerStatsTable.tsx:332` | `POSITIONS.filter` | Unused-position chip order changes |
| `PlayerViewService` | enum ordinal via `.sorted()` | Player-view badge order changes |

That last one is easy to miss: Phase 70's WR-01 fix added `.sorted()` at both
`PlayerViewService` construction sites specifically to get a stable **ordinal** badge order, so
changing the `Position` enum's declaration order changes what players see on their card.

Both drift-guard `EXPECTED` lists (`PositionTest.java`, `position.test.ts`) must be updated in
lockstep and stay byte-for-byte identical to each other — that identity is the guard's whole point.

## Explicitly NOT affected

`COLUMN_RANK` in `PositionBreakdownTable.tsx` is a **separate** static map with its own
defense-to-offense ranking and is untouched by a `POSITIONS` reorder. Worth noting that
`COLUMN_RANK` already reads `LB, LCB, CB, RCB, RB … LW, ST, RW`, which is consistent with the
requested ordering instinct — the two maps simply answer different questions and are not unified.

## Acceptance

- Both vocabulary sources carry the new order and remain byte-for-byte identical to each other.
- Both drift guards pass against the new order.
- The three order-sensitive consumers are re-verified — in a real browser for the card and
  player-view badge order, since jsdom cannot observe rendered sequence.
- D-96-07 is amended (or superseded) in writing rather than silently contradicted.
