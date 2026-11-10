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
requirements-completed:
  - CARDS-01
metrics:
  duration: "< 10 minutes"
  completed: "2026-05-03"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 1
---

# Phase 33 Plan 01: Make AppNav Globally Sticky — Summary

**Added `sticky top-0 z-20` to AppNav root `<nav>` so the existing `sticky top-16 z-10` filter bar on /cards docks flush below it on scroll — human-verified across all 3 breakpoints with no regressions.**

## Performance

- **Duration:** < 10 minutes
- **Started:** 2026-05-03
- **Completed:** 2026-05-03
- **Tasks:** 2 of 2
- **Files modified:** 1

## Accomplishments

- AppNav is globally sticky on every manager route (`sticky top-0 z-20` on root `<nav>`)
- CARDS-01 closed: filter bar docks flush below AppNav on /cards at all 3 breakpoints (desktop 1280px, tablet 900px, mobile 375px)
- Visual verification confirmed no regression on /roster, /stats, /tournaments, /login, /players/:id
- Radix overlays (Dialog, DropdownMenu, Sheet) confirmed rendering above AppNav (z-50 > z-20 > z-10)

## Exact Line Changed

**File:** `frontend/src/components/layout/AppNav.tsx`, line 37

**Before:**
```tsx
<nav className="border-b bg-background px-6 py-3 flex items-center gap-6">
```

**After:**
```tsx
<nav className="sticky top-0 z-20 border-b bg-background px-6 py-3 flex items-center gap-6">
```

## Files NOT Modified (per plan constraints)

- `frontend/src/features/cards/CardsPage.tsx` — filter bar `sticky top-16 z-10` already correct; untouched
- `frontend/src/App.tsx` — `ManagerLayout` has no `overflow` constraint; untouched

## Task Commits

| Task | Description | Commit |
|------|-------------|--------|
| 1 | Make AppNav globally sticky | 5ca74ce |
| 2 | Visual verification (human-verify checkpoint) | — |

## Verification

### Task 1 — Automated

All acceptance criteria passed:

- `grep -c 'sticky top-0 z-20' AppNav.tsx` → `1`
- `grep -c 'border-b bg-background px-6 py-3 flex items-center gap-6' AppNav.tsx` → `1` (existing classes preserved)
- `grep -c 'sticky top-16 z-10' CardsPage.tsx` → `1` (filter bar untouched)
- `grep -c 'overflow' App.tsx` → `0` (no overflow constraint)
- `npm run lint` → exit 0
- `npx tsc --noEmit` → exit 0
- `git diff AppNav.tsx` shows only line 37 modified

### Task 2 — Human Visual Verification

User typed "approved". All 10 verification steps (A1–E10) passed:

| Check | Route / Breakpoint | Result |
|-------|--------------------|--------|
| A2 | /cards — Desktop 1280px (3-col) | AppNav sticky, filter bar flush below, no card content above |
| A3 | /cards — Tablet 900px (2-col) | AppNav sticky, filter bar flush below, no card content above |
| A4 | /cards — Mobile 375px (1-col) | AppNav sticky, filter bar flush below, Sheet hamburger above AppNav |
| B5 | /cards filter tab interaction mid-scroll | Tabs respond, active underline visible, cards re-render |
| C6 | /roster — Radix Dialog regression | AppNav pinned, Dialog renders above AppNav (z-50 > z-20) |
| C7 | /stats — DropdownMenu regression | AppNav pinned, DropdownMenus above AppNav |
| C8 | /tournaments | AppNav pinned, no regression |
| D9 | /login | No AppNav (outside ManagerLayout), renders normally |
| E10 | /players/:id | No AppNav (outside ManagerLayout), renders normally |

## Decisions Made

- Prepend `sticky top-0 z-20` before existing classes — no reordering or removal of existing classes
- No change to `CardsPage.tsx` (filter bar `top-16` already matches AppNav's 64px height: `py-3` × 2 = 24px + content 40px = 64px)
- No `overflow` constraint added to `ManagerLayout` in `App.tsx` — would break sticky positioning

## Deviations from Plan

None — plan executed exactly as written. Single-line change, no exploration needed, no regressions discovered.

## Known Stubs

None.

## Threat Flags

None — pure CSS layout change. No new network endpoints, auth paths, file access patterns, or schema changes.

## Self-Check: PASSED

- `frontend/src/components/layout/AppNav.tsx` — modified and committed at 5ca74ce
- Commit 5ca74ce exists in git log
- CardsPage.tsx and App.tsx unchanged (confirmed by plan constraints and human verification)
- Task 2 human-verify: user confirmed "approved"

---
*Phase: 33-cards-page-sticky-fix*
*Completed: 2026-05-03*
