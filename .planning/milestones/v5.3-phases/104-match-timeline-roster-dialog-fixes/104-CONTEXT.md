# Phase 104: Match Timeline & Roster Dialog Fixes - Context

**Gathered:** 2026-09-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Two independent frontend items:

1. **MATCH-12** — a "Show substitutions" control on the match events timeline that hides and
   re-shows every SUBSTITUTION event (OUT-only included). Subs are shown by default, the state is
   per page view (no persistence), and goals and cards are never affected.
2. **ROST-12** — diagnose the observed still-mounted-after-close `PlayerForm` dialog by reading
   `data-state` after a successful create and after Cancel, then either fix a real defect or close
   the todo with the evidence recorded.

The timeline renders in exactly one place: `MatchEventTimeline`, mounted only by
`MatchEventsSection` on `/matches/:id` (inside `ProtectedRoute`). "Wherever it renders" (SC-1)
therefore means that one surface, for every session user whether or not `canWrite` is true.

</domain>

<decisions>
## Implementation Decisions

### Toggle control and placement (MATCH-12)
- **D-01:** The control is a checkbox labelled "Show substitutions", checked by default, built on
  the existing `frontend/src/components/ui/checkbox.tsx`. No new Switch component.
- **D-02:** It sits on its own row between the "Match Events" h2 row and the timeline card. The h2
  row (title plus the manager-only "Edit events" button) is unchanged.

### Toggle visibility rules (MATCH-12)
- **D-03:** The checkbox renders only in timeline mode, never in the edit grid. The grid always
  shows every row, since it saves the whole match's rows.
- **D-04:** The checkbox renders only when the match has at least one SUBSTITUTION event. A match
  with zero subs shows no checkbox.
- **D-05:** Shown to every viewer of the timeline, write-capable or not. It is not gated on
  `canWrite`.
- **D-06:** The hide state lives in `MatchEventsSection` (plain `useState`, default shown), so it
  survives an "Edit events" → "Back to timeline" round trip. It still resets on reload or a new
  visit, which satisfies SC-2. No localStorage (out of scope per REQUIREMENTS.md).

### Hidden-state feedback (MATCH-12)
- **D-07:** When unchecked, the label carries the hidden count, e.g. "Show substitutions (4)".
  When checked, the label is plain "Show substitutions" with no count. The count covers all
  SUBSTITUTION events, OUT-only included.
- **D-08:** If hiding subs leaves no events, render a muted line in the same style as "No events
  recorded yet." with wording along the lines of "Only substitutions recorded — they're hidden."
  The checkbox stays visible above it. This differs from the true zero-events state, which keeps
  its existing copy.
- **D-09:** The "minute not recorded" divider is driven by the filtered list. It disappears when
  every untimed event was a hidden sub (the existing `untimed.length > 0` check, applied after
  filtering).
- **D-10:** Filtering uses the event type only (`eventType === 'SUBSTITUTION'`). GOAL (including
  own and opponent goals), YELLOW_CARD and RED_CARD are never filtered (SC-3). Reuse the existing
  predicates in `MatchEventTimeline.tsx`; do not add a second definition of what counts as a sub.

### ROST-12 follow-through
- **D-11:** The diagnosis covers both `PlayerForm` call sites.
  - `/roster` (`RosterPage`): add → successful create, add → Cancel, and edit → Cancel.
  - `/players/:id` (`PlayerDetailPage`, manager session): edit → Cancel and edit → successful save.

  For each, read the dialog node's `data-state` (and whether it is visible), not just whether
  `[role="dialog"]` is present. Create and Cancel are not `confirm()`-guarded, so Claude-in-Chrome
  can drive them. Do not touch Deactivate or Delete.
- **D-12:** If every case reads `data-state="closed"` (or the node is gone), this is expected
  Radix behaviour. Record the per-case evidence in the todo, then move it to
  `.planning/todos/completed/`. No code change.
- **D-13:** If any case reads `"open"` or shows a visible dialog, that is a real defect. Fix it and
  add a vitest regression test asserting that no open dialog remains after a successful submit and
  after Cancel. Red-check the test by reverting the fix and confirming it fails, then prove the
  fix in a real browser as well.

### Workflow
- **D-14:** Skip `/gsd-ui-phase 104`, even though the ROADMAP marks the phase `UI hint: yes`
  (same call as Phase 103 D-08). The only new UI is one checkbox row and one muted line, and
  D-01..D-09 already fix control, placement, label, count and empty state. Next step is
  `/gsd-plan-phase 104`.

### Claude's Discretion
- Exact wording of the D-08 muted line, and checkbox/label spacing, kept consistent with the
  existing muted-text and `ui/label.tsx` conventions.
- How the state crosses from `MatchEventsSection` into `MatchEventTimeline`. The timeline owns the
  events query, so the checkbox may render inside the timeline with state passed as props, or the
  section may read the same query key. Either works, as long as D-03, D-04 and D-06 hold.
- Test shape for MATCH-12: extend `MatchEventTimeline.test.tsx` / `MatchEventsSection.test.tsx`.

### Folded Todos
- **`.planning/todos/pending/2026-09-22-playerform-dialog-remains-mounted-after-close.md`**
  (`resolves_phase: 104`). This todo is ROST-12 itself: a DOM-presence observation from Phase 100
  verification, with no `data-state` or visibility reading and no named surface. Its "How to
  investigate" steps are the basis for D-11..D-13. Close it with evidence per D-12 or D-13.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — MATCH-12, ROST-12, and the Out of Scope row excluding localStorage persistence
- `.planning/ROADMAP.md` § "Phase 104" — success criteria 1–4

### ROST-12
- `.planning/todos/pending/2026-09-22-playerform-dialog-remains-mounted-after-close.md` — the observation, what is not established, and the investigation steps
- `CLAUDE.md` § "Form Patterns" — the Dialog reset rule (`open` in the reset `useEffect` deps)
- `CLAUDE.md` § "API Conventions" — native `confirm()` blocks browser automation (Deactivate and Delete)

### Project rules
- `CLAUDE.md` § "Testing & Verification" — the frontend gate `cd frontend && npm run lint && npm run test && npm run build` is mandatory

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/components/ui/checkbox.tsx`, `ui/label.tsx`: the D-01 control.
- `MatchEventTimeline.tsx`:
  - `isOutOnlySubstitution()` and `sortEventsForTimeline()` are already exported or local. Filter
    before partitioning so the divider (D-09) follows automatically.
  - The existing "No events recorded yet." muted `<p>` is the style reference for D-08.

### Established Patterns
- `MatchEventsSection` already owns cross-mode state (`mode`, `gridDirty`) with plain `useState`.
  D-06 adds a sibling state there.
- `MatchEventTimeline` owns the `queryKeys.matches.events(matchId)` query. D-04 (only render when
  subs exist) needs that data at the render site.

### Integration Points
- `frontend/src/features/match/MatchEventsSection.tsx`: the timeline/edit mode switch; the checkbox row goes between its h2 row and the timeline.
- `frontend/src/features/match/MatchEventTimeline.tsx`: filtering, count and empty-state logic.
- `frontend/src/features/roster/PlayerForm.tsx:93`: `<Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>`. `onSubmit` calls `onClose()` after success.
- `frontend/src/features/roster/RosterPage.tsx:131`: `formOpen` / `handleCloseForm`.
- `frontend/src/features/player-detail/PlayerDetailPage.tsx:223`: `editOpen` / `setEditOpen(false)`.

</code_context>

<specifics>
## Specific Ideas

- Checked: `☑ Show substitutions`. Unchecked: `☐ Show substitutions (4)`.
- Correct route for the roster is `/roster`, never `/players`. `/players/:id` is the player detail page.

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`
  (gsd-core defect 2, `milestone_name` read path). It matched on keywords only. It is a tooling
  monitor, excluded from v5.3 by REQUIREMENTS.md's Out of Scope table.

</deferred>

---

*Phase: 104-match-timeline-roster-dialog-fixes*
