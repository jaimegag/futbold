---
sketch: 008
name: stats-page-composed
question: "Do the winners from 006 and 007 compose into one coherent /stats page at desktop and phone width?"
winner: "006 A (matrix, % default, per-row) + pitch toggle · 007 A (stat cards)"
tags: [stats, composition, brand-table, card-stack, phone, STAT-13, STAT-14]
---

# Sketch 008: Stats Page — Composed

## Design Question

006 and 007 each judge one element alone. This sketch is the composition check: the whole `/stats`
page with all three sections, at desktop and at phone width, so a form that wins in isolation is
not adopted before anyone has seen it next to the other two.

It is a **composition explorer**, not a fixed set of variants — pick a form for each section from
the control bar and read the resulting page. That shape exists because the winners are not chosen
yet; once they are, this sketch records the pairing that was approved.

## How to View

```
open .planning/sketches/008-stats-page-composed/index.html
```

## Controls

- **Positions (006)** — A heat matrix / B stacked bar / C pitch diagram.
- **Top performers (007)** — A stat cards / B table in a card / C podium hero.
- **Ramp** — red-500 vs brand maroon for the position heat.
- **Width tabs** — 🖥 Desktop / 📱 390 / 📱 360. The width tab also swaps `Player Stats` between
  the `BrandTable` (`hidden md:block`) and the `md:hidden` card stack, mirroring D-07.

## What to Look For

1. **Two reds on one page.** The position heat ships as `rgba(239,68,68,…)` (red-500); the brand
   header is maroon `#8b1c1c`. Switch Ramp back and forth with Positions on A. Does red read as a
   second brand colour, or does maroon flatten the heat into the header?
2. **Maroon budget.** Top performers C is a maroon hero sitting between two maroon table headers.
   Count the maroon blocks down the page.
3. **Vertical rhythm.** Three sections, three different shapes. Does the page read as one surface
   or as three unrelated widgets stacked?
4. **Phone (📱 390 / 📱 360).** The card stack replaces the wide table. Is the whole page usable
   top to bottom without a horizontal scroll? Only the heat matrix needs one.
5. **The dialog affordance.** `AggregateStatsTable`'s row click opens `PlayerMatchBreakdownDialog`.
   In the card stack, is a tappable card an obvious enough affordance for that?

## Data

`futbold_demo`, Northgate Spring League (9v9) — fabricated Riverbend FC (D-04). Player Stats and
Actual Positions are both the real seed aggregate; Top Performers shows the seed's single-leader
state (see 007 for the tie states).
