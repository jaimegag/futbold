---
phase: 51-cup-penalty-shootouts
plan: "06"
subsystem: frontend
tags: [bracket, forms, penalty, ux, validation]
dependency_graph:
  requires: []
  provides: [G5-half-filled-guard, G5-cosmetic-readable-inputs, G6-tied-hint]
  affects: [CupBracketSection]
tech_stack:
  added: []
  patterns: [derived-flag-guard, non-blocking-hint, TDD-isolated-function]
key_files:
  modified:
    - frontend/src/features/tournament/CupBracketSection.tsx
    - frontend/src/features/tournament/CupBracketSection.test.ts
decisions:
  - "Widened penalty inputs w-14 → w-16 (over replacing placeholder text) to fix clipping with minimal diff"
  - "G6 hint shown only when editTied AND both penalty fields empty — dismissed automatically once user types a penalty value"
  - "Tested penaltyGuard logic in isolation (same pattern as getMatchStyling) — no React render needed"
metrics:
  duration: "~15 minutes"
  completed: "2026-06-23"
  tasks_completed: 2
  files_changed: 2
requirements: [CUP-03, CUP-04]
---

# Phase 51 Plan 06: Bracket Form Gap Closure (G5, G5-cosmetic, G6) Summary

One-liner: Half-filled penalty guard + readable inputs + non-blocking tied hint across all three bracket forms.

## What Was Built

Closed three UAT gaps in `CupBracketSection.tsx` affecting external match inline edit (`MatchCard`), per-round add (`AddExternalMatchForm`), and new-round add forms:

**G5 — Half-filled penalty guard (major):**
Added `penHalfFilled` / `addPenHalfFilled` / `newRoundPenHalfFilled` derived flags using XOR on empty-string check: `(home !== '') !== (away !== '')`. Each flag is wired into its form's Save/Add `disabled` prop and renders an inline `<span className="text-xs text-destructive">Enter both penalty scores or neither.</span>`. The existing equal-penalty `penTied` guards and their "Pen scores must differ" messages are preserved.

**G5-cosmetic — Readable penalty inputs:**
Widened all six penalty inputs (`w-14` → `w-16`) so the "HP"/"AP" placeholder text renders without clipping at `text-xs`. Applied identically to all three forms.

**G6 — Non-blocking tied hint (D-04 compliant):**
When the regulation score is tied and both penalty fields are empty, renders a muted hint: `"Tied — add penalties to advance a winner, or save as a draw."` This hint disappears as soon as the user types into either penalty field. Save/Add remain enabled — per D-04, saving a tied match with no penalties is valid (stays a draw).

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| TDD RED | Penalty guard tests | 06b1ce9 | CupBracketSection.test.ts |
| TDD GREEN (Task 1) | Half-filled guard — all three forms | cf5c4aa | CupBracketSection.tsx |
| Task 2 | Readable inputs + G6 hint | 98ffbab | CupBracketSection.tsx |

## Deviations from Plan

None — plan executed exactly as written.

G6 hint placement: shown immediately when `editTied && editHomePenalty === '' && editAwayPenalty === ''` (inside the penalty-reveal block), which means it displays as soon as the tied score is entered — before the user has a chance to fill in penalties. This matches the intent of the hint and disappears naturally once either penalty field is typed into.

## Frontend Gate

Run: `cd frontend && npm run lint && npm run test && npm run build`

- Lint: PASS
- Tests: 41/41 passed (9 test files)
- Build: PASS (tsc + vite, no TS errors)

## Known Stubs

None.

## Threat Flags

None — changes are pure client-side form validation and display. No new API surfaces, auth paths, or schema changes.

## Self-Check: PASSED

- [x] frontend/src/features/tournament/CupBracketSection.tsx exists and modified
- [x] frontend/src/features/tournament/CupBracketSection.test.ts exists with 10 tests (5 new penalty guard + 5 existing)
- [x] Commits 06b1ce9, cf5c4aa, 98ffbab present in git log
- [x] G6 hint does NOT disable Save/Add (D-04 compliant)
- [x] All three forms updated identically
