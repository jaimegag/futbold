---
phase: 71-roster-redesign
reviewed: 2026-07-21T00:00:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/roster/PlayerAvatar.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/roster/columns.tsx
findings:
  critical: 0
  warning: 3
  info: 3
  total: 6
status: resolved
findings_resolved: 6
---

# Phase 71: Code Review Report

**Reviewed:** 2026-07-21T00:00:00Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** resolved (all 6 findings addressed — see per-finding Status lines; gate green at vitest 165/165)

## Summary

Reviewed the Phase 71 roster restyle against `APPROVED-SKETCH.md` and the CLAUDE.md UI conventions. The core correctness contracts hold: `PlayerAvatar` now seeds its color from `player.id` (never `row.index`), `confirm()` guards for Deactivate/Delete live only in `RosterPage.tsx` and are correctly reused by both the desktop and mobile action buttons, icon-only buttons carry `aria-label`s, default sort (`jerseyNumber` asc), inactive-row dimming, and the "silent empty state" for Actual Positions (D-09) are all preserved in both layouts. No security issues, no crashes, no broken state management found.

Three quality-level gaps stood out against the review's specific focus areas: the avatar component doesn't honor the design contract's mobile-vs-desktop sizing distinction, the entire action-button block (icons, aria-labels, conditional Deactivate/Reactivate branch) is duplicated verbatim between `columns.tsx` (desktop) and `PlayerTable.tsx` (mobile) with no shared component, and the new mobile card-stack plus the explicit a11y `aria-label` requirement have zero test coverage — `PlayerTable.test.tsx` only asserts sortable-header behavior, unchanged from before this phase.

## Warnings

### WR-01: Avatar doesn't honor the approved 40px-desktop/36px-mobile sizing (and ring width) split

**Status:** ✅ RESOLVED in `2786d61` — `PlayerAvatar` gained a `size` prop (`md`=`size-10`/40px default, `sm`=`size-9`/36px); the mobile card-stack passes `size="sm"`. (Ring kept at `ring-2`/2px — the closest Tailwind token to the contract's 2.5px, as noted in APPROVED-SKETCH.md.)

**File:** `frontend/src/features/roster/PlayerAvatar.tsx:21-33`, used unconditionally by `frontend/src/features/roster/PlayerTable.tsx:130` (mobile) and `frontend/src/features/roster/columns.tsx:28` (desktop)
**Issue:** `APPROVED-SKETCH.md` (§Visual Direction) is explicit: *"Avatars: 40px diameter on desktop, 36px on mobile, with a `2.5px` solid platinum (`#b8b8c8`) ring."* `PlayerAvatar` hardcodes `size-10` (40px) and `ring-2` (2px) with no way to vary either dimension by context, so the mobile card-stack renders the same 40px/2px avatar as the desktop table instead of the specified 36px/2.5px. Since both layouts are always mounted (one hidden via CSS per breakpoint), the component *could* trivially differentiate using responsive Tailwind classes scoped to each container, but currently doesn't.
**Fix:**
```tsx
// PlayerAvatar.tsx — responsive size works because desktop usage lives inside
// the `hidden md:block` wrapper and mobile usage lives inside `md:hidden`.
<Avatar className="size-9 md:size-10 rounded-full ring-[2.5px] ring-[#b8b8c8]">
```

### WR-02: Row-action markup fully duplicated between desktop column and mobile card-stack

**Status:** ✅ RESOLVED in `d4dfff6` — extracted a shared `PlayerRowActions` component (`frontend/src/features/roster/PlayerRowActions.tsx`) used by both `columns.tsx` (`size="sm"`) and `PlayerTable.tsx` (`size="xs"`); only button size, divider spacing, and container layout are parameterized. Single source for icons/aria-labels/handlers.

**File:** `frontend/src/features/roster/columns.tsx:80-144` vs `frontend/src/features/roster/PlayerTable.tsx:144-199`
**Issue:** The four action buttons (Edit / Deactivate-or-Reactivate / Get Link / Delete) — including icon choice, `aria-label` text, `title`, destructive styling, and the divider — are re-implemented from scratch in `PlayerTable.tsx`'s mobile block instead of being extracted into a shared component. The two copies have already started to diverge within this same PR (`icon-sm` vs `icon-xs`, divider `h-4 mx-1` vs `h-3.5 mx-0.5`), which is fine as intentional compactness today, but there's no structural guard against a future edit (e.g., adding a fifth action, or tweaking an `aria-label` string per WR-03/D-07) landing in only one of the two copies.
**Fix:** Extract a shared `<PlayerRowActions player={player} size="sm" | "xs" onEdit={...} onDeactivate={...} onReactivate={...} onDelete={...} onGetLink={...} />` component and use it from both `columns.tsx`'s cell renderer and `PlayerTable.tsx`'s mobile block, parameterizing only the `Button` `size` and divider spacing.

### WR-03: No regression coverage for the mobile card-stack or the explicit a11y aria-label requirement

**Status:** ✅ RESOLVED in `2786d61` — added 4 mobile card-stack tests (scoped via a new `data-testid="roster-cards"`): card renders name/jersey, icon-only actions expose `aria-label`s and fire their handlers, inactive shows Reactivate + keeps the dimming convention, and actions hide when `canWrite={false}`. Suite now 160/160.

**File:** `frontend/src/features/roster/PlayerTable.test.tsx` (unchanged by this phase)
**Issue:** `APPROVED-SKETCH.md` calls out `aria-label` on icon-only buttons as an explicit "Build requirement (a11y, Rule 2)", and D-10 makes the mobile card-stack a first-class deliverable of this phase. `PlayerTable.test.tsx` still only tests `SortableHeader` sort-toggle behavior (pre-existing tests, untouched) — nothing asserts that `aria-label`s are present on the action buttons (desktop or mobile), that the mobile `md:hidden` block renders the avatar/positions/actions, or that `canWrite={false}` hides both layouts' action rows. A future refactor (e.g., WR-02's extraction) could silently drop an `aria-label` or break the mobile layout with a fully green test suite.
**Fix:** Add assertions such as:
```tsx
expect(screen.getAllByLabelText(/^Delete Alice$/)).toHaveLength(2); // desktop + mobile copies
expect(screen.getByLabelText('Edit Alice')).toBeInTheDocument();
```
plus a `canWrite={false}` case asserting `screen.queryByLabelText(/Delete/)` is null in both layouts.

## Info

### IN-01: Inconsistent aria-label casing for "Get Link"

**Status:** ✅ RESOLVED in `d4dfff6` — the shared `PlayerRowActions` uses a single `aria-label={`Get Link for ${player.name}`}` (title case), matching its siblings across both layouts.

**File:** `frontend/src/features/roster/columns.tsx:123`, `frontend/src/features/roster/PlayerTable.tsx:181`
**Issue:** All other action `aria-label`s use the verb in title case matching the on-screen `title` attribute ("Edit", "Deactivate", "Reactivate", "Delete"), but this one reads `` `Get link for ${player.name}` `` (lowercase "link") while its own `title="Get Link"` is title case. Purely cosmetic for sighted users but creates an inconsistent phrasing pattern for screen-reader output.
**Fix:** `` aria-label={`Get Link for ${player.name}`} `` to match the sibling labels' casing.

### IN-02: Mobile Pref/Actual wrapper renders an empty gap when a player has neither preferred nor actual positions

**Status:** ✅ RESOLVED in `d4dfff6` — the `mt-1.5` positions wrapper now renders only when `player.positions.length > 0 || (roles && roles.length > 0)`, so the residual gap is gone for players with no position data.

**File:** `frontend/src/features/roster/PlayerTable.tsx:201-226`
**Issue:** The `<div className="mt-1.5 space-y-1">` wrapper around the Pref/Actual rows always renders, even when `player.positions.length === 0` and `roles` is empty/undefined — leaving a small residual top margin under the name/actions row for players with no position data on either axis. The desktop table doesn't have this artifact since its cells occupy fixed grid columns.
**Fix:**
```tsx
{(player.positions.length > 0 || (roles && roles.length > 0)) && (
  <div className="mt-1.5 space-y-1">
    {/* ...existing Pref/Actual blocks... */}
  </div>
)}
```

### IN-03: `initials()` silently returns an empty string for a blank/whitespace-only name

**Status:** ✅ RESOLVED in `d4dfff6` — `initials()` now returns `'?'` for blank/whitespace-only names; covered by the new `PlayerAvatar.test.ts`.

**File:** `frontend/src/features/roster/PlayerAvatar.tsx:11-19`
**Issue:** For `name = ''` or `name = '   '`, `.trim().split(/\s+/)` yields `['']`, and `w[0] ?? ''` on that empty token produces `''`, so the `AvatarFallback` renders with no visible initials (just the colored circle). This is a pre-existing helper (unchanged by this phase) that's exported and reused, so it's worth a defensive fallback given the redesign gives the avatar more visual prominence (40px vs the old 32px).
**Fix:**
```ts
export function initials(name: string): string {
  const result = name.trim().split(/\s+/).map(w => w[0] ?? '').join('').toUpperCase().slice(0, 2);
  return result || '?';
}
```

---

_Reviewed: 2026-07-21T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
