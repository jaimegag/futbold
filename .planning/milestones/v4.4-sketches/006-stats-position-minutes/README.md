---
sketch: 006
name: stats-position-minutes
question: "What visual form makes 'where does this player actually play' readable, comparable across rows, and usable on a phone?"
winner: "A"
tags: [stats, position-minutes, matrix, phone, STAT-11]
refined_by: 009
---

# Sketch 006: Stats — Position Minutes

## Design Question

`PositionBreakdownTable` answers "where does this player actually play". Today it is a red heat
grid whose opacity is rescaled **per row** (`PositionBreakdownTable.tsx:46,54`), so every player's
own maximum renders at the same weight whether it is 37% or 60%. Phase 90 D-01 fixes that by
dividing by a fixed 100 — but the fix is a rendering change, which raises the prior question:
**is a grid the right form at all?**

## How to View

```
open .planning/sketches/006-stats-position-minutes/index.html
```

## Variants

- **A: Heat Matrix** — today's grid with the D-01 global-scale fix. Smallest possible diff; keeps
  the aligned column you can scan down the squad. Path of least resistance for the target stack.
- **B: Stacked Bar** — one 100%-wide bar per player, segmented by position, coloured by group.
  Share is read from segment width, so a per-row rescale is impossible by construction and the
  column count stops mattering.
- **C: Pitch Diagram** — a pitch per player; dot size and opacity encode share. Answers the
  question spatially rather than numerically.

## Controls

- **Scope** — *Northgate Spring League* (9 columns, the default `by-tournament` tab) vs
  *All-Time* (14 columns, D-03's stress case).
- **D-02** — `% only` vs `% + minutes`. The open risk: a one-appearance player at 100% ST reads
  identically to a striker who started every game.
- **Ramp** — red-500 (ships today) vs brand maroon. Raised as Claude's discretion in
  `90-CONTEXT.md`; judge it in composition too (sketch 008).
- **D-01** *(variant A only)* — `Global scale` vs `Per-row rescale`. Flipping to per-row reproduces
  the live defect.

## What to Look For

1. **Does the D-01 fix actually read?** In A, flip D-01 between the two scales. Owen Marsh's GK 60%
   and Adrian Vale's LB 37% should look clearly different under Global and nearly identical under
   Per-row.
2. **9 vs 14 columns.** Switch Scope to All-Time. Does A survive 14 columns? B and C are
   width-independent by construction — is that worth what they give up?
3. **Phone (📱 390 / 📱 360).** A needs horizontal scroll below `md`; D-09 says side-scrolling a
   grid is the canonical example of *not usable*. Does B or C earn the extra diff?
4. **D-02.** Does adding absolute minutes clarify the one-appearance case, or just add noise?
5. **Scanning down a column.** Only A lets you compare one position across the whole squad. How
   much does that matter for a manager picking a lineup?

## Data

Rendered from `futbold_demo` (fabricated Riverbend FC — `scripts/seed-demo.sql`), never real
player data (D-04). Tournament 2 was re-seeded to a true 9v9 nine-position vocabulary in commit
`34c1080`; top share across the squad is 37 / 49 / 60 (min/median/max), against the real dev
database's 35 / 47 / 60.

## Outcome — Variant A, refined in sketch 009

**A (heat matrix) wins**, with three operator decisions that sketch 009 carries:

1. **Per-row rescale is KEPT** — D-01 was misconstructed; cross-row comparability was introduced
   by the analysis, not by the operator's report. See 009 for the correction and the three
   documents that inherited the misreading.
2. **The pitch diagram (C) ships too, behind a Matrix/Pitch toggle** — not as a rejected
   alternative. C is the only form that is usable at phone width without a horizontal scroll,
   so it is the answer to D-09 rather than a second opinion on the desktop question.
3. **`%` stays the default cell value**, with a toggle to `% + minutes` — D-02's two options
   become one default plus one toggle state rather than a fixed choice.

B (stacked bar) is not adopted.
