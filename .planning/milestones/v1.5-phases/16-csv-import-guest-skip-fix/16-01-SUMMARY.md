---
phase: 16-csv-import-guest-skip-fix
plan: 01
subsystem: backend
tags: [csv-import, match-events, flyway, jpa, dto]
dependency_graph:
  requires: []
  provides: [V11-migration, guest-name-fields, match-event-response-guest-fields]
  affects: [csv-import, match-events-api]
tech_stack:
  added: []
  patterns: [flyway-migration, jpa-entity-fields, java-records]
key_files:
  created:
    - backend/src/main/resources/db/migration/V11__add_guest_player_name_columns.sql
  modified:
    - backend/src/main/java/com/futbold/match/MatchEvent.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/main/java/com/futbold/match/MatchService.java
decisions:
  - "Guest player names stored directly on MatchEvent (not FK) — CSV-only players have no Player record"
metrics:
  duration: 8m
  completed: 2026-03-26
  tasks_completed: 2
  files_modified: 6
---

# Phase 16 Plan 01: CSV Import Guest Name Backend Support Summary

Backend plumbing for guest player names on match events: V11 Flyway migration, MatchEvent JPA fields, DTO extensions (ParsedGoalDto, ParsedSubDto, MatchEventResponse), CsvImportService write logic, and MatchService response mapping.

## What Was Built

### Task 1: V11 migration + MatchEvent entity + DTO changes (185fc1c)

- **V11 migration** adds three nullable `VARCHAR(100)` columns to `match_events`: `guest_player_name`, `assist_guest_name`, `player_out_guest_name`
- **MatchEvent entity** gains three JPA fields (`guestPlayerName`, `assistGuestName`, `playerOutGuestName`) with Lombok-generated getters/setters
- **ParsedGoalDto** gains `scorerGuestName` and `assisterGuestName` fields (null when player is roster-mapped)
- **ParsedSubDto** gains `playerInGuestName` and `playerOutGuestName` fields
- **MatchEventResponse** gains `guestPlayerName`, `assistGuestName`, `playerOutGuestName` after their corresponding player name fields

### Task 2: CsvImportService write logic + MatchService response mapping (0dc6c45)

- **CsvImportService** goal loop: sets `.guestPlayerName(g.scorerGuestName())` and `.assistGuestName(g.assisterGuestName())` on the MatchEvent builder
- **CsvImportService** sub loop: sets `.guestPlayerName(s.playerInGuestName())` and `.playerOutGuestName(s.playerOutGuestName())` on the MatchEvent builder
- **MatchService.toEventResponse()** updated from 11-field to 14-field MatchEventResponse constructor, passing all three guest name getters

## Decisions Made

- Guest player names stored as raw strings directly on MatchEvent — guest-mapped players have no Player entity record, so a FK would be wrong; a denormalized string is the correct model

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Compile dependency between Task 1 and Task 2**

- **Found during:** Task 1 verification
- **Issue:** Changing MatchEventResponse from 11 to 14 fields breaks MatchService.toEventResponse() (compile error), and changing ParsedGoalDto/ParsedSubDto field counts breaks CsvImportService constructor calls. Both tasks' code changes were needed before a successful compile.
- **Fix:** Applied all Task 2 code changes alongside Task 1, verified compile once with all changes in place, then committed in the correct task order (Task 1 first, Task 2 second).
- **Files modified:** MatchService.java, CsvImportService.java (both committed under Task 2)
- **Commit:** 0dc6c45

## Self-Check: PASSED

- FOUND: backend/src/main/resources/db/migration/V11__add_guest_player_name_columns.sql
- FOUND: backend/src/main/java/com/futbold/match/MatchEvent.java
- FOUND: commit 185fc1c (Task 1)
- FOUND: commit 0dc6c45 (Task 2)
- Backend compiles cleanly with no errors
