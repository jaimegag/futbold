---
phase: 59-csv-import-hardening
plan: 01
subsystem: api
tags: [csv-import, error-handling, java, junit5]

# Dependency graph
requires:
  - phase: 43-csv-cleanup-script
    provides: existing CsvParser v3.3 date-parse hardening pattern (guard-then-parse, IllegalArgumentException contract)
provides:
  - CsvParser.parse() throws IllegalArgumentException (never a raw 500) for every score/sub/numeric-cell malformed-input path
  - parseIntOrThrow() private helper centralizing NumberFormatException -> friendly IllegalArgumentException conversion
  - 6 new CsvParserTest failure-case tests covering score/sub/numeric parse failures
affects: [csv-import-service, csv-import-controller]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "guard-then-parse: check structural precondition (marker present? array length sufficient?) and throw IllegalArgumentException BEFORE attempting substring/index/parseInt, then wrap the actual conversion in try/catch for a second layer of safety"
    - "parseIntOrThrow(raw, message) helper: single private static method in CsvParser that wraps Integer.parseInt and converts NumberFormatException into IllegalArgumentException with a caller-supplied friendly message"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/csvimport/CsvParser.java
    - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java

key-decisions:
  - "Single shared parseIntOrThrow(raw, message) helper (not per-site inline try/catch) — keeps all six numeric-cell sites consistent and satisfies the 'no bare Integer.parseInt outside try/catch or helper' acceptance grep with one method"
  - "Score field parsing restructured into explicit scoreMarker guard -> scoreParts.length guard -> parseIntOrThrow, replacing the original double-split ternary — preserves the blank-score-defaults-to-0:0 behavior while closing the ArrayIndexOutOfBoundsException/StringIndexOutOfBoundsException traps"
  - "Message wording follows CONTEXT D-01 anchors verbatim where a test targets the exact fixture (e.g. 'Score field on metadata line is garbled: 'Score: 3:'', 'Minutes value 'abc' for player 'John' is not a number')"

patterns-established:
  - "Every CsvParser malformed-input site: guard array/marker length first (throws immediately, no exception-driven control flow for structural failures), then parseIntOrThrow for numeric conversion (throws IllegalArgumentException, never leaks 'For input string')"

requirements-completed: [IMPT-11, IMPT-12]

# Metrics
duration: 8min
completed: 2026-07-02
---

# Phase 59 Plan 01: CSV Import Hardening Summary

**Closed every remaining raw-500 path in CsvParser (score field, sub `IN` separator, all numeric-cell parseInt sites) behind a guard-then-parse + parseIntOrThrow pattern that mirrors the existing v3.3 date-parse hardening.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-07-02T01:33:00Z
- **Completed:** 2026-07-02T01:40:00Z
- **Tasks:** 2 completed (TDD: RED then GREEN)
- **Files modified:** 2

## Accomplishments
- Score field parse (missing `Score:` marker, missing/garbled `:` separator, non-numeric goals digit) now throws `IllegalArgumentException` with a message naming the field and quoting the raw fragment — never an `ArrayIndexOutOfBoundsException`/`NumberFormatException` leak
- Substitution `" IN "` separator absence guarded with an explicit length check before indexing `inOut[1]`
- All four remaining numeric-cell `parseInt` sites (player minutes, position minutes, sub minute, event minute) route through a new `parseIntOrThrow` helper, converting `NumberFormatException` into a friendly, field-and-value-quoting message
- 6 new `CsvParserTest` failure-case tests added, proven RED against the un-hardened parser, now GREEN
- Full backend suite green (47 tests) — no regression to any existing happy-path or date-guard test

## Task Commits

Each task was committed atomically:

1. **Task 1: Add failing failure-case unit tests to CsvParserTest** - `9f76b12` (test)
2. **Task 2: Harden every parseInt and structural split in CsvParser** - `6264626` (feat)

**Plan metadata:** (this commit) `docs(59-01): complete csv-import-hardening plan`

_TDD plan: RED (Task 1) then GREEN (Task 2), verified explicitly before proceeding — see TDD Gate Compliance below._

## Files Created/Modified
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — guarded score parse, sub `IN` parse guard, `parseIntOrThrow` helper wired into 4 numeric-cell sites
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` — 6 new `*ThrowsIllegalArgument` tests (score marker missing, score colon missing, score trailing colon, non-numeric score digit, missing `IN` separator, non-numeric minutes)

## Decisions Made
- Consolidated all numeric-cell parse sites behind one `parseIntOrThrow(raw, message)` private static helper rather than 4-6 inline try/catch blocks — simpler to audit via `grep 'Integer.parseInt'` (single match, inside the helper's own try block) and keeps the friendly-message contract uniform.
- Score parsing restructured (not just wrapped) to reuse a single `split(":")` call result (`scoreParts`) instead of the original code's double-split pattern — cleaner guard placement, same blank-score-defaults-to-`0:0` behavior preserved for backward compatibility.
- Test 3 (`missingScoreFieldThrowsIllegalArgument`) uses a metadata line with zero `"Score: "` substring rather than relying on a short-line `StringIndexOutOfBoundsException` — this reaches the intended `scoreMarker < 0` guard robustly regardless of what garbage the old unguarded code would have derived from an unrelated substring offset.

## Deviations from Plan

None — plan executed exactly as written. All six required failure-case test scenarios (score marker missing, score colon missing, score trailing colon, non-numeric score digit, missing `IN` separator, non-numeric minutes) were implemented per the `<action>` task 1 checklist, and all six D-03 sites (score marker, score-parts length, score-digit parse, player minutes, position minutes, sub `IN` length, sub minute, event minute) were hardened per task 2's `<behavior>` block.

## TDD Gate Compliance

- RED gate: `test(59-01): add failing score/sub/numeric failure-case tests to CsvParserTest` (`9f76b12`) — verified RED via `mvn -B -Dtest=CsvParserTest test` (6 failures, exactly the 6 new tests, all failing for the predicted reason: 3 via unexpected exception type (`ArrayIndexOutOfBoundsException`), 3 via message assertion leaking `"For input string"`).
- GREEN gate: `feat(59-01): harden every parseInt and structural split in CsvParser` (`6264626`) — verified GREEN via `mvn -B test` (47/47 passing, including all 6 new tests and all pre-existing `CsvParserTest` cases).
- No REFACTOR commit needed — the guard-then-parse restructuring was done directly in the GREEN commit per the exemplar pattern; no separate cleanup pass required.

## Issues Encountered

None. The full backend suite (`mvn -B test`) runs 47 unit tests via Surefire's default `Test*/*Test` pattern; this repo's `*IT.java` Testcontainers integration tests are not bound to a Failsafe execution in `pom.xml` and therefore do not run under `mvn test` — this is a pre-existing repo characteristic unrelated to `CsvParser` (a pure, Spring-free class with no IT surface) and out of scope for this plan's changes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- IMPT-11 and IMPT-12 fully satisfied — every parse site in `CsvParser` now signals bad input exclusively via `IllegalArgumentException`, which `CsvImportService` already maps to HTTP 400 (unchanged contract, confirmed via `git diff --stat` showing zero changes to `CsvImportService.java`)
- Phase 59 (single-plan phase) complete pending milestone-level verification; no blockers for the remaining v3.4 phases (query-key factory centralization, card-image export research, short-URL research)

---
*Phase: 59-csv-import-hardening*
*Completed: 2026-07-02*

## Self-Check: PASSED

- FOUND: backend/src/main/java/com/futbold/csvimport/CsvParser.java
- FOUND: backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
- FOUND: .planning/phases/59-csv-import-hardening/59-01-SUMMARY.md
- FOUND: commit 9f76b12 (test(59-01): add failing score/sub/numeric failure-case tests)
- FOUND: commit 6264626 (feat(59-01): harden every parseInt and structural split in CsvParser)
