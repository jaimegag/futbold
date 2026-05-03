# Phase 33: Cards Page Sticky Fix - Pattern Map

**Mapped:** 2026-05-03
**Files analyzed:** 1 modified file (AppNav.tsx)
**Analogs found:** 1 / 1 (self-referential — no external analog needed; the file IS the touch point)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/components/layout/AppNav.tsx` | layout component | none (pure render) | self — single-line className change | exact |

## Pattern Assignments

### `frontend/src/components/layout/AppNav.tsx` (layout component, pure render)

**Change scope:** One line — line 37, root `<nav>` element.

**Current className** (line 37):
```tsx
<nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
```

**Target className** (add `sticky top-0 z-20` before existing classes):
```tsx
<nav className="sticky top-0 z-20 border-b bg-background px-6 py-3 flex items-center gap-6">
```

**Why this works — ManagerLayout context** (`frontend/src/App.tsx` lines 16-23):
```tsx
function ManagerLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <Outlet />
    </div>
  );
}
```
- The wrapper div has no `overflow` constraint, so `position: sticky` uses the viewport/body as the scroll container. `top-0` docks flush to the top of the viewport.

**Filter bar anchor — no change needed** (`frontend/src/features/cards/CardsPage.tsx` line 80):
```tsx
<div className="sticky top-16 z-10 bg-background border-b py-4 -mx-4 px-4 md:-mx-6 md:px-6 mb-6">
```
- `top-16` (64px) already matches nav height (`py-3` = 12px top + 12px bottom, `h-10` content = 40px → total 64px).
- `z-10` stays below AppNav's `z-20` and both stay below Radix overlays at `z-50`.

---

## Shared Patterns

### z-index Layering (applies globally after this change)

| Layer | Value | Applied to |
|-------|-------|------------|
| Radix overlays (Sheet, Dialog, DropdownMenu) | `z-50` | Radix default |
| AppNav | `z-20` | `<nav>` root (this change) |
| Sticky filter bar (CardsPage) | `z-10` | filter bar div — no change |
| Normal page content | auto | all other elements |

No conflicts introduced by this change.

---

## No Analog Found

None — the pattern (Tailwind `sticky top-0 z-N`) is a well-known primitive; no project-specific analog is needed.

---

## Metadata

**Files scanned:** 3 (`AppNav.tsx`, `App.tsx`, `CardsPage.tsx`)
**Pattern extraction date:** 2026-05-03
