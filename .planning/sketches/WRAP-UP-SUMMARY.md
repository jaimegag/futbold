# Sketch Wrap-Up Summary

**Date:** 2026-06-07
**Sketches processed:** 5 total (001 in prior session, 002–005 in this session)
**Design areas:** Trading Card Design, Grid Layout, Photo Zone, Public Player Page, Implementation Constraints
**Skill output:** `./.claude/skills/sketch-findings-futbold/`

## Included Sketches

| # | Name | Winner | Design Area |
|---|------|--------|-------------|
| 001 | card-redesign | C — Silver Forward (platinum #b8b8c8, frosted rgba(0,0,0,0.25)) | Trading Card Design |
| 002 | card-in-grid | A — 3-col Spacious (357px, 32px gap, hover lift) | Grid Layout |
| 003 | card-with-real-photo | A — Photo in Zone (176px, platinum border ring) | Photo Zone |
| 004 | card-public-view | C — Rich + Sidebar (card + season stats + position bars + match history) | Public Player Page |
| 005 | card-edge-cases | B — Badge Extremes (cap at 4 badges; name wrap at >24 chars; triple-digit stat 19px) | Implementation Constraints |

## Excluded Sketches

None — all 5 sketches included.

## Design Direction

The PlayerTradingCard is redesigned from its flat red-gradient + yellow-gold scheme to a **dark maroon + platinum silver** premium collectible card. The card lives in a 3-column grid at full 357px width with generous 32px gaps. Player photos slot into a fixed 176×176px zone with a platinum border ring — the card background stays as the team template image. The `/p/:token` public page wraps the card in a rich sidebar layout with season stats, position breakdown bars, and match history.

## Key Decisions

**Card design:**
- Accent: `#b8b8c8` cool platinum; maroon base `rgb(69,10,10)` preserved
- Card border: `4px solid #b8b8c8`; size: 357×476px
- Three z-index layers: background image / gradient overlay / content flex column
- Frosted glass stats: `rgba(0,0,0,0.25)` + `blur(10px)` — do not exceed 0.25 opacity
- Name block: `rgba(69,10,10,0.65)` semi-transparent, `border-radius: 12px`
- Position badges: primary `#8b1c1c` bg / 17px, secondary `rgba(184,184,200,0.18)` / 14px, tertiary muted / 14px

**Grid layout:** 3-col, `repeat(3, 357px)`, 32px gap, `justify-content: center`. Hover: `translateY(-10px)` + `drop-shadow(0 28px 44px rgba(0,0,0,0.7))` at 0.22s ease.

**Photo zone:** 176×176px fixed, `border-radius: 12px`, `border: 2px solid rgba(184,184,200,0.45)`. Card background stays as template image. Initials fallback: 50px/700 on maroon gradient.

**Public page (`/p/:token`):** Two-column: card col (brand + card + share/save) + 320px info col with `padding-top: 52px` (Season Stats, Position Breakdown bars, Match History). Page bg `#0a0a0a`, column gap 48px. Info panels: `rgba(255,255,255,0.04)` surface, `1px solid rgba(255,255,255,0.08)` border.

**Implementation constraints:**
- Badge cap: 4 max (5th badge causes photo-zone compression — discard silently)
- Name >24 chars: switch to `white-space: normal; word-break: break-word; font-size: 15px`
- Stat value ≥3 digits: reduce font from 25px to 19px
- Zero stats: render "0" as-is — no placeholder or dash
- Card height: always `476px` fixed

**Anti-patterns:**
- No yellow-gold accent; no flat linear-gradient card bg; no SVG wave divider
- No frosted panel opacity above 0.25; no bright/warm silver (`#e0e0e0`, `#c0c0c0`)
- No CSS zoom scaling of cards; no grid gap < 32px
- No 5+ badges rendered; no growing card height
