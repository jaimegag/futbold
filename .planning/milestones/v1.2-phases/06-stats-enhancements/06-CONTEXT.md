# Phase 6: Stats Enhancements - Context

**Gathered:** 2026-03-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Polish the stats experience and tournament data model: add computed columns (Min/Game, % Min), add a position breakdown table with per-player gradient coloring, rename "Apps" → "Games" throughout, add team branding to the manager nav bar, widen the match breakdown modal, and add game_duration to tournaments.

Requirements in scope: NAV-01, STAT-05, STAT-06, STAT-07, STAT-08, TOUR-04, UX-01.

</domain>

<decisions>
## Implementation Decisions

### Position breakdown table (STAT-07)
- **Layout:** Cross-table — rows = players, columns = positions that have data
- **Columns:** Dynamic — only positions that appear in the current dataset become columns (no GK column if no GK minutes in the filtered data)
- **Heading:** "Position Breakdown" section heading, placed directly below the main stats table on the same page
- **Gradient coloring:** Per-player row gradient — each player's cells use red background fill at varying opacity (low % = faint red, high % = saturated red), proportional to their own % values (not compared across players)
- **Empty cells:** Show `0%` with no background color when a player has no minutes at a given position

### Nav branding (NAV-01)
- Team logo + team name replace the hardcoded "Futbold" text in AppNav entirely
- Source: `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` env vars (same as player view header)
- Logo size: medium, ~40–48px height
- If `VITE_TEAM_LOGO_URL` is not set: show team name only, no image
- If `VITE_TEAM_NAME` is also not set: fall back to "Futbold"

### Game duration field (TOUR-04)
- `game_duration` (integer, minutes) added to `tournaments` table via new Flyway migration
- Field is **required** on both the tournament create form and edit form
- Validation: min 1, max 120, integer only
- Migration default: N/A — user will delete all existing tournament data before this phase runs (start clean)
- `game_duration` is used to calculate % Min (STAT-06); not displayed elsewhere in the UI

### Stats table columns (STAT-05, STAT-06, STAT-08)
- Column order: `Player | Games | Goals | Assists | Minutes | Min/Game | % Min`
- "Apps" renamed to "Games" across Stats view and Player view (STAT-08)
- `Min/Game` = total minutes ÷ games played; shown in All Time, By Season, and By Tournament tabs
- `% Min` = (total minutes ÷ (games played × tournament.game_duration)) × 100; shown **only** in the By Tournament tab (hides in All Time and By Season tabs since game_duration context is not available)

### Match breakdown modal (UX-01)
- `PlayerMatchBreakdownDialog` widened from `max-w-2xl` to `max-w-4xl`
- Date column must be wide enough that dates never wrap to a second line

### Claude's Discretion
- Exact Tailwind red opacity values for the gradient (e.g. `bg-red-500/10` → `bg-red-500/70`)
- Min/Game number formatting (e.g. 1 decimal place: 72.5)
- % Min number formatting (e.g. 87% rounded integer vs 87.3%)
- Date column min-width implementation in the dialog table

</decisions>

<specifics>
## Specific Ideas

- User plans to delete all existing tournament and match data before this phase runs — Flyway migration for `game_duration` does NOT need a retroactive default for existing rows (clean slate)
- The position breakdown gradient is within each player's own row: "it has to be within each player's row since the % are also within each player row"
- Logo in nav should be ~40–48px — more prominent than a small icon

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AggregateStatsTable` (frontend/src/features/stats/AggregateStatsTable.tsx): TanStack Table with sorting — new columns (Min/Game, % Min) added as new columnHelper.accessor entries; header rename "Apps" → "Games" is a one-line change
- `PlayerMatchBreakdownDialog` (frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx): Currently `max-w-2xl` on DialogContent — change to `max-w-4xl`
- `AppNav` (frontend/src/components/layout/AppNav.tsx): Hardcodes `<span className="font-bold text-lg mr-4">Futbold</span>` — replace with logo + team name from `import.meta.env.VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL`
- `PlayerViewHeader` (frontend/src/features/player-view/PlayerViewHeader.tsx): Already reads VITE_TEAM_NAME and VITE_TEAM_LOGO_URL — reference for the pattern
- `Tournament` entity (backend/src/main/java/com/futbold/tournament/Tournament.java): Missing `game_duration` column — add `@Column(name = "game_duration") private Integer gameDuration`
- `TournamentDto` (backend/src/main/java/com/futbold/tournament/TournamentDto.java): Add `gameDuration` to `TournamentResponse`, `CreateTournamentRequest`, `UpdateTournamentRequest`

### Established Patterns
- Stats API: `statsApi.getAggregateStats(params?)` returns `AggregateStat[]` — backend needs to add `minPerGame` and `pctMinutes` (nullable) fields to `AggregateStat` response
- TanStack Table column definition via `createColumnHelper<AggregateStat>()` — new columns follow the same pattern
- `StatsPage.tsx` already tracks `selectedTournamentId` — pass it to decide whether to show `% Min` column
- Position breakdown data already exists: `PlayerMatchBreakdownDialog` aggregates `positionMinutes` from match breakdown rows — the same data aggregated per player (not per match) powers STAT-07

### Integration Points
- `GET /api/stats` backend endpoint: needs to compute and return `minPerGame` and `pctMinutes` (when `tournamentId` is provided and tournament has `gameDuration`)
- `GET /api/tournaments` + tournament create/edit forms: add `gameDuration` field
- Position breakdown table needs a new backend endpoint or extension of the existing aggregate stats response to include per-player position minutes totals
- `StatsPage.tsx`: render position breakdown table below `AggregateStatsTable`, using the filtered dataset (season/tournament-aware)

</code_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 06-stats-enhancements*
*Context gathered: 2026-03-14*
