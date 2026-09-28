---
created: 2026-09-27T00:00:00.000Z
title: Tournament dropdown menu is cropped on the right below 360px on the player page
area: frontend
resolves_phase: 110  # VIEW-16, v5.6 (was unmapped: pre-existing, found in Phase 109 UAT)
files:

  - frontend/src/components/ui/multi-select-dropdown.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx

audit_acknowledged:
  milestone: v5.5
  at: 2026-09-27
---

## Problem

Found during Phase 109 UAT test 1 (`109-UAT.md`, 2026-09-27). On the player page, at viewport
widths **under 360px**, the Tournament filter's dropdown menu (the `MultiSelectDropdown` popover)
is cut off on its right edge. The developer believes it **already happened on the Card view
before Phase 109** (the card had its own filter row then), so this is a pre-existing defect that
was never noticed, not a 109 regression.

WHERE: `http://localhost:5173/players/{id}?token={token}` (and the manager layout
`http://localhost:5173/players/{id}`), Card or Pitch tab, DevTools device width below 360px
(e.g. 320px), open the Tournament dropdown.

## Notes (unverified — check in a real browser first)

- `PopoverContent` in `multi-select-dropdown.tsx` sets `align="start"` and
  `width: var(--radix-popover-trigger-width)`, so the menu is only as wide as the trigger and
  starts at its left edge. The crop is therefore likely either the trigger itself extending past
  the viewport, or the popover content's inner rows not shrinking. Radix collision handling
  (`collisionPadding`) may also be relevant.
- `MultiSelectDropdown` is shared with `/cards`, `/stats` and `/matches`. Check those at the same
  width before and after any fix.
- jsdom cannot observe this (CLAUDE.md UI Components). Verify the fix in a browser, not with a
  class-presence assertion.
