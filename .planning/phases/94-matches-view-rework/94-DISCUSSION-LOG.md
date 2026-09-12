# Phase 94: Matches View Rework - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-12
**Phase:** 94-Matches View Rework
**Areas discussed:** The approach itself, Scoping key & data source, Back-nav contract, Presentation shape

All four offered gray areas were selected. 17 questions asked across four areas, plus two
Claude-proposed decisions stated for objection and not objected to (D-08, D-18).

---

## Area selection

| Option | Description | Selected |
|--------|-------------|----------|
| The approach itself | Filter+group, recency-scoped default, or remove-and-redirect | ✓ |
| Scoping key & data source | Season vs tournament vs isActive; Match has no season field | ✓ |
| Back-nav contract | Preserving Phase 82's origin-aware back navigation | ✓ |
| Presentation shape | Flat vs grouped, filter controls, Tournament column, card stack | ✓ |

---

## The approach itself

### Q1 — Which approach does Phase 94 take for /matches?

| Option | Description | Selected |
|--------|-------------|----------|
| Scoped default + filters | Hybrid of options 1 and 2 — opens narrow, filters widen | ✓ |
| Filter + group only | Load everything, add filters and grouping, no opinionated default | |
| Recency-scoped default only | Narrow default plus a "show all" link, no filter components | |
| Remove and redirect | Delete route and nav item, redirect to /tournaments | |

**User's choice:** Scoped default + filters → D-01
**Notes:** Remove-and-redirect was presented with its concrete current cost: `/matches` is an
`AppNav.tsx:27` item *and* the hardcoded fallback inside `resolveBackTarget`, pinned across four
entry paths by Phase 82's tests.

### Q2 — How does a manager get to older matches when the scoped default is active?

| Option | Description | Selected |
|--------|-------------|----------|
| The filter IS the escape hatch | Default is a pre-filled filter value; clearing widens | ✓ |
| Separate "Show all" link | Distinct reset link alongside the filters | |
| You decide | Defer to the UI phase / planner | |

**User's choice:** The filter is the escape hatch → D-02

### Q3 — How do we prove the rework works, given 2 tournaments / 5 matches?

| Option | Description | Selected |
|--------|-------------|----------|
| Stage futbold_demo, verify live | Seed several seasons, drive Chrome, tear down (92 D-09 / 93 D-18) | ✓ |
| Vitest fixtures only | Multi-season fixtures asserting filter logic; jsdom cannot observe layout | |
| Both | Fixtures as the CI gate plus one live pass | |

**User's choice:** Stage futbold_demo, verify live → D-03
**Notes:** Recorded in CONTEXT.md with an explicit caveat that this does not relax CLAUDE.md's
mandatory frontend gate — lint/test/build still gate every plan touching `frontend/`.

### Q4 — Where do the new filters live, given MatchTable is shared?

| Option | Description | Selected |
|--------|-------------|----------|
| In MatchesPage only | MatchTable stays a dumb renderer, no fourth prop | ✓ |
| New prop on MatchTable | Filter/grouping capability inside the shared component | |
| You decide | Defer to the planner | |

**User's choice:** In MatchesPage only → D-04
**Notes:** D-11 later became a deliberate, narrow exception — a nav-call change, not filter logic
and not a prop. The tension was surfaced explicitly before that decision was taken.

---

## Scoping key & data source

### Q1 — What is the default slice?

| Option | Description | Selected |
|--------|-------------|----------|
| Newest season | Mirrors Phase 92 D-12; spans multiple tournaments | ✓ |
| Active tournament | Consume Phase 92's isActive flag | |
| Recent by date | Last N days off matchDate; no tournaments join needed | |

**User's choice:** Newest season → D-05
**Notes:** The deciding argument presented was v3.5's "redundant with per-tournament lists"
complaint — a tournament-scoped default would duplicate `/tournaments/:id`, whereas a season spans
tournaments and is the one thing `/matches` uniquely offers.

### Q2 — Where does /matches get each match's season from?

| Option | Description | Selected |
|--------|-------------|----------|
| Client-side join in MatchesPage | Second useQuery on tournamentsApi.getAll(), id → season map | ✓ |
| Add season to the Match DTO | Backend MatchResponse gains the field | |
| You decide | Defer to the planner | |

**User's choice:** Client-side join → D-06

### Q3 — What happens to matches whose tournament has no season set?

| Option | Description | Selected |
|--------|-------------|----------|
| Own "— No season" filter option | Its own bucket, after real seasons, never in the default | ✓ |
| Always included in the default | Never hidden, but count and control disagree | |
| Hidden unless filter cleared | Invisible from every named-season view, unlabelled | |

**User's choice:** Own "— No season" bucket → D-07

### Q4 — What does /matches open on when no tournament has a season at all?

| Option | Description | Selected |
|--------|-------------|----------|
| Fall back to all matches | Degrades to today's behaviour; never opens looking broken | ✓ |
| Default to "— No season" | Pre-select the only non-empty bucket | |
| Open empty with a message | Explicit, but useless in a state where showing all is fine | |

**User's choice:** Fall back to all matches → D-09

### Stated, not objected to

Claude proposed reusing `StatsPage.tsx:48`'s `b.localeCompare(a)` descending sort as the
definition of "newest" for a free-text season string, inviting objection. None raised → D-08.

---

## Back-nav contract

### Q1 — Where does the season filter selection live?

| Option | Description | Selected |
|--------|-------------|----------|
| URL query param | Survives reload, shareable, gives Back something to round-trip to | ✓ |
| Component state only | Simplest, no router work, MatchTable untouched | |
| You decide | Defer to the planner | |

**User's choice:** URL query param → D-10

### Q2 — How does the filtered URL get captured into back-nav state?

| Option | Description | Selected |
|--------|-------------|----------|
| pathname + search in MatchTable | One generic line; ~7 pinned test assertions to update | ✓ |
| Accept the loss | MatchTable untouched; Back reverts to the default slice | |
| Explicit backTo prop | Most explicit, but a fourth conditional prop | |

**User's choice:** pathname + search in MatchTable → D-11
**Notes:** Presented with the D-04 tension stated up front rather than discovered later. Rated
`costly` for reversibility in CONTEXT.md — undoing it means reverting the shared component, its
pinned tests, and the D-12 label rule together.

### Q3 — What is resolveBackTarget's "Matches" label rule under a query string?

| Option | Description | Selected |
|--------|-------------|----------|
| Compare pathname only | /matches?season=X still reads "Matches"; preserves Phase 82 D-04 | ✓ |
| Keep the exact match | No change to resolveBackTarget; label flips when a filter is touched | |
| You decide | Defer to the planner | |

**User's choice:** Compare pathname only → D-12

### Q4 — How does the URL distinguish the default slice from a cleared filter?

| Option | Description | Selected |
|--------|-------------|----------|
| Bare = default, ?season=all = everything | No redirect, no rewrite; both states expressible | ✓ |
| Canonicalize on load | Every URL self-describes; nav item rewrites its own URL on arrival | |
| You decide | Defer to the UI phase or planner | |

**User's choice:** Bare = default, ?season=all = everything → D-13

---

## Presentation shape

### Q1 — Grouped by tournament, or one sorted list?

| Option | Description | Selected |
|--------|-------------|----------|
| One sorted list | Today's date-desc table; Tournament column discriminates | ✓ |
| Grouped by tournament | Strongest separation, but N tables or grouping inside MatchTable | |
| You decide | Defer to /gsd-ui-phase 94 | |

**User's choice:** One sorted list → D-14
**Notes:** Argument presented — criterion 1 is met by the scoping, not by section headers, and a
season is typically 2–4 tournaments.

### Q2 — How does a manager narrow to a specific tournament (criterion 2)?

| Option | Description | Selected |
|--------|-------------|----------|
| Second filter control | Season + Tournament dropdowns, reusing MultiSelectDropdown | ✓ |
| Season only; tournament via the column | Link the Tournament cell to /tournaments/:id | |
| Season only, nothing more | Rest criterion 2 on /tournaments/:id as it stands | |

**User's choice:** Second filter control → D-15
**Notes:** Raised proactively because success criterion 2 names "season **or** tournament" —
a tournament filter is required by the roadmap, not scope growth.

### Q3 — How do the Season and Tournament filters interact?

| Option | Description | Selected |
|--------|-------------|----------|
| AND, tournament list constrained | Second dropdown narrows the first; no impossible combination | ✓ |
| AND, full tournament list | Independent controls; cross-season pick silently empties the table | |
| Tournament overrides season | Two lenses; a control you set can be silently unset | |

**User's choice:** AND, tournament list constrained → D-16

### Q4 — What renders when active filters select zero matches?

| Option | Description | Selected |
|--------|-------------|----------|
| MatchesPage renders its own empty state | StatsPage isEmptySelection pattern; MatchTable untouched | ✓ |
| Optional emptyMessage prop | One rendering path, but a fifth prop | |
| Leave the message as-is | Zero work; says something false and points at the wrong fix | |

**User's choice:** MatchesPage renders its own empty state → D-17

### Stated, not objected to

Claude proposed that the `PageShell` subtitle report the filtered count, offering "12 of 47" as
the alternative. None raised → D-18.

---

## Claude's Discretion

- Visual detail — filter placement, mobile layout of the two dropdowns below `md`, empty-state
  copy — deferred to `/gsd-ui-phase 94` (ROADMAP `**UI hint**: yes`).
- URL encoding of the tournament param (name, key shape, multi-select serialization). Only the
  season param's two states are locked (D-13).
- Which `MatchTable.test.tsx` assertions are updated versus rewritten under D-11, so long as the
  four Phase 82 entry paths stay covered.
- The definition of "newest" (D-08) and the subtitle count (D-18) originated as Claude proposals
  stated for objection.

## Deferred Ideas

None — discussion stayed within phase scope. No new capability was proposed, so no redirect was
needed.

**Reviewed but not folded:** `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`
(`todo.match-phase 94` scored it 0.6). Keyword collision on "milestone / open / one"; it is the
standing gsd-core defect-2 monitor and unrelated to `/matches`. Left in `pending/`.
