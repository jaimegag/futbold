# Phase 4: CSV Import Pipeline - Context

**Gathered:** 2026-03-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Upload a SubTime CSV file → parse → preview mapped player stats + name mapping → confirm → stats and events land on a match. Re-importing warns about manually edited stats and requires explicit confirmation. Does not include cards (entered manually), search/filtering of imports, or bulk multi-match imports.

</domain>

<decisions>
## Implementation Decisions

### Import Entry Point
- Dedicated **Import page in nav** (new nav item, separate from match management)
- Upload dialog asks: **create new match** or **attach to existing match**
- "Create new": requires tournament selector dropdown in dialog; CSV metadata (opponent name, date, score) **pre-filled and editable**
- "Attach to existing": dropdown list of existing matches
- Score conflict on attach: **warn manager and let them decide** — "CSV score is 7:11 but match has 5:9. Keep existing or update?"

### Data Scope — What Gets Imported
- **Stats block** (canonical block: header starts with `Name` no leading spaces, ends with `Bench`): time played + position minutes per player → `player_match_stats`, `player_match_position_minutes`
- **Goals + Assists** from Events section → `match_events` (GOAL event type)
- **Substitutions** from Subs section → `match_events` (SUB event type, with minute)
- **Opponent goals** (Opp Goal) → `match_events` (OPP_GOAL event type)
- **Swaps** (position rotations): ignored — position minutes already capture the result
- **Cards**: out of scope for import; manager enters manually if needed
- Line 1 of CSV (team name): ignored
- Lines 3–15 verbose block: ignored (redundant with canonical stats block)

### Positions
- Positions vary per game (5-a-side, 7-a-side, 9-a-side, 10-a-side) — parsed dynamically from the canonical stats block header, not hardcoded

### Preview Screen
- Shows every CSV player → matched roster name (full name once resolved)
- Unmatched/unresolved names surfaced for manual mapping
- Manager must resolve ambiguous names before confirming
- Players with 0 minutes are included and shown (manager decides whether to map or skip them)
- **Unrecognized players** (not on roster and not resolved): warn before proceeding; once confirmed, import proceeds with matched players only — unrecognized are skipped

### Name Matching
- **Auto-match by first name**: strip punctuation, take first token ("Jasper. S" → "Jasper"), then match to roster player with that first name
- If exactly one match: auto-matched, shown for review
- If **ambiguous** (two roster players share a first name): flagged as unresolved, requires manager to pick from dropdown — blocks import until resolved
- All auto-matches are shown in the mapping UI so manager can correct any

### Re-import Detection & Conflict
- Detection: track `source` field on stat rows (`CSV` vs `MANUAL`) — re-import detected when CSV-sourced stats already exist for the match
- **Warning**: lists which players have manually edited stats — "3 players have manually edited stats: Archie, Caspian, Otto. Importing will overwrite these."
- **Re-import strategy**: full replace — CSV is source of truth. Wipes existing CSV-sourced stats and events, replaces with new CSV data
- **Preserve manual events**: events entered manually (e.g., cards) are NOT wiped — only CSV-sourced events are replaced

### Claude's Discretion
- Exact visual design of the import preview (table layout, column order)
- Error state handling (malformed CSV, network errors)
- Backend parsing library choice for CSV
- Flyway migration strategy for the `source` column addition

</decisions>

<specifics>
## Specific Ideas

- CSV sample file available at `backend/uploads/Game1769265579865.csv` — use this for parsing tests and to validate the canonical stats block detection logic
- The canonical stats block is identified by: header row where first column is `Name` (no leading spaces/tabs) and last column is `Bench`
- Score format in CSV: `our_goals:opponent_goals` (e.g., `Score: 7:11`)
- Substitution format: `MM:SS, Sub: PlayerName IN PlayerName OUT`
- Goal format: `MM:SS, Goal, PlayerName, [Assist: PlayerName],`
- Opponent goal format: `MM:SS, Opp Goal, , ,`

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MultipartFile` + `@RequestParam("file")` pattern (PlayerController.uploadPhoto): same pattern for CSV upload endpoint
- `FormData` + `fetch` file upload pattern (frontend/src/api/players.ts): reuse for CSV upload API call
- `PlayerMatchStat`, `PlayerMatchPositionMinute` entities: direct write targets for import
- `MatchEvent` entity: write target for goals, subs, opp goals
- `shadcn/ui Dialog`: for the upload + mapping UI
- `TanStack Table`: for the preview/mapping table

### Established Patterns
- Feature slice: new `import/` feature directory in frontend (`frontend/src/features/import/`)
- New backend package: `com.futbold.import` (or `csvimport`) following per-feature slice pattern
- API pattern: `handleResponse<T>` helper in each `api/*.ts` file — create `frontend/src/api/imports.ts`
- `useMutation` + `invalidateQueries` on success
- `z.number()` + `valueAsNumber` for numeric inputs; `open` in useEffect deps for Dialog reset

### Integration Points
- New nav item in `AppNav` (alongside Roster, Tournaments, Matches, Stats)
- New route `/import` in `App.tsx`
- Backend: new controller `ImportController` under `/api/import`
- Stats and match_events tables already have readers in StatsController and MatchController — import writes to same tables

</code_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 04-csv-import-pipeline*
*Context gathered: 2026-03-07*
