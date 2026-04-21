# Phase 29: Player UI Visual Redesign - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-18
**Phase:** 29-player-ui-visual-redesign
**Areas discussed:** Progress bar color scheme, Progress bar info density, Card gradient direction, Card structural changes

---

## Progress Bar Color Scheme

| Option | Description | Selected |
|--------|-------------|----------|
| Red-scale gradient | Higher % = darker red — mirrors rgba(239,68,68,opacity) pattern in PositionBreakdownTable and trading card badges | ✓ |
| Slate/neutral | All bars same neutral color — simpler, loses visual emphasis | |
| Player PALETTE color | Bar color derived from player's avatar PALETTE color | |

**User's choice:** Red-scale gradient
**Notes:** Consistency with existing position data visual language was the deciding factor.

---

## Progress Bar Info Density

| Option | Description | Selected |
|--------|-------------|----------|
| Position + bar + percentage | Clean and scannable | |
| Position + bar + percentage + minutes | More detail: GK [=====] 80% (320 min) | ✓ |

**User's choice:** Position + bar + percentage + minutes
**Notes:** Wanted the minutes count visible alongside the percentage.

---

## Card Gradient Direction

| Option | Description | Selected |
|--------|-------------|----------|
| Dynamic per-player PALETTE color | Gradient uses player's PALETTE color — personalized per player | |
| Vivid red-themed | red-700 → red-950 gradient, white text, gold jersey # | ✓ |
| Dark FIFA-style | slate-800 → slate-950, white text, gold/amber accents | |

**User's choice:** Vivid red-themed
**Notes:** Consistent with the app's red-scale language; gold/yellow accent for jersey number was specifically noted.

---

## Card Structural Changes

| Option | Description | Selected |
|--------|-------------|----------|
| Gradient only | Keep structure, just replace background colors | |
| Add a wave/shape divider | CSS wave or diagonal clip-path between photo section and stats row | ✓ |
| Claude decides | Full discretion on structural touches | |

**User's choice:** Add a wave/shape divider
**Notes:** Wave goes between the position badges section and the GLS/AST/GP stats row.

---

## Claude's Discretion

- Exact wave technique (SVG path vs clip-path vs pseudo-element)
- Wave shape (sine wave vs diagonal cut)
- Photo container border adaptation for dark background
- Stats label color adjustment for contrast on dark red

## Deferred Ideas

None.
