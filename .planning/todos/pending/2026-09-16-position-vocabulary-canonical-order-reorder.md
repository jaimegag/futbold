---
created: 2026-09-16T00:00:00.000Z
title: "Reorder the canonical position vocabulary AND the stats matrix column order to pitch-faithful defense-to-offense, left-to-right"
area: fullstack
resolves_phase: 99
do_at: >-
  Raised by the operator during Phase 96 UAT (tests 1 and 4) after seeing the picker and the stats
  matrix rendered for the first time. Deliberately NOT done inside Phase 96: it contradicts locked
  decision D-96-07 and changes surfaces Phase 96's own acceptance criteria assert are unmodified.
  The operator asked for this to be PROMOTED TO A REAL ROADMAP PHASE rather than executed as a
  quick task — it is now Phase 99 in v5.1, so this todo closes when that phase completes. Phase 99
  is NOT yet discussed: start with /gsd-discuss-phase 99, and note its UI hint is yes.
files:
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/match/PlayerStatsTable.tsx
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
origin:
  milestone: v5.1
  finding: Phase 96 UAT tests 1 and 4 — operator request, not a defect
  recorded_in:
    - .planning/phases/96-position-vocabulary-import-translation/96-UAT.md
---

## Request

Apply ONE canonical order to BOTH ordering maps:

```
GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST
```

This is a **pure permutation** — the same 16 codes, nothing added or removed — so no vocabulary
membership changes and both drift guards stay structurally valid. Only sequence changes.

### Current state of the two maps

| Map | File | Current order |
|---|---|---|
| `POSITIONS` (picker, card sort, chips, enum ordinal) | `types/player.ts` + `Position.java` | GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST |
| `COLUMN_RANK` (stats matrix columns) | `PositionBreakdownTable.tsx` | GK, LB, LCB, CB, RCB, RB, LM, CDM, CM, LCM, CAM, RCM, RM, LW, ST, RW |

`COLUMN_RANK`'s **defender** run (`GK, LB, LCB, CB, RCB, RB`) already matches the target exactly.
Only its midfield (`LM, CDM, CM, …` → `CDM, LM, CM, RM, …`) and forwards (`LW, ST, RW` → `LW, RW,
ST`) change. `POSITIONS` changes substantially.

## Why this order — verified, not asserted

The operator's rationale was "most granular in defense to offense & left to right; it should match
the pitch diagram better." That was checked against the actual `PITCH` coordinates in
`PositionBreakdownTable.tsx` and it holds:

```
y=92  GK(50)
y=78  LCB(34) CB(50) RCB(66)
y=75  LB(14)  RB(86)
y=63  CDM(50)
y=47  LM(17)  CM(50)  RM(83)
y=31  LCM(32) CAM(50) RCM(68)
y=24  LW(16)  RW(84)
y=14  ST(50)
```

Sorting by y descending (defense → offense) then x ascending (left → right) reproduces the
requested order exactly, with one deliberate refinement: the back line is treated as a **single
band** sorted left-to-right (`LB 14, LCB 34, CB 50, RCB 66, RB 86`) rather than split at y=78 vs
y=75. That gap is 3 units on a 92-unit pitch — visually one line — so banding reads truer to the
diagram than strict y-sorting.

This makes the order *derivable from the pitch geometry* rather than a matter of taste, which is
worth stating in the phase's own decision record so it is not re-litigated later.

## What a reorder actually touches

`POSITIONS` order is not just the picker. Four consumers depend on it:

| Consumer | Mechanism | Effect |
|---|---|---|
| `PlayerForm.tsx:148` | `POSITIONS.map` | Picker order — an intended change |
| `PlayerTradingCard.tsx:248-249` | `POSITIONS.indexOf` sort | Trading-card position sort changes |
| `PlayerStatsTable.tsx:332` | `POSITIONS.filter` | Unused-position chip order changes |
| `PlayerViewService` | enum ordinal via `.sorted()` | Player-view badge order changes |

That last one is easy to miss: Phase 70's WR-01 fix added `.sorted()` at both `PlayerViewService`
construction sites specifically to get a stable **ordinal** badge order, so changing the `Position`
enum's declaration order changes what players see on their own card.

Both drift-guard `EXPECTED` lists (`PositionTest.java`, `position.test.ts`) must move in lockstep
and stay byte-for-byte identical to each other — that identity is the guard's entire purpose.

## Acceptance

- Both vocabulary sources carry the new order and remain byte-for-byte identical to each other.
- `COLUMN_RANK` carries the same order.
- Both drift guards pass.
- The three order-sensitive consumers are re-verified in a real browser (card sort, chips,
  player-view badge order) — jsdom cannot observe rendered sequence.
- D-96-07 is amended or superseded in writing, not silently contradicted.
