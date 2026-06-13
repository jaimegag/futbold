---
phase: 43-csv-cleanup
plan: 01
subsystem: infra
tags: [bash, awk, sed, csv, preprocessing, csvimport]

# Dependency graph
requires:
  - phase: none
    provides: n/a
provides:
  - "scripts/csv-cleanup.sh — standalone bash script normalizing Google Sheets CSV exports for CsvParser"
  - "scripts/__tests__/csv-cleanup-dirty.csv — dirty fixture proving all three parser bug fixes"
affects: [csvimport, operations]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Preprocessing script pattern: transform CSV before Java parser rather than modifying parser"
    - "awk trailing-field strip: walk NF backward while field matches /^[[:space:]]*$/, emit blank for all-empty rows"
    - "sed BOM strip: 1s/^\\xEF\\xBB\\xBF// on first line only"
    - "Atomic in-place write: mktemp + mv on success; set -e aborts before mv on pipeline failure"

key-files:
  created:
    - "scripts/csv-cleanup.sh"
    - "scripts/__tests__/csv-cleanup-dirty.csv"
  modified: []

key-decisions:
  - "Bash + awk/sed only — no Python; keeps all scripts in the same language as db-export.sh and db-import.sh"
  - "Split on bare comma (no CSV quoting layer) to match CsvParser's own line.split(',') assumptions"
  - "All-comma rows emit blank line (not omitted) to trigger CsvParser's isBlank() terminator"
  - "Single-file per invocation only; multi-file caller can loop if needed"
  - "--in-place uses mktemp atomic write; set -e protects source on pipeline failure"

patterns-established:
  - "Script section comments: # ── N. Description ──── (em-dash fill, per db-export.sh)"
  - "Argument parsing: while/case loop for --long-flags (getopts is short-flag only)"
  - "File guard: [[ -f FILE ]] || { echo Error; exit 1; } inline form"
  - "Success echo: blank line + summary message matching db-export.sh style"

requirements-completed: [OPS-03, OPS-04, OPS-05]

# Metrics
duration: 18min
completed: 2026-06-12
---

# Phase 43 Plan 01: CSV Cleanup Summary

**Bash preprocessing script stripping UTF-8 BOM and trailing empty comma fields from Google Sheets CSV exports, fixing all three known CsvParser.java failure points without modifying the parser**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-06-12T20:11:00Z
- **Completed:** 2026-06-12T20:29:21Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Created `scripts/csv-cleanup.sh` (74 lines, executable) implementing BOM strip + trailing-field strip pipeline
- All three CsvParser failure points fixed by the same transformation: header detection (last field now trims to "Bench"), blank-line terminator (all-comma rows become blank), and playerOut regex (sub lines end with OUT)
- Default mode writes `<original>_clean.csv` without touching source; `--in-place` uses mktemp+mv for atomic overwrite
- Dirty fixture created with BOM, trailing-comma header, all-comma separator row, and sub line ending in commas — all three bug patterns exercised and confirmed fixed

## Task Commits

Each task was committed atomically:

1. **Task 1: Write csv-cleanup.sh structure + transformation pipeline** - `28ba94b` (feat)
2. **Task 2: Prove the transformation fixes the three parser bugs end-to-end** - `ce9ef56` (test)

## Files Created/Modified

- `scripts/csv-cleanup.sh` - Bash CSV normalization script: BOM strip, trailing-empty-field strip, default and --in-place output modes, fail-fast error handling
- `scripts/__tests__/csv-cleanup-dirty.csv` - Google-Sheets-style dirty test fixture with UTF-8 BOM, trailing commas on header/player/sub rows, and all-comma separator row

## Decisions Made

- Used bare `awk -F','` split (no quoting layer) to match CsvParser's own `line.split(",")` — adding a CSV quoting layer would diverge from the parser's assumptions
- A fully empty row emits a blank line rather than being omitted, preserving line structure and correctly triggering `CsvParser`'s `isBlank()` terminator
- Script accepts exactly one file per invocation; caller loops for multiple files if needed

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `scripts/csv-cleanup.sh` is ready to use: `./scripts/csv-cleanup.sh <google-sheets-export.csv>` produces a `_clean.csv` the existing import endpoint accepts without errors
- The `--in-place` flag atomically rewrites the source for workflows that don't want a separate output file
- No blockers or concerns

---
*Phase: 43-csv-cleanup*
*Completed: 2026-06-12*
