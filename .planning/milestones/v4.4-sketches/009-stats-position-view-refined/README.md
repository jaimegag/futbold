---
sketch: 009
name: stats-position-view-refined
question: "With the heat matrix chosen, what is the default cell value, does the pitch ship as a second view, and does a display toggle earn its place?"
winner: "A — % only, with a % / % + minutes toggle; Matrix + Pitch both ship"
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

- **A: % only** ★ **default** — `60%`, zero cells as a muted `—`.
- **B: % + minutes** ★ **toggle state** — `60%` with `108′` beneath it.
- **C: Minutes only** — considered, not adopted.

## Shipped product controls

Two segmented controls sit beside the "Actual Positions" heading:

- **Matrix / Pitch** — chooses the view. Both ship.
- **% / % + min** — chooses the cell value. Default `%`.

## Outcome

**All four decisions are settled.**

1. **Per-row rescale is the intended encoding, not a defect.** See below — this reverses D-01 and
   requires amending STAT-11 and ROADMAP criterion 2.
2. **The matrix and the pitch both ship**, behind a Matrix/Pitch toggle. The pitch is not a second
   opinion on the desktop question; it is the *phone* answer. Measured at 390px: the matrix still
   scrolls horizontally (D-09's objection to what ships today), while the pitch lays out as a clean
   2-column grid with no page overflow at all.
3. **`%` is the default cell value**, with a toggle to `% + minutes`. Minutes-only was built,
   compared and not adopted.
4. **The display toggle ships.** "Too many toggles" was checked, not assumed: at 390px both
   segmented controls fit on one line beside the heading without wrapping (26px tall, no page
   overflow).

Zero cells render as a muted `—` rather than `0%` — the aligned grid is kept (D-03 rejected
*dropping* zero cells), the cell is just quieted.

## The D-01 correction — per-row rescale was never the reported defect

D-01 recorded the operator's own words — *"I didn't intend to change the data and compare between
rows, only the visualization"* — and then concluded a global scale anyway, treating the per-row
rescale as the defect to fix. **D-01 was misconstructed from the beginning.** Cross-row
comparability was introduced by the analysis, not by the report. The operator agreed to sketch the
comparison, saw it rendered against real data, and confirmed per-row.

The encoding that ships: **percentage of that player's own minutes, coloured relative to that
player's own maximum.** Both layers are within-player, so the visualization is internally
consistent and answers the question actually asked — *where does this player play?* Cross-row
comparison remains available numerically, because the cell prints the value.

### Three places inherited the misreading and must be amended before planning

As written, STAT-11 **prohibits** the approved design. This is not a divergence to note in a plan
SUMMARY; it is a requirement that cannot be satisfied as worded.

| Location | Text carrying the misreading |
|---|---|
| `.planning/REQUIREMENTS.md` STAT-11 | "Whatever form wins **must not repeat** the current chart's per-row opacity scaling, under which every player's own maximum renders identically and no value is comparable to the row above it." |
| `.planning/ROADMAP.md` Phase 90, criterion 2 | "with values comparable across players and positions — not only within one player's own row, **which is the defect** in the current per-row opacity-scaled matrix" |
| `.planning/REQUIREMENTS.md` STAT-F2 note | "…is retained inside STAT-11 instead, so cutting this loses the rollup, not **the fix**." |

Amend on the Phase 87 D-05 / Phase 90 D-08 precedent — restate in-phase, with the rationale inline
— to the property actually delivered: *the per-player distribution of minutes across positions is
presented in a form selected by sketch comparison; the encoded quantity is percentage of that
player's own minutes, and the manager can switch between a matrix and a pitch view and between
`%` and `% + minutes`.* Requirement wording is the operator's call, so it is recorded here rather
than edited.

## Sketch controls

- **Scope** — 9 columns (default tab) vs 14 (All-Time stress).
- **Scale** — `Per-row rescale` (chosen, default) vs `Global scale` (D-01 as written), kept so the
  comparison that settled the question stays reproducible.
- **Ramp** — red-500 vs brand maroon. Still open; judge it in composition (sketch 008).

## Data

`futbold_demo` (fabricated Riverbend FC) per D-04 — never real player data.
