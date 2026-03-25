---
phase: 13-cup-round-capacity
plan: "01"
subsystem: match-form, cup-bracket
tags: [cup-round, enum, frontend, backend]
dependency_graph:
  requires: []
  provides: [THIRD_PLACE enum value, CUP_ROUND_CAPACITY constant, CUP_ROUND_LABELS constant]
  affects: [MatchForm dropdown, CupBracketSection ordering]
tech_stack:
  added: []
  patterns: [CUP_ROUNDS.map() for dropdown rendering, bracket sort by CUP_ROUNDS order]
key_files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/CupRound.java
    - frontend/src/types/match.ts
    - frontend/src/features/match/MatchForm.tsx
    - frontend/src/features/tournament/CupBracketSection.tsx
key_decisions:
  - THIRD_PLACE placed between SEMI_FINAL and FINAL in enum to reflect tournament bracket position
  - CUP_ROUND_CAPACITY exported from match.ts for downstream use in Plan 02 (capacity enforcement)
  - CUP_ROUND_LABELS centralizes display strings; MatchForm consumes via map() eliminating hardcoded list
  - Bracket sort uses indexOf with 999 fallback for unknown round names
metrics:
  duration_minutes: 7
  completed_date: "2026-03-25"
  tasks_completed: 2
  tasks_total: 2
  files_changed: 4
requirements: [CUP-02]
---

# Phase 13 Plan 01: Add THIRD_PLACE Cup Round Summary

**One-liner:** THIRD_PLACE added to backend enum and frontend type system with CUP_ROUND_CAPACITY/CUP_ROUND_LABELS constants; MatchForm dropdown driven by CUP_ROUNDS.map() and bracket sorted by canonical round order.

## What Was Built

Added "3rd Place" as a valid cup round option across the full stack:

1. **Backend** (`CupRound.java`): Added `THIRD_PLACE` between `SEMI_FINAL` and `FINAL`. No Flyway migration needed — the `round` column is VARCHAR and JPA stores the enum as a string.

2. **Frontend types** (`match.ts`): Inserted `'THIRD_PLACE'` at index 3 in `CUP_ROUNDS` array. Added two new exported constants:
   - `CUP_ROUND_CAPACITY` — maps each round to max game count (consumed by Plan 02)
   - `CUP_ROUND_LABELS` — centralizes display strings for each round

3. **MatchForm** (`MatchForm.tsx`): Replaced four hardcoded `<SelectItem>` elements with `CUP_ROUNDS.map()` using `CUP_ROUND_LABELS`. "3rd Place" now appears automatically in the correct position.

4. **CupBracketSection** (`CupBracketSection.tsx`): Added `sortedRounds` computed from the API response, sorting by `CUP_ROUNDS` index order. Unknown round names sort to the end (index 999). `sortedRounds.map()` replaces `rounds.map()` for rendering.

## Decisions Made

- `THIRD_PLACE` positioned between `SEMI_FINAL` and `FINAL` — matches standard knockout tournament bracket structure
- `CUP_ROUND_CAPACITY` exported upfront to avoid re-work in Plan 02 (capacity enforcement)
- Label centralization in `CUP_ROUND_LABELS` ensures consistent strings across form and any future display contexts
- `indexOf` + 999 fallback for bracket sort handles any legacy external match rounds gracefully

## Deviations from Plan

None — plan executed exactly as written.

## Verification

- Backend compiled: `mvn compile -q` — PASS
- Frontend type-checked: `tsc --noEmit` — PASS
- `THIRD_PLACE` present in `CupRound.java` — PASS
- `THIRD_PLACE` present in `CUP_ROUNDS` at index 3 — PASS
- `CUP_ROUND_CAPACITY` exported with `THIRD_PLACE: 1` — PASS
- `CUP_ROUND_LABELS` exported with `THIRD_PLACE: '3rd Place'` — PASS
- MatchForm uses `CUP_ROUNDS.map()` — PASS
- CupBracketSection uses `sortedRounds.map()` — PASS

## Self-Check: PASSED

Files confirmed present:
- backend/src/main/java/com/futbold/match/CupRound.java — modified
- frontend/src/types/match.ts — modified
- frontend/src/features/match/MatchForm.tsx — modified
- frontend/src/features/tournament/CupBracketSection.tsx — modified

Commits confirmed:
- 24a86c2: feat(13-01): add THIRD_PLACE to CupRound enum and frontend types
- ddccb19: feat(13-01): add 3rd Place to MatchForm dropdown and bracket ordering
