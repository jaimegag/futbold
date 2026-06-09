# Phase 40: Card Design Exploration - Pattern Map

**Mapped:** 2026-06-07
**Files analyzed:** 1 new file (self-contained HTML mockup)
**Analogs found:** 2 / 1 (primary + secondary; sketch skill also consulted)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `mockup/card-design-phase40.html` (path TBD by planner) | mockup / static-page | none (static render) | `.claude/skills/sketch-findings-futbold/sources/001-card-redesign/index.html` | exact — same medium, same subject |

Secondary analog (for card zone reference): `frontend/src/features/player-detail/PlayerTradingCard.tsx`

---

## Pattern Assignments

### `mockup/card-design-phase40.html` (static HTML mockup)

This is a throwaway, self-contained HTML file. No React, no Tailwind, no npm. All CSS is inline or in a `<style>` block. Opens directly in a browser via `file://`.

---

#### Analog 1 — Primary: `.claude/skills/sketch-findings-futbold/sources/001-card-redesign/index.html`

This file is the closest match. It is already the same medium (vanilla HTML/CSS), same card dimensions, and demonstrates the three palette variants. **Variant C is the winner** (marked "★ Selected" in the nav).

**Page shell pattern** (lines 1–17 of 001/index.html):
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Phase 40 — Card Redesign</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #111111;
      color: #ffffff;
      min-height: 100vh;
    }
  </style>
</head>
```

**Card stage / two-up layout pattern** (lines 72–91 of 001/index.html):
```html
<!-- Stage: two cards side-by-side with state labels above each -->
<div class="card-stage" style="display:flex;gap:48px;justify-content:center;align-items:flex-start;flex-wrap:wrap;">
  <div class="card-wrapper" style="display:flex;flex-direction:column;align-items:center;gap:11px;">
    <div class="state-label" style="font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.32);border:1px solid rgba(255,255,255,0.09);padding:3px 12px;border-radius:3px;">
      With background image
    </div>
    <!-- card HTML here -->
  </div>
  <div class="card-wrapper" style="display:flex;flex-direction:column;align-items:center;gap:11px;">
    <div class="state-label">Fallback: no image</div>
    <!-- card HTML here -->
  </div>
</div>
```

**Card shell CSS** (lines 93–101 of 001/index.html):
```css
.card {
  width: 357px;
  height: 476px;  /* 357 × 4/3 */
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  border: 4px solid #b8b8c8;
  box-shadow: 0 20px 50px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5);
}
```

**Variant C config (the winning values)** (lines 503–521 of 001/index.html):
```javascript
c: {
  accent: '#b8b8c8',
  primaryBadgeBg: '#8b1c1c',
  secBadgeBg: 'rgba(184,184,200,0.18)',
  image: {
    bg: STADIUM_BG,         // simulated team template
    overlay: 'linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)',
    nameBg: 'rgba(69,10,10,0.65)',
    statsBg: 'rgba(0,0,0,0.25)',
  },
  fallback: {
    bg: [
      'radial-gradient(circle at 40% 32%, #8b1c1c 0%, #560d0d 36%, #2d0606 66%, #0d0101 100%)',
      'repeating-linear-gradient(45deg, rgba(0,0,0,0.032) 0px, rgba(0,0,0,0.032) 1px, transparent 1px, transparent 8px)'
    ].join(', '),
    overlay: null,
    nameBg: 'rgb(60,10,10)',
    statsBg: 'rgba(0,0,0,0.25)',
  }
}
```

**Three-layer card content HTML pattern** (from `makeCard()`, lines 402–456 of 001/index.html):
```html
<div class="card" style="border:4px solid #b8b8c8;box-shadow:var(--shadow-card);">
  <!-- Layer 0: background (image bg or fallback gradient) -->
  <div style="position:absolute;inset:0;z-index:0;background:{bg};"></div>
  <!-- Layer 1: gradient overlay (image state only; omit for fallback) -->
  <div style="position:absolute;inset:0;z-index:1;pointer-events:none;
              background:linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%);"></div>
  <!-- Layer 2: content stack -->
  <div style="position:relative;z-index:2;height:100%;display:flex;flex-direction:column;padding:12px;">

    <!-- Header row -->
    <div style="display:flex;align-items:flex-start;justify-content:space-between;height:52px;">
      <div style="width:46px;height:46px;border-radius:50%;background:#fff;overflow:hidden;">
        <!-- team logo img or initials -->
      </div>
      <span style="font-size:19px;font-weight:900;line-height:1;color:#b8b8c8;text-shadow:0 1px 8px rgba(0,0,0,0.8);">#9</span>
    </div>

    <!-- Photo zone (flex:1 pushes bottom content down) -->
    <div style="flex:1;display:flex;align-items:center;justify-content:center;margin:2px 0;">
      <div style="width:176px;height:176px;border-radius:12px;overflow:hidden;
                  border:2px solid rgba(184,184,200,0.45);flex-shrink:0;
                  background:linear-gradient(140deg,#7f1d1d 0%,#3a0808 100%);
                  display:flex;align-items:center;justify-content:center;">
        <!-- player photo img or initials fallback -->
        <span style="font-size:50px;font-weight:700;color:rgba(255,255,255,0.82);">MR</span>
      </div>
    </div>

    <!-- Name + positions block -->
    <div style="border-radius:12px;padding:8px 10px;margin-bottom:8px;background:rgba(69,10,10,0.65);">
      <div style="font-size:20px;font-weight:700;text-align:center;color:#fff;
                  margin-bottom:7px;text-shadow:0 1px 8px rgba(0,0,0,0.85);">Marco Rossi</div>
      <div style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap;">
        <!-- Primary badge -->
        <div style="display:flex;flex-direction:column;align-items:center;border-radius:8px;padding:5px 9px;background:#8b1c1c;">
          <span style="font-size:17px;font-weight:700;line-height:1.1;color:#b8b8c8;">CF</span>
          <span style="font-size:11px;line-height:1.1;color:rgba(184,184,200,0.68);">58%</span>
        </div>
        <!-- Secondary badge -->
        <div style="display:flex;flex-direction:column;align-items:center;border-radius:8px;padding:4px 7px;background:rgba(184,184,200,0.18);">
          <span style="font-size:14px;font-weight:700;line-height:1.1;color:#b8b8c8;">ST</span>
          <span style="font-size:10px;line-height:1.1;color:rgba(184,184,200,0.52);">28%</span>
        </div>
        <!-- Tertiary badge -->
        <div style="display:flex;flex-direction:column;align-items:center;border-radius:8px;padding:4px 7px;background:rgba(255,255,255,0.07);">
          <span style="font-size:14px;font-weight:700;line-height:1.1;color:rgba(255,255,255,0.4);">RW</span>
          <span style="font-size:10px;line-height:1.1;color:rgba(255,255,255,0.26);">14%</span>
        </div>
      </div>
    </div>

    <!-- Frosted stats panel -->
    <div style="border-radius:12px;padding:10px 6px;
                backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
                display:flex;justify-content:space-around;align-items:center;
                background:rgba(0,0,0,0.25);border-top:1px solid rgba(184,184,200,0.12);">
      <!-- stat boxes — see Stat Box pattern below -->
    </div>

  </div><!-- /content -->
</div><!-- /card -->
```

**Stat box HTML pattern** (from `statBox()` helper, lines 391–399 of 001/index.html):
```html
<div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
  <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;
              border-radius:10px;padding:9px 14px;gap:2px;min-width:56px;
              border:2px solid #b8b8c8;">
    <span style="font-size:25px;font-weight:800;color:#fff;line-height:1;">12</span>
    <!-- SVG icon (soccer ball / bolt / person) — stroke #b8b8c8 -->
  </div>
  <span style="font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#b8b8c8;">GLS</span>
</div>
```

**SVG icons** (lines 372–390 of 001/index.html — all use `stroke="#b8b8c8"`):
```html
<!-- Soccer ball (GLS) -->
<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
     stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="8" cy="8" r="5.5"/>
  <polygon points="8,5.5 10,6.8 9.2,9 6.8,9 6,6.8" stroke-width="1"/>
  <line x1="8" y1="2.5" x2="8" y2="5.5"/>
  <line x1="13.5" y1="8" x2="10" y2="6.8"/>
  <line x1="11.2" y1="12.8" x2="9.2" y2="9"/>
  <line x1="4.8" y1="12.8" x2="6.8" y2="9"/>
  <line x1="2.5" y1="8" x2="6" y2="6.8"/>
</svg>

<!-- Bolt / lightning (AST) -->
<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
     stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M9 2L5 8h4l-2 6 6-8H9l2-4z"/>
</svg>

<!-- Person (GP) -->
<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#b8b8c8"
     stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="8" cy="5" r="2.5"/>
  <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5"/>
</svg>
```

**Simulated background image (stadium placeholder)** (lines 356–363 of 001/index.html):
```javascript
// Use this multi-layer CSS gradient to simulate a team template image in the mockup.
// This avoids a real image URL dependency while producing a convincing dark stadium look.
const STADIUM_BG = [
  'linear-gradient(180deg, #1c1f3a 0%, #101425 28%, #091c09 60%, #040d04 100%)',
  'radial-gradient(ellipse 200% 65% at 50% 118%, rgba(30,100,30,0.42) 0%, transparent 52%)',
  'radial-gradient(ellipse 130% 55% at 14% 0%, rgba(220,165,60,0.14) 0%, transparent 44%)',
  'radial-gradient(ellipse 130% 55% at 86% 0%, rgba(220,165,60,0.14) 0%, transparent 44%)',
  'radial-gradient(ellipse 70% 40% at 50% 45%, rgba(40,80,40,0.10) 0%, transparent 60%)'
].join(', ');
```

---

#### Analog 2 — Secondary: `frontend/src/features/player-detail/PlayerTradingCard.tsx`

Use this as the authoritative source for card zone content details (what each zone renders). The new mockup must cover all the same zones this React component renders.

**Card zone inventory** (lines 144–303 of PlayerTradingCard.tsx):

| Zone | What it renders | Current color (to replace) |
|------|-----------------|---------------------------|
| Card container | `aspect-[3/4]`, `max-w-[357px]`, `border-red-900`, crosshatch texture | Replace border with `4px solid #b8b8c8`; replace background with layered system |
| Header row | Team logo circle (upper-left, 56×56px), jersey number (upper-right, `rgb(234,179,8)`) | Replace jersey color with `#b8b8c8` |
| Photo zone | 176×176px `rounded-xl`, `border-red-300`, initials fallback | Replace border with `rgba(184,184,200,0.45)`; keep same dimensions |
| Name/positions block | `rgb(69,10,10)` solid bg, player name `text-[21px]/bold`, badge tier system | Replace with `rgba(69,10,10,0.65)` semi-transparent; switch badge secondary bg from `rgb(254,243,199)` (warm cream) to `rgba(184,184,200,0.18)` |
| SVG wave | Present between name block and stats — **REMOVED in new design** | Delete entirely; stats panel follows name block directly |
| Stats section | `rgb(69,10,10)` solid bg, three stat boxes, yellow `rgb(234,179,8)` borders/labels/icons | Replace with frosted glass `rgba(0,0,0,0.25)` + `blur(10px)`; switch all yellow to `#b8b8c8` |

**Position badge tier logic** (lines 85–104 of PlayerTradingCard.tsx):
```typescript
// Primary: highest pct badge
// Secondary: 2nd and 3rd highest pct (plus 4th if within 5 pct points of 3rd)
// Tertiary: remaining (capped at 4 total badges in new design)
const byPct = [...badges].sort((a, b) => b.pct - a.pct);
const primaryPos = byPct[0]?.position ?? null;
const secondarySet = new Set<string>();
if (byPct[1]) secondarySet.add(byPct[1].position);
if (byPct[2]) secondarySet.add(byPct[2].position);
if (byPct[3] && byPct[2] && byPct[2].pct - byPct[3].pct < 5) secondarySet.add(byPct[3].position);
```

**Stat box structure** (lines 291–301 of PlayerTradingCard.tsx):
```tsx
<div key={stat.label} className="flex flex-col items-center gap-1" role="group">
  <div className="flex flex-col items-center justify-center rounded-lg px-4 py-3 gap-0.5 min-w-[54px]"
       style={{ border: '2px solid rgb(234,179,8)' }}>  {/* replace with #b8b8c8 */}
    <span className="text-2xl font-bold text-white leading-none">{stat.value}</span>
    {stat.icon}  {/* SVG icon — change stroke from rgb(234,179,8) to #b8b8c8 */}
  </div>
  <span className="text-sm font-bold uppercase tracking-wide"
        style={{ color: 'rgb(234,179,8)' }}>{stat.label}</span>  {/* replace with #b8b8c8 */}
</div>
```

---

## Shared Patterns

### CSS Custom Properties (use in `<style>` block)
**Source:** `.claude/skills/sketch-findings-futbold/sources/themes/default.css` (lines 1–43)

Embed as inline `:root` block in the mockup `<style>`:
```css
:root {
  --maroon-base: rgb(69,10,10);    /* panel backgrounds */
  --maroon-light: #8b1c1c;         /* primary badge bg */
  --silver-platinum: #b8b8c8;      /* all accent uses */
  --shadow-card: 0 20px 50px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5);
  --radius-xl: 16px;               /* card border-radius */
  --radius-lg: 12px;               /* panel border-radius */
  --font-sans: system-ui, -apple-system, sans-serif;
}
```

### Background image simulation
The mockup uses the `STADIUM_BG` CSS gradient (see above) as a stand-in for `VITE_CARD_TEMPLATE_URL`. This avoids any external URL dependency and still demonstrates the full overlay/frosted-panel stack.

### Edge case implementation constraints
Pre-validated by sketch sessions 001–005 (locked — do not deviate):
- Badge cap: 4 maximum; do not render a 5th
- Card height: 476px fixed; never grow the container
- Player name >24 chars: `font-size: 15px; white-space: normal; word-break: break-word`
- 3-digit stat value: reduce from 25px to 19px
- Photo zone: 176×176px fixed; never shrink
- Stats panel opacity: 0.25 maximum
- Name block alpha: `rgba(69,10,10,0.65)` — do not use solid

---

## No Analog Found

None — the sketch source file `001-card-redesign/index.html` is an exact match for the medium and subject. No gaps.

---

## Color Reference (complete mapping — old → new)

| Element | Old value | New value |
|---------|-----------|-----------|
| Card border | `border-red-900` | `4px solid #b8b8c8` |
| Card background | crosshatch + `linear-gradient(135deg, rgb(220,38,38), rgb(127,29,29))` | See background states below |
| Name block bg | `rgb(69,10,10)` (solid) | `rgba(69,10,10,0.65)` (semi-transparent) |
| Jersey number | `rgb(234,179,8)` | `#b8b8c8` |
| Primary badge bg | `rgb(153,27,27)` | `#8b1c1c` |
| Secondary badge bg | `rgb(254,243,199)` (warm cream) | `rgba(184,184,200,0.18)` |
| Tertiary badge bg | `rgba(255,255,255,0.12)` | `rgba(255,255,255,0.07)` |
| Stats panel bg | `rgb(69,10,10)` (solid) | `rgba(0,0,0,0.25)` + `backdrop-filter: blur(10px)` |
| Stat box border | `2px solid rgb(234,179,8)` | `2px solid #b8b8c8` |
| Stat label color | `rgb(234,179,8)` | `#b8b8c8` |
| SVG icon stroke | `rgb(234,179,8)` | `#b8b8c8` |
| Photo zone border | `border-red-300` (2px) | `2px solid rgba(184,184,200,0.45)` |
| SVG wave | present | **removed entirely** |

**Background — image state:**
- BG layer (z:0): CSS gradient simulating team template (or real `url(...)` when wired up)
- Overlay layer (z:1): `linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)`

**Background — fallback state:**
```css
radial-gradient(circle at 40% 32%, #8b1c1c 0%, #560d0d 36%, #2d0606 66%, #0d0101 100%),
repeating-linear-gradient(45deg, rgba(0,0,0,0.032) 0px, rgba(0,0,0,0.032) 1px, transparent 1px, transparent 8px),
repeating-linear-gradient(-45deg, rgba(0,0,0,0.032) 0px, rgba(0,0,0,0.032) 1px, transparent 1px, transparent 8px)
```
No overlay layer in fallback state.

---

## Metadata

**Analog search scope:**
- `.claude/skills/sketch-findings-futbold/sources/` (sketch HTML files)
- `.claude/skills/sketch-findings-futbold/references/` (design decision references)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx`
- `frontend/src/features/cards/CardsPage.tsx`

**Files scanned:** 6
**Pattern extraction date:** 2026-06-07
