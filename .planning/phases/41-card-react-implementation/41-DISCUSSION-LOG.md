# Phase 41: Card React Implementation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-07
**Phase:** 41-card-react-implementation
**Areas discussed:** Card shell restructuring, Fixed vs. fluid card size, Loading/fetching state indicator, Filter bar styling

---

## Card Shell Restructuring

| Option | Description | Selected |
|--------|-------------|----------|
| Full structural rewrite | Rewrite JSX to match sketch 3-layer structure exactly (bg/overlay/content absolute layers). Clean result, easy to verify against approved mockup. | ✓ |
| Incremental refactor | Keep existing flex-column content, add bg and overlay as absolute-positioned siblings. Less invasive but potentially messier. | |

**User's choice:** Full structural rewrite

---

| Option | Description | Selected |
|--------|-------------|----------|
| No overlay in fallback state | Radial gradient fallback has its own depth. Overlay would double-darken stats area. Matches Phase 40 mockup (right card had no overlay). | ✓ |
| Always render overlay | Simpler conditional logic. Overlay subtle enough it doesn't harm fallback. | |

**User's choice:** No overlay in fallback state

---

| Option | Description | Selected |
|--------|-------------|----------|
| JS conditional at component level | `const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL`. Same pattern as VITE_TEAM_LOGO_URL. Clear, explicit. | ✓ |
| CSS-only approach | Single bg div with url() graceful fallback via stacked CSS gradients. Background-image/gradient mixing is complex; overlay conditional still needs JS. | |

**User's choice:** JS conditional — read VITE_CARD_TEMPLATE_URL at component level

---

## Fixed vs. Fluid Card Size

| Option | Description | Selected |
|--------|-------------|----------|
| Fixed 357×476px | Matches approved mockup exactly. Consistent visual across all consumer contexts. Grid already uses 357px cells. | ✓ |
| Fluid aspect-[3/4] | Scales on small viewports but px font sizes don't scale with it — proportions drift from approved design. | |

**User's choice:** Fixed 357×476px

---

| Option | Description | Selected |
|--------|-------------|----------|
| Grid cells already 357px — no change needed | CardsPage uses repeat(3, 357px) per grid-layout sketch finding. Fixed card matches grid cell exactly. | ✓ |
| Fluid in controlled mode only | When isControlled=true, switch back to aspect-[3/4] + w-full. Two rendering modes for one component — complex. | |

**User's choice:** Grid cells fixed at 357px — no CardsPage changes needed

---

## Loading / Fetching State Indicator

| Option | Description | Selected |
|--------|-------------|----------|
| Dim only the stats panel | Apply opacity-50 to frosted stats panel only when isFetching. Background and name block stay visible. | ✓ |
| Keep whole-card dim | Simplest change. Card dims including background image — more dramatic visual effect. | |

**User's choice:** Dim just the stats panel

---

## Filter Bar Styling

| Option | Description | Selected |
|--------|-------------|----------|
| Leave as-is — default shadcn styling | Out of CARD-11 through CARD-14 scope. Neutral filter bar above dark card is acceptable. | ✓ |
| Dark/platinum treatment | Style Select triggers with dark bg + platinum text. Small scope addition for visual cohesion. | |

**User's choice:** Leave as-is — default shadcn styling

---

## Claude's Discretion

- CSS implementation approach per property: Tailwind arbitrary values where idiomatic, inline styles where Tailwind doesn't map cleanly (text-shadow, exact rgba values)
- Exact Tailwind class names for new shell divs — follow sketch HTML structure's semantic intent
- overflow: hidden handling on outer card to clip absolute-positioned background layers

## Deferred Ideas

- Filter bar dark/platinum restyling — user confirmed out of scope for Phase 41
- CARD-16 through CARD-19 (gradient border, 3D hover tilt, nameplate zone, foil shimmer) — Post-MVP per REQUIREMENTS.md
