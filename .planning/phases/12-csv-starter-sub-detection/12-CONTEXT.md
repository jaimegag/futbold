# Phase 12: CSV Starter/Sub Detection - Context

**Gathered:** 2026-03-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Parse the "Starting Lineup" section from SubTime CSV exports and use it to correctly assign `STARTER` vs `SUB` role when writing match squad entries during import. Players listed under the "Starting Lineup" header get role `STARTER`; all other squad members with minutes played get role `SUB`. No new API endpoints, no new tables.

</domain>

<decisions>
## Implementation Decisions

### Fallback Behavior
- **D-01:** If a CSV has no "Starting Lineup" section, all squad members default to `STARTER` — preserves current behavior and avoids regression for older SubTime export formats.

### Preview Visibility
- **D-02:** The import preview table must show a Starter/Sub badge/label per player row. Manager sees the assignment before confirming, not just after import.

### Technical Flow (implementation-decided)
- **D-03:** Add `isStarter` boolean to `CsvParser.PlayerRow` — parser knows which names appear under "Starting Lineup", so it's the right place to tag each row.
- **D-04:** Propagate `isStarter` through `PlayerMapping` (parse response) → `MappedPlayerDto` (confirm request) → `MatchSquad.role` written in `confirm()`.
- **D-05:** CsvParser stays a pure static class with no Spring context (established v1.0 pattern).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### CSV Import — Core Files
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — Pure parser, add `isStarter` to `PlayerRow`, parse "Starting Lineup" section
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — Service: propagate `isStarter` through `matchNames()`, add to `PlayerMapping`; use in `confirm()` when writing `MatchSquad.role`
- `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` — Add `isStarter` to `PlayerMapping` and `MappedPlayerDto`
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` — 8 existing tests; update `PlayerRow` usages and add "Starting Lineup" parsing test

### Match Squad
- `backend/src/main/java/com/futbold/match/MatchSquad.java` — `SquadRole` enum: `STARTER` | `SUB`

### Frontend Import UI
- `frontend/src/features/csvimport/` — ImportDialog, ImportPreviewTable (add Starter/Sub badge per player row)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SquadRole.STARTER` / `SquadRole.SUB` — already defined, just not correctly used on import
- `PlayerMapping` record — add `isStarter` boolean alongside existing `csvName`, `minutesPlayed`, etc.
- `MappedPlayerDto` record — add `isStarter` boolean; `confirm()` reads it when building `MatchSquad`
- Position badges in the frontend (shadcn/ui Badge) — reuse for Starter/Sub label in preview

### Established Patterns
- CsvParser is a pure static class — parse "Starting Lineup" section just like the existing canonical header scan: iterate lines until the section header is found, collect names until blank line
- Zero-minute filter happens in `matchNames()` (service), not in parser — keep this clean boundary

### Bug Location
- `CsvImportService.confirm()` line ~264: `role(SquadRole.STARTER)` hardcoded for all players — this is the line to fix

### Integration Points
- `CsvParser.parse()` → add `List<String> starterCsvNames` to `CsvParseResult` (or `isStarter` on `PlayerRow`)
- `CsvImportService.matchNames()` receives `playerRows` — pass starter names down to set `isStarter` per mapping
- `ImportPreviewTable` (frontend) renders one row per `PlayerMapping` — add a badge column

</code_context>

<specifics>
## Specific Ideas

- Starter/Sub should appear as a small badge in the preview table (consistent with position badges used elsewhere in the UI)
- No specific layout requirement beyond "visible per row" — use shadcn Badge in a new column or inline with the player name

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 12-csv-starter-sub-detection*
*Context gathered: 2026-03-23*
