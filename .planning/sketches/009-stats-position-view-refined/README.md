---
sketch: 009
name: stats-position-view-refined
question: "With the heat matrix chosen, what is the default cell value, does the pitch ship as a second view, and does a display toggle earn its place?"
winner: null
refines: 006
tags: [stats, position-minutes, matrix, pitch, toggle, phone, STAT-11]
---

# Sketch 009: Position View — Refined

## Design Question

Sketch 006 chose the heat matrix, with three operator decisions that need their own round:

1. **Per-row rescale is kept** — a reversal of D-01.
2. **The pitch diagram ships too**, behind a view toggle, rather than losing to the matrix.
3. **Minutes, not percentage**, as the default cell value — an option D-02 did not offer.

This sketch builds all three and puts the remaining question in front of you: *does a second
(Minutes / %) toggle earn its place, or is the display choice fixed?*

## How to View

```
open .planning/sketches/009-stats-position-view-refined/index.html
```

## Variants — the display choice

- **A: Minutes only** — `108′`, zero cells as a muted `—`.
- **B: Minutes + %** — `108′` with `60%` beneath it. Needs no toggle, because it shows both.
- **C: % only** — what ships today.

## Live product controls

- **Matrix / Pitch** — in the section header, live in every variant. This is the shipped control.
- **Minutes / %** — appears only when *Display control* is set to `User toggle`, so you can see
  what a second switch costs in the same header.

## Sketch controls

- **Scope** — 9 columns (default tab) vs 14 (All-Time stress).
- **Scale** — `Per-row rescale` (your pick, default) vs `Global scale` (D-01 as written).
- **Ramp** — red-500 vs brand maroon.

## What to Look For

1. **Minutes vs % under per-row scale.** Switch Scale back and forth on variant A, then on C. The
   pairing matters: with **%** in the cell, a per-row *colour* normalises an already-normalised
   number — two normalisations, and nothing on screen is absolute. With **minutes**, the text is
   absolute and the colour encodes "this player's own primary role", which is coherent. If
   per-row scale stands, minutes-only is the pairing that makes it defensible.
2. **The pitch is the phone answer.** At 📱390 the matrix still scrolls horizontally (D-09's
   objection); the pitch lays out as a clean 2-column grid with no scroll at all.
3. **Two toggles in one header.** Set *Display control* to `User toggle` and go to 📱390 — both
   segmented controls fit on one line beside the heading without wrapping (measured: 26px tall,
   no page overflow). "Too many toggles" is not a layout problem here; it is a judgement call.
4. **Does B remove the question?** Minutes + % shows both, so no toggle is needed at all. Weigh
   the denser cell against one less control.
5. **Zero cells.** These now render as a muted `—` rather than `0%`. D-03 rejected *dropping* zero
   cells (it loses the aligned grid); this keeps the cell and quiets it. Veto if you disagree.

## Open Decision — per-row scale vs ROADMAP criterion 2

Keeping per-row rescale means Owen Marsh (GK 60% of his minutes) and Adrian Vale (LB 37%) render
at the same colour weight. ROADMAP Phase 90 criterion 2 asks for position minutes "comparable
across players and positions", and D-01 concluded a global scale is how that is met.

The argument for the operator's pick that D-01 did not consider: **the cell prints the number**, so
cross-row comparison is available in text regardless of the colour scale — and with minutes as the
printed value (see 1 above) that text is an absolute quantity, which is a stronger cross-row
signal than a normalised percentage would be.

If this stands, criterion 2 must be restated in-phase on the D-08 precedent — to the property
actually delivered: *the encoded quantity is each player's own minutes distribution, with absolute
minutes printed so players remain comparable numerically.* Do not leave the ROADMAP asserting a
global scale that was deliberately not built.

## Data

`futbold_demo` (fabricated Riverbend FC) per D-04 — never real player data.
