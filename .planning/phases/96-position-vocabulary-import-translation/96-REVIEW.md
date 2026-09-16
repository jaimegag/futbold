---
phase: 96-position-vocabulary-import-translation
reviewed: 2026-09-16T00:00:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - backend/src/test/resources/csvimport/test-game-9v9.csv
  - backend/src/test/resources/csvimport/test-game.csv
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
findings:
  critical: 0
  warning: 1
  info: 0
  total: 1
status: issues_found
---

# Phase 96: Code Review Report

**Reviewed:** 2026-09-16T00:00:00Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Reviewed the two changes in this phase: (1) the 14→16 code position vocabulary expansion adding
`LCM`/`RCM`, and (2) the `LF`/`RF` → `LCM`/`RCM` CSV-import translation applied at the
`matchNames` preview-DTO build site.

**Vocabulary consistency — verified clean.** `Position.java`'s `EXPECTED` list in `PositionTest.java`
and `frontend/src/types/player.ts`'s `POSITIONS` array (asserted against an identical `EXPECTED` in
`position.test.ts`) are byte-for-byte, element-for-element identical, including the interleaved
`LCM`/`CAM`/`RCM` ordering. The three derived frontend maps in `PositionBadge.tsx` and
`PositionBreakdownTable.tsx` (`POSITION_GROUP`, `PITCH`, `COLUMN_RANK`) each carry exactly 16
distinct keys with no omissions, no duplicates, and no rank collisions — `COLUMN_RANK` correctly
flanks `CAM` (rank 10) with `LCM` (9) and `RCM` (11), matching the `PITCH` coordinates
(`LCM [32,31]`, `RCM [68,31]`) and the phase's stated design intent.

**Translation logic — verified correct, unbypassable.** `POSITION_CODE_TRANSLATION` is a two-entry
`Map.of("LF","LCM","RF","RCM")` applied via `getOrDefault` at the single `CsvImportDto.PositionMinute`
construction site inside `matchNames`; no other code path constructs that record, so the translation
cannot be bypassed by a different route reaching the same DTO. Traced all `CsvImportServiceTest`
fixture-backed assertions (both the inline synthetic 9v9 CSV and the real `test-game-9v9.csv`
fixture) column-by-column against the header row and confirmed every expected minute value is
correct — no off-by-one or mis-keyed assertions. Also re-traced every `CsvParserTest` assertion
against the refreshed `test-game.csv` (metadata, position list, per-player position-minutes,
starting lineup membership, sub/swap line counts, goal/assist/own-goal extraction) and found all of
them correct against the fixture as committed.

One issue found: a newly-added test comment misdescribes the very fixture it documents.

## Warnings

### WR-01: Stale comment cites a player name that does not exist in the committed fixture

**File:** `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java:211-217`
**Issue:** The new test `parse_9v9Fixture_pinsPd01NoSpaceSpellingPreservedAsRawSubstitutionName`
carries a comment describing the PD-01 no-space-spelling quirk as occurring on a player named
`"Jasper.S"` / `"Jasper. S"`:

```java
// PD-01: the real 9v9 export spells one player without a space after the initial's
// period on exactly one `Subs` line ("Jasper.S"), while every other occurrence of that
// player carries the space ("Jasper. S"). The fixture preserves this deliberately rather
// than normalizing it (see 96-02-PLAN.md PD-01), ...
```

`"Jasper.S"`/`"Jasper. S"` is the player name from the operator's real, un-anonymized 9v9 export
(see `96-CONTEXT.md:131-135`, `96-DISCUSSION-LOG.md:152`) — but the committed, anonymized
`test-game-9v9.csv` fixture renamed that player to **`"Fabian. S"`** (canonical spelling) /
**`"Fabian.S"`** (the deliberate no-space spelling, `test-game-9v9.csv:59`). No player named
"Jasper" of any spelling appears anywhere in the committed fixture. The assertion immediately below
the comment correctly targets `"Fabian.S"`, so the test itself passes — only the comment is wrong.
As committed, the comment is internally inconsistent with its own assertion and with the fixture it
claims to describe: a future maintainer grepping the fixture for "Jasper" to understand or extend
the PD-01 case will find nothing, and the comment's own words contradict the string literal three
lines below it.

**Fix:** Repoint the comment to the actual anonymized name, e.g.:

```java
// PD-01: the real 9v9 export spells one player without a space after the initial's
// period on exactly one `Subs` line ("Fabian.S"), while every other occurrence of that
// player carries the space ("Fabian. S"). The fixture preserves this deliberately rather
// than normalizing it (see 96-02-PLAN.md PD-01), ...
```

---

_Reviewed: 2026-09-16T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
