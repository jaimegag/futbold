# Phase 143: Frontend Residuals - Context

**Gathered:** 2026-11-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Two finishing fixes on existing screens, no new capability:

- **STAT-28:** on `/stats`, the manager's chosen sort (column and direction) survives clearing every
  tournament or season and reselecting, on both the desktop table and the phone cards (closes the
  141 WR-01 named residual in `141-REVIEW-DISPOSITION.md`).
- **STAT-29:** the Top Scorers / Top Assisters "+N more" toggle's accessible name starts with its
  visible text, on `/stats` and on `/tournaments/:id` (reverses 105 D-04).

</domain>

<decisions>
## Implementation Decisions

### Sort memory (STAT-28)
- **D-01:** The sort is remembered **for the life of the `/stats` page only**. The `SortingState`
  moves up out of `AggregateStatsTable` into `StatsPage` (or an equivalent owner that stays mounted
  while the selection is empty), so it outlives the table being replaced by "No filter selected".
  Leaving `/stats` or reloading still gives Goals descending (the STAT-27 default). No URL params,
  no sessionStorage.
- **D-02:** 141 D-05 still applies, and it decides the "emptied selection" vs "column gone" case by
  the column set alone: when the table comes back, a remembered sort whose column is on screen is
  kept; a remembered sort whose column is gone (Min/Game or % Min off the by-tournament tab) resets
  to Goals descending and is **not** remembered for a later return. Worked case: sort by % Min,
  clear every tournament, switch to By Season while empty, then select a season → Goals descending;
  going back to By Tournament later → still Goals descending. The emptiness of the selection itself
  never resets the sort.
- **D-03:** Everything else from 141 is unchanged: one `SortingState` serves the table and the cards
  (141 D-02), the sort is never empty (141 D-01), a new column starts in its natural direction
  (141 D-03), nulls sort last (141 D-06), and the no-flash requirement of 141 D-05's reset holds
  (no render shows a missing column or the wrong order).

### Collapsed toggle name (STAT-29)
- **D-04:** The collapsed `aria-label` becomes
  **`+{N} more {card noun} tied at {value} {unit}`**, e.g. `+4 more top scorers tied at 5 goals`,
  `+1 more top scorer tied at 1 goal`, `+2 more top assisters tied at 3 assists`. That is 105 D-01's
  form with the leading `Show ` replaced by the visible text. Visible text stays `+{N} more`.
- **D-05:** The expanded form is unchanged (`Show less, {card noun} tied at {value} {unit}`, 105
  D-03): it already starts with its visible text `Show less`. 105 D-02 (no ordinal) and D-05 (no
  `aria-controls`) still hold.
- **D-06:** The code comment above the toggle in `TopPerformersTable.tsx` (the "D-04 knowingly
  accepts the WCAG 2.5.3 gap … don't fix this" text) is rewritten to state the new rule: the label
  starts with the visible text (STAT-29, reverses 105 D-04). The archived
  `105-CONTEXT.md` is history and is **not** edited; this file records the reversal.
- **D-07:** One component change covers both pages: `/tournaments/:id` renders the same
  `TopPerformersTable` (`variant="section"`), so no separate tournament-page change is needed beyond
  its tests/verification proving the property there too (ROADMAP criterion 4).
- **G-143-2 amendment (operator, 2026-11-26).** The toggle's accessible name now equals its visible
  text exactly, `+{N} more` collapsed and `Show less` expanded. The card and rank context that D-04
  and D-05 put in the name moves, word for word, to an accessible description through
  `aria-describedby`. This supersedes D-04 and D-05 for the name only: the visible text, the context
  wording and pluralisation, 105 D-02 and 105 D-05 still hold. D-06's comment is rewritten again by
  plan 143-03. The reason is that macOS Voice Control in Chrome matches the whole accessible name
  (143-UAT.md, G-143-2).

### Claude's Discretion
- Where exactly the lifted sort state lives (plain `useState` in `StatsPage` passed as controlled
  props, or a small hook), and how `AggregateStatsTable`'s existing render-time D-05 reset adapts to
  a controlled state, provided D-02/D-03 hold.
- Whether the existing exact-name test assertions are updated in place or rewritten; the regression
  test for STAT-29 should assert the name *starts with* the visible text, on both variants.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and roadmap
- `.planning/REQUIREMENTS.md` — STAT-28, STAT-29
- `.planning/ROADMAP.md` § "Phase 143: Frontend Residuals" — success criteria 1–4 and the browser-check note

### Decisions this phase finishes
- `.planning/milestones/v6.4-phases/141-mobile-stats-sort/141-CONTEXT.md` — D-01..D-06 (sort shape, shared state, D-05 lost-column reset)
- `.planning/milestones/v6.4-phases/141-mobile-stats-sort/141-REVIEW-DISPOSITION.md` — WR-01 row and its NAMED RESIDUAL (the item STAT-28 closes)
- `.planning/milestones/v5.4-phases/105-top-performers-podium-cleanup/105-CONTEXT.md` — D-01..D-05 (toggle label forms; D-04 is reversed here)

### Project rules
- `CLAUDE.md` § "Testing & Verification" (frontend gate: `npm run lint && npm run test && npm run build`) and § "UI Components" (phone widths 390px and 360px only)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/stats/AggregateStatsTable.tsx:147-176` — owns `sorting` today
  (`DEFAULT_SORTING`, `effectiveSorting`, render-time D-05 reset, `enableSortingRemoval: false`,
  `enableMultiSort: false`); the phone select and direction button read the same state.
- `frontend/src/features/stats/TopPerformersTable.tsx:115-167` — `toggleLabel` built from
  `tiedAt`, `plural(card.noun, …)`; the button and its comment.

### Established Patterns
- `StatsPage.tsx:137-164` swaps the whole results block (table, top performers, breakdown) for
  "No filter selected" on an empty selection — this unmount is what drops the sort today.
- `placeholderData: keepPreviousData` (141 WR-01 fix) already keeps the table mounted across
  uncached tab/filter changes with rows; only the empty selection still unmounts it.
- Tab and selection state come from `useStatsFilterDefaults` in `StatsPage.tsx`.

### Integration Points
- `StatsPage.test.tsx` (existing WR-01 regression test is the model for the STAT-28 one; red-check
  it against the unfixed code).
- `TopPerformersTable.test.tsx:389-506` — exact-name assertions on the `Show N more …` form that
  must change to the `+N more …` form.
- `frontend/src/features/tournament/TournamentDetailPage.tsx:299` — second consumer of
  `TopPerformersTable`.

</code_context>

<specifics>
## Specific Ideas

- Voice-control target phrase: "click plus 4 more" must match the collapsed toggle.
- Browser pass on the throwaway synthetic demo database (`scripts/seed-demo.sh`), at 390px and
  360px; record layout facts only, never real player names (minors).

</specifics>

<deferred>
## Deferred Ideas

- Remembering the `/stats` sort across navigation or reload (URL or sessionStorage) — considered and
  declined (D-01); not requested by STAT-28.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — standing tooling monitor, keyword match only.
- `2026-11-05-make-repo-public-with-license.md` — ops; its step 6 belongs to Phase 144 (LIC-4).
- `2026-11-20-revisit-postgres-18-upgrade.md` — infrastructure, trigger-based; keyword match only.

</deferred>

---

*Phase: 143-frontend-residuals*
*Context gathered: 2026-11-25*
