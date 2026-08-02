# Phase 76 — UI Review

**Audited:** 2026-08-02
**Baseline:** `.planning/phases/76-match-events-timeline/sketch/APPROVED-SKETCH.md` (human-approved sketch-gate contract — no UI-SPEC.md this phase), supplemented by abstract 6-pillar standards where the contract is silent.
**Screenshots:** not captured — per explicit task constraint this is a code-only audit (no Playwright/MCP tooling available in this session). Note: `curl localhost:5173` did return `200` during this audit, but the task instructions explicitly stated dev servers are not running and directed a code-only review; that instruction was followed rather than the ad hoc curl result.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Every contract-mandated string ("No events recorded yet.", "minute not recorded", "Own goal", "Opponent goal", "Edit events" / "Back to timeline") is reproduced verbatim; no generic labels found. |
| 2. Visuals | 3/4 | Solid hierarchy and icon accessibility overall, but own-goal/opponent-goal rows double up their type announcement (sr-only span + identical visible text) and a mobile Remove button is wrapped in a no-op `flex justify-end`. |
| 3. Color | 4/4 | D-03/D-04/D-11 color values reproduced exactly (hex-for-hex, or the disclosed `rgb()` equivalent); D-04's no-maroon-header rule is honored; no stray hardcoded colors outside the approved set. |
| 4. Typography | 4/4 | Font sizes map 1:1 to the sketch's literal px values (14px→`text-sm`, 12px→`text-xs`, 11px→justified `text-[11px]`, 18px h2→`text-lg`); weight usage stays within `font-medium`/`font-semibold`/`font-bold`. |
| 5. Spacing | 4/4 | Minute-rail width (32px→`w-8`), row gap (12px→`gap-3`), offset indent (24px exact), icon size (18px exact), and the Phase 75 card surface (`bg-white rounded-md border p-3`) all match the contract's literal values. |
| 6. Experience Design | 2/4 | `MatchEventTimeline` never distinguishes "loading" from "zero events" — a slow query renders the false "No events recorded yet." state on the phase's flagship read-first view, untested and unaddressed. |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **`MatchEventTimeline` shows a false empty state while its query is in flight** — `frontend/src/features/match/MatchEventTimeline.tsx:226-252`. User impact: any manager or public token viewer landing on a match with real events, on a slow connection, briefly (or not-so-briefly, on a bad mobile signal at a match) sees "No events recorded yet." — the exact opposite of the truth — before the real list appears. This undermines the phase's core "read-first" premise and is untested (no `isLoading` case exists in `MatchEventTimeline.test.tsx`). Fix: destructure `isLoading` from the `useQuery` call and render a neutral loading state (or simply render nothing / a skeleton) before falling into the `!events || events.length === 0` branch — do not treat `events === undefined` (still loading) the same as `events.length === 0` (confirmed empty).

2. **`MatchEventTable.tsx:392` re-derives `isOpponentGoal` inline instead of reusing the helper `MatchEventTimeline.tsx` already exports for exactly this purpose** — the 76-02-SUMMARY.md explicitly states `isOpponentGoal` was exported "for reuse," but 76-03/76-04 never imported it; the grid still computes `e.eventType === 'GOAL' && !e.isOwnGoal && e.playerId == null && !e.guestPlayerName` locally. User impact: none today (the two definitions are currently byte-identical), but this is precisely the two-renderings-can-drift failure mode D-14 was written to eliminate — a future edit to one derivation and not the other would silently desync which events the grid marks "Opponent" from which the timeline dims. Fix: import and call `isOpponentGoal` from `MatchEventTimeline.tsx` at `MatchEventTable.tsx:392` instead of re-deriving it.

3. **Own-goal / opponent-goal rows announce their type twice to assistive tech** — `frontend/src/features/match/MatchEventTimeline.tsx:100-109` (`srLabel`) + `166-183` (`EventPrimary`). For every other event type the `sr-only` span adds information the visible line doesn't carry (e.g. a yellow-card row's visible text is just the player's name; the sr-only span supplies "Yellow card"). For the own-goal/opponent-goal branches, the visible primary line already reads "Own goal" / "Opponent goal" verbatim, so the identical `sr-only` span makes a screen reader announce the same words twice per row. Minor, but avoidable: skip the `sr-only` span (or render `null`) when the visible text and the type label are identical strings.

Minor/lower-priority (not in the top 3, still worth a pass):
- `MatchEventTable.tsx:574-576` wraps the mobile card's `RemoveEventButton` in `<div className="flex justify-end">`, but the button itself renders `w-full` when `fullWidth` is set — `justify-end` on a full-width child is a no-op. Harmless but dead CSS; either drop the wrapper or drop `fullWidth` from that call site.
- `MatchEventTable.tsx`'s own events-read query (used to seed grid rows) has no visible error branch, unlike the new `MatchEventTimeline`'s error state — pre-existing, out of this phase's stated scope (D-14 only touched the read-only *branch*, not this query), but worth folding into a future pass since the two read paths now visibly differ in failure handling.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- Exact reuse of `"No events recorded yet."` in both `MatchEventTimeline.tsx:251` and `MatchEventTable.tsx:473,537` — the empty-state string never drifted across three render sites.
- `"minute not recorded"` divider text at `MatchEventTimeline.tsx:267` matches D-12/APPROVED-SKETCH.md literally.
- `"Own goal"` / `"Opponent goal"` labels (`MatchEventTimeline.tsx:168-169`) match D-11's mandated exact strings, and neither branch references `playerName`/`guestPlayerName` (verified: `EventPrimary`'s own-goal/opponent branches at lines 168-169 return static text only).
- Mode-toggle labels `"Edit events"` / `"Back to timeline"` (`MatchEventsSection.tsx:71`) match D-08 exactly, including the swap direction.
- The D-07 confirm copy (`MatchEventsSection.tsx:51`) names what's at stake ("unsaved event changes since the last save") rather than a generic "Are you sure?" — good practice, consistent with the project's `window.confirm` convention elsewhere.
- No generic `Submit`/`Click Here`/bare `OK`/`Cancel` strings found in any of the three new/modified files (grepped and confirmed empty).
- The new error copy `"Failed to load match events. Please try again later."` (`MatchEventTimeline.tsx:245`) isn't dictated by the contract (silent on error-state copy) but reads clearly and matches the tone of the rest of the app.

### Pillar 2: Visuals (3/4)
- Icon accessibility is strong: every glyph (`GoalIcon`, the lucide icons in `EventIcon`) carries `aria-hidden="true"` (`MatchEventTimeline.tsx:47,64`), and the desktop `RemoveEventButton`'s icon-only `×` carries `aria-label="Remove event"` (`MatchEventTable.tsx:357`) — pairing satisfied per the audit's own icon-only-button check.
- Visual hierarchy reads correctly: bold scorer/player names (`font-semibold`), a visibly muted assist sub-line (`text-xs text-muted-foreground`), and the offset/dimmed treatment for own/opponent goals (`opacity: 0.55` + `marginLeft: 24`) all match the contract and create clear primary/secondary distinction.
- **Finding (WARNING):** `srLabel` (`MatchEventTimeline.tsx:100-109`) returns the literal string `"Own goal"` / `"Opponent goal"` for those two branches, and `EventPrimary` (`166-183`) renders the identical visible text right next to it inside the same `<li>`. Every other event type's `sr-only` span adds information the visible line lacks (e.g. `"Yellow card"` next to a bare player name); these two branches instead duplicate the same words for assistive tech with no added value.
- **Finding (minor):** `MatchEventTable.tsx:574-576` — `<div className="flex justify-end"><RemoveEventButton ... fullWidth /></div>` — the `fullWidth` prop makes the button `w-full`, which fills the flex container regardless of `justify-end`; the wrapper class has no visible effect and should be dropped or reconciled.
- Focal point: the timeline sits directly under `MatchScoreboard` with no header bar (D-04 respected), and reads as a clear, singular content block on the page — no competing visual weight.

### Pillar 3: Color (4/4)
- `MatchEventTimeline.tsx` uses exactly the D-03/D-11 palette and nothing else: `#f59e0b` (yellow card), `#dc2626` (red card), `#0f172a` (substitution), `rgb(139, 28, 28)` (goal glyph — the disclosed, deliberate hex-avoidance documented in `MatchEventTimeline.tsx:30-33` and pre-cleared by the project's own convention note). Confirmed via grep: no colors outside this set appear in the file.
- D-04's no-maroon-header rule is honored: `MatchEventTimeline.tsx:257` uses `rounded-md border overflow-hidden bg-white` with zero occurrences of `BRAND_TABLE_HEADER_CLASS` or `#8b1c1c`/`8b1c1c` anywhere in the file (the goal glyph's identical color is expressed as `rgb(139, 28, 28)` specifically to keep this guard meaningful, per the file's own inline comment).
- `MatchEventTable.tsx` and `MatchEventsSection.tsx` use only semantic Tailwind/shadcn tokens (`text-destructive`, `border-destructive/30`, `text-muted-foreground`, `bg-background`) — no hardcoded hex anywhere in either file.
- Accent-color distribution stays proportionate: the maroon/amber/red accents are confined to the small event glyphs and the destructive Remove/error copy; the overwhelming majority of the surface is neutral text/border/background, consistent with a 60/30/10-style split.

### Pillar 4: Typography (4/4)
- Primary event line at `text-sm` (14px) matches the desktop sketch's `.event-primary { font-size: 14px }` exactly.
- Assist sub-line at `text-xs` (12px) matches the sketch's `.event-sub { font-size: 12px }` exactly.
- The "minute not recorded" divider uses `text-[11px]` (`MatchEventTimeline.tsx:264`) — an arbitrary Tailwind value, but a justified one: the sketch's `.divider-row { font-size: 11px }` has no matching default Tailwind step between `text-xs` (12px) and nothing smaller, so the arbitrary value is the correct-fidelity translation of a contract-mandated pixel value, not an ad hoc deviation.
- The section h2 (`text-lg`, 18px, `MatchEventsSection.tsx:68`) matches the sketch's `.mock-h2 { font-size: 18px }` and stays visually consistent with the sibling "Player Stats" h2 in `MatchDetailPage.tsx:407` (also `text-lg font-semibold`).
- Weight usage across the three files: `font-medium` (labels/muted metadata), `font-semibold` (primary content), `font-bold` (the minute rail only) — three weights total, a reasonable, purposeful set with no unexplained outliers.

### Pillar 5: Spacing (4/4)
- Minute rail: `w-8` (32px) matches the sketch's `.minute-rail { width: 32px }` exactly (`MatchEventTimeline.tsx:198`).
- Icon-to-body gap: `gap-3` (12px) matches the sketch's `.event-row { gap: 12px }` exactly (`MatchEventTimeline.tsx:193`).
- D-11 offset indent: `marginLeft: 24` (`MatchEventTimeline.tsx:205`) is the literal 24px from the approved D-11 pick, not an approximation.
- Icon size: `18` (both `width`/`height` on `GoalIcon` and `size={18}` on the lucide icons) matches the sketch's `.event-icon { width: 18px; height: 18px }` exactly.
- Card-stack surface (`MatchEventTable.tsx:540`: `bg-white rounded-md border p-3`) matches the Phase 75 card-stack convention referenced by both `76-CONTEXT.md` and `APPROVED-SKETCH.md` verbatim — same values as `MatchTable.tsx:181` and `TournamentTable.tsx`'s card surface.
- D-15 sticky bar respects the project's z-index ladder exactly: `sticky bottom-0 z-10` (`MatchEventTable.tsx:585`), with zero occurrences of `top-16`, `z-20`, or `z-50` in the file — confirmed by the plan's own automated gate and independently re-checked here.
- Row padding (`px-4 py-3`, i.e. 16px/12px) is a close but not pixel-exact translation of the sketch's `padding: 11px 16px` (12px vs 11px vertical) — a 1px difference from rounding to the nearest Tailwind step, immaterial at this scale.

### Pillar 6: Experience Design (2/4)
- **Finding (WARNING, top priority — see Top 3 Fixes #1):** `MatchEventTimeline` (`226-252`) destructures only `data: events, isError, error` from its `useQuery` call — `isLoading`/`isPending` is never read. Because `events` is `undefined` while the query is in flight, the component's `!events || events.length === 0` check (line 250) is true during loading, so it renders the exact same `"No events recorded yet."` copy as a genuinely empty match. This is untested: `MatchEventTimeline.test.tsx` has no case that asserts behavior while the query is pending (only resolved-empty and resolved-with-data cases). For the phase's stated "read-first" premise — every viewer, including an unauthenticated token viewer possibly on a poor mobile connection at the pitch, lands here by default — this is a real, user-visible correctness gap.
- Error handling is otherwise solid and new to this phase: `MatchEventTimeline.tsx:235-248` renders a visible failure message and logs via `console.error` in a `useEffect` keyed on the query error — following the Phase 70 WR-02 precedent as the plan required. This is a net improvement over the pre-existing grid, which has no equivalent error branch on its own read query.
- Disabled-state correctness: "Save events" stays disabled while `!isDirty || bulkReplaceEvents.isPending` (`MatchEventTable.tsx:596`), unchanged from before this phase and correctly preserved through the responsive refactor.
- D-07's discard-or-stay guard is well covered: `MatchEventsSection.test.tsx` exercises the clean (`confirm` never called), dirty-declined (grid stays, dirty flag intact), and dirty-accepted (returns to timeline, dirty cleared) paths as three separate tests, each asserting on `window.confirm`'s call count as well as the resulting DOM state.
- MATCH-09 viewer gating is defense-in-depth by construction and is tested at both layers: `MatchEventsSection.test.tsx` asserts a viewer sees no "Edit events" button and no grid stub, and `MatchEventTable.tsx:462-464` independently returns `null` when `canWrite` is false (so even a hypothetical future mounting mistake can't expose the grid to a viewer).
- **Finding (WARNING — see Top 3 Fixes #2):** `MatchEventTable.tsx:392` inlines the exact same `isOpponentGoal` boolean expression that `MatchEventTimeline.tsx:75-77` already exports by name for this purpose (per 76-02-SUMMARY.md's stated intent — "exporting sortEventsForTimeline and isOpponentGoal for reuse"). The two are currently identical, so there's no live bug, but it is an unrealized instance of exactly the drift risk D-14 exists to close off — a future change to one derivation and not the other would silently desync which events the two views agree are "the opponent's."
- Every icon-only control keeps its `aria-label`: `RemoveEventButton`'s desktop compact form still carries `aria-label="Remove event"` regardless of the `fullWidth` branch (`MatchEventTable.tsx:357`), and appears exactly once in the file per the plan's own grep gate — confirmed.

---

## Files Audited

- `.planning/phases/76-match-events-timeline/sketch/APPROVED-SKETCH.md`
- `.planning/phases/76-match-events-timeline/sketch/timeline-desktop.html`
- `.planning/phases/76-match-events-timeline/sketch/timeline-mobile.html`
- `.planning/phases/76-match-events-timeline/76-CONTEXT.md`
- `.planning/phases/76-match-events-timeline/76-01-PLAN.md` / `76-01-SUMMARY.md`
- `.planning/phases/76-match-events-timeline/76-02-PLAN.md` / `76-02-SUMMARY.md`
- `.planning/phases/76-match-events-timeline/76-03-PLAN.md` / `76-03-SUMMARY.md`
- `.planning/phases/76-match-events-timeline/76-04-PLAN.md` / `76-04-SUMMARY.md`
- `frontend/src/features/match/MatchEventTimeline.tsx`
- `frontend/src/features/match/MatchEventsSection.tsx`
- `frontend/src/features/match/MatchEventsSection.test.tsx`
- `frontend/src/features/match/MatchEventTable.tsx`
- `frontend/src/features/match/MatchDetailPage.tsx`
- `frontend/src/features/match/MatchTable.tsx` (visual-language cross-check)
- `frontend/src/features/player-view/MatchHistoryTab.tsx` (loading-state precedent check)
- `frontend/components.json` (registry audit — empty `registries`, no third-party blocks, audit skipped per gate rules)

Registry audit: shadcn is initialized (`components.json` present) but `registries` is empty and this phase has no UI-SPEC.md listing third-party registries — registry safety audit skipped per the gate's own precondition (only runs if a UI-SPEC.md names third-party registries).
