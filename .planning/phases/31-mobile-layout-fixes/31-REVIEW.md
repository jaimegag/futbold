---
phase: 31-mobile-layout-fixes
reviewed: 2026-04-26T04:00:46Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
findings:
  critical: 0
  warning: 2
  info: 1
  total: 3
status: issues_found
---

# Phase 31: Code Review Report

**Reviewed:** 2026-04-26T04:00:46Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

All five files have had the Phase 31 mobile layout changes correctly applied: `overflow-x-auto` wrappers are present on both `PlayerTable.tsx` and `TournamentDetailPage.tsx`, all four page containers use `px-4 py-6 md:p-6` responsive padding, and the `StatsPage.tsx` `SelectTrigger` elements correctly delegate width to their `w-full md:w-48` / `w-full md:w-64` wrapper divs. The phase changes are complete and correct.

Two pre-existing warnings surfaced during the standard review. Neither is introduced by Phase 31, but both are worth fixing since they touch files in scope.

---

## Warnings

### WR-01: `confirm()` on reversible deactivate violates project API convention

**File:** `frontend/src/features/roster/RosterPage.tsx:31`

**Issue:** `handleDeactivate` wraps the mutation in a `confirm()` dialog. CLAUDE.md explicitly states "Deactivate: `PATCH /{id}/deactivate` — no confirm needed in UI (reversible)". Only the irreversible `DELETE` action at line 41 should have the `confirm()` guard. The deactivate confirm adds unnecessary friction and deviates from the established pattern observed in other features.

**Fix:**
```tsx
// Remove the confirm() guard — call mutate directly:
const handleDeactivate = (player: Player) => {
  deactivate.mutate(player.id);
};
```

---

### WR-02: Misaligned indentation of `<table>` inside new `overflow-x-auto` wrapper

**File:** `frontend/src/features/tournament/TournamentDetailPage.tsx:113`

**Issue:** When the `overflow-x-auto` outer div was added (line 111), the `<table>` element at line 113 was not re-indented to sit inside `<div className="rounded-md border overflow-hidden">` (line 112). The `<table>` is indented at the same level as its parent `<div>`, making the nesting visually incorrect and inconsistent with the target pattern in `PATTERNS.md`. This is a cosmetic inconsistency only — the DOM nesting is correct because closing tags line up — but it breaks the 2-space indent contract and will confuse future editors.

**Fix:**
```tsx
          <div className="overflow-x-auto">
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  ...
                </thead>
                <tbody className="divide-y">
                  ...
                </tbody>
              </table>
            </div>
          </div>
```

---

## Info

### IN-01: `buildColumns` re-created on every render without memoization

**File:** `frontend/src/features/roster/PlayerTable.tsx:29`

**Issue:** `buildColumns({ onEdit, onDeactivate, onReactivate, onDelete, onGetLink })` is called unconditionally on every render. TanStack Table internally detects column definition reference changes and may trigger unnecessary re-renders of the table. The callback props passed in (e.g. `handleEdit`, `handleDeactivate`) are stable function references defined in `RosterPage`, so in practice the churn is low, but wrapping in `useMemo` is the idiomatic pattern.

**Fix:**
```tsx
import { useMemo } from 'react';

// Inside PlayerTable component:
const columns = useMemo(
  () => buildColumns({ onEdit, onDeactivate, onReactivate, onDelete, onGetLink }),
  [onEdit, onDeactivate, onReactivate, onDelete, onGetLink]
);
```

---

_Reviewed: 2026-04-26T04:00:46Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
