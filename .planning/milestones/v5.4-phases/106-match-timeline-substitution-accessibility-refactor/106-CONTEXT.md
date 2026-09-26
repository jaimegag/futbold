# Phase 106: Match Timeline Substitution Accessibility & Refactor - Context

**Gathered:** 2026-09-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Frontend-only, one component: `frontend/src/features/match/MatchEventTimeline.tsx` (+ its test),
rendered on `/matches/:id` via `MatchEventsSection`. **No visible change.**

1. **MATCH-15** — the empty-state and substitutions-hidden messages come from one sub-component
   instead of separate early returns; existing test assertions untouched.
2. **MATCH-13** — a visually hidden `aria-live="polite"` region announces the hidden-substitution
   count when "Show substitutions" is unchecked; silent while shown.
3. **MATCH-14** — the substitutions-only + toggle-off state is confirmed in a real browser at
   1280px and 390px on a throwaway match, which is removed afterward.

Gate: `cd frontend && npm run lint && npm run test && npm run build` green.

**Why 13 and 15 are coupled (drives D-03):** today the checkbox row is rendered by two different
returns — the card branch and the D-08 hidden-only branch (`MatchEventTimeline.tsx:338`).
Unchecking on a subs-only match swaps branches, so a live region living in that row would unmount
and remount already populated, which screen readers generally do not announce. The refactor must
remove that swap.

</domain>

<decisions>
## Implementation Decisions

### Refactor scope (MATCH-15)
- **D-01:** Unify **only** the empty ("No events recorded yet.") and hidden-only ("Only
  substitutions recorded — they're hidden.") messages — exactly what MATCH-15 names. The
  `isError` and `isPending` early returns stay as they are (they precede having any events).
- **D-02:** Shape is a small **local sub-component** in the same file (e.g.
  `<TimelineMessage state=… />`), not a bare string map. Message copy and classes
  (`text-sm text-muted-foreground`) are byte-identical to today.
- **D-03:** **Locked structural requirement** — after the loading/error guards, the component has
  one render path whose wrapper keeps the checkbox row (and its live region) at a stable DOM
  position, followed by either the message sub-component or the timeline card. Toggling the
  checkbox on a subs-only match must not unmount/remount the checkbox row. The true-empty state
  (zero events) has no checkbox row (D-04 from Phase 104 — `substitutionCount > 0`), unchanged.
- **D-04:** Existing tests in `MatchEventTimeline.test.tsx` / `MatchEventsSection.test.tsx` pass
  with **no edits to their assertions**. New tests are additive.

### Live region (MATCH-13)
- **D-05:** Text is pluralized: **`{N} substitutions hidden`**, singular **`1 substitution hidden`**.
  Inline ternary in the component — no shared pluralize utility (same call as Phase 105).
- **D-06:** Same count-only message in every hidden state, including subs-only. No
  "no other events" variant — the visible hidden-only line follows the checkbox in reading order.
- **D-07:** The region is `aria-live="polite"`, visually hidden (`sr-only`), lives with the checkbox
  row, and is **present but empty** while substitutions are shown (so it exists before its content
  changes). Visible label keeps its `(N)` count (Phase 104 D-07) — unchanged.
- **D-08:** Announcement is only required on **toggle**. Returning from "Edit events" to the timeline
  with subs still hidden (Phase 104 D-06 state survival) mounts the region already populated —
  whatever a screen reader does there is accepted. No effect/timing code to force or suppress it.

### Browser check (MATCH-14)
- **D-09:** The executor performs it with **Claude-in-Chrome** against the local app, with
  screenshots at 1280px and 390px as evidence in the SUMMARY; UAT only confirms that evidence.
  Nothing on the seed/check path is `confirm()`-guarded.
- **D-10:** Seed a **new throwaway match**, clearly named (e.g. `ZZ throwaway 106`), in an existing
  tournament via the UI, then add **only substitution events** via "Edit events". Never touch an
  existing match's events (`bulkReplaceEvents` replaces the whole set).
- **D-11:** Cleanup via **`DELETE /api/matches/{id}`** with an authenticated session (the UI Delete
  is `confirm()`-guarded and freezes browser automation — see CLAUDE.md API Conventions). Verify
  afterward: the match returns 404 and no longer appears in the `/matches` list. Record the
  evidence in the SUMMARY.

### Workflow
- **D-12:** **Skip `/gsd-ui-phase 106`** despite ROADMAP `UI hint: yes` — same call as Phases
  103/104/105. The only new element is an `sr-only` span; copy and placement are locked above.
  Next step is `/gsd-plan-phase 106`.

### Claude's Discretion
- Sub-component name and prop shape; whether the state is a string-literal union
  (`'empty' | 'hidden-only'`) or derived inline.
- Exact live-region element (`<span>`/`<div>`, `role="status"` or not — `aria-live="polite"` is the
  requirement) and its position within the checkbox row.
- Test shape for MATCH-13: assert the region's text when unchecked (plural and singular), that it is
  empty when checked, and that the checkbox row node is the **same node** before and after toggling
  on a subs-only match (proves D-03). Red-check each new test by reverting the change (memory:
  red-check every regression test). jsdom cannot prove an actual screen-reader announcement.
- Optionally read the live region's text in the browser during the D-09 check as extra evidence.

### Folded Todos
- `.planning/todos/pending/2026-09-24-show-substitutions-aria-live-count.md` (104 UI-REVIEW #1) →
  MATCH-13 / D-05…D-08. The todo's "or accept as residual" branch is decided: implement it.
- `.planning/todos/pending/2026-09-24-hidden-only-substitutions-branch-browser-check.md`
  (104 UI-REVIEW #2) → MATCH-14 / D-09…D-11.
- `.planning/todos/pending/2026-09-24-match-event-timeline-return-paths.md` (104 REVIEW info) →
  MATCH-15 / D-01…D-04. Its `do_at` ("only if the timeline gains another state") is overridden —
  the live region is the reason to do it now.

All three carry `resolves_phase: 106`. A phase that goes through `/gsd-verify-work` does **not**
auto-close its todos (CLAUDE.md) — close them by hand at phase completion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & scope
- `.planning/REQUIREMENTS.md` — MATCH-13, MATCH-14, MATCH-15
- `.planning/ROADMAP.md` §"Phase 106" — goal and four success criteria

### Prior decisions on this component
- `.planning/milestones/v5.3-phases/104-match-timeline-roster-dialog-fixes/104-CONTEXT.md` — MATCH-12
  toggle decisions D-01…D-10 (checkbox, `(N)` label, D-08 hidden-only line, `isSubstitution`
  single predicate, state owned by `MatchEventsSection`)
- `.planning/milestones/v5.3-phases/104-match-timeline-roster-dialog-fixes/104-UI-REVIEW.md` — source
  of the aria-live and browser-check findings (Top 3 Priority Fixes #1, #2)
- `.planning/milestones/v5.3-phases/104-match-timeline-roster-dialog-fixes/104-REVIEW.md` — source of
  the return-paths maintainability note
- `.planning/milestones/v5.3-MILESTONE-AUDIT.md` — names all three as residuals

### Project rules
- `CLAUDE.md` §"Testing & Verification" — frontend gate; §"API Conventions" — `confirm()` blocks
  browser automation (Delete must go through the API)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `isSubstitution` (`MatchEventTimeline.tsx:80`) — the single definition of a substitution; the
  live-region count must read the existing `substitutionCount` (`:314`), not recompute.
- `checkboxRow` (`:323-334`) — already built once and shared by both branches; natural home for the
  live region.
- `sr-only` class already used in this file (`:255`) for event-type labels.
- `aria-live="polite"` precedents: `features/roster/GetLinkDialog.tsx:245`,
  `features/player-detail/PlayerTradingCard.tsx:607`.

### Established Patterns
- Muted message style `text-sm text-muted-foreground` for both messages being unified.
- Loading guard must precede the empty check (comment at `:301-303`) — keep that ordering.

### Integration Points
- `MatchEventsSection` owns `showSubstitutions` state and passes it + the change handler in; its
  interface does not change.
- Route: `/matches/:id` → `MatchDetailPage` (inside `ProtectedRoute`, needs a manager session for
  the browser check).
- `DELETE /api/matches/{id}` — `backend/src/main/java/com/futbold/match/MatchController.java:55`.

</code_context>

<specifics>
## Specific Ideas

- Announcement examples: "4 substitutions hidden", "1 substitution hidden".
- Throwaway match name: `ZZ throwaway 106` (sorts last, obviously not real).

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — keyword match only; a
  watch-only gsd-core monitor (2026-08-22 operator decision), unrelated to this component.

</deferred>

---

*Phase: 106-match-timeline-substitution-accessibility-refactor*
*Context gathered: 2026-09-24*
