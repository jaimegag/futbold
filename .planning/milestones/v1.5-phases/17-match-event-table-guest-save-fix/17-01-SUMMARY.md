---
phase: 17-match-event-table-guest-save-fix
plan: "01"
subsystem: match-events
tags: [bugfix, guest-players, frontend, backend, dto]
dependency_graph:
  requires: [phase-16-csv-import-guest-skip-fix]
  provides: [manual-save-guest-events]
  affects: [MatchEventTable, MatchService, MatchDto]
tech_stack:
  added: []
  patterns: [guest-name-passthrough, dto-field-expansion]
key_files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
    - frontend/src/types/match.ts
    - frontend/src/features/match/useMatchMutations.ts
    - frontend/src/features/match/MatchEventTable.tsx
decisions:
  - "MatchEventRequest inline type in useMatchMutations replaced with shared MatchEventRequest import to eliminate drift vector"
metrics:
  duration_seconds: 132
  completed_date: "2026-03-26"
  tasks_completed: 2
  files_modified: 6
---

# Phase 17 Plan 01: MatchEventTable Guest Save Fix Summary

## One-Liner

Five-point fix propagating guestPlayerName, assistGuestName, playerOutGuestName through the manual save path — frontend type, mutation hook, validate(), rowToRequest(), backend DTO, service validation, and entity builder.

## What Was Built

Phase 16 introduced guest player support for CSV imports but left the manual "Save events" path broken for matches containing guest player events. This plan fixes five tightly-coupled gaps across the full stack:

1. **Backend DTO** (`MatchDto.MatchEventRequest`): Added three nullable String fields — `guestPlayerName`, `assistGuestName`, `playerOutGuestName` — as trailing fields in the Java record. Jackson deserializes missing JSON keys to null, so existing callers remain unaffected.

2. **Backend service validation** (`MatchService.bulkReplaceEvents`): Relaxed the SUBSTITUTION validation from requiring `playerOutId != null` to also accepting a non-blank `playerOutGuestName`. Error message updated to reflect both options.

3. **Backend entity builder** (`MatchService.bulkReplaceEvents`): Added the three guest name fields to the `MatchEvent.builder()` chain so they are persisted to the V11 schema columns (`guest_player_name`, `assist_guest_name`, `player_out_guest_name`).

4. **Frontend type** (`MatchEventRequest` interface): Added the three optional guest name fields to match the Java DTO.

5. **Frontend mutation hook** (`useBulkReplaceEvents`): Replaced the inline `Array<{...}>` event type with `Array<MatchEventRequest>` imported from the shared type — eliminates future drift.

6. **Frontend `validate()`** (`MatchEventTable`): Updated SUBSTITUTION check to accept `guestPlayerName` as an alternative to `playerId` and `playerOutGuestName` as an alternative to `playerOutId`.

7. **Frontend `rowToRequest()`** (`MatchEventTable`): Added `assistGuestName`, `playerOutGuestName`, and `guestPlayerName` to the serialized payload, scoped to the appropriate event types.

8. **Integration tests** (`MatchControllerIT`): Updated all 5 positional `MatchEventRequest` constructor calls to include the 3 new trailing null arguments.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Backend DTO, service validation, entity builder | 1f2e01d | MatchDto.java, MatchService.java, MatchControllerIT.java |
| 2 | Frontend type, mutation hook, validate(), rowToRequest() | 0ad9fbb | match.ts, useMatchMutations.ts, MatchEventTable.tsx |

## Verification

- `mvn compile -q` exits 0 (backend)
- `tsc --noEmit` exits 0 (frontend)
- `npm run build` exits 0 (frontend, vite build 3.56s)

## Deviations from Plan

None — plan executed exactly as written. All 5 defects fixed in 2 commits matching the plan's task boundaries.

## Known Stubs

None — all guest name fields are now wired end-to-end through the manual save path.

## Self-Check: PASSED

- FOUND: .planning/phases/17-match-event-table-guest-save-fix/17-01-SUMMARY.md
- FOUND: commit 1f2e01d (backend DTO + service + IT)
- FOUND: commit 0ad9fbb (frontend types + mutations + component)
