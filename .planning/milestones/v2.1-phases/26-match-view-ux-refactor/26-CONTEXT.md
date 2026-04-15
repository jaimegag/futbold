# Phase 26: Match View UX Refactor — Context

**Gathered:** 2026-04-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Consolidate match editing into a single, predictable model by adding an "Edit match" button to MatchDetailPage, removing the Edit button from the MatchesPage list row actions, and consolidating the separate Score and Status sections on MatchDetailPage into one Result section. No backend changes. No new API endpoints.

</domain>

<decisions>
## Implementation Decisions

### Editing Model

- **D-01:** Add an "Edit match ✎" button to the MatchDetailPage header. This button opens the existing `MatchForm` dialog (reused, no duplication). Basic match fields (opponent, date, venue, home/away, round) are edited from MatchDetailPage via this button.
- **D-02:** Remove the Edit button from MatchesPage row actions (`MatchTable`). The canonical edit entry point is the detail page. Managers navigate to the detail page to edit.
- **D-03:** Tournament field stays **locked (disabled)** on edit — same as today. No change needed.

### Score & Status Location

- **D-04:** Score and status keep their **inline forms on MatchDetailPage**. They are operational fields (updated after the game) where quick inline access makes sense. The "Edit match" dialog handles metadata only (opponent, date, venue, home/away, round).

### MatchDetailPage Layout

- **D-05:** Consolidate the separate "Score & Result" and "Status" sections into a single **"Result" section**. This merges the score form, result badge, and status select/button into one coherent block.
- **D-06:** Add "Edit match ✎" button to the page header area (alongside or below the match title/date).

### Claude's Discretion

- Exact visual placement of the "Edit match" button (header row, below title, or as an icon button next to the match name)
- Whether the consolidated Result section shows score first or status first
- Whether the "Update status" button merges with "Save score" into a single save action or stays separate

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Files being modified
- `frontend/src/features/match/MatchDetailPage.tsx` — add Edit button, consolidate Result section
- `frontend/src/features/match/MatchesPage.tsx` — remove Edit from row actions (or pass no-op)
- `frontend/src/features/match/MatchTable.tsx` — remove Edit column/button
- `frontend/src/features/match/MatchForm.tsx` — reused as-is (no changes needed)

### Types and mutations
- `frontend/src/types/match.ts` — Match type (tournamentId is non-optional number)
- `frontend/src/features/match/useMatchMutations.ts` — useUpdateScore, useUpdateStatus, useUpdateMatch

### Established patterns
- `CLAUDE.md` — Dialog reset: `open` in useEffect deps; `z.number()` + `valueAsNumber` for numeric inputs
- `frontend/src/lib/utils.ts` — `onFocusSelectAll` used on score inputs

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MatchForm` dialog — already handles create + edit; accepts `open`, `onClose`, `editingMatch` props; reuse without modification
- `useUpdateScore`, `useUpdateStatus` — existing hooks already on MatchDetailPage; keep as-is
- Score form with RHF + Zod already correct (`z.number()` + `valueAsNumber`, `onFocusSelectAll`)

### Established Patterns
- Edit entry point pattern: `MatchesPage` holds `editingMatch` state + `formOpen` state, passes to `MatchForm` — same pattern moves to `MatchDetailPage`
- shadcn Dialog already imported in MatchForm; MatchDetailPage would need to manage `formOpen` state locally

### Integration Points
- `MatchDetailPage` needs to read its own `match` object to pass as `editingMatch` to `MatchForm` — data already fetched via `useQuery(['match', matchId])`
- After edit success, `MatchForm.onClose` + `queryClient.invalidateQueries(['match', matchId])` ensures detail page refreshes — already handled in `useUpdateMatch.onSuccess`
- `MatchTable` currently passes `onEdit` callback from `MatchesPage` — removing Edit column simplifies MatchTable (remove `onEdit` prop + column)

</code_context>

<specifics>
## Specific Ideas

- User confirmed "do all of the above" for detail page changes: Edit button added, Edit removed from list, Score+Status consolidated into Result section.
- The detail page becomes the canonical hub: navigate there to do anything with a match beyond seeing it in the list.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 26-match-view-ux-refactor*
*Context gathered: 2026-04-14*
