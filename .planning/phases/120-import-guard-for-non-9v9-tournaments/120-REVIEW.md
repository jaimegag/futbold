---
phase: 120-import-guard-for-non-9v9-tournaments
reviewed: 2026-10-15T12:52:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 120: Code Review Report

**Reviewed:** 2026-10-15T12:52:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Scope: `git diff c25fc080 -- backend`. That covers the new `reject9v9ColumnsInA7v7Tournament` check
and its call in `confirm`, plus the test changes in `CsvImportServiceTest`.

The check does what D-120-01..06 require:
- It fires only when the effective squad size is 7, so a NULL size counts as 7 through the existing
  `effectiveSquadSize` call.
- It runs after `resolveFormation` and before the first `matchRepository.save`, the attach-mode
  wipe and any stat write, in both create and attach mode.
- Its message matches D-120-06 exactly.
- It cannot overlap with `rejectColumnsOfTheOtherFormation`, because their squad-size gates are
  mutually exclusive.

I checked the fixture-based test's claim that "Caspian's RF 15 comes before Silas's LF 26" against
`test-game-9v9-1323.csv`, and it holds. `mvn -B test -Dtest=CsvImportServiceTest` is green. No IT
exercises the CSV import confirm path, so `verify` adds nothing here.

Locked decisions were not reported as defects: 11v11 stays unguarded (D-120-03), and there is no
dedicated NULL test (D-120-04).

Three findings remain. The real one is that the guard's skip predicate does not match the
translator's. The other two are a message nuance and a coverage note.

## Warnings

### WR-01: Guard skips `minutes <= 0`, but translation only skips `== 0`, so a negative LF/RF cell gets past the guard and is stored as LCM/RCM

**File:** `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:305` (guard), `:191` (translator skip), Javadoc `:291-300`

**Issue:** The guard tests `pm.minutes() > 0`. `translatePositionMinutes` skips only
`pm.minutes() == 0`. Nothing stops a negative value from reaching it: `CsvParser.parseIntOrThrow`
(`CsvParser.java:341-346`) is a bare `Integer.parseInt` and accepts `"-5"`.

So a 9v9 CSV with a hand-edited `-5` in its LF column, confirmed into a 7v7 tournament, is not
refused. It is saved as `LCM -5`, which is the same wrong-role translation the phase exists to stop.

This also makes two Javadoc claims false:
- "Zero-minute entries are skipped, as translatePositionMinutes skips them" (`:293-294`). The two
  predicates are not the same.
- "The translator's 7v7 LF/RF cells (D-96-04) are now reached only by PositionLabelTranslatorTest"
  (`:299-300`). Negative minutes still reach them from production.

The same `> 0` vs `== 0` mismatch already exists in Phase 117's `rejectColumnsOfTheOtherFormation`
(`:281`). The odds are low: SubTime never exports negative minutes, so it takes a hand-edited cell.
The fix is one operator, and it makes the stated invariant true.

**Fix:** use the translator's exact skip predicate, so "skipped by the guard" and "skipped by
translation" are the same set:
```java
if (pm.minutes() != 0 && COLUMNS_ONLY_A_9V9_EXPORT_HAS.contains(pm.position())) {
```
Apply the same change at `:281` to keep the two checks parallel. Do not add a new test for it,
per the CLAUDE.md calibration. Rejecting negative minutes in general belongs in the parser and is
out of this phase's scope.

## Info

### IN-01: The refusal message's remedy ("pick a 9v9 tournament") does not fit attach mode

**File:** `backend/src/main/java/com/futbold/csvimport/CsvImportService.java:309`

**Issue:** In attach mode the operator picks an existing match, not a tournament; the tournament is
`existing.getTournament()` (`:338`). For a 9v9 CSV attached to a match in a 7v7 tournament, the real
remedy is "attach to a match in a 9v9 tournament" (or fix the match's tournament). The text is
D-120-06's locked wording, and D-120-05 put attach mode in scope without changing that wording, so
this may simply have been missed.

**Fix:** a prose-only change if the operator wants it, for example
`"... but the match's tournament is 7v7 — import it into a 9v9 tournament's match instead."`, with
the matching update to `reasonFor9v9ColumnIn7v7` in the test. Otherwise leave it as decided.

### IN-02: Confirm-level coverage that a NULL squad size translates as 7 was removed rather than kept with a payload that has no LF/RF

**File:** `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java:447-456`, `:722-732`

**Issue:** Before this phase, the `null` rows in `formatMatrix` and `formationMatrix` were the only
confirm-level tests showing that `confirm` routes `tournament.getSquadSize() == null` through
`effectiveSquadSize` (D-116-07). Those rows were deleted because their payloads contain LF/RF. What
remains is only the unit-level `PositionLabelTranslatorTest.effectiveSquadSize_treatsNullAsSevenAndPassesOthersThrough`.
D-120-04 says not to add a new NULL test. It does not ask for the existing Phase 116 coverage to be
removed. Low impact, since NULL is unreachable outside hand-written SQL.

**Fix (optional):** add `null` to the existing
`confirm_attachMode_translatesByTheAttachedMatchTournament` source (its LB/RB/CM payload has no
LF/RF), or turn the deleted `formatMatrix` null row into the IMPT-20 7v7 header. Either way it is a
change to an existing row, not a new test.

---

_Reviewed: 2026-10-15T12:52:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
