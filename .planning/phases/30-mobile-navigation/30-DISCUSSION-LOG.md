# Phase 30: Mobile Navigation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-24
**Phase:** 30-mobile-navigation
**Areas discussed:** Drawer nav items, Top bar mobile layout, Drawer header & close, Active state in drawer

---

## Drawer Nav Items

| Option | Description | Selected |
|--------|-------------|----------|
| All 5 (Roster, Tournaments, Matches, Stats, Import + Logout) | Mirrors desktop nav exactly | ✓ |
| 4 items (no Import) | Import excluded as less-used action | |
| 3 + Logout (per MOB-02) | Exactly as written in the requirement | |

**User's choice:** All 5 nav items + Logout in the drawer
**Notes:** MOB-02 was abbreviated, not intentionally restrictive. Matches and Import should appear alongside the others.

---

## Top Bar Mobile Layout

| Option | Description | Selected |
|--------|-------------|----------|
| Hamburger left, logo left, no user icon | Clean standard mobile header; logout only in drawer | ✓ |
| Hamburger left, logo left, user icon right | Keeps UserCircle alongside hamburger — two entry points | |

**User's choice:** Hamburger on left, team logo + name, no UserCircle on mobile
**Notes:** UserCircle dropdown hidden on small screens. Logout exclusively in the drawer on mobile.

---

## Drawer Header & Close

| Option | Description | Selected |
|--------|-------------|----------|
| Team logo + name + ✕ close | Header mirrors top bar; explicit close button | ✓ |
| Just a ✕ close button | Minimal; nav links start at top | |
| No header, overlay only | No explicit close; overlay tap is only dismiss | |

**User's choice:** Team logo + name + ✕ close button in drawer header
**Notes:** Logout at bottom, separated by a divider. Both overlay tap and ✕ button dismiss the drawer.

---

## Active State in Drawer

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, match desktop style (filled pill) | bg-foreground text-background — same as AppNav | ✓ |
| Yes, but subtler (bg-accent or left border) | Less aggressive than desktop pill | |
| No active state | All links look the same | |

**User's choice:** Active link uses the same filled pill as the desktop nav
**Notes:** Reuse the existing NavLink className callback from AppNav.tsx.

---

## Claude's Discretion

- Breakpoint: `md` (768px)
- Drawer direction: left side (standard convention)
- Component: shadcn/ui `Sheet`
- Code organization: whether to extract `MobileNav` or keep everything in `AppNav`

## Deferred Ideas

None.
