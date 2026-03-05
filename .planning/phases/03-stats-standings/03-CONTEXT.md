# Phase 3: Stats & Standings - Context

**Gathered:** 2026-03-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Expose the stats and standings data already captured in the schema. Specifically: per-match player stats entry (minutes played, position minutes) with goals/assists auto-computed from events; a season aggregate stats view; league standings tables; and cup bracket display. No new match entry, no player registration, no filtering by tournament for stats in this phase.

</domain>

<decisions>
## Implementation Decisions

### Stats entry — relationship to events
- Saving match events (goals/assists) automatically populates `player_match_stats`. Backend recomputes goals + assists for each player from the `match_events` table when events are saved.
- Manager manually enters minutes played and position minutes per player (these cannot be derived from events).
- Stats can still be manually overridden after auto-population (STAT-04).
- The `player_match_stats.source` column distinguishes MANUAL edits from event-derived values.

### Stats entry — where it lives
- New "Player Stats" section added to the existing `MatchDetailPage`, below the Events section.
- Shows squad members with editable minutes and position columns inline.
- No separate route needed — all match data stays on one page.

### Stats entry — position minutes UI
- Claude's discretion — leave the exact input mechanism to the planner based on what's practical with the existing component stack.

### Season aggregate stats
- New "Stats" nav link added to `AppNav` alongside Roster / Tournaments / Matches.
- Dedicated `StatsPage` showing a table of all active players with season totals.
- Columns: Player, Apps, Goals, Assists, Minutes.
- All-time totals only — no tournament/season filter in this phase.
- Show only active players by default (consistent with Roster page default).

### League standings
- Standings live inside `TournamentDetailPage` — a new section that renders only when `tournament.format === 'LEAGUE'`.
- Teams derived from unique opponent names in match records — no team registration required.
- Columns: Team, P, W, D, L, GF, GA, GD, Pts — standard football table.
- Sorted by Pts desc, then GD desc.
- Our team's row highlighted (subtle background — e.g., `bg-slate-100` or similar from the existing palette).

### Cup bracket
- Cup bracket rendered inside `TournamentDetailPage` — visible only when `tournament.format === 'CUP'`.
- Round-by-round table sections (not a visual tree bracket). Matches grouped by round label, showing opponent, score, result.
- Manager assigns a round name to each match (e.g. "Quarterfinal", "Semifinal", "Final") — an optional `round` field added to matches. Requires a new Flyway migration (V3).
- Only our team's matches shown — no entry for opponent-vs-opponent legs.

### Claude's Discretion
- Exact position minutes input mechanism in the per-match stats section.
- Specific styling choices (spacing, badge variants, loading states, empty states).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `shadcn/ui` table, badge, button, dialog, select, form, input, label — all available
- `TanStack Table v8` — already used in all feature pages; use for the aggregate stats table
- `useQuery` + `useMutation` + `invalidateQueries` pattern — established in all features
- `use<Feature>Mutations.ts` hook file pattern — follow for stats mutations
- Result badge/class helpers — duplicated in MatchDetailPage and TournamentDetailPage; could be extracted to a shared utility in this phase
- `PlayerAvatar` with `PALETTE[index % PALETTE.length]` — reusable in stats table rows

### Established Patterns
- `features/<feature>/<Feature>Page.tsx` structure — follow for StatsPage
- `z.number()` + `valueAsNumber` on inputs — required per CLAUDE.md for numeric fields
- `open` in `useEffect` deps for Radix Dialog form reset — required per CLAUDE.md
- `ResponseStatusException` from service → GlobalExceptionHandler → JSON
- `@SpringBootTest` + `disabledWithoutDocker=true` for integration tests

### Integration Points
- `MatchDetailPage.tsx` — add Player Stats section below Match Events
- `TournamentDetailPage.tsx` — add Standings section (LEAGUE) and Cup Bracket section (CUP)
- `AppNav.tsx` — add Stats nav link
- `App.tsx` — add `/stats` route
- New `stats/` feature slice on frontend
- New `stats/` package on backend (controllers for aggregate stats, per-match stats CRUD)
- V3 Flyway migration — add `round` column to `matches` table

</code_context>

<specifics>
## Specific Ideas

- No specific references given — open to standard approaches for all components.

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope.

</deferred>

---

*Phase: 03-stats-standings*
*Context gathered: 2026-03-05*
