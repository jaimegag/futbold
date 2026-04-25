---
phase: 30-mobile-navigation
reviewed: 2026-04-24T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/components/ui/sheet.tsx
  - frontend/src/components/layout/AppNav.tsx
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 30: Code Review Report

**Reviewed:** 2026-04-24
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Two files were reviewed for the mobile navigation phase: the new `Sheet` UI primitive and the updated `AppNav` component. The implementation is well-structured — breakpoint symmetry is correct (`md:hidden` / `hidden md:flex` / `hidden md:block`), the Sheet is properly controlled via `open` state (avoiding the Radix Dialog stale-reset pitfall documented in CLAUDE.md), and all nav links correctly call `setOpen(false)` on activation. One warning was found: the logout mutation is called without an error handler in both the desktop dropdown and the mobile sheet, leaving the user with no feedback on failure. One informational item notes the visually-hidden `SheetTitle` pattern.

## Warnings

### WR-01: Logout mutation has no error handler — silent failure on network/session error

**File:** `frontend/src/components/layout/AppNav.tsx:75` and `AppNav.tsx:126`

**Issue:** Both logout call sites invoke `logout.mutate()` with no `onError` callback. If the `POST /api/auth/logout` request fails (network error, expired session, server error), the mutation fails silently — the user stays on the page with no indication that logout did not complete.

**Fix:** Pass an error callback, or use the mutation's `isError` / `error` state to surface a toast or inline message. Minimal change:

```tsx
// desktop dropdown (line 75)
<DropdownMenuItem onClick={() => logout.mutate(undefined, {
  onError: () => {
    // e.g. toast({ title: 'Logout failed', variant: 'destructive' })
  }
})}>
  Log out
</DropdownMenuItem>

// mobile sheet (line 126)
<Button
  variant="ghost"
  className="w-full justify-start text-destructive hover:text-destructive px-3 py-2.5 text-base"
  onClick={() => logout.mutate(undefined, {
    onError: () => {
      // surface error to user
    }
  })}
>
  Log out
</Button>
```

If the mutation hook already handles redirect-on-success, at minimum an `onError` that shows a toast prevents silent failures.

## Info

### IN-01: SheetTitle is visually hidden but present — intentional, worth a comment

**File:** `frontend/src/components/layout/AppNav.tsx:84`

**Issue:** `<SheetTitle className="sr-only">Navigation</SheetTitle>` is correct — Radix Dialog (used by Sheet) requires a title element for accessibility, and hiding it visually via `sr-only` is the right approach when a visible title is not desired. However, the intent is non-obvious to future readers who may remove it thinking it is dead markup.

**Fix:** Add a brief comment:

```tsx
{/* Required by Radix Sheet for screen reader accessibility; visually hidden */}
<SheetTitle className="sr-only">Navigation</SheetTitle>
```

---

_Reviewed: 2026-04-24_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
