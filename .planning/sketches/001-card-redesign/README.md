---
sketch: 001
name: card-redesign
question: "Does the dark maroon + silver palette with frosted-glass stats look right?"
winner: null
tags: [card, palette, frosted-glass, trading-card]
---

# Sketch 001: Card Redesign

## Design Question

Does the dark maroon + silver/platinum palette with a full-card background image bleed, dark gradient overlay, and frosted-glass stats panel achieve a premium-feeling upgrade over the current flat red gradient card?

## How to View

```
open .planning/sketches/001-card-redesign/index.html
```

## Variants

- **A: Primary Direction** — Exact CONTEXT.md decisions. Silver `#c0c0c0`, medium frosted stats panel `rgba(0,0,0,0.40)`, maroon name block `rgba(69,10,10,0.78)`, dark gradient overlay on bottom 66%.
- **B: Deep Drama** — Much darker maroon base (`#140404`), brighter silver `#e0e0e0` that pops harder against the darkness, more opaque stats panel `rgba(0,0,0,0.55)`. Premium, heavy feel.
- **C: Silver Forward** — Same maroon base as A, cooler platinum `#b8b8c8`, lighter stats panel `rgba(0,0,0,0.25)` — background image shows through more. Higher risk, higher visual interest.

Each variant shows **two cards side by side**: left = with background image (stadium gradient simulating VITE_CARD_TEMPLATE_URL), right = fallback radial gradient (no image set).

## What to Look For

1. **Overall palette feel** — Does maroon + silver feel premium and distinct from the current yellow-gold version?
2. **Frosted glass legibility** — Are stats (GLS/AST/GP) readable in all three opacity levels?
3. **Image vs. fallback gap** — Do both states look intentional, or does one feel like an afterthought?
4. **Silver tone** — `#c0c0c0` (A) vs `#e0e0e0` (B) vs `#b8b8c8` (C) — which pairs best with dark maroon?
5. **Position badge readability** — CF/ST/RW badges in silver — do they register clearly?

## Context

This sketch is the Phase 40 deliverable (CARD-15). Approval here unlocks Phase 41 React implementation.
Design decisions from `.planning/phases/40-card-design-exploration/40-CONTEXT.md`.
