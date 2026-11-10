---
phase: 12-csv-starter-sub-detection
plan: "01"
subsystem: api
tags: [csv, spring-boot, java, import, squad-role]

requires:
  - phase: 11-csv-import-accuracy
    provides: CsvParser pure static class with TDD test suite; zero-minute filtering at service boundary

provides:
  - CsvParser.PlayerRow with isStarter boolean field
  - CsvParser parses "Starting Lineup" section to identify starters vs subs
  - Fallback: no "Starting Lineup" section => all players isStarter=true
  - CsvImportDto.PlayerMapping carries isStarter
  - CsvImportDto.MappedPlayerDto carries isStarter
  - CsvImportService.confirm() writes SquadRole.STARTER or SquadRole.SUB per player

affects:
  - frontend csv import flow (frontend must send isStarter in MappedPlayerDto)

tech-stack:
  added: []
  patterns:
    - Two-pass CSV scan: collect starter names before building player rows
    - Set<String> starterNames null sentinel for fallback (null = no section found = all starters)

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvParser.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportDto.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java

key-decisions:
  - "Two-pass scan: collect starter names from Starting Lineup section before building PlayerRow objects — avoids restructuring the player row loop"
  - "null starterNames sentinel signals no Starting Lineup section found; all players default isStarter=true for backward compat"
  - "Odd-indexed tokens in the lineup line are player names (pos,name pairs split by comma)"

patterns-established:
  - "isStarter propagation: CsvParser -> PlayerRow -> PlayerMapping -> MappedPlayerDto -> confirm() -> MatchSquad.role"

requirements-completed:
  - IMPT-08

duration: 2min
completed: "2026-03-24"
---

# Phase 12 Plan 01: CSV Starter/Sub Detection Summary

**CsvParser detects "Starting Lineup" section in SubTime CSV and tags PlayerRows with isStarter; isStarter flows through DTOs to confirm() which now writes SquadRole.STARTER or SquadRole.SUB per player**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-24T13:46:43Z
- **Completed:** 2026-03-24T13:48:51Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- CsvParser.PlayerRow gains an `isStarter` boolean field; the parser scans for "Starting Lineup" before building player rows (two-pass) and uses odd-indexed tokens to extract starter names
- Fallback safety: if "Starting Lineup" section is absent, all players default to `isStarter=true` — preserves backward compatibility with older CSVs
- `isStarter` propagates through `PlayerMapping` (parse response) and `MappedPlayerDto` (confirm request) so the full import pipeline carries the starter/sub distinction
- `CsvImportService.confirm()` now writes `SquadRole.STARTER` or `SquadRole.SUB` based on `p.isStarter()` — the hardcoded `SquadRole.STARTER` is gone

## Task Commits

Each task was committed atomically:

1. **Task 1 RED: Failing tests for starter detection** - `0cb35e3` (test)
2. **Task 1 GREEN: Parse Starting Lineup section in CsvParser; add isStarter to PlayerRow** - `c3d71cb` (feat)
3. **Task 2: Propagate isStarter through DTOs and fix confirm() role assignment** - `f71df7f` (feat)

_Note: Task 1 used TDD — separate RED test commit followed by GREEN implementation commit._

## Files Created/Modified

- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — Added `isStarter` to `PlayerRow` record; added Step 4a pre-scan collecting starter names from "Starting Lineup" section into a `Set<String>`; updated `PlayerRow` constructor call to pass `isStarter`
- `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` — Added `boolean isStarter` as 8th field on `PlayerMapping`; added `boolean isStarter` as 4th field on `MappedPlayerDto`
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — `matchNames()` passes `row.isStarter()` to `PlayerMapping` constructor; `confirm()` uses `p.isStarter() ? SquadRole.STARTER : SquadRole.SUB`
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` — Added `assertFalse(aidan.isStarter())` to `parsePlayerRows`; added new `parseStartingLineup()` test verifying Archie/Caspian/Otto/Rowan/Silas are starters and Adrian/Nico are subs

## Decisions Made

- Two-pass approach: scan all lines for "Starting Lineup" header first, then build `PlayerRow` objects — cleanest approach since the lineup section appears after the canonical block
- `null` as the sentinel for "no Starting Lineup section found" (vs empty set) — makes the fallback condition `starterNames == null` explicit and unambiguous
- Odd-indexed tokens in the lineup line (`pos,name, pos,name`) — split by comma, collect indices 1, 3, 5… — matches the CSV format exactly

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

The CSV fixture (`Game1769265579865.csv`) lives in `backend/uploads/` which is gitignored and not present in the git worktree. Copied the file to the worktree's `backend/uploads/` directory so `CsvParserTest` could load it via the relative path `uploads/Game1769265579865.csv`.

## Next Phase Readiness

- Backend is complete: parser, DTOs, and service all carry `isStarter` correctly
- Frontend CSV import flow must send `isStarter` on each `MappedPlayerDto` when submitting the confirm request — this is the Phase 12 Plan 02 or 03 work depending on roadmap structure

---
*Phase: 12-csv-starter-sub-detection*
*Completed: 2026-03-24*

## Self-Check: PASSED

All files present and all commits verified:
- CsvParser.java, CsvImportDto.java, CsvImportService.java, CsvParserTest.java — FOUND
- SUMMARY.md — FOUND
- Commits 0cb35e3 (test), c3d71cb (feat), f71df7f (feat) — FOUND
