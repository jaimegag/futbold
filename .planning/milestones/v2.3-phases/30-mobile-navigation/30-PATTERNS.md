# Phase 30: Mobile Navigation - Pattern Map

**Mapped:** 2026-04-24
**Files analyzed:** 1 (AppNav.tsx — the only file to modify)
**Analogs found:** 3 / 3

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/components/layout/AppNav.tsx` | layout component | event-driven (open/close state) | `frontend/src/components/layout/AppNav.tsx` (self — extend existing) | exact |
| `frontend/src/components/ui/sheet.tsx` | UI primitive | event-driven | `frontend/src/components/ui/dialog.tsx` | role-match (same Radix pattern) |

---

## Pattern Assignments

### `frontend/src/components/layout/AppNav.tsx` (layout component, event-driven)

**Analog:** Self — extend the existing file. All patterns below are extracted directly from the current source.

---

**Imports pattern** (`AppNav.tsx` lines 1–10):
```tsx
import { NavLink, Link } from 'react-router-dom';
import { UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLogout } from '@/features/auth/useAuthMutations';
```

**New imports to add** (add alongside existing imports):
```tsx
import * as React from 'react';
import { Menu, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
```

---

**Team branding env vars** (`AppNav.tsx` lines 12–13):
```tsx
const teamName = import.meta.env.VITE_TEAM_NAME ?? 'Futbold';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;
```
Reuse identically — the drawer header's `[logo] TeamName` block is the same markup as the existing `<Link to="/">` block in the top bar.

---

**NAV_ITEMS array** (`AppNav.tsx` lines 15–21):
```tsx
const NAV_ITEMS = [
  { to: '/roster', label: 'Roster' },
  { to: '/tournaments', label: 'Tournaments' },
  { to: '/matches', label: 'Matches' },
  { to: '/stats', label: 'Stats' },
  { to: '/import', label: 'Import' },
] as const;
```
This constant is at module scope — reuse it directly in both the desktop nav and the drawer nav. Do NOT duplicate the list.

---

**NavLink className callback** (`AppNav.tsx` lines 36–44) — desktop variant (copy, then adapt for drawer):
```tsx
<NavLink
  key={to}
  to={to}
  className={({ isActive }) =>
    isActive
      ? 'px-3 py-1.5 rounded-full bg-foreground text-background text-sm font-medium'
      : 'px-3 py-1.5 rounded-full text-muted-foreground text-sm hover:text-foreground transition-colors'
  }
>
  {label}
</NavLink>
```

Drawer variant — same callback, adjust sizing to `py-2.5 text-base` (44 px touch target per UI-SPEC):
```tsx
<NavLink
  key={to}
  to={to}
  onClick={() => setOpen(false)}
  className={({ isActive }) =>
    isActive
      ? 'flex items-center px-3 py-2.5 rounded-full bg-foreground text-background text-base font-medium'
      : 'flex items-center px-3 py-2.5 rounded-full text-muted-foreground text-base font-medium hover:text-foreground transition-colors'
  }
>
  {label}
</NavLink>
```

---

**`Button variant="ghost" size="icon"` pattern** (`AppNav.tsx` lines 51–54):
```tsx
<Button variant="ghost" size="icon" aria-label="User menu" className="h-10 w-10">
  <UserCircle className="h-5 w-5" />
</Button>
```
Hamburger button reuses this exact pattern — same variant, same size, same `h-10 w-10` dimensions. Only the icon (`Menu`), aria-label (`"Open navigation menu"`), and visibility class (`md:hidden`) differ.

---

**`useLogout` hook** (`AppNav.tsx` lines 24, 57):
```tsx
const logout = useLogout();
// ...
logout.mutate()
```
The logout button in the drawer calls `logout.mutate()` — the hook is already imported at the top of the function; no new import needed.

---

**Open/close state pattern** — from `frontend/src/features/roster/GetLinkDialog.tsx` lines 21–24 (closest controlled-open analog in the codebase):
```tsx
const [open, setOpen] = React.useState(false);
// ...
<Dialog open={open} onOpenChange={onOpenChange}>
```
Translate to Sheet:
```tsx
const [open, setOpen] = React.useState(false);
// ...
<Sheet open={open} onOpenChange={setOpen}>
  <SheetContent side="left" className="w-72">
    ...
  </SheetContent>
</Sheet>
```

---

**Responsive visibility pattern** — derived from UI-SPEC (breakpoint `md` = 768 px, Tailwind default):

| Element | Current class | Add class |
|---|---|---|
| Desktop nav links `<div className="flex gap-1">` | `flex gap-1` | `hidden md:flex gap-1` |
| UserCircle `<div className="ml-auto">` | `ml-auto` | `ml-auto hidden md:block` |
| Hamburger button (new) | — | `md:hidden` |

---

### `frontend/src/components/ui/sheet.tsx` (UI primitive — to be installed)

**Analog:** `frontend/src/components/ui/dialog.tsx`

Sheet does not yet exist in the project. Install with:
```bash
npx shadcn add sheet
```
(Run from `frontend/` directory — same pattern as all other shadcn installs in this project.)

Sheet follows the identical Radix composition pattern as Dialog: root `Sheet`, `SheetContent` (replaces `DialogContent`), `SheetHeader` (replaces `DialogHeader`), `SheetTitle` (replaces `DialogTitle`). The structural relationship and prop API are the same.

**Dialog open/close prop pattern** (closest structural analog — `dialog.tsx` lines 8–12):
```tsx
function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}
```
Sheet's `open` / `onOpenChange` props work identically to Dialog's.

**`SheetTitle` accessibility pattern** (mirrors `DialogTitle` usage — `dialog.tsx` lines 119–130):
```tsx
function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  )
}
```
For the drawer, render `SheetTitle` visually hidden — it satisfies Radix's required accessible title without a visual duplicate:
```tsx
<SheetTitle className="sr-only">Navigation</SheetTitle>
```

---

## Shared Patterns

### Team Branding
**Source:** `frontend/src/components/layout/AppNav.tsx` lines 12–13, 28–33
**Apply to:** Drawer header (mirrors the existing top-bar branding block)
```tsx
const teamName = import.meta.env.VITE_TEAM_NAME ?? 'Futbold';
const logoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;

// Branding block — used in both top bar and drawer header:
<Link to="/" className="flex items-center gap-2 mr-4 no-underline cursor-pointer">
  {logoUrl && (
    <img src={logoUrl} alt={teamName} className="h-10 w-auto object-contain" />
  )}
  <span className="font-bold text-lg">{teamName}</span>
</Link>
```
In the drawer header the `<Link>` wrapper should also call `setOpen(false)` via `onClick` so tapping the logo closes the drawer.

### Ghost Icon Button
**Source:** `frontend/src/components/layout/AppNav.tsx` lines 51–54
**Apply to:** Hamburger trigger button, drawer ✕ close button
```tsx
<Button variant="ghost" size="icon" aria-label="..." className="h-10 w-10">
  <SomeIcon className="h-5 w-5" />
</Button>
```

### Logout Call
**Source:** `frontend/src/components/layout/AppNav.tsx` lines 24, 57
**Apply to:** Drawer logout button
```tsx
const logout = useLogout();
// ...
<Button
  variant="ghost"
  className="w-full justify-start text-destructive hover:text-destructive px-3 py-2.5 text-base"
  onClick={() => logout.mutate()}
>
  Log out
</Button>
```
Copy text "Log out" (lowercase "out") from the existing `DropdownMenuItem` on line 58.

---

## No Analog Found

All patterns have direct analogs in the codebase. The only missing artifact is the `Sheet` component, which requires an install rather than a pattern search.

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `frontend/src/components/ui/sheet.tsx` | UI primitive | event-driven | Not yet installed — run `npx shadcn add sheet` before implementing |

---

## Pre-Implementation Checklist

| Step | Command | Condition |
|---|---|---|
| Install Sheet | `cd frontend && npx shadcn add sheet` | Required before any code changes |
| Verify install | `ls frontend/src/components/ui/sheet.tsx` | Confirm file exists |

---

## Metadata

**Analog search scope:** `frontend/src/components/`, `frontend/src/features/`
**Files scanned:** 4 (`AppNav.tsx`, `App.tsx`, `dialog.tsx`, `GetLinkDialog.tsx`)
**Pattern extraction date:** 2026-04-24
