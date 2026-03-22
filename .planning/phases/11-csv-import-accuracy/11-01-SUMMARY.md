---
phase: 11-csv-import-accuracy
plan: 01
subsystem: api
tags: [csv-import, java, spring-boot, parsing]

# Dependency graph
requires:
  - phase: 04-csv-import-pipeline
    provides: CsvParser and CsvImportService classes that this plan improves
provides:
  - Robust opponent name parsing via first-comma split in CsvParser
  - Zero-minute player filtering in CsvImportService.matchNames()
  - Zero-minute position stat filtering in CsvImportService.confirm()
affects: [csv-import, match-stats, player-match-position-minutes]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Filter before map: apply .filter(row -> row.minutesPlayed() > 0) before .map() in stream pipelines to exclude invalid data early"
    - "Skip-on-zero: use if (pm.minutes() == 0) continue; in for-loops to avoid persisting zero-value entries"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvParser.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java

key-decisions:
  - "Opponent parsed via first comma (not ' , Time:' literal) — more robust to whitespace variation in SubTime CSV format"
  - "Zero-minute players silently dropped at matchNames() stage — consistent rule for both MATCHED and UNRECOGNIZED players"
  - "rowCount naturally reflects filtered player count — no code change needed, frontend never sees 0-minute players"

patterns-established:
  - "Zero-value filtering: exclude meaningless zero entries at the service boundary, not the DB layer"

requirements-completed: [IMPT-05, IMPT-06, IMPT-07]

# Metrics
duration: 2min
completed: 2026-03-22
---

# Phase 11 Plan 01: CSV Import Accuracy Summary

**Three targeted fixes: robust opponent parsing via first-comma split, zero-minute player exclusion from import preview, zero-minute position entries skipped during DB writes**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-03-22T03:02:12Z
- **Completed:** 2026-03-22T03:03:34Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- IMPT-05: CsvParser splits metaLine on first comma (`split(",")[0]`) instead of `split(" , Time:")` — handles whitespace variation in SubTime CSV exports
- IMPT-06: CsvImportService.matchNames() filters out rows where `minutesPlayed() == 0` before building the mappings list — zero-minute players excluded from import preview and match squad
- IMPT-07: CsvImportService.confirm() skips PositionMinute entries where `minutes == 0` — no `player_match_position_minutes` rows written for zero-time positions (e.g. Adrian's GK=0, ST=0 entries not persisted)
- All 12 backend tests pass (8 CsvParserTest + 4 PlayerViewInterceptorTest)

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix opponent parsing and add zero-minute filtering** - `cf42067` (feat)
2. **Task 2: Verify full backend compilation** - (verification only, no code changes)

**Plan metadata:** (docs commit follows)

## Files Created/Modified

- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — opponent parsing uses `split(",")[0]` instead of `split(" , Time:")`
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — zero-minute player filter in matchNames(); zero-minute position skip in confirm()
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` — added comment to parseMetadata test noting first-comma split

## Decisions Made

- Opponent parsed via first comma: `metaLine.split(",")[0].trim()` takes the team name token before any comma. More robust than matching the exact " , Time:" substring which could break with different spacing.
- Zero-minute players silently dropped (both MATCHED and UNRECOGNIZED): consistent rule per CONTEXT.md — sub events referencing those players still written independently.
- No rowCount code change needed: since matchNames() filters at parse time, the frontend never receives 0-minute players, so they are never included in the confirm request and rowCount naturally excludes them.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- CSV import accuracy improvements are live; no follow-on work identified for this phase
- All three IMPT requirements satisfied

---
*Phase: 11-csv-import-accuracy*
*Completed: 2026-03-22*
