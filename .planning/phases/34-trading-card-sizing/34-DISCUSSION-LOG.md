# Phase 34: Trading Card Sizing - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-03
**Phase:** 34-trading-card-sizing
**Areas discussed:** Photo size & shape, Card aspect ratio, Stats section sizing

---

## Photo size & shape

| Option | Description | Selected |
|--------|-------------|----------|
| Portrait rectangle | e.g., w-full h-56 — more 'trading card' feel, shows more of the player vertically | |
| Bigger square | e.g., w-44 h-44 or w-48 h-48 — same rounded-square shape, scaled up | ✓ |

**User's choice:** Bigger square → w-44 h-44 (176px)

| Size option | Description | Selected |
|-------------|-------------|----------|
| w-48 h-48 (192px) | ~33% bigger | |
| w-44 h-44 (176px) | ~22% bigger, keeps breathing room | ✓ |
| w-52 h-52 (208px) | ~44% bigger, photo dominates | |

**Notes:** Portrait rectangle rejected in favor of keeping the square shape. Moderate size bump chosen to preserve room for name/badges/stats.

---

## Card aspect ratio

| Option | Description | Selected |
|--------|-------------|----------|
| Keep aspect-[3/4] | 357×476px — enough slack for w-44 photo + bigger stats | ✓ |
| Go taller: aspect-[9/16] | 357×635px — more room but taller cards in grid | |

**User's choice:** Keep aspect-[3/4] (freeform note)
**Notes:** "keep current ratio and max width. this phase is about using wasted space below the badges." — goal is to fill existing slack, not grow the card.

---

## Stats section sizing

| Option | Description | Selected |
|--------|-------------|----------|
| Flex-grow stats section | Stats div expands to fill all available height | |
| Fixed bigger sizes | Specific larger values: icons 20px, numbers text-3xl, labels text-sm | ✓ |

**User's choice:** Fixed bigger sizes

| Size target | Description | Selected |
|-------------|-------------|----------|
| Icons 20px, text-3xl, text-sm | Noticeably bigger, stat boxes taller | ✓ |
| Icons 16px, text-2xl, text-xs bold | Moderate bump | |
| Icons 24px, text-4xl, text-base | Maximum | |

**Notes:** Fixed deterministic sizing preferred. Stat box padding to increase (py-1.5 → py-3 or py-4) to give larger numbers breathing room.

---

## Claude's Discretion

- Exact stat box padding (`py-*`) and `min-w` values can be tuned visually as long as D-04 size targets are met and nothing overflows.
- Icon SVG `width`/`height` scaled to 20×20; viewBox unchanged.

## Deferred Ideas

None — discussion stayed within phase scope.
