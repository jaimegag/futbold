---
phase: 03-stats-standings
plan: "01"
subsystem: database
tags: [flyway, postgres, migration, schema]

# Dependency graph
requires:
  - phase: 02-tournament-match-structure
    provides: matches and player_match_stats tables created in V1/V2 migrations
provides:
  - V3 Flyway migration adding EVENT_DERIVED source, round column, team_standings, and external_matches
affects:
  - 03-stats-standings (all subsequent plans depend on this schema)
  - 04-csv-import (CSV_IMPORT source value still valid alongside EVENT_DERIVED)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Drop+re-add inline CHECK constraints to extend enum-style values in Flyway migrations"

key-files:
  created:
    - backend/src/main/resources/db/migration/V3__stats_standings_bracket.sql
  modified: []

key-decisions:
  - "EVENT_DERIVED added alongside CSV_IMPORT and MANUAL as valid source values — per-match stat derivation from match events in Phase 3"
  - "team_standings stores opponent rows only; our team's row is computed from matches at read time (not stored)"
  - "external_matches kept in separate table to avoid polluting matches with nullable external-only columns"
  - "round column on matches is nullable — existing matches predate cup bracket entry and have no round"

patterns-established:
  - "V3 pattern: DROP + ADD CONSTRAINT for extending inline CHECK values (mirrors V2 approach for match_events)"

requirements-completed:
  - TOUR-02
  - TOUR-03

# Metrics
duration: 7min
completed: 2026-03-05
---

# Phase 3 Plan 01: V3 Flyway Migration Summary

**V3 migration extends player_match_stats with EVENT_DERIVED source, adds nullable round to matches, and creates team_standings and external_matches tables for Phase 3 standings and bracket features**

## Performance

- **Duration:** 7 min
- **Started:** 2026-03-06T03:54:31Z
- **Completed:** 2026-03-06T04:01:00Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments

- Replaced player_match_stats source CHECK constraint to include EVENT_DERIVED alongside existing CSV_IMPORT and MANUAL values
- Added nullable round VARCHAR(100) column to matches for cup bracket tracking
- Created team_standings table with UNIQUE(tournament_id, team_name) for league opponent rows
- Created external_matches table for non-team cup bracket entries (quarter-final legs etc.)
- Flyway applied V3 cleanly on first startup with "Successfully applied 1 migration to schema public, now at version v3"

## Task Commits

Each task was committed atomically:

1. **Task 1: Write V3 Flyway migration** - `aff4eb9` (feat)

## Files Created/Modified

- `backend/src/main/resources/db/migration/V3__stats_standings_bracket.sql` - Four schema changes: source constraint replacement, round column, team_standings table, external_matches table

## Decisions Made

- EVENT_DERIVED added as a third valid source value to enable Phase 3 stat derivation from match events without altering existing CSV_IMPORT or MANUAL rows
- team_standings only stores opponent team rows; the "our team" row is computed from matches at read time (avoids data duplication)
- external_matches kept separate from matches to avoid nullable columns that would only apply to external entries

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - the `./mvnw` wrapper was not present in the project root, used `mvn` directly (Maven 3.9.9 installed via SDKMAN). Migration applied cleanly on first run.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- V3 schema is in place; all four changes verified via psql inspection
- Plans 03-02 through 03-07 can proceed — they depend on this migration for EVENT_DERIVED source, round column, team_standings, and external_matches
- Flyway checksum is locked; any future schema changes require a V4 migration

---
*Phase: 03-stats-standings*
*Completed: 2026-03-05*
