---
phase: 13-cup-round-capacity
plan: "03"
subsystem: database
tags: [flyway, migration, constraint, cup-round]
dependency_graph:
  requires: []
  provides: [V10-migration, THIRD_PLACE-constraint]
  affects: [matches.round]
tech_stack:
  added: []
  patterns: [flyway-constraint-drop-recreate]
key_files:
  created:
    - backend/src/main/resources/db/migration/V10__add_third_place_to_round_constraint.sql
  modified: []
decisions:
  - "Drop and recreate chk_matches_round rather than ALTER (Postgres does not support ADD CHECK with incremental values)"
metrics:
  duration: "2 minutes"
  completed: "2026-03-25"
  tasks_completed: 1
  tasks_total: 1
  files_created: 1
  files_modified: 0
---

# Phase 13 Plan 03: Add THIRD_PLACE to round CHECK constraint Summary

**One-liner:** V10 Flyway migration drops and recreates chk_matches_round to include THIRD_PLACE alongside ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, and FINAL.

## What Was Built

V10__add_third_place_to_round_constraint.sql — a two-statement Flyway migration that:
1. Drops the existing `chk_matches_round` constraint (which only allowed 4 values)
2. Recreates it with all 5 valid cup round values including THIRD_PLACE

This closes the gap introduced in plan 13-01 where THIRD_PLACE was added to the backend enum and frontend dropdown but the database constraint was never updated, causing a `DataIntegrityViolationException` when saving a 3rd Place match.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Add V10 Flyway migration to include THIRD_PLACE | a45bc5b | V10__add_third_place_to_round_constraint.sql |

## Verification

- Flyway migrate applied V10 cleanly (schema "public" moved from v9 to v10)
- INSERT with round='THIRD_PLACE' succeeded without constraint violation
- Cleanup DELETE confirmed the row existed and was removed

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check: PASSED

- [FOUND] backend/src/main/resources/db/migration/V10__add_third_place_to_round_constraint.sql
- [FOUND] commit a45bc5b
