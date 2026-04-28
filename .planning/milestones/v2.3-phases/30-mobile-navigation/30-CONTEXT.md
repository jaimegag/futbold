# Phase 30: Mobile Navigation - Context

**Gathered:** 2026-04-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a hamburger menu and slide-in drawer for mobile navigation. The existing desktop nav bar is unchanged on larger screens. Only `AppNav.tsx` and its surrounding shell need to change — no backend work, no new routes.

</domain>

<decisions>
## Implementation Decisions

### Drawer Nav Items
- **D-01:** All 5 desktop nav items appear in the mobile drawer: Roster, Tournaments, Matches, Stats, Import. Logout appears at the bottom of the drawer, separated by a divider. This mirrors the desktop nav exactly — MOB-02's shorter list was abbreviated, not intentionally restrictive.

### Mobile Top Bar Layout
- **D-02:** On small screens (`< md` breakpoint): hamburger icon on the left, team logo + name left-aligned, UserCircle dropdown hidden. Logout is only accessible via the drawer on mobile. Desktop top bar (`md` and above) is completely unchanged.

### Drawer Header & Dismiss
- **D-03:** The slide-in drawer has a header row: team logo + team name on the left, ✕ close button on the right — mirroring the top bar. Tapping the overlay also dismisses the drawer. Tapping any nav link navigates and closes the drawer.

### Active State in Drawer
- **D-04:** Active nav link in the drawer uses the same filled pill style as the desktop nav: `bg-foreground text-background`. Use `NavLink`'s `className` callback (already used in AppNav) to apply the same active/inactive classes.

### Claude's Discretion
- Exact Tailwind breakpoint (use `md` — 768px — consistent with Tailwind convention and shadcn/ui defaults).
- Drawer slide direction (left side is the standard mobile convention; use `Sheet side="left"`).
- shadcn/ui `Sheet` component is the right tool for the slide-in drawer — no custom implementation needed.
- Whether to extract a shared `NAV_ITEMS` constant or keep it inline in the drawer — Claude decides based on DRY principles.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Files to Modify
- `frontend/src/components/layout/AppNav.tsx` — the only file that needs significant changes; add mobile hamburger + drawer logic here (or split into a sibling component)
- `frontend/src/App.tsx` — `ManagerLayout` wraps `AppNav`; read to understand the shell structure before modifying

### Patterns to Follow
- `frontend/src/components/layout/AppNav.tsx` `NAV_ITEMS` array — reuse this for the drawer nav links (don't duplicate the list)
- Existing `NavLink` `className` callback pattern in `AppNav.tsx` — reuse for active state in the drawer
- shadcn/ui `Sheet`, `SheetContent`, `SheetHeader`, `SheetTitle` — available in the component library; use for the slide-in panel

### CLAUDE.md Rules That Apply
- Team branding: `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` env vars for logo and name in the drawer header (same as `AppNav.tsx` already does)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `NAV_ITEMS` array in `AppNav.tsx` — 5 nav links with `to` and `label`; reuse in drawer so routes are defined once
- `NavLink` className callback — `isActive` prop already drives the pill styling; use the same callback in the drawer
- `useLogout` hook from `useAuthMutations` — already imported in `AppNav.tsx`; call on the Logout drawer item
- `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL` — already imported at the top of `AppNav.tsx`

### Established Patterns
- shadcn/ui components throughout — `DropdownMenu`, `Button`, etc. already in use; `Sheet` follows the same pattern
- `Button variant="ghost" size="icon"` — used for the UserCircle button; use for the hamburger `Menu` icon button as well

### Integration Points
- `AppNav` is rendered inside `ManagerLayout` in `App.tsx` — no routing changes needed
- The drawer only needs to live inside `AppNav` (or a new `MobileNav` child component) — no provider or context changes required

</code_context>

<specifics>
## Specific Ideas

- Drawer header layout confirmed as: `[logo] TeamName` (left) + `✕` (right), visually matching the top bar
- Logout is drawer-only on mobile — the UserCircle dropdown (`hidden md:block` or equivalent) is hidden on small screens
- The hamburger icon (Lucide `Menu`) is shown only on small screens (`md:hidden`); desktop nav links are hidden on small screens (`hidden md:flex`)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 30-mobile-navigation*
*Context gathered: 2026-04-24*
