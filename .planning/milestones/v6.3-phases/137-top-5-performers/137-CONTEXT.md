# Phase 137: Top 5 Performers - Context

**Gathered:** 2026-11-15
**Status:** Ready for planning

<domain>
## Phase Boundary

The Top Scorers and Top Assisters cards on `/stats` (`TopPerformersTable`) list up to five places
(1st–5th) instead of three, under today's unchanged tie rules: equal totals share one place, up to 3
names show per place, then a "+N more" toggle. A team with fewer than five distinct non-zero totals
sees only the places that exist. Both cards must read cleanly at desktop width and at 390px and
360px, verified in a real browser (STAT-22, STAT-23, STAT-24).

Not in scope: a "5 players max" cut (REQUIREMENTS.md Out of Scope), any backend or API change, any
change to the tie, ordering, expand/collapse or accessible-name rules.

</domain>

<decisions>
## Implementation Decisions

### Workflow routing
- **D-01:** Waive the UI-SPEC. Skip `/gsd-ui-phase 137` despite ROADMAP's `UI hint: yes`. The only
  visible change is two more places drawn with the existing row shape, and D-02/D-03 below fix how
  they look. The next step is `/gsd-plan-phase 137 --skip-ui`. Same call as Phase 105 D-08.

### Look of places 4 and 5
- **D-02:** Places 4 and 5 look exactly like 1st–3rd. Phase 102 D-01 (all places have equal visual
  weight and share identical classes) is extended to five places, not reversed. That means no
  muted or smaller 4th/5th, no divider after 3rd, and no podium treatment. The ordinals are `4th`
  and `5th`, with the same muted-foreground marker as `1st`–`3rd` (Phase 102 D-04).

### Card height on desktop
- **D-03:** Each card grows to fit its own places, as it does today. There is no equal-height
  stretch and no change to the `grid-cols-[repeat(auto-fit,minmax(240px,1fr))]` card layout. A
  shorter card leaving white space below it beside a taller one is accepted.

### Real-browser check data
- **D-04:** The STAT-24 browser check at desktop, 390px and 360px runs against the synthetic
  `futbold_demo` database (`bash scripts/seed-demo.sh`), never real data. The dataset must show
  at least 5 distinct non-zero totals in each card and a tie of 4 or more players at 4th or 5th,
  so that "+N more" and an expanded place are exercised low in the card. If the seed lacks that
  shape, add rows with a scratch SQL file in the session scratchpad or `local/`, and never commit
  it. `scripts/seed-demo.sql` stays unchanged, because it also feeds the README screenshots. Drop
  `futbold_demo` when the check is done (CLAUDE.md § Database). Findings record layout facts only.
- **D-05:** Width discipline is CLAUDE.md's: 390px and 360px plus one desktop width, and never
  320px. Anything bounding text keeps the existing inner `<span className="truncate block min-w-0">`
  shape. Never put `truncate` on the button or a flex container.

### Tests (from ROADMAP success criterion 4)
- **D-06:** Two existing tests pin the 3-place cap, and they are restated for five places rather
  than deleted or loosened. `caps at the top three distinct values…` (`TopPerformersTable.test.tsx:70`)
  becomes a cap at five with more than five distinct values, asserting the exact five values kept.
  `STAT-18: renders 1st/2nd/3rd (no 4th)…` (`:258`) asserts 1st–5th, with no `6th`. Every other
  tie, "+N more", expand, reset, avatar and aria-label test keeps its assertions. Where a test
  enumerates places (the D-01 shared-class test, the avatar test), it covers all five.

### Claude's Discretion
- How the ordinal list is extended (literal `['1st',…,'5th']` vs a constant renamed for clarity);
  keep it local to `TopPerformersTable.tsx`.
- Whether to add one focused render test for a tie at 4th or 5th with "+N more", if the restated
  tests do not already cover a place below 3rd. That is one regression test for the new behavior,
  not a guard round (CLAUDE.md calibration rule 2).
- Exact test fixtures and titles.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/REQUIREMENTS.md` — STAT-22, STAT-23, STAT-24 and the Out of Scope row ruling out a "5 players max" cut
- `.planning/ROADMAP.md` § "Phase 137: Top 5 Performers" — the four success criteria

### Prior decisions on this component
- `.planning/milestones/v5.3-phases/102-stats-podium/102-CONTEXT.md` — D-01 equal visual weight, D-03 stacked tie rows, D-04 ordinal marker, D-05 no unit word, D-12 expand-state reset
- `.planning/milestones/v5.4-phases/105-top-performers-podium-cleanup/105-CONTEXT.md` — STAT-20 aria-label wording D-01–D-05 (D-04 accepted WCAG 2.5.3 residual: do not "fix"), D-08 UI-SPEC waiver precedent

### Project rules
- `CLAUDE.md` § "UI Components" — 390px/360px widths, no 320px, truncate-on-button and truncate-on-flex rules, assert-the-negative test form
- `CLAUDE.md` § "Database" — `futbold_demo` is throwaway; drop it after use
- `CLAUDE.md` § "Testing & Verification" — the frontend gate `cd frontend && npm run lint && npm run test && npm run build`
- Skill `sketch-findings-futbold` — Stats page visual direction (do not reintroduce a maroon podium)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/stats/TopPerformersTable.tsx` — the whole feature. `RANK_ORDINALS = ['1st','2nd','3rd']` (`:29`) is the only thing capping places: `rankPlayers()` slices distinct values to `RANK_ORDINALS.length`. `VISIBLE_NAMES_PER_RANK = 3`, the per-place toggle keyed `${stat}:${value}`, and the aria-label builder already work for any number of places.
- `frontend/src/features/stats/TopPerformersTable.test.tsx` — 26 tests; `rankPlayers` is exported for direct unit tests.
- `scripts/seed-demo.sh` / `scripts/seed-demo.sql` — synthetic "Riverbend FC" dataset with a guard that refuses any DB but `futbold_demo`.

### Established Patterns
- Each place is a `grid-cols-[2rem_2rem_1fr]` block; the ordinal and value render on the first tied row only, with `aria-hidden` spacer cells after.
- The name truncates on an inner `<span>`, never on the flex row or the button (tested at `:202`).
- `rankPlayers` filters into a new array and never sorts `data` in place (StatsPage shares the array with `AggregateStatsTable`).

### Integration Points
- `frontend/src/features/stats/StatsPage.tsx:147` — `<TopPerformersTable data={aggregateStats} />`; no prop or API change needed.

</code_context>

<specifics>
## Specific Ideas

No specific visual references. "Same as today, two more places" is the brief.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — keyword match only; a standing gsd-core monitor, deliberately unmapped.
- `2026-11-12-explore-coordinated-postgres-18-upgrade.md` — keyword match only; belongs to Phase 140 (OPS-29).
- `2026-11-05-fix-stale-archived-verification-reports.md` — keyword match only; belongs to Phase 140 (VER-01).
- `2026-11-05-make-repo-public-with-license.md` — keyword match only; a later milestone.

</deferred>

---

*Phase: 137-top-5-performers*
*Context gathered: 2026-11-15*
