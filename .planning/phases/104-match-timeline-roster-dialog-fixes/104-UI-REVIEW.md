# Phase 104 — UI Review

**Audited:** 2026-09-23
**Baseline:** Abstract 6-pillar standards (no UI-SPEC.md; D-14 explicitly skipped `/gsd-ui-phase 104`)
**Screenshots:** Not captured — the changed surface (`/matches/:id`, timeline view) sits behind `ProtectedRoute` session auth, and real-browser UAT already ran against it and passed (104-UAT.md, tests 1–2, 2026-09-23), covering exactly the visual-contract items a screenshot pass would otherwise check (placement, 390px fit, zero-substitution case). Re-capturing screenshots here would duplicate that evidence rather than add to it, which is disproportionate to a one-checkbox-row surface per CLAUDE.md's test/guard calibration rules. This audit is therefore code-based, cross-checked against the UAT record.

**Scope confirmed:** Plan 01 changed `frontend/src/features/match/MatchEventTimeline.tsx` and `MatchEventsSection.tsx` (plus their test files) to add a "Show substitutions" checkbox row. Plan 02 (ROST-12) is diagnosis-only — confirmed via `git diff --stat` in the plan's own self-check that no file under `frontend/src/features/roster` or `frontend/src/features/player-detail` changed. This review does not re-audit roster/PlayerForm since nothing there changed.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Contextual, specific copy ("Show substitutions (17)", D-08 hidden-only line) — no generic labels introduced. |
| 2. Visuals | 4/4 | Checkbox+Label pairing reuses the one existing precedent (`multi-select-dropdown.tsx`) exactly; no new visual language invented. |
| 3. Color | 4/4 | Zero new colors. No hardcoded hex/rgb in the diff; existing `EVENT_TINT`/`GoalIcon` colors are unchanged code, not part of this phase's diff. |
| 4. Typography | 4/4 | Reuses `text-sm`/`text-muted-foreground` conventions already established elsewhere in the same file. No new size or weight introduced. |
| 5. Spacing | 4/4 | `flex items-center gap-2 mb-3` matches the sibling h2 row's `mb-3` and the codebase's existing gap-2 convention; no arbitrary values. |
| 6. Experience Design | 3/4 | Loading/error/empty/hidden-only states are all handled and unit-tested, but the accessible-name-only count update (no `aria-live`) is a real screen-reader gap, and the D-08 hidden-only branch has never been exercised against real seeded data in a browser (plan's own admission). |

**Overall: 23/24**

---

## Top 3 Priority Fixes

1. **No `aria-live` announcement when the hidden count changes** — a screen-reader user who toggles the checkbox gets a state change but no guaranteed announcement of the new "(N)" count baked into the label text, since assistive tech reliably re-announces `aria-checked` on click but not necessarily the full accessible name recomputed from label text. Fix: add a visually-hidden `aria-live="polite"` span reporting "N substitutions hidden" alongside the checkbox row, or accept this as a named residual given the feature's low-stakes, sighted-manager-primary usage — but it should be a decision, not an oversight.

2. **D-08 hidden-only branch ("Only substitutions recorded — they're hidden.") has zero real-browser confirmation** — `104-01-SUMMARY.md` states this state is "unlikely reachable with real data" and relies solely on its vitest test for proof; `104-UAT.md` does not exercise it. The vitest test proves the JSX renders, not that the muted-line styling/spacing reads correctly next to the checkbox row in a live layout. Fix: seed one throwaway match with only substitution events (via "Edit events", then revert) and eyeball the D-08 branch once, closing the gap the SUMMARY itself flags as unverified.

3. **Unbounded count width has no verified narrow-viewport behavior** — the label text grows with `substitutionCount` (e.g., a match with 17 subs already renders "Show substitutions (17)"); the 390px UAT check (test 1) doesn't distinguish whether it was run in the checked or unchecked (counted) state. A theoretical match with a larger sub count (e.g., "(23)") pushes the label further right at phone width. Low risk given typical match sub counts, but worth a one-time spot check at 390px specifically with the checkbox unchecked, to close what the UAT record leaves ambiguous.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- `MatchEventTimeline.tsx:331`: `Show substitutions{!showSubstitutions ? \` (${substitutionCount})\` : ''}` — matches D-07 exactly, single source of the count via the same `isSubstitution` predicate used for filtering (no drift risk).
- `MatchEventTimeline.tsx:343`: "Only substitutions recorded — they're hidden." — specific, distinguishes from the pre-existing "No events recorded yet." (line 309) rather than overloading it. Uses a literal apostrophe/em-dash per the project's established convention (CLAUDE.md has no unescaped-entities lint rule).
- No grep hits for `Submit|Click Here|OK|Cancel|Save` introduced by this phase's diff (the pre-existing `MatchEventsSection.tsx` "Save events" copy at line 82 predates this phase).

### Pillar 2: Visuals (4/4)
- Checkbox/Label sibling structure (`MatchEventTimeline.tsx:324-333`) is a direct structural copy of the one existing precedent named in the plan's own `<read_first>` (`multi-select-dropdown.tsx:130-160`) — not a new pattern invented ad hoc.
- Focal point of the page (the timeline card) is unchanged; the new row sits clearly subordinate to it, both visually (smaller row, `mb-3` gap) and in DOM order.
- The checkbox is never icon-only — it carries a visible, clickable `Label` (`cursor-pointer`), so no aria-label-only affordance risk here.

### Pillar 3: Color (4/4)
- `grep -c "#[0-9a-fA-F]" MatchEventTimeline.tsx MatchEventsSection.tsx` shows only pre-existing `EVENT_TINT` hex values and the deliberately-rgb() `GoalIcon` stroke — both predate this phase and are explicitly commented as intentional (see the file's own D-04 comment about avoiding an accidental hex match against a forbidden maroon table header literal). No new color added for the checkbox/label/muted-line — all inherit component defaults or `text-muted-foreground`.

### Pillar 4: Typography (4/4)
- Font sizes used: `text-sm` (label, D-08 line) and `text-lg font-semibold` (unchanged h2). Consistent with the file's existing `text-sm`/`text-xs` scale — no new size tier introduced.
- No new font-weight class added.

### Pillar 5: Spacing (4/4)
- `flex items-center gap-2 mb-3` (checkbox row) vs. the h2 row's `flex items-center justify-between mb-3` — same `mb-3` bottom margin convention, keeping vertical rhythm consistent down the section.
- No arbitrary bracket values (`grep -n '\[.*px\]\|\[.*rem\]'` on both files returns nothing for this phase's additions).

### Pillar 6: Experience Design (3/4)
- **Loading:** unaffected — pre-existing "Loading match events..." branch still runs before the checkbox row can render (`isPending` check at line 304 precedes the filter logic).
- **Error:** unaffected — pre-existing error branch (line 293) unaffected by the new props.
- **Empty (true zero-events):** unchanged copy and branch, confirmed distinct from D-08 by a dedicated grep in the plan's acceptance criteria.
- **Empty (all-hidden, D-08):** implemented and unit-tested (Test 3, `104-01-SUMMARY.md`), but never exercised in a live browser — see Priority Fix #2.
- **Disabled/concurrency:** the toggle is deliberately never disabled (it's a pure client-side filter with no async operation), which is correct — no spinner or race is possible here. Cache-integrity and refetch-while-hidden are both unit-tested (Task 3, tests e/f), directly addressing the concurrency edge.
- **Accessibility gap:** see Priority Fix #1 — no `aria-live` region backs the count-in-label pattern, which is a defensible but unexamined choice, not a documented decision (no D-number covers it in 104-CONTEXT.md).
- **Idempotency:** proven twice over (unit test cycles the toggle 4x; ROST-12's C2-repeat idempotency separately verified, though that's the other requirement in this phase).

---

## Registry Safety

Not applicable — `components.json` exists in this repo, but no third-party registry block was installed or referenced by this phase (D-01/D-14 explicitly reuse `ui/checkbox.tsx` and `ui/label.tsx`, both pre-existing shadcn-official components). Registry audit: 0 third-party blocks checked, none applicable.

---

## Files Audited
- `frontend/src/features/match/MatchEventTimeline.tsx`
- `frontend/src/features/match/MatchEventsSection.tsx`
- `.planning/phases/104-match-timeline-roster-dialog-fixes/104-01-SUMMARY.md`
- `.planning/phases/104-match-timeline-roster-dialog-fixes/104-01-PLAN.md`
- `.planning/phases/104-match-timeline-roster-dialog-fixes/104-02-SUMMARY.md`
- `.planning/phases/104-match-timeline-roster-dialog-fixes/104-02-PLAN.md`
- `.planning/phases/104-match-timeline-roster-dialog-fixes/104-CONTEXT.md`
- `.planning/phases/104-match-timeline-roster-dialog-fixes/104-UAT.md`
