Approved 2026-07-20

# Roster Redesign — Approved Design Contract

This is the binding design contract for `71-02-PLAN.md` and `71-03-PLAN.md`. It was produced by human review of `roster-desktop.html` and `roster-mobile.html` through several revision rounds (final revision committed at `4f3eefb`). Where this document conflicts with `71-CONTEXT.md`'s original decisions, **this document wins** — see the "Refinement of D-01" note below.

## Visual Direction (approved)

- **Base:** Light shadcn/slate base — near-white surface (`#f8fafc` page bg, `#ffffff` table/card surface), slate text (`#0f172a` primary, `#64748b` muted).
- **Maroon placement — INVERTED onto the table header, not the rows:**
  - Table header row (`<thead>`) background is `#8b1c1c` (maroon-light — the darker `#450a0a` was explicitly rejected by the user as too dark for this placement).
  - Header column labels render in light/platinum text (`#fdecec` body text, `#ffffff` for the two Positions column labels) for contrast against the maroon header.
  - The page title ("Roster") gets a `3px solid #8b1c1c` maroon underline (replaces the earlier left accent-bar treatment from the first sketch pass).
  - **Data rows stay neutral white — there is NO maroon active-row tint.** (The original sketch pass had `rgba(139,28,28,0.04)` on active rows; this was removed in favor of the header-only maroon placement.)
- **Avatars:** 40px diameter on desktop, 36px on mobile, with a `2.5px` solid platinum (`#b8b8c8`) ring. Reduced from the first pass's 48px/3px per user feedback (felt too large next to the tightened rows).
  - **Build requirement (ROST-08 / CLAUDE.md):** ring/fill color MUST key off `player.id % PALETTE.length`, never `row.index`.
- **Rows:** desktop table cell padding tightened to `12px` vertical (roomier than today's compact table, but less than the first sketch pass's 18px).

## Row-Action Pick (D-07) — ICON BUTTONS

**Chosen:** Icon buttons, not text buttons. The side-by-side comparison in `roster-desktop.html` (Option A text vs. Option B icon) resolved in favor of icons.

- **Icon mapping:** pencil = Edit, power = Deactivate / Reactivate, link = Get Link, trash = Delete.
- Delete is visually separated by a divider, positioned last, and styled destructive-red (`color: #dc2626`, `border-color: #fecaca`) — per D-08, unchanged regardless of which treatment won.
- The `⋯` overflow-menu option remains rejected (per `71-CONTEXT.md` D-07).
- **Build requirement (a11y, Rule 2 — not explicitly in the sketch since it's throwaway HTML with `title` attributes only):** icon-only buttons in the real React build MUST carry `aria-label` (e.g. `aria-label="Edit {player.name}"`) — `title` alone is insufficient for screen readers/keyboard users.

## Mobile Pick (D-10) — CARD-STACK, "Compact A" layout

**Chosen:** Card-stack (not horizontal-scroll), using the "Compact A" variant from the second mobile sketch pass (`roster-mobile.html` presented two compact card layouts: Compact A — actions in the top row beside the name — and Compact B — a vertical action rail on the right. Compact A was picked).

- **Layout:** avatar + name + jersey number in the card's top row, with the four action icons riding alongside in the same row (not a separate bottom action row, which the first sketch pass used and felt too tall). Preferred/Actual Positions rows tuck underneath, each prefixed with a small uppercase `Pref` / `Actual` label.
- **Card sizing:** roughly 96–104px per card (tightened from the first pass's ~150px/card so ~5 players fit on one phone screen without scrolling).
- **Card surface:** neutral white — no maroon tint (matches the header-only maroon inversion above).
- **Inactive players:** keep the existing 55% opacity + strikethrough dimming convention (ROST-08/SC-3) — unchanged from the desktop table's existing behavior.
- **Breakpoint:** the real build should switch from the table layout to the card-stack layout below the Tailwind `md` breakpoint (~768px), consistent with the project's existing `md:` mobile-nav breakpoint convention (CLAUDE.md).

## Refinement of CONTEXT.md D-01

`71-CONTEXT.md` D-01 originally specified: *"a subtle maroon active-row tint using `rgba(139,28,28,0.04)`-ish"* alongside a header accent bar/underline choice. Through the sketch iteration the human rejected the active-row tint (data rows stay fully neutral) and instead moved the maroon accent onto the table header row itself (`#8b1c1c` background). **This document refines D-01** — downstream plans 71-02/71-03 must follow the header-maroon / neutral-rows direction recorded here, not the original active-row-tint description in `71-CONTEXT.md`. All other D-01 anchors (platinum avatar rings `#b8b8c8`, light shadcn/slate base, NOT a full dark-maroon surface) are unchanged and confirmed.

## No-Regress Conventions (explicit — must NOT regress in the React build)

- **PositionBadge group colors + `selected` ring:** GK = yellow, def = blue, mid = green, fwd = red, exactly as implemented in `PositionBadge.tsx`'s `GROUP_CLASSES`. The `selected` (heavier/filled) variant must remain distinct from the `default` (outline) variant.
- **ActualRoleBadge stays the smaller, neutral, secondary-style chip** — visually distinct from the preferred-position badges. No mismatch/off-position diff-highlighting logic (D-04) — the two badge styles alone carry the distinction.
- **Inactive-row dimming:** 55% opacity + strikethrough on the player name, preserved exactly as today (ROST-08/SC-3), on both the desktop table and the mobile card-stack.
- **Default sort:** `jerseyNumber` ascending, preserved.
- **Jersey number display:** preserved as its own column/field.
- **Avatar color indexing:** `player.id % PALETTE.length` (never `row.index`) per CLAUDE.md and ROST-08 — the sketch's per-avatar background colors are illustrative fabricated-data examples only, not a palette change.

## Row-Action confirm() Guards (unchanged, D-08)

Deactivate and Delete keep their existing `confirm()` guards from `RosterPage.tsx` (Deactivate: reversible but still confirmed today, preserve as-is; Delete: irreversible, `confirm()` required per CLAUDE.md API Conventions). Reactivate remains a no-confirm reversible action.

## Reference Artifacts

- `.planning/phases/71-roster-redesign/sketch/roster-desktop.html` — final approved desktop direction (commit `4f3eefb`).
- `.planning/phases/71-roster-redesign/sketch/roster-mobile.html` — final approved mobile direction, Compact A variant (commit `4f3eefb`).
