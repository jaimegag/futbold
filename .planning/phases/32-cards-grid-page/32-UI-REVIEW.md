---
phase: 32
slug: cards-grid-page
audited: 2026-04-27
baseline: 32-UI-SPEC.md (approved)
screenshots: not captured (dev server at port 5173 requires auth — /cards route is protected)
---

# Phase 32 — UI Review

**Audited:** 2026-04-27
**Baseline:** 32-UI-SPEC.md (approved 2026-04-26)
**Screenshots:** Not captured — /cards route is behind ProtectedRoute; unauthenticated screenshot attempts redirected to /login. Audit is code-only.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | All spec copy matches exactly; all state strings present |
| 2. Visuals | 3/4 | Sticky `top-0` overlaps AppNav during transition scroll; tab buttons lack `aria-pressed` |
| 3. Color | 4/4 | Token-only on page chrome; intentional inline palette on card visual stack |
| 4. Typography | 4/4 | Two sizes (text-sm, text-2xl) on page; card uses inline px for badge sub-typography by design |
| 5. Spacing | 4/4 | Spacing matches 8-point grid scale; `max-w-[357px]` arbitrary width is documented post-UAT decision |
| 6. Experience Design | 4/4 | Loading, error, empty states all present; combined loading gate prevents empty dropdowns |

**Overall: 23/24**

---

## Top 3 Priority Fixes

1. **Sticky filter bar uses `top-0` but AppNav is non-sticky** — When the user begins scrolling, the filter bar sticks to viewport top (0px) while AppNav is still partially visible, causing the filter bar to slide under the nav for a brief overlap. Impact: tab labels and active indicator are obscured until AppNav fully scrolls out. Fix: Change `top-0` to `top-16` (or the exact AppNav height, ~64px: `h-10` icon + `py-3` = ~64px) so the bar sticks below the nav. Alternatively, make AppNav sticky and add `top-[appNavHeight]` to the filter bar. File: `frontend/src/features/cards/CardsPage.tsx` line 80.

2. **Filter tab buttons have no `aria-pressed` or `aria-current` attribute** — The active tab is communicated only through visual color/underline contrast, providing zero programmatic signal to screen reader users. Impact: assistive technology users cannot tell which filter is active without navigating to read the visual state. Fix: Add `aria-pressed={tab === t.id}` to each `<button>` in the tab group (line 84–95 of `CardsPage.tsx`). This is a one-liner change per button.

3. **`seasons` and `tournaments` query errors are silently swallowed** — `CardsPage` captures `error` only from the `['players']` query (line 28). If `['stats-seasons']` or `['tournaments']` fail, the combined `isLoading` flag resolves to `false` (queries settle) but the dropdowns render empty with no feedback. Impact: the "By Season" or "By Tournament" selector silently shows nothing, leaving the manager confused about why there are no options. Fix: destructure `isError` from the seasons and tournaments queries and show a small inline error notice under the affected selector, or surface a consolidated error state for all three queries.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

All copywriting contract items match the UI-SPEC exactly:

| Spec item | Implementation | Status |
|-----------|---------------|--------|
| Page heading "Squad Cards" | `CardsPage.tsx:58,67,77` — present in all three render branches | PASS |
| Nav label "Cards" | `AppNav.tsx:28` | PASS |
| Tab 1 "All Time" | `CardsPage.tsx:18` | PASS |
| Tab 2 "By Season" | `CardsPage.tsx:19` | PASS |
| Tab 3 "By Tournament" | `CardsPage.tsx:20` | PASS |
| Season placeholder "Select season" | `CardsPage.tsx:106` | PASS |
| Tournament placeholder "Select tournament" | `CardsPage.tsx:124` | PASS |
| Loading "Loading cards..." | `CardsPage.tsx:59` | PASS |
| Empty heading "No active players" | `CardsPage.tsx:141` | PASS |
| Empty body "Add players to the roster and activate them to see their cards here." | `CardsPage.tsx:143` | PASS |
| Error "Failed to load players. Check your connection and refresh." | `CardsPage.tsx:69` | PASS |

No generic labels ("Submit", "OK", "Click Here") found. No pattern divergence from spec. Score: 4/4.

---

### Pillar 2: Visuals (3/4)

**Focal point:** The card grid is the dominant visual element. Cards use the red-gradient / gold stat treatment from Phase 29, creating strong visual anchoring. No issues.

**Heading hierarchy:** `h1` on page heading, `h2` inside each card for player name. Correct and clean.

**Active tab indicator:** Implemented with `border-b-2 border-foreground text-foreground -mb-px` (active) vs `text-muted-foreground` (inactive). Matches spec exactly. Visual differentiation is sufficient for sighted users.

**Issue — Sticky bar overlap during scroll transition (line 80):**
`sticky top-0` sticks the filter bar to the very top of the viewport. Since `AppNav` is in normal document flow (no `sticky` or `fixed` positioning), the filter bar will slide beneath the nav bar as the user initiates scrolling, causing a brief visual overlap. This passed UAT on a content-rich screen but is a genuine visual glitch. The fix is changing `top-0` to a value matching AppNav's height (approximately 64px / `top-16`).

**Issue — Tab buttons lack `aria-pressed`:**
The active tab is communicated only via CSS class changes. Screen reader users hear "All Time button" with no indication of selected state. Adding `aria-pressed={tab === t.id}` to each button (CardsPage.tsx line ~84) resolves this.

**No icon-only buttons without labels:** The only iconless interactive element in the new code is the tab button group, which uses text labels — no issue.

Score: 3/4 (two accessibility/interaction gaps; visuals otherwise excellent).

---

### Pillar 3: Color (4/4)

**Page chrome (CardsPage.tsx):** Uses only design token classes:
- `bg-background` — filter bar background
- `border-b` — filter bar separator
- `text-foreground` — active tab and empty state heading
- `text-muted-foreground` — inactive tabs, loading text, empty state body
- `text-destructive` — error message

Zero hardcoded hex or rgb values in `CardsPage.tsx`. Token usage is correct and matches the 60/30/10 split in the spec.

**Card visual stack (PlayerTradingCard.tsx):** Sixteen inline `rgb()` values are present. These are the pre-existing card branding palette (red gradient, gold stat boxes, dark info block) explicitly listed in the UI-SPEC under "Trading card internal palette — pre-existing, do not change." These are intentional and correct; using CSS tokens would not be appropriate for a custom-branded card aesthetic. No new hardcoded colors were introduced by Phase 32.

**Accent overuse:** Zero `text-primary` / `bg-primary` / `border-primary` instances. Accent (`--foreground`) is used only on the active tab indicator and empty state heading — both declared usages per spec.

Score: 4/4.

---

### Pillar 4: Typography (4/4)

**CardsPage.tsx distinct sizes:** `text-2xl` (page h1), `text-sm` (tab labels, state copy). Two sizes — well within the 4-size guideline.

**CardsPage.tsx font weights:** `font-bold` (page h1), `font-medium` (empty state heading). Two weights.

**PlayerTradingCard.tsx Tailwind sizes:** `text-lg` (jersey number), `text-xl` (stat values), `text-2xl` (initials fallback), `text-xs` (stat labels, no-data message).

**Inline font sizes in card:** Six `fontSize` inline style values (10, 11, 12, 14px) are used for the position badge tier system. These sub-Tailwind pixel values were established in Phase 29 for precise badge scaling and are called out in the UI-SPEC as pre-existing — not a regression.

**Spec compliance:** Page heading `text-2xl font-bold` matches spec. Filter tab labels `text-sm` with no weight differentiation between active/inactive matches spec ("no weight difference between active and inactive tabs").

Score: 4/4.

---

### Pillar 5: Spacing (4/4)

**Declared spacing scale compliance:**
- `px-4 py-6 md:p-6` page shell — matches spec exactly (line 76)
- `gap-4` grid gap — matches spec
- `py-4` filter bar — matches spec
- `gap-2` filter row — matches spec
- `mb-4` heading — matches spec
- `mb-6` filter bar bottom margin — matches spec

**Arbitrary values — justified:**
- `max-w-[357px]` — appears in CardsPage.tsx (line 148) and PlayerTradingCard.tsx (lines 111, 144). This was a post-UAT deviation from D-03 ("no max-w cap"). The value was arrived at iteratively (from `max-w-sm` → `max-w-[364px]` → `max-w-[357px]`) to exactly match the 3-column natural width at 1300px. This is documented in 32-02-SUMMARY.md as an explicit decision and UAT-approved. The arbitrary value is appropriate here as there is no standard Tailwind token for this precise measurement.
- `text-[21px]` on player name inside card (`PlayerTradingCard.tsx:193`) — pre-existing from Phase 29, not introduced by Phase 32.
- `min-w-[54px]` on stat boxes (`PlayerTradingCard.tsx:291`) — pre-existing from Phase 29.
- `py-1.5` on stat box padding — half-step value, but consistent with shadcn/ui button sizing patterns in the codebase.

**Note on D-03 vs implementation:** The UI-SPEC states D-03 "no `max-w-xs` cap in grid mode." The implementation uses a `max-w-[357px]` cap instead, which is narrower than `max-w-xs` (320px... wait: `max-w-xs` = 20rem = 320px; `max-w-[357px]` = 357px, actually larger). The post-UAT rationale — cards grew too large in 1-col/2-col layouts — is sound. The spec's D-03 intent (cards feel impactful and fill their column at 3-col) is preserved; the cap merely prevents over-stretching on wider layouts. This is an acceptable implementation choice over the original spec.

Score: 4/4.

---

### Pillar 6: Experience Design (4/4)

**Loading state:** Page-level combined loading gate (`playersLoading || seasonsLoading || tournamentsLoading`) holds the "Loading cards..." screen until all three queries resolve. This is a notable improvement over the spec's single-query loading — it prevents the filter bar from rendering with empty season/tournament dropdowns. Text is `text-sm text-muted-foreground py-8 text-center` matching spec.

**Error state:** Players query error renders "Failed to load players. Check your connection and refresh." in `text-destructive text-sm` matching spec. Note: seasons and tournaments query errors are not surfaced (see Priority Fix #3).

**Empty state:** `players.length === 0` renders a `col-span-full` block with `"No active players"` heading and actionable body copy. Matches spec structure exactly.

**Per-card stats loading:** Each `PlayerTradingCard` shows `'—'` for GLS/AST/GP while its stats query is in flight. Clean in-card loading affordance.

**Per-card no-data state:** `"No match data yet"` in `text-xs text-red-200` renders when `positionBreakdown` is empty. Pre-existing, spec-acknowledged.

**Auth guard:** `/cards` route is inside `<ProtectedRoute><ManagerLayout />` block at `App.tsx:35–45`. Unauthenticated access redirects to `/login`. UAT-verified.

**No destructive actions:** No confirmation dialogs needed per spec.

**Minor gap:** Seasons/tournaments query errors produce no user feedback (see Priority Fix #3). This is the only state not covered, and it affects secondary data only.

Score: 4/4 (the seasons/tournaments error gap is Priority Fix #3 but does not break the primary player-loading flow).

---

## Registry Safety

Registry audit: 0 third-party blocks. `components.json` confirms `"registries": {}`. All shadcn components used (Select) are from the official registry. No registry safety issues.

---

## Files Audited

- `frontend/src/features/cards/CardsPage.tsx` (primary new file, 162 lines)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` (extended in Plan 01, 305 lines)
- `frontend/src/components/layout/AppNav.tsx` (NAV_ITEMS insertion)
- `frontend/src/App.tsx` (route wiring)
- `.planning/phases/32-cards-grid-page/32-UI-SPEC.md` (audit baseline)
- `.planning/phases/32-cards-grid-page/32-01-SUMMARY.md`
- `.planning/phases/32-cards-grid-page/32-02-SUMMARY.md`
- `.planning/phases/32-cards-grid-page/32-CONTEXT.md`
