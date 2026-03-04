---
phase: 02-tournament-match-structure
plan: 01
subsystem: database
tags: [flyway, postgres, migration, match-events, match-squads, jackson]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: V1 schema with match_events and match_squads tables
provides:
  - V2 Flyway migration restructuring match_events event model
  - assist_player_id, player_out_id, is_own_goal columns on match_events
  - event_type CHECK updated to GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION only
  - role column (STARTER/SUB) on match_squads
  - Jackson LocalDate ISO-8601 serialization config
affects:
  - 02-02-tournament-crud
  - 02-03-match-crud
  - 02-04-squad-management
  - 02-05-match-events

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "V2 Flyway migration: ALTER TABLE only (never modify V1)"
    - "Inline column CHECK auto-named by PostgreSQL as {table}_{column}_check"

key-files:
  created:
    - backend/src/main/resources/db/migration/V2__event_model_and_squad_role.sql
  modified:
    - backend/src/main/resources/application.yml

key-decisions:
  - "Single SUBSTITUTION event type with player_out_id replaces SUBSTITUTION_IN/SUBSTITUTION_OUT pair"
  - "ASSIST removed as event_type — assists tracked via assist_player_id on GOAL events"
  - "is_own_goal boolean flag on GOAL events (player_id nullable for unknown-scorer own goals)"
  - "match_squads.role defaults to STARTER, allowing explicit SUB designation"
  - "write-dates-as-timestamps: false ensures LocalDate serializes as ISO-8601 string not array"

patterns-established:
  - "V2 migration: Drop inline CHECK, re-add named CHECK — constraint name is {table}_{column}_check"

requirements-completed: [MTCH-03, MTCH-04]

# Metrics
duration: 5min
completed: 2026-03-03
---

# Phase 2 Plan 01: Event Model and Squad Role Migration Summary

**V2 Flyway migration restructures match_events (GOAL/YELLOW_CARD/RED_CARD/SUBSTITUTION with assist_player_id/player_out_id/is_own_goal) and adds STARTER/SUB role to match_squads**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-03-03T23:57:56Z
- **Completed:** 2026-03-03T00:04:39Z
- **Tasks:** 1/1
- **Files modified:** 2

## Accomplishments

- V2__event_model_and_squad_role.sql created and applied cleanly via Flyway (schema now at v2)
- match_events restructured: event_type CHECK now accepts GOAL, YELLOW_CARD, RED_CARD, SUBSTITUTION (dropped ASSIST/SUBSTITUTION_IN/SUBSTITUTION_OUT)
- Three new columns on match_events: assist_player_id (FK nullable), player_out_id (FK nullable), is_own_goal (BOOLEAN NOT NULL DEFAULT FALSE)
- match_squads.role column added: VARCHAR(10) NOT NULL DEFAULT 'STARTER' with CHECK (STARTER/SUB)
- application.yml updated with Jackson serialization config for ISO-8601 date output

## Task Commits

Each task was committed atomically:

1. **Task 1: Create V2 Flyway migration and add Jackson date config** - `2e3de7c` (feat)

**Plan metadata:** _(to be added with final commit)_

## Files Created/Modified

- `backend/src/main/resources/db/migration/V2__event_model_and_squad_role.sql` - V2 migration: 6 ALTER TABLE statements restructuring match_events event model and adding match_squads role
- `backend/src/main/resources/application.yml` - Added spring.jackson.serialization.write-dates-as-timestamps: false

## Decisions Made

- Single `SUBSTITUTION` event type replaces separate `SUBSTITUTION_IN`/`SUBSTITUTION_OUT` rows — `player_id` is the incoming player, `player_out_id` is the outgoing player
- `ASSIST` removed as a standalone event type — assist attribution is now a nullable FK on the GOAL event itself (`assist_player_id`), reducing row count and simplifying queries
- `is_own_goal` boolean on match_events allows goals to be flagged without requiring a player_id (player_id remains nullable as in V1)
- `match_squads.role` defaults to `STARTER` for backward compatibility with any existing squad rows

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- No `mvnw` wrapper present in backend directory — used sdkman Maven (`~/.sdkman/candidates/maven/current/bin/mvn`) to start Spring Boot for verification. Spring Boot started successfully in ~63 seconds.
- Verified constraint name `match_events_event_type_check` matched plan expectation via `pg_constraint` query before writing migration.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- V2 schema is live on local dev DB
- All downstream Phase 2 plans (02-02 through 02-05) can now proceed against the updated schema
- Backend entity classes for Tournament and Match can be written against the final column set
- No blockers

---
*Phase: 02-tournament-match-structure*
*Completed: 2026-03-03*
