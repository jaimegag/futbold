# Phase 31: Mobile Layout Fixes - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Make the four core manager pages — Roster, Tournament detail (match list + standings/bracket), Stats, and Match detail (squad picker + event entry + player stats) — readable and actionable on phone screens. Pure frontend responsive CSS work. No backend changes, no new routes.

</domain>

<decisions>
## Implementation Decisions

### Table Overflow Strategy
- **D-01:** All wide tables use horizontal scroll only (`overflow-x-auto` wrapper). No columns are hidden on mobile. This is the established pattern already used in `AggregateStatsTable`, `LeagueStandingsTable`, `PlayerStatsTable`, and `MatchEventTable`.
- **D-02:** The tournament match list table inside `TournamentDetailPage` is **missing** the `overflow-x-auto` wrapper — add it. This is the primary structural fix for that table (6 columns: Date, Opponent, Score, Result, H/A, Status).
- **D-03:** The player table in `RosterPage` is **missing** the `overflow-x-auto` wrapper — add it. No column hiding; consistent with every other table.

### Match Event Table
- **D-04:** `MatchEventTable` already has `overflow-x-auto`. Keep as-is — scroll-only on mobile. No redesign to stacked cards.

### SquadPicker
- **D-05:** Keep `grid-cols-2` (Starters | Subs) as-is on all screen sizes. No stacking on mobile.

### Claude's Discretion
- Small implicit fixes: padding adjustments (`p-6` → responsive `px-4 py-6 sm:p-6` where tight), Stats page filter dropdown widths (`w-48`, `w-64` may need `w-full sm:w-48` on phones), and any other minor spacing issues on narrow screens.
- Whether `PlayerStatsTable` (match detail, already has overflow-x-auto) needs any additional treatment beyond the existing wrapper.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Files to Fix
- `frontend/src/features/roster/PlayerTable.tsx` — add `overflow-x-auto` wrapper around the table
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — add `overflow-x-auto` wrapper around the match list table (lines ~111–172)
- `frontend/src/features/stats/StatsPage.tsx` — check filter dropdown widths (`w-48`, `w-64`) for narrow screens
- `frontend/src/features/match/MatchEventTable.tsx` — already has overflow-x-auto; verify it's sufficient
- `frontend/src/features/match/PlayerStatsTable.tsx` — already has overflow-x-auto; verify it's sufficient

### Tables Already Handled (verify only)
- `frontend/src/features/stats/AggregateStatsTable.tsx` — has `overflow-x-auto` at line 83
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — has `overflow-x-auto` at line 66

### CLAUDE.md Rules That Apply
- `md` breakpoint (768px) is the established mobile/desktop split from Phase 30 — stay consistent
- No new backend work; no new routes

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `overflow-x-auto` wrapper pattern — already applied in `AggregateStatsTable`, `LeagueStandingsTable`, `PlayerStatsTable`, `MatchEventTable`; replicate for `PlayerTable` and the match list in `TournamentDetailPage`
- `hidden md:block` / `md:hidden` responsive classes — already used in `AppNav.tsx` (Phase 30); use the same breakpoint convention here if needed

### Established Patterns
- All page containers use `p-6 max-w-*xl mx-auto` — Claude may adjust padding to be responsive (`px-4 py-6 sm:p-6`) on pages that feel tight on phones
- Tailwind `md` breakpoint (768px) is the project-wide mobile/desktop boundary

### Integration Points
- Changes are isolated to the four feature directories: `roster/`, `tournament/`, `stats/`, `match/`
- No provider, routing, or API changes required

</code_context>

<specifics>
## Specific Ideas

- The user confirmed: no column hiding on any table — mobile users see all columns via horizontal scroll
- SquadPicker `grid-cols-2` intentionally kept — user OK with side-by-side on phones

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 31-mobile-layout-fixes*
*Context gathered: 2026-04-25*
