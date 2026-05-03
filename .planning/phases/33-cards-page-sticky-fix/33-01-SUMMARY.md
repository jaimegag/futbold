---
phase: 33-cards-page-sticky-fix
plan: 01
subsystem: frontend/layout
tags:
  - frontend
  - layout
  - sticky-positioning
  - tailwind
  - cards-page
dependency_graph:
  requires: []
  provides:
    - "CARDS-01: globally sticky AppNav that pins at viewport top"
  affects:
    - "frontend/src/components/layout/AppNav.tsx"
tech_stack:
  added: []
  patterns:
    - "position: sticky on root <nav> element; z-20 keeps nav above filter bar (z-10) but below Radix overlays (z-50)"
key_files:
  created: []
  modified:
    - frontend/src/components/layout/AppNav.tsx
decisions:
  - "Prepend sticky top-0 z-20 to existing className; do not reorder or remove existing classes"
  - "No change to CardsPage.tsx (filter bar top-16 already correct) or App.tsx (no overflow constraint to add)"
metrics:
  duration: "< 5 minutes"
  completed: "2026-05-03"
  tasks_completed: 1
  tasks_total: 2
  files_changed: 1
---

# Phase 33 Plan 01: Make AppNav Globally Sticky — Summary

**One-liner:** Added `sticky top-0 z-20` to AppNav root `<nav>` so the existing `sticky top-16 z-10` filter bar on /cards docks flush below it on scroll.

## What Was Done

Task 1 (auto) completed. Task 2 (checkpoint:human-verify) awaiting human visual verification.

### Exact Line Changed

**File:** `frontend/src/components/layout/AppNav.tsx`, line 37

**Before:**
```tsx
<nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
```

**After:**
```tsx
<nav className="sticky top-0 z-20 border-b bg-background px-6 py-3 flex items-center gap-6">
```

### Files NOT Modified (per plan constraints)

- `frontend/src/features/cards/CardsPage.tsx` — filter bar `sticky top-16 z-10` already correct; untouched
- `frontend/src/App.tsx` — `ManagerLayout` has no `overflow` constraint; untouched

## Task Commits

| Task | Description | Commit |
|------|-------------|--------|
| 1 | Make AppNav globally sticky | f4dcf1c |

## Verification (Task 1 — Automated)

All acceptance criteria passed:

- `grep -c 'sticky top-0 z-20' AppNav.tsx` → `1`
- `grep -c 'border-b bg-background px-6 py-3 flex items-center gap-6' AppNav.tsx` → `1` (existing classes preserved)
- `grep -c 'sticky top-16 z-10' CardsPage.tsx` → `1` (filter bar untouched)
- `grep -c 'overflow' App.tsx` → `0` (no overflow constraint)
- `npm run lint` → exit 0
- `npx tsc --noEmit` → exit 0
- `git diff AppNav.tsx` shows only line 37 modified

## Visual Verification (Task 2 — Awaiting Human)

Task 2 is a `checkpoint:human-verify` gate. Human must:

1. Start dev server: `cd frontend && npm run dev`
2. Log in as manager
3. Verify /cards sticky behavior at 3 breakpoints (desktop 1280px, tablet 900px, mobile 375px)
4. Verify filter bar tab interactions still work mid-scroll
5. Verify regression on /roster, /stats, /tournaments (AppNav pinned, Radix overlays above nav)
6. Verify /login and /players/:id render unchanged (no AppNav)

Expected outcome: All checks pass; user types "approved".

## Deviations from Plan

None — plan executed exactly as written. Single-line change, no exploration needed, no regressions discovered.

## Known Stubs

None.

## Threat Flags

None — pure CSS layout change. No new network endpoints, auth paths, file access patterns, or schema changes.

## Self-Check: PASSED

- `frontend/src/components/layout/AppNav.tsx` — modified and committed at f4dcf1c
- Commit f4dcf1c exists in git log
- CardsPage.tsx and App.tsx unchanged (confirmed by git status)
