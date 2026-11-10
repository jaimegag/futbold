---
phase: 16-csv-import-guest-skip-fix
plan: 02
subsystem: frontend
tags: [csv-import, match-events, guest-player, skip-filter, typescript]
dependency_graph:
  requires: [16-01]
  provides: [skip-event-filtering, guest-player-frontend, guest-event-display]
  affects: [csv-import, match-events-ui]
tech_stack:
  added: []
  patterns: [sentinel-value-pattern, conditional-rendering, typescript-discriminated-union]
key_files:
  created: []
  modified:
    - frontend/src/types/import.ts
    - frontend/src/types/match.ts
    - frontend/src/features/import/ImportPreviewTable.tsx
    - frontend/src/features/import/ImportDialog.tsx
    - frontend/src/features/match/MatchEventTable.tsx
decisions:
  - "Guest sentinel 'guest' added to resolvedOverrides type alongside null (skip) and number (roster player ID)"
  - "isOpponentGoal detection updated to exclude guest scorers (playerId=null + guestPlayerName both set must not be opponent goal)"
metrics:
  duration: 15m
  completed: 2026-03-26
  tasks_completed: 2
  files_modified: 5
---

# Phase 16 Plan 02: CSV Import Guest & Skip Frontend Summary

Frontend skip event filtering and guest player support: updated TypeScript types with guest name fields, added Guest dropdown option in import preview, filtered skipped events from confirm payload, populated guest name DTO fields, and rendered guest names as italic read-only labels in MatchEventTable.

## What Was Built

### Task 1: Types + ImportPreviewTable + ImportDialog skip/guest logic (eea94a1)

- **import.ts ParsedGoalDto** gains `scorerGuestName` and `assisterGuestName` optional fields
- **import.ts ParsedSubDto** gains `playerInGuestName` and `playerOutGuestName` optional fields
- **match.ts MatchEvent** gains `guestPlayerName`, `assistGuestName`, `playerOutGuestName` optional fields
- **ImportPreviewTable**: both MATCHED and AMBIGUOUS/UNRECOGNIZED Select dropdowns now include `-- Guest (keep events, no stats) --` option; `onValueChange` and `currentValue` handle `'guest'` sentinel; prop types updated to `Record<string, number | null | 'guest'>`
- **ImportDialog**: `resolvedOverrides` state typed as `Record<string, number | null | 'guest'>`; `handleOverrideChange` accepts `'guest'`; `players[]` array excludes both null (skip) and 'guest' overrides; `handleConfirm` uses `isSkipped`/`isGuest`/`getGuestName` helpers to filter and annotate goals/subs; `resolveNameToId` returns null for 'guest' overrides

### Task 2: MatchEventTable guest name display (2ac958a)

- **EventRow type** extended with `guestPlayerName`, `assistGuestName`, `playerOutGuestName` fields
- **useEffect** maps guest fields from `existingEvents`; `isOpponentGoal` updated to exclude rows with `guestPlayerName` set (guest scorer has `playerId=null` but is not an opponent goal)
- **GuestLabel** component renders `{name} (guest)` in italic muted style
- **Player column**: GOAL events with `guestPlayerName` show `GuestLabel` instead of `PlayerSelect`; SUBSTITUTION events with `guestPlayerName` show `GuestLabel` for the "On" slot
- **Conditional column**: assist slot shows `GuestLabel` when `assistGuestName` is set; substitution "Off" slot shows `GuestLabel` when `playerOutGuestName` is set

## Decisions Made

- Guest sentinel `'guest'` distinguishes "keep events, no stats" from `null` (skip all events) — clean three-way discriminated union
- `isOpponentGoal` logic tightened: a guest scorer has `playerId=null` AND `guestPlayerName` set, which is semantically different from an opponent goal; added `&& !e.guestPlayerName` guard

## Deviations from Plan

None — plan executed exactly as written.

## Self-Check: PASSED

- FOUND: frontend/src/types/import.ts (contains scorerGuestName)
- FOUND: frontend/src/types/match.ts (contains guestPlayerName)
- FOUND: frontend/src/features/import/ImportPreviewTable.tsx (contains guest SelectItem)
- FOUND: frontend/src/features/import/ImportDialog.tsx (contains isSkipped filter + scorerGuestName)
- FOUND: frontend/src/features/match/MatchEventTable.tsx (contains GuestLabel + (guest) text)
- FOUND: commit eea94a1 (Task 1)
- FOUND: commit 2ac958a (Task 2)
- TypeScript compiles with no errors
