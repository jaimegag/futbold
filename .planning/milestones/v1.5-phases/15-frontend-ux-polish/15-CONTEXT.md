# Phase 15: Frontend UX Polish - Context

**Gathered:** 2026-03-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Three targeted UX micro-fixes to the frontend: select-all on numeric input focus, cup bracket winner visual distinction, and header logo+name as a home link. No backend changes, no new components beyond minor additions to existing ones.

</domain>

<decisions>
## Implementation Decisions

### Cup Bracket Winner Styling (CUP-05)
- **D-01:** Winner team name and score: `font-bold text-foreground`. Loser team name and score: `text-muted-foreground`. Both currently use `font-medium` — this provides clear contrast without adding color.
- **D-02:** Determine winner by comparing `homeScore` vs `awayScore`. Apply only when both scores are present (non-null). If `homeScore === awayScore` (draw) or either score is null, no distinction — both teams display as today.
- **D-03:** The styling applies to both `OUR_MATCH` and `EXTERNAL` match types in `MatchCard`.

### Numeric Input Select-on-Focus (UX-02)
- **D-04:** Fire `e.currentTarget.select()` on focus for ALL `type="number"` inputs app-wide — not limited to inputs containing "0". Consistent behavior regardless of current value.
- **D-05:** Implement as a shared helper exported from `frontend/src/lib/utils.ts`: `export const onFocusSelectAll = (e: React.FocusEvent<HTMLInputElement>) => e.currentTarget.select();`
- **D-06:** Apply to all `type="number"` inputs in: `PlayerForm.tsx` (jersey number), `MatchDetailPage.tsx` (goals for/against), `MatchEventTable.tsx` (minute), `PlayerStatsTable.tsx` (goals, assists, minutes, etc.).

### Header Logo → Home Link (UX-03)
- **D-07:** Wrap the entire logo+name block (the `div` containing `img` and `span`) in a React Router `<Link to="/">`. Single click target for both the logo image and team name text.
- **D-08:** Add `cursor-pointer` class to the link wrapper. No hover color change — avoid clashing with the muted nav palette.
- **D-09:** Use React Router `<Link>` (not `<NavLink>`) — this is a brand nav element, not a route tab that needs active styling.

### Claude's Discretion
- Exact Tailwind class composition for the `<Link>` wrapper (keeping existing flex/gap layout intact)
- Whether to strip the default `<a>` underline with `no-underline` utility (expected yes)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Header & Navigation
- `frontend/src/components/layout/AppNav.tsx` — current header; D-07/D-08/D-09 modify this file

### Cup Bracket
- `frontend/src/features/tournament/CupBracketSection.tsx` — `MatchCard` component; D-01/D-02/D-03 modify this file
- `frontend/src/types/tournament.ts` — `BracketMatch` type; check `homeScore`, `awayScore` field types

### Numeric Inputs
- `frontend/src/lib/utils.ts` — add `onFocusSelectAll` helper here (D-05)
- `frontend/src/features/roster/PlayerForm.tsx` — jersey number input (D-06)
- `frontend/src/features/match/MatchDetailPage.tsx` — goals for/against inputs (D-06)
- `frontend/src/features/match/MatchEventTable.tsx` — minute input (D-06)
- `frontend/src/features/match/PlayerStatsTable.tsx` — goals, assists, minutes inputs (D-06)

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AppNav.tsx` already imports `NavLink` from react-router-dom; `Link` needs to be added to the import
- `utils.ts` already exists at `frontend/src/lib/utils.ts` — add `onFocusSelectAll` export there
- `MatchCard` in `CupBracketSection.tsx` has access to `match.homeScore` and `match.awayScore` directly

### Established Patterns
- All number inputs use `type="number"` with `valueAsNumber` (project convention per CLAUDE.md)
- shadcn/ui new-york slate base — `text-muted-foreground` is the standard "de-emphasized" class used throughout
- React Router v6 `<Link>` is already used elsewhere in the app (e.g., `Link` in CupBracketSection for match view)

### Integration Points
- `MatchCard` is a local function inside `CupBracketSection.tsx` — winner logic added inline within that component
- No new files needed; all 3 changes are modifications to existing files

</code_context>

<specifics>
## Specific Ideas

No specific UI references — standard shadcn/ui slate styling throughout.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 15-frontend-ux-polish*
*Context gathered: 2026-03-25*
