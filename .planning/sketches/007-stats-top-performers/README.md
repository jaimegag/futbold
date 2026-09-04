---
sketch: 007
name: stats-top-performers
question: "How does Top Performers gain real visual weight without inventing content?"
winner: "A"
tags: [stats, top-performers, cards, ties, STAT-12]
---

# Sketch 007: Stats — Top Performers

## Design Question

`TopPerformersTable` is currently two unstyled rows in a bare `<table>` — the least designed thing
on the page. STAT-12 asks for real visual weight. D-06 fixes the content (Goals + Assists, no new
categories), so this sketch compares **presentation only**.

The hazard the winning form must handle: ties. `TopPerformersTable.tsx:22,30` joins tied names
with `', '` into a single cell, so "three names at one goal" becomes a run-on string.

## How to View

```
open .planning/sketches/007-stats-top-performers/index.html
```

## Variants

- **A: Stat Cards** — one card per category, value as the dominant figure. Stacks natively on a
  phone. Ties become stacked rows inside the card.
- **B: Table in a Card** — closest to what ships today, but inside a bordered card with the maroon
  header and a large numeral. Smallest diff.
- **C: Podium / Hero** — full maroon gradient hero per category. The heaviest treatment.

## States

- **Seed — single leader** — the true `futbold_demo` aggregate (Nico Brandt 3 goals, Jasper Quinn
  3 assists).
- **3-way tie at 1 goal** — ⚠ synthetic. The D-05 hazard.
- **5-way tie, one long name** — ⚠ synthetic. Worst case, including a name long enough to test
  bounding.
- **No goals or assists yet** — ⚠ synthetic. The empty state; today the component returns `null`.

Synthetic states are flagged in the control bar. **The seed contains no tie** — measured against
the real dev database, ties occurred in 1 of 4 category-tournament pairs (two players level on
assists), so ties are real but not the norm. They are exercised here as a state because the
component must handle them, not because the seed produces them.

## What to Look For

1. **Does C compete with the page?** The hero is maroon; so are the two table headers above and
   below it. Judge this in composition (sketch 008), not in isolation.
2. **Tie legibility.** Switch to the 3-way and 5-way states. Which form still reads as "these
   players are level" rather than as a list that lost its heading?
3. **Long name.** In the 5-way state, does the long name bound or push the layout?
4. **Phone (📱 390 / 📱 360).** A stacks for free; B keeps a table shape; C's 60px numeral is large
   relative to a 390px column.
5. **Empty state.** Is "no goals yet" worth rendering, or is today's `return null` right?

## Data

Fabricated Riverbend FC roster (`scripts/seed-demo.sql`) — never real player data (D-04).

## Outcome — Variant A: Stat Cards

**A wins.** One card per category, value as the dominant figure, ties as stacked rows inside the
card rather than a comma-joined string. Stacks natively at phone width with no extra work.

B (table in a card) and C (podium hero) are not adopted — C in particular put a third maroon block
between the two maroon table headers (visible in sketch 008).
