---
phase: 50-viewer-role
plan: "02"
subsystem: frontend-auth
tags: [react, viewer-role, useCanWrite, write-gating, read-only-ui]
dependency_graph:
  requires: [50-01]
  provides: [useCanWrite-hook, read-only-badge, manager-route, write-controls-gated]
  affects: [AppNav, App, RosterPage, TournamentPage, MatchesPage, MatchDetailPage, TournamentDetailPage, CupBracketSection, SquadPicker, MatchEventTable]
tech_stack:
  added: []
  patterns: [useCanWrite-gate, canWrite-prop-threading, ManagerRoute-component]
key_files:
  created:
    - frontend/src/hooks/useCanWrite.ts
  modified:
    - frontend/src/api/auth.ts
    - frontend/src/components/layout/AppNav.tsx
    - frontend/src/components/layout/AppNav.test.tsx
    - frontend/src/App.tsx
    - frontend/src/features/roster/RosterPage.tsx
    - frontend/src/features/roster/columns.tsx
    - frontend/src/features/roster/PlayerTable.tsx
    - frontend/src/features/tournament/TournamentPage.tsx
    - frontend/src/features/tournament/TournamentTable.tsx
    - frontend/src/features/match/MatchesPage.tsx
    - frontend/src/features/match/MatchTable.tsx
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/match/SquadPicker.tsx
    - frontend/src/features/match/MatchEventTable.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/tournament/CupBracketSection.tsx
decisions:
  - "useCanWrite() returns user?.role === 'MANAGER' — fail-safe false for VIEWER/missing role"
  - "canWrite prop-threaded from page-level into SquadPicker, MatchEventTable, CupBracketSection to avoid deep hook calls in cells"
  - "MatchEventTable read-only mode: shows a simplified static table (type/player/minute) instead of editable rows when !canWrite"
  - "ManagerRoute defined as a named component in App.tsx — not an IIFE (hooks-rules compliance)"
  - "GetLink (share-link) hidden for viewers per D-05: token generation is a write"
metrics:
  duration_minutes: 10
  completed_date: "2026-06-22"
  tasks_completed: 2
  files_changed: 16
---

# Phase 50 Plan 02: Viewer Role Frontend (Write-gating + Read-only UI) Summary

Role field from `/api/auth/me` wired into AuthUser; `useCanWrite()` gating hook deployed; every add/edit/delete/deactivate/reactivate/import control hidden for viewers; Read-only badge in nav; /import route MANAGER-only.

## What Was Built

### Task 1: Role on AuthUser, useCanWrite hook, AppNav badge + Import hiding, /import ManagerRoute (GREEN: `875de30`)

- `frontend/src/api/auth.ts`: added `UserRole = 'MANAGER' | 'VIEWER'` type export and `role: UserRole` field to `AuthUser`. No call-site changes — extra field deserializes transparently.
- `frontend/src/hooks/useCanWrite.ts` (NEW): single write-gating primitive. Returns `user?.role === 'MANAGER'`; fails safe to `false` for VIEWER or missing role (least-privilege, T-50-07).
- `frontend/src/components/layout/AppNav.tsx`: imports `useCanWrite`; computes `visibleNavItems = NAV_ITEMS.filter(item => item.to !== '/import' || canWrite)` mapped in both desktop and mobile nav. Read-only pill (`text-xs, border, rounded-full`) shown when `!canWrite` in the desktop `ml-auto` area and the mobile Sheet header.
- `frontend/src/App.tsx`: `ManagerRoute({ children })` component — reads `useAuth()`, returns `<Navigate to="/roster" replace />` when `user?.role !== 'MANAGER'`; wraps the `/import` route element.
- `frontend/src/components/layout/AppNav.test.tsx`: extended with viewer test (Import absent + 'Read-only' badge present) and explicit manager test (Import present + no badge). Module-level `vi.mock('@/hooks/useCanWrite', () => ({ useCanWrite: () => true }))` keeps the existing 'Cards nav ordering' test passing; viewer variant uses `vi.doMock` + dynamic import.

TDD gates: RED confirmed (viewer test failed before AppNav changes), GREEN on `875de30`.

### Task 2: Hide all write controls across feature pages and tables (GREEN: `d5e44d7`)

**canWrite prop-threading approach:** Page-level components (`RosterPage`, `TournamentPage`, `MatchesPage`, `MatchDetailPage`, `TournamentDetailPage`) call `useCanWrite()` and pass the boolean down as a `canWrite` prop to tables and child components. This keeps a single hook call per page and avoids calling hooks inside table cell callbacks (which would violate React hooks rules).

**Files updated:**

- `RosterPage.tsx`: `{canWrite && <Button>Add player</Button>}`; passes `canWrite` to `PlayerTable`.
- `columns.tsx` (`buildColumns`): signature now `buildColumns(actions, canWrite)` — actions column pushed only when `canWrite`.
- `PlayerTable.tsx`: accepts and forwards `canWrite` to `buildColumns`.
- `TournamentPage.tsx`: `{canWrite && <Button>Add tournament</Button>}`; passes `canWrite` to `TournamentTable`.
- `TournamentTable.tsx`: `columns = canWrite ? [...baseColumns, actionsColumn] : baseColumns`.
- `MatchesPage.tsx`: `{canWrite && <Button>Add match</Button>}`; passes `canWrite` to `MatchTable`.
- `MatchTable.tsx`: same `canWrite ? [...base, actions] : base` pattern.
- `MatchDetailPage.tsx`: gates Edit match button, score form + Save score, status Select + Update status button; passes `canWrite` to `SquadPicker` and `MatchEventTable`. Score display (`{match.goalsFor} – {match.goalsAgainst}`) and result badge remain visible for viewers.
- `SquadPicker.tsx`: accepts `canWrite`; hides Unlock squad, Select players panel (Add all/Remove all, checkboxes, role toggle buttons), and Save Squad button. The squad summary (Starters/Subs list) remains visible.
- `MatchEventTable.tsx`: accepts `canWrite`; when `!canWrite`, renders a simplified read-only table (Type / Player / Minute columns, no inputs or remove buttons) instead of the editable interface.
- `TournamentDetailPage.tsx`: passes `canWrite` to `CupBracketSection`.
- `CupBracketSection.tsx`: `MatchCard` and `AddExternalMatchForm` both accept `canWrite`. `MatchCard` gates inline score-edit Inputs and Save/Cancel/Edit/Delete buttons; score display spans remain. `AddExternalMatchForm` returns `null` when `!canWrite`. The "Add additional match to new round" section at the bottom is gated by `{canWrite && (...)}`.

## canWrite Threading Decision

Page-level `useCanWrite()` → prop to child components (SquadPicker, MatchEventTable, CupBracketSection). This was chosen over calling `useCanWrite()` directly in child components because:
1. These components are always rendered by their parent pages, so prop-threading is clean and avoids redundant hook calls.
2. Table cell contexts (columns.tsx) cannot call hooks at all — `canWrite` must come from outside.
3. Single source of truth per page: one `useCanWrite()` call, threaded uniformly.

Direct `useCanWrite()` calls would also work in component-level files (SquadPicker, MatchEventTable, CupBracketSection) and would be slightly simpler, but prop-threading is more explicit about data flow and avoids the question of whether cells/sub-functions are valid hook call sites.

## TDD Gate Compliance

| Gate | Task | Commit | Status |
|------|------|--------|--------|
| RED (test) | Task 1 | (AppNav viewer test failed before implementation) | CONFIRMED |
| GREEN (feat) | Task 1 | `875de30` | PASSED |
| GREEN (feat) | Task 2 | `d5e44d7` | PASSED (full gate: lint + 35 tests + build) |

## Deviations from Plan

None — plan executed exactly as written. The vi.doMock + dynamic import approach for the viewer-variant AppNav test was one of the known patterns flagged in the plan notes (the alternative of a separate describe block with module-level mock), implemented cleanly.

## Known Stubs

None — all behaviors implemented end-to-end.

## Threat Mitigations Applied

| Threat | Status |
|--------|--------|
| T-50-07: Role absent/unknown → fail-safe read-only | Mitigated — useCanWrite returns false unless role === 'MANAGER'; ManagerRoute redirects non-managers |
| T-50-08: Viewer can see read data (intended) | Accepted — VIEW-02 by design; no new data surface introduced |

## Manual Sanity (for UAT)

- Log in as viewer (VIEWER_USERNAME/VIEWER_PASSWORD configured) → no write buttons anywhere, "Read-only" badge visible in nav, /import redirects to /roster.
- Log in as manager → all controls present, no badge, /import accessible.
- Roster: manager sees Add player + Edit/Deactivate/Reactivate/Get Link/Delete per row; viewer sees name/positions/avatar only.
- MatchDetail: manager sees Edit match, score form, status toggle, squad picker, event editor; viewer sees score display and squad summary only.
- CupBracket: manager sees inline edit pencil/delete/Add additional match; viewer sees scores as static text only.

## Self-Check: PASSED

Files verified:
- `frontend/src/hooks/useCanWrite.ts` — FOUND
- `frontend/src/api/auth.ts` — FOUND (contains UserRole + role field)
- `frontend/src/components/layout/AppNav.tsx` — FOUND (contains Read-only)
- `frontend/src/App.tsx` — FOUND (contains ManagerRoute)

Commits verified: `875de30`, `d5e44d7` — both in `git log`

Frontend gate: lint PASS, 35/35 tests PASS, build PASS
