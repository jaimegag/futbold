# Sketch Wrap-Up Summary

**Date:** 2026-06-07
**Sketches processed:** 1
**Design areas:** Trading Card Design
**Skill output:** `./.claude/skills/sketch-findings-futbold/`

## Included Sketches

| # | Name | Winner | Design Area |
|---|------|--------|-------------|
| 001 | card-redesign | Variant C — Silver Forward | Trading Card Design |

## Excluded Sketches

None.

## Design Direction

Upgrade the PlayerTradingCard from flat red-gradient + yellow-gold to dark maroon + platinum silver with full-card background image support. The card should feel like a premium physical collectible — achieved through layered backgrounds, frosted glass, and a cool platinum accent tone.

## Key Decisions

**Palette:**
- Accent: `#b8b8c8` cool platinum (won over warm `#c0c0c0` and bright `#e0e0e0`)
- Maroon base: `rgb(69,10,10)` preserved — brand identity kept
- Card border: `4px solid #b8b8c8`

**Layout:**
- Card size: `357px × 476px` (4:3 portrait)
- Three z-index layers: background / gradient overlay / content
- Content flex column: header row → photo zone (flex-1) → name block → stats panel

**Background:**
- Image state: `VITE_CARD_TEMPLATE_URL` fills card; `linear-gradient(to top, rgba(0,0,0,0.64) 0%, transparent 62%)` overlay
- Fallback: radial gradient `#8b1c1c` → `#0d0101` with subtle crosshatch pattern

**Frosted glass (stats):**
- `background: rgba(0,0,0,0.25)` + `backdrop-filter: blur(10px)` — light opacity critical for image visibility
- `border-top: 1px solid rgba(184,184,200,0.12)` subtle separator

**Name block:**
- `background: rgba(69,10,10,0.65)` — semi-transparent so image bleeds through
- `border-radius: 12px`, `margin-bottom: 8px` gap before stats

**Position badges:**
- Primary: `background: #8b1c1c`, `font-size: 17px`, full platinum accent
- Secondary: `background: rgba(184,184,200,0.18)`, `font-size: 14px`
- Tertiary: `background: rgba(255,255,255,0.07)`, muted `rgba(255,255,255,0.4)`

**Stat boxes:**
- `border: 2px solid #b8b8c8`, `border-radius: 10px`, `25px/800` value font
- SVG icon (soccer ball / bolt / person) below value in accent color

**Anti-patterns established:**
- No yellow-gold accent
- No flat linear-gradient card background
- No SVG wave divider
- No frosted panel opacity above 0.25
- No bright silver `#e0e0e0` or warm silver `#c0c0c0`
