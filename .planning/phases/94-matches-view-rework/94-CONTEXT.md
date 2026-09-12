# Phase 94: Matches View Rework - Context

**Gathered:** 2026-09-12
**Status:** Ready for planning

<domain>
## Phase Boundary

The global `/matches` route stops presenting every match ever recorded as one flat list. It opens
on a **scoped default** (the newest season) and carries **filter controls** (Season + Tournament)
that let a manager retarget or widen that slice. One requirement: **UX-15**.

**In scope:** `frontend/src/features/match/MatchesPage.tsx` (filter state, scoping, empty state),
the two `navigate` calls in `MatchTable.tsx` and their pinned tests, and `resolveBackTarget` in
`MatchDetailPage.tsx` (label rule only).

**Out of scope:** any backend change (D-06 rules one out); `/tournaments/:id`'s match list; the
Phase 93 token surface; `MatchTable`'s columns, sorting, card stack, and existing three props.
`/matches` and `/matches/:id` remain manager-only session routes — Phase 93 VIEW-09 left them
inside `ProtectedRoute` deliberately and this phase does not touch that.

</domain>

<decisions>
## Implementation Decisions

### Approach

- **D-01: The approach is a scoped default PLUS filters — a hybrid of SEED-002's recorded options
  1 and 2, not either alone.** The page opens on a narrow, useful slice instead of the full
  history, and filter controls widen or retarget it. Option 3 (remove and redirect) is rejected:
  `/matches` is an `AppNav.tsx:27` nav item *and* the hardcoded fallback destination inside
  `resolveBackTarget`, pinned across four entry paths by Phase 82's tests.

- **D-02: The filter IS the escape hatch — there is no separate "Show all" link.** The default is
  a pre-filled filter value; clearing or changing it widens the view. One mechanism, and the
  control always visibly shows what is currently applied.

- **D-03: UX-15 is proven against a staged `futbold_demo` driven live in Chrome, then torn down.**
  The real dataset is 2 tournaments / 5 matches — SEED-002's "actually unusable" trigger never
  fired, so real data cannot demonstrate the fix. This follows the pattern Phases 92 (D-09) and 93
  (D-18) already used: seed `futbold_demo` with several seasons and tournaments, verify live,
  never touch the dev database. **This does not relax CLAUDE.md's mandatory frontend gate** —
  `npm run lint && npm run test && npm run build` still must be green; D-03 governs what proves
  the *requirement*, not what gates the plan.

- **D-04: All filtering lives in `MatchesPage`. `MatchTable` stays a dumb renderer and gains no
  filter or grouping prop.** It is shared by `/tournaments/:id` (`hideTournamentColumn`) and the
  Phase 93 token surface (`disableNavigation`); it already carries three conditional props, and a
  fourth is the risk this decision avoids. See D-09 for the one deliberate, narrow exception.

### Scoping key & data source

- **D-05: The default slice is the NEWEST SEASON, not the active tournament and not a date
  window.** Mirrors Phase 92 D-12 ("By Season" seeds the newest season, independent of the active
  flag). A season spans multiple tournaments, which is the one thing `/matches` offers that
  `/tournaments/:id` cannot — scoping to a single tournament would land straight back on v3.5's
  original "redundant with per-tournament lists" complaint. Phase 92's `isActive` flag is
  deliberately NOT consumed here.

- **D-06: Season is resolved by a CLIENT-SIDE JOIN in `MatchesPage` — no backend change.** The
  `Match` DTO has `tournamentId` and `tournamentName` but no `season`; season lives on
  `Tournament`. `MatchesPage` runs a second `useQuery` on `tournamentsApi.getAll()` and builds a
  `tournamentId → season` map. The tournaments list is small and TanStack Query already caches it
  (`StatsPage` and `TournamentPage` both fetch it). Adding `season` to `MatchResponse` was
  considered and rejected — it would touch the backend, `MatchControllerIT`, and the frontend
  `Match` type for a field only this page needs.

- **D-07: `Tournament.season` is nullable; those matches form their own `— No season` bucket in
  the filter, listed after the real seasons, and are NEVER in the default slice.** One click away
  and visibly named, so no match is ever silently unreachable. Rejected: always-including them
  (the count and the control would disagree) and hiding them unless the filter is cleared (no
  label would tell you they exist).

- **D-08: "Newest" is `[...seasons].sort((a, b) => b.localeCompare(a))` — the exact rule already
  shipped on the Stats page.** Source line is `frontend/src/features/stats/StatsPage.tsx:48`.
  `season` is a free-text string;
  same data, same page family, no reason to diverge. (Claude's proposal, stated in discussion and
  not objected to.)

- **D-09: When NO tournament has a season set — or the newest-season slice is empty — the page
  falls back to ALL matches with the filter control empty.** It degrades to exactly today's
  behaviour, which is correct when there is nothing to scope by, and it never opens looking
  broken.

### Back-navigation contract (UX-15 success criterion 3)

- **D-10: The filter selection lives in a URL QUERY PARAM, not component state.** It survives
  reload, is shareable and bookmarkable, and — the reason it was chosen — gives Back something to
  round-trip to. With component state only, Back from a match found by widening the filter would
  dump the manager into the newest season again, the exact annoyance this phase exists to fix.

- **D-11: `MatchTable`'s two `navigate` calls change from `location.pathname` to
  `location.pathname + location.search`.** This is the one deliberate exception to D-04, and it is
  narrow by design: a generic one-line change to the nav call, not filter logic, and it benefits
  every caller without adding a prop. **Cost to plan for:** `MatchTable.test.tsx` pins
  `{ state: { from: '/matches' } }` and `{ from: '/tournaments/5' }` in roughly seven assertions
  that must be updated. — **Reversibility:** costly — undoing it means reverting the shared
  component, its pinned tests, and the D-12 label rule together.

- **D-12: `resolveBackTarget` compares the PATHNAME PORTION when deciding the "Matches" label.**
  Today it is `from === '/matches' ? 'Matches' : 'Back'`; under D-10 a filtered `/matches?season=…`
  would silently start reading "Back". Phase 82 D-04 established that the label derives from the
  resolved destination — splitting the query off before the check preserves that intent rather
  than regressing it the moment a filter is applied. The existing in-app-path validation (first
  char `/`, second char neither `/` nor `\`) is unchanged and must stay.

- **D-13: Bare `/matches` means the newest-season default — no redirect, no URL rewrite on load.
  `?season=all` is the explicit "everything" state.** The `AppNav` link stays a plain `/matches`,
  arriving on the page never rewrites its own URL, and both states are expressible so Back can
  round-trip either. Canonicalizing the default into the URL on load was considered and rejected.

### Presentation shape

- **D-14: Rows stay ONE date-desc sorted list within the slice — no per-tournament sections.** The
  Tournament column does the discriminating. Success criterion 1 ("no longer one undifferentiated
  flat list") is met by the scoping, not by section headers, and a season is typically 2–4
  tournaments. Grouping under D-04 would mean N `MatchTable` instances — N header rows and N
  independent sort states.

- **D-15: TWO filter controls — Season and Tournament — side by side, reusing
  `MultiSelectDropdown`.** This satisfies success criterion 2 ("find matches belonging to a
  specific season **or tournament**") inside `/matches` rather than resting it on
  `/tournaments/:id`, which is the redundancy complaint restated. `StatsPage` already pairs these
  two exact selectors, so the component and its styling are shipped.

- **D-16: The two filters AND together, and the Tournament options are CONSTRAINED to the selected
  season(s).** The second dropdown narrows what the first produced, so an impossible combination
  cannot be built by construction — the control never offers a choice that yields zero rows.
  Rejected: a full tournament list that silently empties the table, and a tournament selection
  that clears the season filter.

- **D-17: `MatchesPage` renders its OWN empty state when active filters select zero matches —
  `MatchTable` is untouched.** Its hardcoded `emptyMessage="No matches yet. Create one to get
  started."` is actively wrong under a filter (matches exist; these filters select none) and
  points at "Add match" when the fix is to widen the filter. This mirrors `StatsPage`'s shipped
  `isEmptySelection` block, which renders its own message instead of the table, and it honours
  D-04 exactly.

- **D-18: The `PageShell` subtitle reports the FILTERED count** — what is actually on screen.
  (Claude's proposal, stated in discussion with "12 of 47" offered as the alternative, and not
  objected to.)

### Claude's Discretion

- **Visual detail is NOT settled here.** Filter placement, the mobile layout of the two dropdowns
  below `md`, and the empty-state copy go to `/gsd-ui-phase 94`, which sits between this
  discussion and planning (ROADMAP `**UI hint**: yes`). `StatsPage`'s `w-full md:w-48` /
  `w-full md:w-64` treatment is the obvious starting point, not a locked decision.
- The URL encoding of the tournament param (name, single vs repeated key, how multi-select is
  serialized) is left to the planner; only the season param's two states are locked by D-13.
- Which assertions in `MatchTable.test.tsx` are updated versus rewritten under D-11 is the
  planner's call, so long as the four Phase 82 entry paths stay covered.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The requirement and its history
- `.planning/seeds/SEED-002-global-matches-view-rework.md` — the origin of UX-15, the three
  recorded options, and why option 3 costs more than it did in v3.5. D-01 selects a hybrid of its
  options 1 and 2.
- `.planning/ROADMAP.md` § "Phase 94: Matches View Rework" — goal and the three success criteria.
  Criterion 2 names "season **or** tournament", which is what D-15 answers.
- `.planning/REQUIREMENTS.md` line 33 (UX-15) and line 52 (why it was promoted ahead of its own
  trigger).

### Prior-phase decisions that constrain this one
- `.planning/phases/92-stats-page-defaults-mobile-readability/92-CONTEXT.md` — D-10 (season list
  sourced from `tournaments.season`), D-12 ("By Season" seeds the newest season, independent of
  the active flag — the precedent D-05 follows), D-01/D-06 (the `isActive` flag D-05 deliberately
  does not consume).
- `.planning/phases/93-player-facing-tournament-access/93-CONTEXT.md` — D-15/D-16 (the
  `disableNavigation` prop and why it is threaded explicitly rather than derived from a
  capability lever), D-18 (browser verification runs against `futbold_demo`, never the dev
  database — the pattern D-03 follows).
- `.planning/milestones/v4.2-phases/82-frontend-ux-fixes/` — Phase 82's origin-aware back
  navigation across four entry paths. Its D-03/D-04 (in-app path validation; label derived from
  the resolved destination) are what D-11 and D-12 must preserve.

### Project rules that gate this phase
- `CLAUDE.md` § "Testing & Verification" — the mandatory frontend gate
  (`npm run lint && npm run test && npm run build`) applies to every plan touching `frontend/`,
  independently of D-03.
- `CLAUDE.md` § "UI Components" — the `truncate`-on-flex-container trap. `MatchTable`'s card stack
  already carries the correct inner-`<span>` shape; do not regress it while editing that file.
- `CLAUDE.md` § "Database" — `futbold_demo` is throwaway and must be dropped when D-03's
  verification is done. `scripts/seed-demo.sh` recreates it.
- `Skill("sketch-findings-futbold")` — validated design decisions for the Stats page product
  pass; load it during UI implementation, per CLAUDE.md § "Design Findings".

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/components/ui/multi-select-dropdown.tsx` — the filter control for D-15, already
  used twice on `StatsPage` for exactly seasons and tournaments.
- `frontend/src/features/stats/StatsPage.tsx` — three things to copy rather than re-derive: the
  `localeCompare` season sort at line 48 (D-08), the paired season/tournament selector markup
  (D-15), and the `isEmptySelection` block that renders its own message instead of the table
  (D-17).
- `frontend/src/api/tournaments.ts` → `tournamentsApi.getAll()` — the join source for D-06.
- `frontend/src/lib/queryKeys.ts` — `queryKeys.matches.all` is what `MatchesPage` uses today; the
  tournaments key already exists for the D-06 second query.

### Established Patterns
- `MatchTable` is a shared dumb renderer with three conditional props
  (`hideTournamentColumn`, `hideActions`, `disableNavigation`), each added by a prior phase with a
  written reason. D-04 continues that discipline; D-11 is a nav-call change, not a fourth prop.
- Origin-aware back navigation is generic: callers push `{ state: { from: location.pathname } }`
  and `resolveBackTarget` validates and resolves it. `ImportDialog.tsx:447` is a third caller and
  is unaffected by D-11 (it passes its own pathname, which carries no search string).
- Below-`md`, match lists render as a card stack (`data-testid="match-cards"`), not a
  side-scrolling table — Phase 90 D-09 and Phase 92 D-13.
- jsdom has no layout engine. No vitest test in this repo can observe overflow or truncation;
  that is exactly why D-03 requires a real browser pass.

### Integration Points
- `frontend/src/features/match/MatchesPage.tsx` — the whole of D-01/D-02/D-05..D-10, D-13..D-18
  lands here. It is 77 lines today: one `useQuery`, one `MatchTable`, one `MatchForm`.
- `frontend/src/features/match/MatchTable.tsx` lines 174 and 198 — the two `navigate` calls D-11
  changes.
- `frontend/src/features/match/MatchDetailPage.tsx` `resolveBackTarget` (≈line 89) — the D-12
  label rule.
- `frontend/src/features/match/MatchTable.test.tsx` — the pinned `from:` assertions D-11 must
  update.
- `scripts/seed-demo.sh` + `futbold_demo` — D-03's staging and teardown.

</code_context>

<specifics>
## Specific Ideas

- The v3.5 framing that `/matches` is "redundant with per-tournament lists and grows unbounded"
  was treated as a live design constraint, not history: D-05 chose season over tournament
  specifically so the page keeps a reason to exist that `/tournaments/:id` cannot cover, and D-15
  keeps the tournament answer *inside* the page rather than delegating it to that route.
- The recurring shape across D-07, D-09, D-16 and D-17: **the control must never lie about what is
  on screen, and nothing may become silently unreachable.** Any plan variation should be tested
  against that sentence.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. No new capability was proposed.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (area: tooling, score 0.6) —
  **not folded.** The match was a keyword collision on "milestone / open / one". It is the
  standing gsd-core defect-2 monitor (`milestone_name` read path) and has nothing to do with
  `/matches` or any frontend surface. It stays in `pending/` as a monitor-only item per the
  2026-08-22 operator decision.

</deferred>

---

*Phase: 94-Matches View Rework*
*Context gathered: 2026-09-12*
