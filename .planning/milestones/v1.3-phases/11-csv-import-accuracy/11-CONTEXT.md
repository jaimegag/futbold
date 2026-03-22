# Phase 11: CSV Import Accuracy - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Three targeted fixes to the CSV import pipeline: opponent auto-detection robustness (IMPT-05), zero-minute player exclusion from match squads (IMPT-06), and zero-minute position stat exclusion from database writes (IMPT-07). No new UI flows, no new endpoints — improvements to existing import behavior only.

</domain>

<decisions>
## Implementation Decisions

### Opponent Parsing (IMPT-05)
- Current `split(" , Time:")` approach works on test CSV but is brittle
- Switch to `split(",")[0].trim()` in `CsvParser.parse()` — more robust "first token before comma" rule
- Existing tests still pass (opponent value is unchanged for the test CSV)
- Frontend already calls `setEditableOpponent(data.csvOpponent)` — no frontend changes needed

### Zero-Minute Player Filtering (IMPT-06)
- Players with `minutesPlayed == 0` are **hidden entirely** from the import preview — not shown, not greyed out
- Filtering happens in `CsvImportService.matchNames()` — CsvParser stays a pure parser and returns all rows unchanged
- UNRECOGNIZED players with 0 minutes are also silently dropped (consistent rule — 0 minutes = never relevant)
- Frontend receives a playerMappings list that already excludes 0-minute players

### Zero-Minute Position Stat Filtering (IMPT-07)
- Position stats with `minutes == 0` are **not written** during `CsvImportService.confirm()`
- Filter applied inside the position minutes loop before persisting `PlayerMatchPositionMinute`
- Existing test player "Adrian" has GK=0 and ST=0 — those two position entries will be dropped; Adrian's total minutes (15) is non-zero so he still appears in squad

### Import Log Row Count
- `rowCount` in `ImportLog` reflects the filtered player count (players actually written), not the raw CSV row count
- Consistent with what was committed to DB

### Sub Events
- Sub events referencing 0-minute players are **still written** to `match_events` — sub events are independent of squad membership
- No filtering of subs/goal events based on squad exclusion

### Claude's Discretion
- Whether to update existing CsvParser tests to reflect the opponent parsing change
- Exact loop restructuring in `confirm()` for position minutes filtering

</decisions>

<canonical_refs>
## Canonical References

No external specs — requirements are fully captured in decisions above.

### Active requirements
- `.planning/REQUIREMENTS.md` — IMPT-05, IMPT-06, IMPT-07 acceptance criteria

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `CsvParser.java` (pure static class): opponent extraction is in `parse()` line — `metaLine.split(" , Time:")[0].trim()` → change to `metaLine.split(",")[0].trim()`
- `CsvImportService.matchNames()`: already filters by MATCHED/AMBIGUOUS/UNRECOGNIZED — add `filter(row -> row.minutesPlayed() > 0)` before the stream map
- `CsvImportService.confirm()`: position minutes loop at `for (CsvImportDto.PositionMinute pm : p.positionMinutes())` — add `if (pm.minutes() == 0) continue;`
- `ImportDialog.tsx`: preview table receives `playerMappings` from backend — no changes needed if filtering is done server-side

### Established Patterns
- CsvParser is a pure static class (no Spring) — keep it that way; filtering belongs in the service
- `CsvParserTest.java` uses real CSV file at `uploads/Game1769265579865.csv` — opponent value should remain "Northern Eagles" after parsing change
- Frontend's `setEditableOpponent(data.csvOpponent)` already wires up the pre-fill — backend fix is sufficient

### Integration Points
- `CsvImportController` → `CsvImportService.parse()` → `CsvParser.parse()` → back to controller → frontend preview
- `CsvImportService.confirm()` writes to: `PlayerMatchStat`, `PlayerMatchPositionMinute`, `MatchSquad`, `MatchEvent`, `ImportLog`
- `ImportPreviewTable.tsx` renders `playerMappings` — filtered list from backend produces cleaner table automatically

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches for the filtering implementation.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 11-csv-import-accuracy*
*Context gathered: 2026-03-21*
