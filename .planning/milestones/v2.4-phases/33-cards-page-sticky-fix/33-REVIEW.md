---
phase: 33-cards-page-sticky-fix
reviewed: 2026-05-03T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - frontend/src/components/layout/AppNav.tsx
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 33: Code Review Report

**Reviewed:** 2026-05-03
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

The phase-33 change is a single-line className addition: `sticky top-0 z-20` on the `<nav>` root element of `AppNav.tsx` (line 37). The change matches the UI spec exactly — correct z-index per the locked Z-Index Stack table, correct `top-0` anchor, and `ManagerLayout` in `App.tsx` correctly has no `overflow` on its wrapper div, which is the prerequisite for `sticky` to work.

No critical issues were found in the changed code. Two pre-existing quality concerns are flagged below: one warning (asymmetric logout error handling) and one info item (console.error debug artifact in the logout mutation).

---

## Warnings

### WR-01: Desktop logout error is silently swallowed — no user feedback

**File:** `frontend/src/components/layout/AppNav.tsx:76`
**Issue:** The mobile Sheet nav shows `logout.isError` feedback at lines 124-126. The desktop `DropdownMenuItem` at line 76 calls `logout.mutate()` but there is no corresponding error display in the desktop UI. If logout fails on desktop (network error, session already expired, server 5xx), the user sees nothing — the dropdown closes and they remain on the page with no indication of failure.

The `onError` handler in `useAuthMutations.ts:31` only calls `console.error`, which is invisible to the end user.

**Fix:** Add an error display adjacent to the desktop logout trigger. One approach is to surface `logout.isError` via a toast, or show a text hint below the dropdown item. Example using a toast:
```tsx
import { toast } from 'sonner'; // or whichever toast lib is wired up

// In useLogout onError:
onError: () => {
  toast.error('Logout failed. Please try again.');
},
```
Alternatively, render a small error indicator next to the `UserCircle` button when `logout.isError` is true, mirroring the mobile sheet pattern.

---

## Info

### IN-01: console.error debug artifact in useLogout onError

**File:** `frontend/src/features/auth/useAuthMutations.ts:31`
**Issue:** `console.error('Logout failed:', error)` is the sole error handling in `onError`. This is a debug artifact — production builds should not surface internal error objects to the browser console. It is also the root cause of WR-01: the error is logged but not shown to the user.
**Fix:** Remove the `console.error` once a proper user-visible error path (toast or inline message) is added per WR-01. Until then, the log is the only signal of failure, so do not remove it in isolation.

---

_Reviewed: 2026-05-03_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
