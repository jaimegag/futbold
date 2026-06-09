# Phase 40: Card Design Exploration - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-06
**Phase:** 40-card-design-exploration
**Areas discussed:** Color palette, Background image layout, Panel layout without the wave

---

## Color Palette

| Option | Description | Selected |
|--------|-------------|----------|
| Deep navy / midnight blue | e.g. #0f1a2e — classic premium sports card feel, pairs well with gold or silver accents | |
| Dark charcoal / graphite | e.g. #1a1a2e or #111827 — modern, neutral, works with any accent color | |
| Dark forest / slate green | e.g. #0d1f0d or #1c2b1c — soccer-specific feel, earthy + premium | |
| Stay close to dark red / maroon | Keep current #450a0a family, modernize it, pair with a different accent | ✓ |

**User's choice:** Stay close to dark red / maroon

---

| Option | Description | Selected |
|--------|-------------|----------|
| Gold / warm amber | Keep the yellow-gold feel but richer — e.g. #d4af37 or #f59e0b | |
| Silver / platinum | Cool metallic contrast against warm dark red — e.g. #c0c0c0 or #e2e8f0 | ✓ |
| Bright white + red pop | White as main accent, vivid red for primary position badge | |
| I'll describe it | Freeform color description | |

**User's choice:** Silver / platinum

---

| Option | Description | Selected |
|--------|-------------|----------|
| Silver border | 4px solid silver/platinum — metallic frame effect | ✓ |
| Gradient border (silver to dark) | Subtle gradient from silver to darker tone | |
| Keep a red border, just richer | Deep crimson or dark burgundy (#7f1d1d) | |
| You decide | Claude picks what looks best | |

**User's choice:** Silver border (4px solid silver/platinum)

**Notes:** User explicitly flagged all palette decisions as provisional — "seeing it will be important to confirm." These are starting directions for the mockup, not final locked colors.

---

## Background Image Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Full card bleed | Image covers entire 3/4 card; text panels float over with frosted overlays | ✓ |
| Photo zone only | Background image fills only the top photo area; dark panel below | |
| You decide | Claude picks what showcases the template concept best | |

**User's choice:** Full card bleed

---

| Option | Description | Selected |
|--------|-------------|----------|
| Dark gradient overlay on bottom half | linear-gradient from transparent at top to rgba(0,0,0,0.7) at bottom | ✓ |
| Frosted panels only (no full overlay) | No dimming overlay — rely entirely on backdrop-blur panels | |
| You decide | Claude picks the safest readable treatment | |

**User's choice:** Dark gradient overlay on bottom half
**Notes:** Provisional — "one of the areas I'm less sure about until I see it"

---

| Option | Description | Selected |
|--------|-------------|----------|
| Dark maroon radial gradient | Radial: lighter maroon at center to very dark at edges | ✓ |
| Dark maroon linear gradient (135°) | Top-left lighter to bottom-right near-black | |
| Solid dark maroon + subtle texture | Flat dark maroon with repeating diagonal texture | |
| You decide | Claude picks the fallback that looks best | |

**User's choice:** Dark maroon radial gradient
**Notes:** User noted they "don't really understand well the options on this one" — the side-by-side mockup presentation should make the fallback gradient very visible for final confirmation.

---

| Option | Description | Selected |
|--------|-------------|----------|
| Side by side (two cards) | Left with image, right with fallback gradient | ✓ |
| Toggle button | One card with JS button to switch between states | |
| You decide | Claude picks clearest presentation for approval | |

**User's choice:** Side by side (two cards)

---

## Panel Layout Without the Wave

| Option | Description | Selected |
|--------|-------------|----------|
| Stats only (bottom panel) | Name/positions block stays separate; frosted glass only on stats | ✓ |
| One unified frosted panel | Name + positions + stats all in one large frosted panel | |
| You decide | Claude picks the layout that looks best with no wave | |

**User's choice:** Stats only (bottom panel) — two distinct zones

---

| Option | Description | Selected |
|--------|-------------|----------|
| Direct adjacency (touching panels) | Name block sits directly above frosted stats panel, no gap | |
| Small gap / margin between them | Few pixels gap, lets background image peek through | ✓ |
| You decide | Claude picks what looks best with full-bleed background above | |

**User's choice:** Small gap / margin between the two zones

---

| Option | Description | Selected |
|--------|-------------|----------|
| Darker frosted (rgba(0,0,0,0.6)) | More opaque — very readable stats, image mostly hidden behind panel | |
| Medium frosted (rgba(0,0,0,0.4)) | Balanced — image shows through subtly, backdrop-blur does heavy lifting | ✓ |
| Lighter frosted (rgba(0,0,0,0.25)) | More transparent — high risk/reward depending on image content | |
| You decide | Claude picks opacity that best balances legibility and image visibility | |

**User's choice:** Medium frosted (rgba(0,0,0,0.4))

---

## Claude's Discretion

- Exact hex values for dark maroon base and silver/platinum accent
- `backdrop-filter: blur(Xpx)` value
- Name/positions block background treatment (matching rgba tint vs current solid dark maroon)
- Exact gap size between name block and stats panel
- Position badge tier colors (secondary/tertiary) adjusted for silver + maroon palette
- Rounded corners on frosted stats panel
- Text shadow values for player name and jersey number (CARD-14 mandates text shadows; exact values at Claude's discretion)

## Deferred Ideas

None — discussion stayed within phase scope.
