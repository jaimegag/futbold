---
phase: 04-csv-import-pipeline
plan: 02
subsystem: api
tags: [spring-boot, csv-import, transactional, match-events]

requires:
  - phase: 04-01
    provides: MatchEvent entity, MatchEventRepository, CsvImportDto (ConfirmRequest, MappedPlayerDto, ParsedGoalDto, ParsedSubDto, ConfirmResponse)

provides:
  - POST /api/import/confirm — atomic two-phase commit endpoint
  - Selective wipe of CSV_IMPORT stats and events on re-import (preserves MANUAL)
  - match_squads auto-populated from mapped players (role=STARTER)
  - Goals/assists counted from events and reflected on PlayerMatchStat rows

affects: [04-03, verification]

tech-stack:
  added: []
  patterns: [two-phase-commit-csv-import, selective-source-wipe, transactional-batch-write]

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/match/MatchEvent.java
    - backend/src/main/java/com/futbold/match/MatchEventRepository.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportController.java

key-decisions:
  - "source field on MatchEvent uses @Builder.Default = 'MANUAL' so existing events default correctly without schema-driven DEFAULT"
  - "confirm() is a single @Transactional method — all writes (match, stats, squad, events) succeed or roll back together"
  - "Re-import selective wipe deletes only CSV_IMPORT rows, preserving MANUAL events (cards, etc.)"
  - "Goals and assists are derived from goal events and written back to PlayerMatchStat rows in-transaction"

patterns-established:
  - "Two-phase CSV import: parse (stateless preview) → confirm (atomic transactional write)"
  - "Source-tagged rows (CSV_IMPORT vs MANUAL) enable selective overwrite without losing manually entered data"

requirements-completed: [IMPT-01, IMPT-02, IMPT-03]

duration: 15min
completed: 2026-03-07
---

# Plan 04-02: CSV Confirm Backend Summary

**Atomic POST /api/import/confirm endpoint with create/attach modes, selective CSV_IMPORT wipe, squad auto-population, and goal/assist event writing**

## Performance

- **Duration:** ~15 min
- **Tasks:** 2/2
- **Files modified:** 4

## Accomplishments
- MatchEvent.source field with @Builder.Default = "MANUAL" (Task 1)
- deleteByMatchIdAndSource() and findByMatchIdAndSource() on MatchEventRepository (Task 1)
- CsvImportService.confirm() — single @Transactional method: resolves match, selectively wipes CSV_IMPORT rows, writes stats with position minutes, upserts squad, writes goal and sub events, increments goals/assists on stat rows (Task 2)
- POST /api/import/confirm endpoint added to CsvImportController (Task 2)

## Task Commits

1. **Task 1: MatchEvent source field + repository methods** — `5735e6b` (feat)
2. **Task 2: CsvImportService.confirm() + confirm endpoint** — `8e1ca75` (feat)

## Files Created/Modified
- `backend/src/main/java/com/futbold/match/MatchEvent.java` — source field with @Builder.Default = "MANUAL"
- `backend/src/main/java/com/futbold/match/MatchEventRepository.java` — deleteByMatchIdAndSource, findByMatchIdAndSource
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — confirm() transactional method
- `backend/src/main/java/com/futbold/csvimport/CsvImportController.java` — POST /confirm endpoint

## Decisions Made
- @Builder.Default used on MatchEvent.source to ensure the default fires through Lombok builders (same pattern established in 03-07)
- posMinRepository injected but position minutes written via CascadeType.ALL on the stat entity — no direct repository calls needed in confirm()

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
- Agent hit rate limit mid-execution; Task 2 code was written to disk but not committed. Orchestrator built (mvn compile, mvn test — all passing) and committed manually.

## Next Phase Readiness
- Backend confirm endpoint fully operational; frontend can POST to /api/import/confirm
- Ready for 04-03 verification checkpoint

---
*Phase: 04-csv-import-pipeline*
*Completed: 2026-03-07*
