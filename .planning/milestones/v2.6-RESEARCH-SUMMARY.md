# Research Summary: v2.6 — PlayerTradingCard Visual Redesign

**Synthesized:** 2026-06-02
**Sources:** STACK (CSS techniques), FEATURES (design patterns), ARCHITECTURE (component structure), PITFALLS (redesign risks)

---

## Executive Summary

The card redesign requires **zero new npm packages and zero backend changes**. All required effects are native browser CSS (Baseline) and Tailwind v4 utilities. The highest-impact changes are: (1) replacing the flat CSS gradient with a configurable background image template + curated color palette, (2) removing the SVG wave and replacing with a frosted-glass stats panel, and (3) refactoring the card container from `flex flex-col` to a `relative` + `absolute` layer stack. The dual-mode (controlled/self-managed) mechanism, all queries, and all props survive the restructure untouched.

---

## Stack Additions

**No new npm packages.** All capabilities are Tailwind v4 or native browser CSS.

### New Tailwind v4 Utilities to Use

| Utility | Purpose |
|---------|---------|
| `text-shadow-sm` / `text-shadow-md text-shadow-black/60` | Legibility on image backgrounds (player name, jersey number) |
| `inset-shadow-sm inset-shadow-white/20` | Stat box depth — replaces/augments gold border |
| `mask-b-from-70% mask-b-to-100%` | Photo bottom-edge fade into card background |
| `bg-linear-to-t from-black/80 via-black/20 to-transparent` | Gradient overlay (renamed from `bg-gradient-to-t` in v4) |
| `backdrop-blur-md` / `backdrop-brightness-75` | Frosted-glass stats panel |
| `mix-blend-soft-light` / `isolate` | Photo-on-template integration; stacking context containment |

### Key Pattern: Multi-Layer CSS Background

Extend the existing `style={{ backgroundImage: [...].join(', ') }}` pattern — add `url(${cardTemplateUrl})` as the bottommost layer:

```js
style={{
  backgroundImage: [
    'linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.60) 100%)',
    `url(${cardTemplateUrl})`,  // bottommost = renders behind overlay
  ].join(', '),
  backgroundSize: 'cover',
  backgroundPosition: 'center top',
}}
```

---

## Feature Priorities

### MVP (Ordered by Impact)

| # | Change | Complexity | Eliminates |
|---|--------|------------|------------|
| 1 | Background image template + configurable color palette | Low-Med | Bland/wrong color AND lacks depth simultaneously |
| 2 | Remove SVG wave + frosted glass stats panel | Low (after #1) | Wave unconvincing AND stats visually disconnected |
| 3 | CSS 3D hover tilt | Low-Med | Generic feel; adds premium physical-card illusion |

### Curated Color Palettes

| Name | Base | Accent | Notes |
|------|------|--------|-------|
| Refined Crimson | `#7f1d1d` | `#ffd700` true gold | Same hue, premium execution — lowest risk |
| Midnight Blue + Gold | `#1e3a5f` | `#f5c518` | Most universally premium |
| Deep Slate + Amber | `#1e2a3a` | `#e0a030` | Neutral, works with any club logo |
| Forest Green + Silver | `#1a4731` | `#c0c0c0` | Distinctive, clean |
| Royal Purple + Cream | `#3b1f6e` | `#e8d5a3` | Very distinctive, high-end feel |

### Post-MVP (Defer)

- **Gradient/metallic border:** CSS `border-image` — pairs with 3D tilt
- **Nameplate zone:** Dedicated strip for name + badges between photo and stats (Panini pattern)
- **Foil shimmer:** Only on single-card view (`PlayerDetailPage`); disable in grid via `isControlled` — performance risk with 12+ simultaneous `mousemove` listeners

### Anti-Features (Do Not Build)

- SVG wave → remove (looks like a UI widget, not a card design element)
- Holographic shimmer on `/cards` grid → measurable frame rate drop on mid-range hardware
- Player photo bleeding outside card → breaks `aspect-[3/4]` grid layout
- OVR player rating number → no data model; jersey number fills the same visual slot

---

## Architecture: Component Changes

### Structural Refactor

**Card container — remove** `flex flex-col text-white p-3` + `backgroundImage` inline style, **add** `relative`

**New layer stack:**

```
z-0  absolute inset-0 → background image (CSS backgroundImage inline style, NOT <img>)
z-0  absolute inset-0 → gradient overlay (darkens photo top + stats bottom)
z-10 absolute top-2 inset-x-3 → team logo + jersey number row
z-10 absolute [centered] → player photo + initials fallback
z-10 absolute bottom-0 inset-x-0 → frosted-glass stats panel
```

**Wave:** Delete SVG element entirely. Color-coupling to gradient was the entire reason it existed.

**New env var:** `VITE_CARD_TEMPLATE_URL` (same pattern as `VITE_TEAM_LOGO_URL`). When unset → gradient fallback renders. No visual regression in any existing environment.

**All unchanged:** Queries, props, `isControlled` dual-mode logic, `CardsPage.tsx`, `PlayerDetailPage.tsx`.

### Build Order

1. Structural refactor: add `relative` to container; wrap existing content in `absolute inset-0 flex flex-col` overlay
2. Wire `VITE_CARD_TEMPLATE_URL` + gradient fallback
3. Remove SVG wave; add `backdrop-blur-md bg-black/30` on stats section
4. Apply `text-shadow-sm` to name + jersey number
5. Tune info block contrast against actual image
6. Add 3D tilt hover effect (`perspective: 800px` + `onMouseMove` rotateX/Y)

---

## Watch Out For

| Risk | Prevention |
|------|------------|
| `.mt-auto` is a test selector in `PlayerTradingCard.test.tsx` | Add `data-testid="stats-section"` before restructuring; run `npx vitest run` after class changes |
| `backdrop-filter` breaks when background layer has `filter`/`transform`/`opacity` | Never apply these to the background image layer |
| Use CSS `backgroundImage` inline style, NOT `<img>` for template | `<img>` causes CLS in 3-column grid; CSS background-image never affects intrinsic element size |
| Wave removal orphans two `backgroundColor: 'rgb(69,10,10)'` values | Audit both info block and stats section when removing wave |
| Tailwind v4 purges dynamic class strings | Continue using `style={{}}` for all color values (current pattern is correct) |
| Keep `aspect-[3/4]` | Without it, varying badge counts cause ragged grid rows in CardsPage |
| `opacity-50` isFetching wrapper must stay on stats content only | If it wraps a `backdrop-filter` layer, blur breaks |
| `isControlled` branch logic | Audit every branch when adding new conditional sections; controlled = grid, uncontrolled = standalone |
| Safari `mix-blend-mode` differs from Chrome | Test on physical iOS; use `screen` blend mode as most cross-browser consistent |
| `bg-linear-to-t` not `bg-gradient-to-t` | Renamed in Tailwind v4; verify build output CSS includes the class |
