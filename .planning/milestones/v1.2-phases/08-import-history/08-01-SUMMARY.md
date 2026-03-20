---
phase: 08-import-history
plan: 01
subsystem: api
tags: [spring-boot, jpa, flyway, postgres, csv-import]

# Dependency graph
requires:
  - phase: 04-csv-import
    provides: CsvImportService.confirm(), CsvImportDto.ConfirmRequest, CsvImportController
provides:
  - V9 Flyway migration creating import_log table with FK ON DELETE SET NULL
  - ImportLog JPA entity + ImportLogRepository
  - GET /api/import-log endpoint returning descending import history
  - CsvImportService.confirm() writes import log row on every successful import
affects:
  - 08-02 (frontend import history view depends on GET /api/import-log)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Instant importedAt stored in TIMESTAMP WITH TIME ZONE column"
    - "ON DELETE SET NULL FK pattern for orphan-safe log retention"
    - "filename propagated through ConfirmRequest JSON body to service layer"

key-files:
  created:
    - backend/src/main/resources/db/migration/V9__add_import_log.sql
    - backend/src/main/java/com/futbold/csvimport/ImportLog.java
    - backend/src/main/java/com/futbold/csvimport/ImportLogRepository.java
    - backend/src/main/java/com/futbold/csvimport/ImportLogDto.java
    - backend/src/main/java/com/futbold/csvimport/ImportLogController.java
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportController.java

key-decisions:
  - "filename carried in ConfirmRequest JSON body (not separate param) so frontend has it at confirm time"
  - "ON DELETE SET NULL on match_id FK — import row persists even if match is later deleted"
  - "matchLabel formatted as 'vs Opponent — MMM d' using em dash"

patterns-established:
  - "ImportLogController queries repository directly (no service layer needed for read-only log)"

requirements-completed: [IMPT-04]

# Metrics
duration: 15min
completed: 2026-03-16
---

# Phase 8 Plan 01: Import History Backend Summary

**import_log table (V9 migration) + JPA entity/repo/controller and CsvImportService.confirm() write — GET /api/import-log live with descending history and null-safe matchLabel**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-03-16T16:10:00Z
- **Completed:** 2026-03-16T16:25:00Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- V9 migration creates import_log with BIGSERIAL PK, TIMESTAMP WITH TIME ZONE, and FK to matches ON DELETE SET NULL
- GET /api/import-log returns descending list of ImportLogEntry records with formatted matchLabel (null when match deleted)
- Every call to CsvImportService.confirm() now automatically appends an ImportLog row with filename from ConfirmRequest

## Task Commits

1. **Task 1: V9 Flyway migration** - `83f6af1` (chore)
2. **Task 2: ImportLog entity, repository, DTO, and controller** - `6595ad7` (feat)
3. **Task 3: Wire ImportLog write into CsvImportService.confirm()** - `5290557` (feat)

## Files Created/Modified

- `backend/src/main/resources/db/migration/V9__add_import_log.sql` - DDL for import_log table
- `backend/src/main/java/com/futbold/csvimport/ImportLog.java` - JPA entity with Match @ManyToOne lazy
- `backend/src/main/java/com/futbold/csvimport/ImportLogRepository.java` - findAllByOrderByImportedAtDesc
- `backend/src/main/java/com/futbold/csvimport/ImportLogDto.java` - ImportLogEntry record with matchLabel
- `backend/src/main/java/com/futbold/csvimport/ImportLogController.java` - GET /api/import-log
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` - added ImportLogRepository field + log write before return
- `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` - added filename field to ConfirmRequest
- `backend/src/main/java/com/futbold/csvimport/CsvImportController.java` - pass req.filename() to confirm()

## Decisions Made

- filename is carried in the ConfirmRequest JSON body rather than as a separate request parameter, keeping the API surface clean and consistent with existing confirm flow
- ON DELETE SET NULL chosen over ON DELETE CASCADE so import history persists for audit even if the associated match is removed
- ImportLogController queries the repository directly (no service layer) since this is a simple read-only list with no business logic

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- GET /api/import-log backend is live and ready for the frontend history view (plan 08-02)
- Frontend will need to add `filename` to the ConfirmRequest payload and call `invalidateQueries({ queryKey: ['import-log'] })` after confirm

---
*Phase: 08-import-history*
*Completed: 2026-03-16*
