# Phase 142: Tournament Top Performers - Context

**Gathered:** 2026-11-24
**Status:** Ready for planning

<domain>
## Phase Boundary

`/tournaments/:id` gains a Top Performers section with the Top Scorers and Top Assisters cards,
counting only that tournament's matches and ranked by the `/stats` rules (TOUR-07, TOUR-08, TOUR-09).
A token holder opening `/tournaments/:id?token=` sees the same section, fed by one new token endpoint
that returns only `playerId`, `playerName`, `goals` and `assists` (VIEW-19, VIEW-20). The work covers
one frontend page plus the shared cards component, and one backend endpoint with its integration test.
No migration, so V19 stays free. Ranking stays client-side in `rankPlayers`, and server-side top-5 is
out of scope. The visual contract is settled by `/gsd-ui-phase 142` (the UI hint is `yes`). This file
locks behavior and placement.

</domain>

<decisions>
## Implementation Decisions

### Placement
- **D-01:** The Top Performers section goes **last** on the tournament page in both formats, after
  everything already there. League: Info, League Standings, Matches, **Top Performers**. Cup: Info,
  Matches, Cup Bracket, **Top Performers**. The existing sections keep their current order (the cup
  bracket is NOT moved above the matches). The user chose this for least disruption, and so the
  performers don't get more prominence than the existing data. This **amends** TOUR-07's and ROADMAP
  success criterion 1's earlier "below the standings/bracket, above the matches list" wording. Both
  texts are corrected in the same commit as this file.
- **D-02:** Same placement in manager mode and token mode. It's one page component (VIEW-19).

### Empty, loading and error states
- **D-03:** On the tournament page the section **always renders** once its data has loaded. If no
  player has a goal or an assist (an empty array, or rows that are all zero), it shows
  `No goals or assists recorded yet.` (`TOP_PERFORMERS_EMPTY_COPY`, verbatim) in place of the cards.
  This also covers a tournament with no matches at all.
- **D-04:** `/stats` keeps its current behavior: `TopPerformersTable` returns `null` on
  `data.length === 0` (102 D-08). The always-render behavior is an **opt-in** for the tournament page,
  so the `/stats` page does not change.
- **D-05:** The section renders nothing while its query is loading. A failed request also renders
  nothing and logs a `console.error` (the 70 WR-02 diagnosable-but-silent pattern). The empty copy is
  never shown for a failed request, and the rest of the page is unaffected.

### Look
- **D-06:** The heading is a `text-lg font-semibold` `<h2>` reading "Top Performers", the same as its
  sibling headings "League Standings", "Matches" and "Cup Bracket". The component's small uppercase
  `/stats` heading (`SECTION_HEADING_CLASS`) is not used on this page. `/stats` keeps its own heading.
- **D-07:** The tie handling is unchanged from `/stats`: 3 names per place, the `+N more` / `Show less`
  toggle and its aria labels, and the reset on data change (105 D-12). Names stay plain text with the
  initials avatar, never links.

### Shared row shape and token endpoint
- **D-08:** The new route is `GET /api/player/{token}/tournaments/{tournamentId}/top-performers`,
  beside the sibling tournament endpoints in `PlayerViewController`. It returns a JSON array of
  `{playerId, playerName, goals, assists}`. The field names deliberately equal `AggregateStat`'s, so
  VIEW-20's "player id, name" is met by `playerId`/`playerName`.
- **D-09:** The cards take one narrow row type, the `playerId`/`playerName`/`goals`/`assists` subset
  of `AggregateStat` (for example a `Pick<AggregateStat, ...>`). In manager mode the full
  `AggregateStat` rows from `/api/stats?tournamentIds=<id>` are passed as they are, and in token mode
  the endpoint's rows are passed as they are. No mapping layer, and no second ranking path:
  `rankPlayers` ranks both.
- **D-10:** The endpoint behaves like its siblings: the `resolvedPlayer` defense-in-depth check
  (404 "Player token not found" when it is absent), the same refusal of an invalid or expired token as
  the siblings (via the interceptor), and 404 for an unknown tournament id. Any token holder may read
  any existing tournament (93-02 D-08: the detail read is not scoped to the holder's squads). It returns
  only players with at least one goal or assist in that tournament, and that includes deactivated
  players. It never returns minutes, games or positions.
- **D-11:** TOUR-09 needs no query change. `findAggregateStats` has no active-player filter, so
  deactivated players are already counted on the manager side. Pin it with a test (manager and token
  side) instead of changing code.

### Claude's Discretion
- How the opt-in in D-04 and the page-matching heading in D-06 are threaded through
  `TopPerformersTable` (props, splitting heading from body, or a wrapper), provided `/stats` stays
  byte-for-byte unchanged in behavior and its existing tests stay green.
- The backend query for D-10: a new narrow repository query, or reuse of the aggregate query with
  filtering and projection in the service. Either way the response shape is exactly D-08's.
- Query keys (a new `queryKeys.tournaments.viewTopPerformers`-style key beside `viewDetail` and
  `viewMatches`), and which existing key the manager-mode `/api/stats` call reuses.
- The response order from the endpoint (the client ranks anyway).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 142: Tournament Top Performers": the goal, the success criteria
  (criterion 1 placement amended per D-01), and the planning notes
- `.planning/REQUIREMENTS.md`: TOUR-07 (placement amended per D-01), TOUR-08, TOUR-09, VIEW-19,
  VIEW-20, and the Out of Scope table (server-side top-5, performer-name links)

### Frontend
- `frontend/src/features/stats/TopPerformersTable.tsx`: the cards, `rankPlayers`,
  `TOP_PERFORMERS_EMPTY_COPY`, the `data.length === 0` guard (D-04) and the heading class (D-06)
- `frontend/src/features/stats/TopPerformersTable.test.tsx`: the existing tests that must stay green
- `frontend/src/features/stats/StatsPage.tsx`: the `/stats` caller, which must not change behavior
- `frontend/src/features/tournament/TournamentDetailPage.tsx`: the dual-mode page (`isManager`,
  `effectiveToken`, token identity gate), where the section is added last (D-01)
- `frontend/src/features/tournament/TournamentDetailPage.test.tsx`: the page tests to extend
- `frontend/src/api/stats.ts`, `frontend/src/lib/queryKeys.ts`, and the `playerViewApi` module that
  `TournamentDetailPage` imports: the API client and the query keys

### Backend
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java`: the sibling
  `/api/player/{token}/tournaments/{tournamentId}/...` handlers and the `resolvedPlayer` pattern
  (93-02 D-06/D-08)
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` `findAggregateStats`: no
  active filter (D-11)
- `backend/src/main/java/com/futbold/stats/StatsService.java` `getAggregateStats`
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` `findById` / `findOrThrow`:
  the source of the 404 for an unknown tournament
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` and
  `PlayerViewDeactivatedResolutionIT.java`: where the new endpoint's IT lives (`mvn -B verify`)

### Project rules
- `CLAUDE.md` § "Calibration" (test sizing), § "UI Components" (390px/360px only; the `truncate`
  traps), § "Frontend test gate", and § "Database" (no migration)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `TopPerformersTable` + `rankPlayers`: the ranking (5 places, ties share a place, 0 never ranked),
  the tie collapse and the empty copy, reused as they are apart from D-04 and D-06
- `avatarColorClass` / `initials` from `features/roster/PlayerAvatar`: already used by the cards
- `statsApi.getAggregateStats({ tournamentIds: [id] })`: the manager-mode data source

### Established Patterns
- The dual-mode page: `isManager = !!user`, `effectiveToken = isManager ? null : token`, and
  manager/token branches for `queryKey` and `queryFn` (see `tournamentQuery`/`matchesQuery`)
- Every token handler repeats the `resolvedPlayer == null → 404` check (the WR-02 pattern)
- A section on the page is `<div className="space-y-3"><h2 className="text-lg font-semibold">…`

### Integration Points
- `TournamentDetailPage.tsx`: the new section after the Matches section (league) or after the Cup
  Bracket section (cup), i.e. as the final child of the page body
- `PlayerViewController`: the new handler beside `getTournamentMatches`

</code_context>

<specifics>
## Specific Ideas

- The user does not want the performers to outrank the existing tournament data visually: the
  section goes last, with a heading that matches its siblings rather than standing out (D-01, D-06).
- Verify both modes in a real browser on the throwaway synthetic `futbold_demo` database at 390px and
  360px, recording layout facts only (the real names are minors').

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: gsd-core tooling monitor, a
  keyword match only, unrelated
- `2026-11-20-revisit-postgres-18-upgrade.md`: infrastructure, out of scope for v6.4 (operator call
  2026-11-23)
- `2026-11-05-make-repo-public-with-license.md`: ops, blocked on the GitHub Support purge

</deferred>

---

*Phase: 142-tournament-top-performers*
*Context gathered: 2026-11-24*
