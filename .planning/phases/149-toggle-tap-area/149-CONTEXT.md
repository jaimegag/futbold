# Phase 149: Toggle Tap Area - Context

**Gathered:** 2026-12-15
**Status:** Ready for planning

<domain>
## Phase Boundary

The "+N more" / "Show less" toggle in `TopPerformersTable` gets a tap area at least 24px tall,
on `/stats` (Top Scorers, Top Assisters) and `/tournaments/:id` (same cards, `variant="section"`),
at phone widths 390px and 360px. Its accessible name, accessible description and expand/collapse
behaviour stay exactly as Phase 143 left them. Closes A11Y-02 and named residual R-143-01. No other
visual change and no other component.

</domain>

<decisions>
## Implementation Decisions

### Layout shift
- **D-01:** The card's layout stays pixel-identical. The tap box grows by vertical padding that a
  matching negative vertical margin cancels (e.g. `py-1 -my-1` on the `text-xs` button: 16px line box
  + 8px = 24px), so no row below the toggle moves. The 4px that the box extends above and below its
  text falls into the empty `gap-y-1` row gap and the space between ranks or the card padding, where
  nothing else is interactive. The exact utility pair is the planner's choice as long as the measured
  box is ≥24px tall and the toggle's text position and the card height are unchanged.

### Tap width
- **D-02:** The tap area stays as wide as the text. Keep `justify-self-start`, and add no horizontal
  padding and no full-column stretch. The phase is about height only, and blank row space stays
  non-interactive so a stray tap does not expand a list.

### Look & size
- **D-03:** The target is 24px, the A11Y-02 / WCAG 2.5.8 floor, not 44px. 44px would overlap
  neighbouring rows under D-01's negative-margin approach and goes beyond the requirement.
- **D-04:** The look doesn't change: muted `text-xs` text that darkens on hover, with no background,
  border or new focus treatment. The browser's default focus ring stays as it is.

### Accessible name (carried forward, not re-decided)
- **D-05:** The name is exactly the visible text ("+N more" / "Show less"), with no `aria-label`. The
  card and rank context stays in the hidden `aria-describedby` span outside the button (G-143-2, the
  operator decision of 2026-11-26, recorded in the component's comments). The existing
  `TopPerformersTable.test.tsx` name and description assertions must stay green unchanged.

### UI-SPEC gate
- **D-06:** No UI-SPEC for this phase: this CONTEXT.md locks every visual choice (D-01..D-04), so
  a UI-SPEC would only repeat it. The roadmap's `UI hint: yes` is waived, and the next step is
  `/gsd-plan-phase 149 --skip-ui`.

### Verification (from ROADMAP, restated for the planner)
- **D-07:** jsdom can't measure layout. A unit test pins the class that sets the size, along with the
  unchanged name and description. Only a real browser proves the 24px: measure the button's
  `getBoundingClientRect().height` on `/stats` and on `/tournaments/:id` at 390px and 360px, and confirm
  the card height is unchanged against the pre-change render (D-01). Use the throwaway synthetic
  `futbold_demo` database (`bash scripts/seed-demo.sh`) and record layout facts only. Real player names
  never go into a screenshot or a note: the names are minors'. Drop `futbold_demo` afterwards
  (CLAUDE.md § Database).
- **D-08:** The phase closes only when `cd frontend && npm run lint && npm run test && npm run build`
  passes (CLAUDE.md frontend test gate).

### Claude's Discretion
- The exact Tailwind utilities that meet D-01 (e.g. `py-1 -my-1` vs `min-h-6` with an offset), and
  whether the regression test asserts the class names or a shared constant.
- How the demo data gets a rank with 4 or more tied players so the toggle renders for the browser
  check (an existing seed tie, or a temporary local tweak to the throwaway `futbold_demo` database).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The component and its tests
- `frontend/src/features/stats/TopPerformersTable.tsx`: the toggle `<button>` (class
  `col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground`) and the
  G-143-2 comments on the name and description.
- `frontend/src/features/stats/TopPerformersTable.test.tsx`: the "+N more" expansion suite, with name
  and description assertions that must stay unchanged.
- `frontend/src/features/tournament/TournamentDetailPage.test.tsx`: also asserts the toggle.
- `frontend/src/features/stats/StatsPage.tsx` (line 170) and
  `frontend/src/features/tournament/TournamentDetailPage.tsx` (line 299): the two render sites.

### Origin of the residual and the name decision
- `.planning/milestones/v6.5-MILESTONE-AUDIT.md`: R-143-01, the named residual this phase closes.
- `.planning/milestones/v6.5-phases/143-frontend-residuals/143-VERIFICATION.md` § "Named residual
  carried forward": why it was left in v6.5.
- `.planning/milestones/v6.5-phases/143-frontend-residuals/143-UI-SPEC.md`: the toggle's Phase 143
  visual contract, which this phase keeps except for the tap height.

### Project rules
- `CLAUDE.md` § "UI Components": phone widths 390/360 only; jsdom can't observe layout; prove in a browser.
- `CLAUDE.md` § "Testing & Verification": frontend test gate and calibration rules (one regression
  test, no new guard suite).
- `CLAUDE.md` § "Database": `futbold_demo` is throwaway; drop it when done.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No shared "tap target" utility exists. The change is local to the one button's class string.

### Established Patterns
- The rank block is a `grid grid-cols-[2rem_2rem_1fr] items-center gap-x-2 gap-y-1`, and the toggle
  sits in column 3 below the visible names. Ranks are separated by the parent's `flex flex-col gap-2`,
  and the card has `p-4`, so there are at least 4px of blank space on every side of the toggle for
  D-01's overhang.
- The button already avoids `truncate` (a test asserts it). Keep it that way (CLAUDE.md: `truncate`
  is inert on a `<button>`).

### Integration Points
- The one component serves both pages, so one class change covers all four toggle placements
  (two cards × two pages).

</code_context>

<specifics>
## Specific Ideas

The R-143-01 candidate follow-up named "py-1 or 24px min-height, checked at 390 and 360". D-01 picks
the padding route with a cancelling negative margin, so the layout doesn't move.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: a gsd-core monitor; matched only on generic keywords.
- `2026-11-05-make-repo-public-with-license.md`: ops work, blocked on the GitHub Support purge; keyword match only.
- `2026-11-20-revisit-postgres-18-upgrade.md`: infrastructure; no trigger has fired; keyword match only.

</deferred>

---

*Phase: 149-toggle-tap-area*
*Context gathered: 2026-12-15*
