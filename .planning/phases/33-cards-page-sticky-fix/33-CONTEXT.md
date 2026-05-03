# Phase 33: Cards Page Sticky Fix - Context

**Gathered:** 2026-05-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix the `/cards` filter bar so it docks flush below the nav bar when scrolling — no card content ever bleeds above it. The fix requires making AppNav globally sticky and ensuring the filter bar's `top` offset correctly anchors to the nav's height.

</domain>

<decisions>
## Implementation Decisions

### Nav Stickiness
- **D-01:** Make `AppNav` globally sticky: add `sticky top-0 z-20` to the `<nav>` element in `AppNav.tsx`. This applies to all manager pages — the nav remains visible while scrolling everywhere, not just /cards.
- **D-02:** z-index for AppNav is `z-20`. This sits above the filter bar (`z-10`) and normal page content, and below Radix UI overlays/dialogs (`z-50`). No z-index conflicts expected.

### Filter Bar Backdrop
- **D-03:** Keep the existing `bg-background` on the filter bar — solid opaque background, no frosted glass or drop shadow. No visual change to the filter bar itself.

### Height Offset
- **D-04:** Keep the filter bar's `top-16` (64px) hardcoded. Nav height is consistent at 64px on both mobile and desktop (`py-3` padding + `h-10` content = 12+40+12 = 64px). No CSS custom property needed.

### Claude's Discretion
- None — all key decisions are locked above.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Layout Components
- `frontend/src/components/layout/AppNav.tsx` — nav bar component; add `sticky top-0 z-20` to the root `<nav>` element
- `frontend/src/App.tsx` — `ManagerLayout` wrapper; confirm no `overflow` constraint that would break sticky

### Page Under Fix
- `frontend/src/features/cards/CardsPage.tsx` — filter bar at line 80; `sticky top-16 z-10 bg-background`; no change to this line needed once AppNav is sticky

### Requirements
- `.planning/REQUIREMENTS.md` §CARDS-01 — "Manager sees the filter bar dock below the nav bar when scrolling down on /cards, with no card content visible above it"

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AppNav.tsx:37` — root `<nav>` element is the single touch point: change `border-b bg-background px-6 py-3 flex items-center gap-6` → add `sticky top-0 z-20`
- `CardsPage.tsx:80` — filter bar already has `sticky top-16 z-10 bg-background border-b py-4`; no change required here

### Established Patterns
- All Radix UI components (Sheet, Dialog, DropdownMenu) use `z-50`; AppNav at `z-20` and filter bar at `z-10` both stay below them
- `ManagerLayout` in `App.tsx` uses `div.min-h-screen.bg-background` — no `overflow` set, body scroll is the scroll container; sticky positioning works correctly

### Integration Points
- AppNav is shared across all 8 manager routes (roster, tournaments, matches, stats, cards, import, tournament detail, match detail) — making it sticky is a global change. Visual regression check recommended on at least one other page.

</code_context>

<specifics>
## Specific Ideas

No specific references — open to standard Tailwind sticky implementation.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 33-Cards Page Sticky Fix*
*Context gathered: 2026-05-03*
