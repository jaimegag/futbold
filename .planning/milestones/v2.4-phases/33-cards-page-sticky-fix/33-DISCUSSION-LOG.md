# Phase 33: Cards Page Sticky Fix - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-03
**Phase:** 33-Cards Page Sticky Fix
**Areas discussed:** Nav stickiness, Filter bar backdrop, Height offset

---

## Nav Stickiness

| Option | Description | Selected |
|--------|-------------|----------|
| Global sticky nav | Add sticky top-0 z-20 to AppNav. Affects all pages — nav always visible when scrolling. Standard web pattern. | ✓ |
| CardsPage-only workaround | Keep AppNav non-sticky. Add padding-top or a layout wrapper specific to /cards to compensate. | |

**User's choice:** Global sticky nav
**Notes:** z-20 confirmed as appropriate z-index (above filter bar z-10, below Radix overlays z-50).

---

## Filter Bar Backdrop

| Option | Description | Selected |
|--------|-------------|----------|
| Solid background (current) | Keep bg-background — fully opaque, no frosted effect. | ✓ |
| Frosted glass | bg-background/95 + backdrop-blur-sm. Subtle transparency + blur when content scrolls behind it. | |
| Add drop shadow | Keep solid bg-background but add shadow-sm below the bar when sticky. | |

**User's choice:** Solid background (current)
**Notes:** No visual change to the filter bar — just fix the scroll behavior.

---

## Height Offset

| Option | Description | Selected |
|--------|-------------|----------|
| Keep top-16 hardcoded | 64px matches the nav today and is the same on mobile + desktop. Already in place. | ✓ |
| CSS custom property | Define --nav-height: 4rem and use top-[var(--nav-height)]. More resilient to nav height changes. | |
| You decide | Let the planner decide based on codebase conventions. | |

**User's choice:** Keep top-16 hardcoded
**Notes:** Nav height is stable at 64px (py-3 + h-10 = 24+40 = 64px) on both mobile and desktop.

---

## Claude's Discretion

None — all key decisions were locked by the user.

## Deferred Ideas

None — discussion stayed within phase scope.
