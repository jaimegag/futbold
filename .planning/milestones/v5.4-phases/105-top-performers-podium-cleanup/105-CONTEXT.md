# Phase 105: Top Performers Podium Cleanup - Context

**Gathered:** 2026-09-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Three small, frontend-only changes to the `/stats` Top Performers podium
(`frontend/src/features/stats/TopPerformersTable.tsx` and its test), with **no visible change**:

1. **STAT-20** — give each "+N more" / "Show less" button an accessible name carrying card + rank
   value. `aria-expanded` **already exists** (`TopPerformersTable.tsx:132`) — keep it, don't re-add it.
2. **STAT-21** — remove `place` from `PerformerRank` and from `rankPlayers`.
3. **TEST-23** — rename the name-sort test title so it stops claiming "case-insensitive"; the
   comparator (`localeCompare` + `playerId` tiebreak, `:46`) is unchanged.

Gate: `cd frontend && npm run lint && npm run test && npm run build` green.

</domain>

<decisions>
## Implementation Decisions

### Accessible name (STAT-20)
- **D-01:** Collapsed state `aria-label` uses the requirement's example form verbatim:
  **`Show {N} more {card noun} tied at {value} {unit}`** — e.g. `Show 4 more top scorers tied at 5 goals`,
  `Show 2 more top assisters tied at 3 assists`. Visible text stays `+{N} more`.
- **D-02:** Value only — **no ordinal** in the label (no "tied for 2nd"). The ordinal is already
  announced in the rank row directly above the button.
- **D-03:** Expanded state `aria-label` mirrors the context: **`Show less, {card noun} tied at {value} {unit}`**
  — e.g. `Show less, top scorers tied at 5 goals`. Visible text stays `Show less`.
- **D-04:** **Accepted residual — WCAG 2.5.3 label-in-name.** The collapsed label does not contain the
  visible string `+N more`, so a voice-control user saying "click plus 4 more" may not hit it.
  Operator chose the requirement's wording over the label-in-name-compliant `+4 more top scorers…`
  form knowingly. Do not "fix" this in planning or review; it is a decision, not a defect.
- **D-05:** **No `aria-controls`.** Not required by STAT-20, weak screen-reader support; label +
  `aria-expanded` carry the meaning. Don't add ids/`useId` for it.

### `place` removal (STAT-21)
- **D-06:** Delete `place` from the `PerformerRank` interface (`:19`) and from `rankPlayers`' return
  (`:41`). In `TopPerformersTable.test.tsx:44-48`, **just drop the `place: N` key** from the three
  `toMatchObject` calls — keep `ordinal`/`value`. The rendered 1st/2nd/3rd assertion the requirement
  asks for is already carried by the existing STAT-18 render test (`:258`); no new render test.

### Test title (TEST-23)
- **D-07:** Rename only the title at `TopPerformersTable.test.tsx:77`. Assertions and the comparator
  stay byte-identical. Truly case-insensitive sorting is Out of Scope (REQUIREMENTS.md, operator call).

### Workflow routing
- **D-08:** **Skip `/gsd-ui-phase 105`** despite ROADMAP `UI hint: yes` — nothing visible changes and
  the only copy (the labels) is locked above. Next step is `/gsd-plan-phase 105`.

### Claude's Discretion
- **Singular/plural forms** in the label: `Show 1 more top scorer tied at 1 goal` (singular noun for
  N=1, singular unit for value=1). Planner picks the helper shape (inline ternary vs a small
  function); keep it in `TopPerformersTable.tsx`, don't create a shared i18n/pluralize utility.
- Card noun/unit derivation — likely extend the local `cards` array (`:69-72`) with a noun/unit per
  card rather than string-munging `card.title`.
- Exact wording of the new TEST-23 title (must describe what the test proves: `localeCompare` order
  of names, ascending `playerId` tiebreak for identical names).

### Folded Todos
- `2026-09-24-podium-more-button-accessible-name.md` (102 IN-02) → STAT-20 / D-01…D-05.
- `2026-09-24-performer-rank-place-unused-field.md` (102 IN-03) → STAT-21 / D-06.
- `2026-09-24-topperformers-test-title-case-insensitive.md` (102 IN-01) → TEST-23 / D-07.
All three carry `resolves_phase: 105`; close them at phase completion (see CLAUDE.md — a phase that
goes through `/gsd-verify-work` does NOT auto-close its todos).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & scope
- `.planning/REQUIREMENTS.md` — STAT-20, STAT-21, TEST-23 and the Out of Scope table (no
  case-insensitive comparator, no rendered place labels).
- `.planning/ROADMAP.md` §"Phase 105" — success criteria 1–4.

### Origin of the residuals
- `.planning/milestones/v5.3-MILESTONE-AUDIT.md` — names IN-01/02/03 as residuals.
- `.planning/milestones/v5.3-phases/102-stats-podium/` — Phase 102 CONTEXT/REVIEW/UI-REVIEW that
  introduced the podium and the "+N more" control (D-09, D-12 referenced in code comments).

### Project rules
- `CLAUDE.md` §"Testing & Verification" — frontend gate must actually be run.
- `CLAUDE.md` §"UI Components" — "assert the negative" / which-element guidance (existing test `:469`
  already asserts the control is a real BUTTON; keep it passing).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `cards` array (`TopPerformersTable.tsx:69-72`) — already carries `title` + `stat` per card; the
  natural place to add the label noun/unit.
- `hiddenCount` / `isExpanded` / `rank.value` are all in scope at the button (`:95-100`).

### Established Patterns
- `VISIBLE_NAMES_PER_RANK = 3` and `RANK_ORDINALS` are module-level consts; `rankPlayers` is
  exported only for tests under an `eslint-disable react-refresh/only-export-components` block.

### Integration Points / Test impact (important for planning)
- **Setting `aria-label` replaces the button's accessible name.** 14 existing queries in
  `TopPerformersTable.test.tsx` (`:368, 387, 401, 407, 413, 431, 433, 437, 438, 453, 454, 464, 465, 475`)
  find the button via `getByRole('button', { name: '+N more' | 'Show less' })` and **will go red by
  design**. Update them to the new accessible names (that also becomes STAT-20's label coverage),
  and keep at least one assertion on the **visible** text (`textContent` `+N more` / `Show less`) to
  prove "no visible change".
- Red-check the new label assertions against the unfixed component (project memory:
  red-check every regression test).
- `StatsPage.tsx:147` is the only consumer; no API/backend change, no migration.

</code_context>

<specifics>
## Specific Ideas

- Label examples to use verbatim in tests: `Show 4 more top scorers tied at 5 goals`,
  `Show less, top scorers tied at 5 goals`.

</specifics>

<deferred>
## Deferred Ideas

- Label-in-name (WCAG 2.5.3) compliance for the collapsed label — consciously declined (D-04); revisit
  only if a voice-control user reports it.

### Reviewed Todos (not folded)
- `2026-09-24-match-event-timeline-return-paths.md`, `2026-09-24-show-substitutions-aria-live-count.md`,
  `2026-09-24-hidden-only-substitutions-branch-browser-check.md` — belong to Phase 106.
- `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — belongs to Phase 107.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — standing monitor, out of scope.

</deferred>

---

*Phase: 105-top-performers-podium-cleanup*
*Context gathered: 2026-09-24*
