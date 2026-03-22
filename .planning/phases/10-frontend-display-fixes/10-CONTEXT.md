# Phase 10: Frontend Display Fixes - Context

**Gathered:** 2026-03-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix four specific display bugs across the frontend: a mislabelled positions field in the player form, team name showing "Us" instead of the configured team name in the cup bracket, team name sourced incorrectly in league standings, and wrong tab order + default in the stats page. No new features, no new components — targeted text/value corrections only.

</domain>

<decisions>
## Implementation Decisions

### ROST-06: Positions label
- Change `<FormLabel>Positions</FormLabel>` → `<FormLabel>Main positions</FormLabel>` in `PlayerForm.tsx`
- One-line change, no other modifications needed

### CUP-01: Cup bracket team name
- Replace `'Us'` literal with `import.meta.env.VITE_TEAM_NAME ?? 'My Team'` in `CupBracketSection.tsx`
- Match the exact pattern used in `AppNav.tsx` and `PlayerViewHeader.tsx` (same env var, same fallback)

### STND-01: League standings team name
- Our team row should display `import.meta.env.VITE_TEAM_NAME ?? 'My Team'` instead of whatever `row.teamName` contains
- Drop the `(us)` annotation — the `bg-muted/50` row highlight already identifies our row visually; the name alone is sufficient
- Apply pattern: read env var at module level (same as AppNav.tsx), use it when `row.isOurTeam` is true

### STAT-09: Stats tab order and default
- Reorder tabs from `[all-time, by-season, by-tournament]` to `[by-tournament, by-season, all-time]`
- Change default tab from `'all-time'` to `'by-tournament'` — since Tournament is now first and is the most contextually relevant view
- Labels stay the same: "By Tournament", "By Season", "All Time"

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Team name pattern
- `frontend/src/components/layout/AppNav.tsx` — canonical pattern for reading `VITE_TEAM_NAME` (`const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team'`) — replicate exactly

### Files to fix
- `frontend/src/features/roster/PlayerForm.tsx` — ROST-06: positions label
- `frontend/src/features/tournament/CupBracketSection.tsx` — CUP-01: team name in bracket rows
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — STND-01: team name in standings our-team row
- `frontend/src/features/stats/StatsPage.tsx` — STAT-09: tab order and default

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `import.meta.env.VITE_TEAM_NAME ?? 'My Team'` pattern: already established in AppNav.tsx and PlayerViewHeader.tsx — copy verbatim, don't invent a new approach
- `bg-muted/50` class on our team row in LeagueStandingsTable.tsx: this is the visual differentiator that makes the `(us)` annotation redundant

### Established Patterns
- Env var reads at module level (not inside the component): `const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team'` at top of file
- Stats tab state: `const [tab, setTab] = useState<Tab>('all-time')` in StatsPage.tsx — change initial value to `'by-tournament'`

### Integration Points
- LeagueStandingsTable receives rows with `isOurTeam: boolean` and `teamName: string` from the backend. The fix reads from env var when `isOurTeam` is true, ignoring `row.teamName` for that row
- CupBracketSection: `MatchRow` component at top of file contains the `'Us'` literal (lines ~14-15)

</code_context>

<specifics>
## Specific Ideas

No specific requirements — straightforward bug fixes with clear target values above.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 10-frontend-display-fixes*
*Context gathered: 2026-03-22*
