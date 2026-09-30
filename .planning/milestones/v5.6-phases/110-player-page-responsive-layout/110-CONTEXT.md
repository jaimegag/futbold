# Phase 110: Player Page Responsive Layout - Context

**Gathered:** 2026-09-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Two layout fixes on `/players/{id}`, in all three reachable layouts (manager, session-viewer,
token `?token=`):

1. **VIEW-16:** The page-level filter row (view `Select` + Season/Tournament `MultiSelectDropdown`,
   lifted to the page in Phase 109) stacks onto separate rows at narrow widths, so the dropdown's
   menu is no longer cropped on the right below 360px.
2. **VIEW-17:** The Pitch view's position bubbles, labels and values are sized relative to the
   pitch's own width at every viewport, instead of switching to `/stats`' fixed-px desktop sizing
   at 640px and wider.

Frontend-only. `/cards`, `/stats` and `/matches` are unchanged, and so is `/stats`' pitch at every
width. No backend, schema or endpoint change. V16 stays free.

</domain>

<decisions>
## Implementation Decisions

### Filter row stacking (VIEW-16)
- **D-01:** The filter row stacks below **768px (Tailwind `md`)**, the same breakpoint `/matches`
  uses (`MatchesPage.tsx`: `flex flex-col gap-3 md:flex-row`). At `md` and wider the row stays
  side-by-side exactly as Phase 109 shipped it. The user first picked 640px, then chose `md` so the
  app has a single "filters stack below `md`" convention. The player page's row is capped at 357px,
  so stacking between 640 and 768px costs nothing.
- **D-02:** When stacked, the view `Select` and the dropdown each span the full column width (the
  357px-capped column, minus page gutters at narrow viewports). The `Select`'s `w-40` applies only
  at `md` and wider.
- **D-03:** The same row logic applies to the Season dropdown (By Season) and the Tournament
  dropdown (By Tournament). They sit in the same slot, so one rule covers both. With All Time
  selected there is no dropdown, and the lone `Select` follows the same stacked-width rule.

### Dropdown menu (VIEW-16)
- **D-04:** The fix is **page-local**, confined to `PlayerDetailPage.tsx`'s `filterRow`. The shared
  `MultiSelectDropdown` (also used by `/cards`, `/stats`, `/matches`, `PlayerTradingCard`) is not
  modified. Only if a 320px real-browser check *still* shows cropping after stacking may the shared
  component change, and then only behind a new **opt-in** prop that the player page alone passes,
  so the other callers stay byte-unchanged (SC-2).
- **D-05:** A tournament name wider than the menu **wraps onto two lines** (never ellipsis), with
  the checkbox aligned to the first line. Names with spaces already wrap as flex-item text by
  default. If the browser check shows a label overflowing anyway, the wrap fix goes through the
  D-04 opt-in route, never a global change.

### Pitch sizing (VIEW-17)
- **D-06:** Add an **optional opt-in prop** to `PositionPitchCard` (e.g. `sizing="fluid"`; the
  planner picks the name) that forces the existing `phonePitchSizing` (cqw) branch regardless of
  viewport. `PlayerPitchView` passes it. `/stats`' `PitchView` omits it, so its default
  viewport-gated path (`useIsPhoneViewport` + the desktop px formula) stays byte-identical (SC-4).
  No new sizing constants: proportions match below-640px by construction.
- **D-07:** The **whole** phone branch applies: dot size, label size, value size and the
  value-print threshold (`showValue`) all come from `phonePitchSizing`. At the 357px cap the player
  page looks exactly like a phone view of the same pitch, just larger.

### Process & verification
- **D-08:** No `/gsd-ui-phase 110` / UI-SPEC.md. The ROADMAP's `UI hint: yes` is deliberately
  waived because D-01…D-07 fix the visual contract using existing components and formulas. Route to
  `/gsd-plan-phase 110 --skip-ui` (same as 108 D-12, 109 D-14).
- **D-09:** Real-browser verification matrix (jsdom cannot observe layout — CLAUDE.md
  "UI Components"):
  - **Dropdown:** 320px in manager, session-viewer and token layouts, where the Tournament and
    Season menus must be fully visible with no horizontal page scroll. Also check 360 and 390px,
    plus 768px and desktop for no regression of the side-by-side row.
  - **Other pages:** `/cards`, `/stats`, `/matches` filter rows spot-checked at 320px and desktop,
    unchanged from before the phase.
  - **Pitch:** player page at 640, 1024 and 1440px, where the bubble-to-pitch-width ratio must
    match what 390px shows.
  - **`/stats` pitch:** a before/after comparison at 390 and 1024px shows it identical.
  - Any regression test must be red-checked against the pre-change code before being trusted, and
    must assert *which* branch/prop is taken (e.g. cqw units present on the player page, px on
    `/stats` at desktop), not class presence alone.

### Claude's Discretion
- Exact prop name/shape for D-06 (`sizing="fluid"`, `fluid`, `sizingMode`…), and whether
  `useIsPhoneViewport` is skipped entirely when the prop is set.
- Exact Tailwind classes for the stacked row (gap, alignment), as long as D-01…D-03 hold.

### Folded Todos
- **`.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md`** (tagged
  `resolves_phase: 110`). This is the VIEW-16 source: the Tournament dropdown menu was cropped on
  the right below 360px on the player page, found in Phase 109 UAT and believed pre-existing on the
  card's own filter row. Its notes (the popover is pinned to trigger width via
  `var(--radix-popover-trigger-width)`, the component is shared, jsdom can't see it) are the
  starting point for D-01…D-05. It moves to `completed/` when this phase closes. It goes through
  UAT, so close it by hand per CLAUDE.md: `close_phase_todos` does not run after verify-work.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope
- `.planning/ROADMAP.md` §"Phase 110: Player Page Responsive Layout" — goal and success criteria SC-1…SC-5
- `.planning/REQUIREMENTS.md` — VIEW-16, VIEW-17 (and Out of Scope table: `/cards`/`/stats`/`/matches` dropdowns, `/stats` pitch at ≥640px)
- `.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md` — folded todo (VIEW-16 origin)

### Prior phase decisions
- `.planning/milestones/v5.5-phases/109-pitch-view/109-CONTEXT.md` — D-01…D-03 (page-level shared filter row), D-06 (357px pitch cap), D-09 (reuse `PositionPitchCard`, `/stats` unchanged), D-14 (UI-SPEC waiver), D-15 (real-browser verification)
- `.planning/milestones/v5.5-phases/109-pitch-view/109-UAT.md` — where the dropdown crop was found
- `.planning/milestones/v5.1-phases/98-player-card-mobile-polish/` — STAT-17 / D-98-06…09: phone pitch sizing, why the gate is viewport-based on `/stats`, the `phonePitchSizing` arithmetic (98-03-PLAN.md)

### Design
- `.claude/skills/sketch-findings-futbold/references/stats-position-view.md` — pitch coordinates, dot sizing, "What to Avoid"
- `.claude/skills/sketch-findings-futbold/references/public-player-page.md` — token player page notes

### Project rules
- `CLAUDE.md` §"UI Components" — `truncate`/flex traps, check computed `display`, real-browser proof for layout, assert the negative
- `CLAUDE.md` §"Testing & Verification" — frontend gate: `cd frontend && npm run lint && npm run test && npm run build`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — `PositionPitchCard` (exported, line ~193), `phonePitchSizing` / `PHONE_PITCH_SIZING` (exported), `useIsPhoneViewport` + `PHONE_MEDIA_QUERY` `(max-width: 639.98px)`, desktop formula `size = 21 + share*26` px. The pitch box already has `[container-type:inline-size]`, so cqw resolves against the pitch width.
- `frontend/src/features/match/MatchesPage.tsx` (~line 177) — the stacking pattern to mirror: `flex flex-col gap-3 md:flex-row md:items-end md:gap-4`, children `w-full md:w-48` / `w-full md:w-64`, `triggerClassName="w-full"`.
- `frontend/src/components/ui/multi-select-dropdown.tsx` — `PopoverContent align="start"`, `style={{ width: "var(--radix-popover-trigger-width)" }}`. The menu is exactly as wide as the trigger.

### Established Patterns
- Phase 109's filter row (`PlayerDetailPage.tsx` ~line 189): `flex flex-col items-center` wrapper → inner `flex items-center gap-2 mb-4 max-w-[357px] mx-auto` with `SelectTrigger className="w-40"` + `flex-1 min-w-0` dropdown wrapper. At 320px this leaves the Tournament trigger (and therefore the menu) roughly 130px wide, and the inner row has no `w-full`, so it sizes to content. That is the likely crop mechanism, but it is unverified, so confirm it in a browser.
- Optional-prop-with-safe-default for shared rendering (109 D-07 `showName = true`) is the precedent for D-06.

### Integration Points
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `filterRow` (the only markup D-01…D-05 change).
- `frontend/src/features/player-detail/PlayerPitchView.tsx` — the `<PositionPitchCard … showName={false} />` call gains the D-06 prop.
- Tests: `PlayerDetailPage.test.tsx`, `PlayerPitchView.test.tsx`, `PositionBreakdownTable.test.tsx` (pins `phonePitchSizing` arithmetic and the `/stats` desktop path).

</code_context>

<specifics>
## Specific Ideas

- "Filters stack below `md`" should read as one convention shared by `/matches` and the player page.
- The player-page pitch at desktop should look like the phone view of the same pitch, not like a `/stats` grid card.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — keyword-only match (gsd/path/phase); tooling standing monitor, out of scope for a UI layout phase.

</deferred>

---

*Phase: 110-player-page-responsive-layout*
*Context gathered: 2026-09-27*
