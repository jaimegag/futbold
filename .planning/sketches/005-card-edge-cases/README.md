---
sketch: 005
name: card-edge-cases
question: "Does the card layout hold up under data extremes — long names, many badges, 3-digit stats?"
winner: null
tags: [edge-cases, overflow, stress-test, layout]
---

# Sketch 005: Card Edge Cases

## Design Question

The card was designed and approved with "normal" data. Does the layout break at the edges? Long player names, players with only one position, players with 5+ positions, zero stats, and career-high numbers all need to render without visual breakage.

## How to View

```
open .planning/sketches/005-card-edge-cases/index.html
```

## Variants

- **A: Name Overflow** — Three cards with short ("J. Lee"), medium ("Marco Rossi"), and very long ("Christiano Rodrigo da Silva e Fonseca") names. Tests name block height growth, truncation, and text-overflow behavior.
- **B: Badge Extremes** — Three cards with 1 badge (GK only), 3 badges (normal), and 5 badges (player logged in 5 positions). Tests badge row wrapping and name block height growth.
- **C: Stat Extremes** — Three cards with 0/0/0 (new player), normal (12/5/18), and career-high (38/28/142). Tests whether 3-digit numbers fit in the stat box, and whether zero looks intentional.

## What to Look For

1. **Long name wrapping** — In A, does the very long name wrap gracefully or overflow its container?
2. **Card height consistency** — Do all three cards in each variant stay at 476px even when content expands?
3. **Badge wrapping** — In B with 5 badges, do the extra badges wrap to a second line without breaking the name block?
4. **3-digit stats** — In C max stats card, does "142" fit in the stat box without clipping?
5. **Zero states** — Does "0" in all three stat boxes look intentional or like missing data?
