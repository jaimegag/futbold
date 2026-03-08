# Phase 3: Stats & Standings - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Expose player performance data and tournament outcomes. Specifically: per-match stats entry (minutes, positions) with goals/assists auto-computed from events; a season aggregate stats view with filtering; league standings with optional manual opponent data; and cup bracket display with external match entry. The data tables (player_match_stats, player_match_position_minutes, match_events) already exist — this phase builds the entry and display UIs, plus any migrations needed for new fields (round name, external matches, team standings).

</domain>

<decisions>
## Implementation Decisions

### Stats entry — relationship to events
- Saving match events automatically recomputes goals and assists per player in `player_match_stats`. Events are the authoritative source for goals and assists.
- Manager manually enters minutes played and position minutes — these cannot be derived from events.
- Stats are only editable for COMPLETED matches. Scheduled/Cancelled matches show a read-only empty state in the stats section.
- Stats row lifecycle is tied to squad membership: a stats row exists for every squad member. To remove a player's stats, remove them from the squad.

### Stats entry — UI placement and layout
- New "Player Stats" section added to `MatchDetailPage`, below the existing Events section.
- Shows all squad members with columns: Player name, Goals (auto, read-only), Assists (auto, read-only), Minutes Played (editable), Position Minutes (editable inline).
- Position minutes entry: inline position chips with a minute input per position. Manager can enter any position ad hoc per match, regardless of the player's registered positions in their profile (not restricted to player_positions).
- Single "Save stats" button for the whole section (same pattern as MatchEventTable).

### Stats editing — STAT-04
- Manager can manually override any auto-populated goal or assist value. The `source` column in `player_match_stats` is set to `MANUAL` when a value is overridden.
- Re-saving events does NOT overwrite MANUAL-sourced values. Manual overrides are preserved unless explicitly reset.
- Overridden cells have a subtle visual indicator (small icon or asterisk) to distinguish them from event-derived values.
- A "Reset to events" action per cell (next to the override indicator) re-derives the value from events and clears the MANUAL flag.
- Editing only available from `MatchDetailPage`. The aggregate Stats page is read-only.

### Aggregate stats page
- New "Stats" nav link added to `AppNav` alongside Roster / Tournaments / Matches.
- Dedicated `StatsPage` — TanStack Table showing all players (active and inactive) with season totals.
- Columns: Player, Apps, Goals, Assists, Minutes.
- Filter UI: three tabs — "All Time" | "By Season" | "By Tournament".
  - All Time: sum across all matches.
  - By Season: filter by `tournament.season` string (e.g. "2024-25"). Season selector shows unique season values found in the database.
  - By Tournament: filter by a specific tournament. Tournament selector shows all tournaments.
- Clicking a player row opens a dialog showing their per-match stat breakdown (match, date, opponent, goals, assists, minutes). Dialog is read-only.

### League standings — TOUR-02
- Standings section renders inside `TournamentDetailPage` only when `tournament.format === 'LEAGUE'`.
- **Default view:** One row — our team — auto-computed from our match results (P/W/D/L/GF/GA/GD/Pts).
- **Optional:** Manager can add other league teams and enter their full-season standing values manually (P, W, D, L, GF, GA). These are full totals — no merging with our head-to-head results.
- Other team rows are inline-editable directly in the standings table. Our team row stays read-only.
- Sort: Pts desc → GD desc → GF desc (standard football table). Position number shown in first column.
- Our team's row highlighted with a subtle background colour.

### Cup bracket — TOUR-03
- Bracket section renders inside `TournamentDetailPage` only when `tournament.format === 'CUP'`.
- Display: round-by-round sections (not a visual tree). Matches grouped by round label.
- Round name: an optional `round` field on match records (e.g. "Group Stage", "Quarterfinal", "Semifinal", "Final"). Requires a new Flyway migration to add the column to `matches`.
- Our regular matches (with a round label) appear in the bracket grouped by round.
- **External matches:** Manager can add "external" bracket matches (not involving our team — e.g. other QF legs). Entry form: home team name, away team name, score, round. Entered directly within the bracket section of TournamentDetailPage (not through the main match creation flow). Requires schema support for external match records.
- Group stage: our regular matches with round = "Group Stage". External group stage results can also be entered.
- Our team's matches are visually highlighted within each round.

### Claude's Discretion
- Exact position minutes chip/input component design.
- Specific badge variants, spacing, and loading/empty states throughout.
- Schema design for external match storage (separate table vs flag on matches table).
- Schema design for manual team standings storage.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `TanStack Table v8` — used in all three existing feature pages; use for StatsPage aggregate table
- `shadcn/ui` table, badge, button, dialog, select, form, input, label — all available
- `useQuery` + `useMutation` + `invalidateQueries` pattern — established across all features
- `use<Feature>Mutations.ts` hook file pattern — follow for stats mutations
- `PlayerAvatar` with `PALETTE[index % PALETTE.length]` — reusable in stats table rows
- Result badge/class helpers — duplicated in MatchDetailPage and TournamentDetailPage; good candidate to extract to a shared utility in this phase

### Established Patterns
- `features/<feature>/<Feature>Page.tsx` structure — follow for StatsPage
- `z.number()` + `valueAsNumber` on numeric inputs — required per CLAUDE.md
- `open` in `useEffect` deps for Radix Dialog form reset — required per CLAUDE.md
- `ResponseStatusException` from service → GlobalExceptionHandler → JSON
- `@SpringBootTest` + `disabledWithoutDocker=true` for integration tests
- Canonical CRUD: Entity → Repository → Service → Controller

### Integration Points
- `MatchDetailPage.tsx` — add Player Stats section below Events
- `TournamentDetailPage.tsx` — add Standings section (LEAGUE) and Bracket section (CUP)
- `AppNav.tsx` — add Stats nav link
- `App.tsx` — add `/stats` route
- New `frontend/src/features/stats/` feature slice
- New `backend/.../stats/` package (aggregate stats endpoints, per-match stats CRUD)
- V3 Flyway migration — `round` column on `matches`, external match table, team standings table

</code_context>

<specifics>
## Specific Ideas

- No specific UI references given — open to standard approaches for all components.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 03-stats-standings*
*Context gathered: 2026-03-05*
