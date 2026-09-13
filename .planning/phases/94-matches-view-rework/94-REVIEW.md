---
phase: "94-matches-view-rework"
reviewed: 2026-09-13T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - frontend/src/features/match/matchesFilter.ts
  - frontend/src/features/match/MatchesPage.tsx
  - frontend/src/features/match/MatchesPage.test.tsx
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchDetailPage.test.tsx
  - frontend/src/components/ui/multi-select-dropdown.tsx
findings:
  critical: 0
  warning: 3
  info: 3
  total: 6
status: issues_found
---

# Phase 94: Code Review Report

**Reviewed:** 2026-09-13
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Summary

This phase adds season/tournament filtering to `/matches` via a new pure helper module
(`matchesFilter.ts`), URL-driven filter state in `MatchesPage.tsx`, a query-string-aware origin
carried through `MatchTable.tsx`'s two `navigate` calls, and a `resolveBackTarget` label fix in
`MatchDetailPage.tsx`. The design decisions in `94-CONTEXT.md` (D-01–D-18) are followed closely and
the D-11/D-12 navigation contract, the D-16 AND-and-prune tournament axis, and the D-17
filtered-to-zero empty state are all implemented as specified, with tests that correctly assert the
*negative* for the truncation fix (the durable form CLAUDE.md calls for) rather than merely
asserting a class is present.

No BLOCKER-level defects were found — no data loss, no security issue, no incorrect filtering
logic that would silently misrepresent what's on screen. The three WARNING findings below are a
loading-state race that can flash the wrong (unscoped) list, a newly-introduced accessibility gap
(the new `Label` captions are not programmatically associated with their controls), and a
latent-but-real duplicate-DOM-id risk from mounting two `MultiSelectDropdown` instances
simultaneously for the first time in the app. The INFO findings are code-quality/documentation nits
that don't affect behavior.

## Warnings

### WR-01: Filter row / season default can flash the full unscoped list while the tournaments query is still loading

**File:** `frontend/src/features/match/MatchesPage.tsx:61-77`
**Issue:** The page's only loading gate is `if (isLoading) { ... }`, and `isLoading` comes solely
from the `matches` query. It does not also check `tournamentsLoading`. If the `tournaments` query
(the D-06 join source) resolves *after* the `matches` query, the component renders past both early
returns while `tournaments` is still `[]` (the query's default value). At that point:
- `seasonById` is an empty map, so every match resolves to a null season and `sortedRealSeasons` is
  `[]`.
- `filtersAvailable` is `false` (blocked by `tournamentsLoading`), so the filter row is correctly
  hidden — but `selectedSeasons` also resolves to `[]` per `resolveSeasonSelection`'s Rule 1
  ("`sortedRealSeasons.length === 0` → return `[]`"), so `filterMatches` shows **every** match,
  unscoped.

The 94-UI-SPEC.md `## UI Considerations` table states for E1/loading: "Not rendered while either
query is in flight; only the existing `Loading matches...` text shows" — i.e. the *whole page*
should stay in the loading state until both queries settle, not just the `matches` query. The
current code only honors that for `matches`; a manager who happens to catch this window sees the
full flat list (the exact `v3.5` UX the phase exists to fix) before it snaps to the season-scoped
view once `tournaments` resolves — a visible flicker. Both queries fire in parallel to the same
backend so the window is usually tiny, but there is no guarantee `tournaments` won't resolve second
(e.g. it returns more rows, or a slower endpoint under load). The test suite can't catch this
because both mocked queries resolve within the same microtask in `MatchesPage.test.tsx`.

**Fix:**
```tsx
if (isLoading || tournamentsLoading) {
  return (
    <PageShell maxWidth="max-w-6xl">
      <div className="text-muted-foreground">Loading matches...</div>
    </PageShell>
  );
}
```
(Move `tournamentsLoading`'s destructuring above this check, which it already is.) This makes the
early-return actually match the "not rendered while either query is in flight" contract instead of
only checking one of the two queries it depends on.

### WR-02: New filter `Label` captions are not programmatically associated with their `MultiSelectDropdown` controls

**File:** `frontend/src/features/match/MatchesPage.tsx:174-193`
**Issue:** The 94-UI-SPEC.md explicitly justifies introducing a visible `Label` here (unlike
`StatsPage`, which never shows one) *because* two dropdowns render simultaneously with no tab to
disambiguate them ("a caption is the fix"). But the `Label` elements (`<Label className="text-xs
mb-1 block">Season</Label>` / `...Tournament...`) carry no `htmlFor`, and
`MultiSelectDropdownProps` (`frontend/src/components/ui/multi-select-dropdown.tsx:9-16`) exposes no
`id` prop the trigger button could receive to be targeted. `Label` is a Radix `LabelPrimitive.Root`
that renders a real `<label>` element, so this is a genuine missed wiring, not a decorative-by-design
choice — a screen reader announces the trigger button by its visible text only (e.g. "2025, button"
or "All tournaments, button"), with no relationship to the caption that is the entire reason this
UI-SPEC section exists. This regresses exactly the problem the caption was added to solve, but only
for assistive technology.

**Fix:** Add an `id` (or `triggerId`) prop to `MultiSelectDropdownProps`, forward it to the trigger
`<button>`, and pass `htmlFor`/`id` pairs from `MatchesPage`:
```tsx
<Label htmlFor="season-filter-trigger" className="text-xs mb-1 block">Season</Label>
<MultiSelectDropdown id="season-filter-trigger" ... />
```
or, more simply, wrap the trigger with `aria-labelledby` pointing at a caption `id`.

### WR-03: Two simultaneously-mounted `MultiSelectDropdown` instances can emit duplicate DOM `id` attributes

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:116-121`
**Issue:** Each option's `Checkbox`/`label` pair is wired via `id={option.value}` /
`htmlFor={option.value}` — the raw filter value, unprefixed per component instance. Before this
phase, every consumer (`StatsPage`) tab-gated its two `MultiSelectDropdown`s so at most one was ever
mounted at a time. `MatchesPage` is the first place in the app that renders **two** instances
(Season, Tournament) simultaneously and unconditionally (D-15). Radix `Popover.Content` unmounts
when closed by default, so this is latent rather than live today — but if a manager can get both
popovers open at once (there is nothing in this component that structurally forbids it — it relies
on Radix's default outside-click dismissal, not an explicit mutual-exclusion mechanism), and a
season value happens to collide with a tournament id string (e.g. a tournament numbered into the
thousands eventually reads the same string as a 4-digit season, or any future reuse of this
component with two option sets sharing a value space), both popovers would emit checkboxes and
labels with duplicate `id`/`htmlFor` — invalid HTML, and a real accessibility break (a `label`
resolves to whichever element with that `id` appears first in the DOM, potentially binding to the
wrong checkbox).
**Fix:** Derive checkbox ids from a stable per-instance prefix, e.g. `React.useId()`:
```tsx
const instanceId = React.useId();
...
<Checkbox id={`${instanceId}-${option.value}`} ... />
<label htmlFor={`${instanceId}-${option.value}`} ...>
```

## Info

### IN-01: `filterMatches`'s docstring is stale — claims `selectedTournamentIds` is always empty

**File:** `frontend/src/features/match/matchesFilter.ts:154-157`
**Issue:** The JSDoc comment reads `"selectedTournamentIds is always empty in plan 01."` This was
true when plan 01 shipped `filterMatches` with the tournament axis wired but unused. Plan 02 (this
same phase) then wired `MatchesPage` to pass real, pruned tournament ids through this exact
parameter — so by the time this code is reviewed (and forever after), the comment is simply false
and will mislead the next person reading this file in isolation.
**Fix:** Delete the trailing sentence, or replace it with a note that both axes are now live
(referencing D-16).

### IN-02: `resolveSeasonSelection`'s "zero-rows candidate" fallback (D-09 second clause) is unreachable via the real call site

**File:** `frontend/src/features/match/matchesFilter.ts:83-88`, `frontend/src/features/match/MatchesPage.tsx:82-89`
**Issue:** `resolveSeasonSelection`'s Rule 1 guards against the newest-season candidate selecting
zero rows (`candidateHasMatches`). But `sortedRealSeasons` is *itself* derived from
`buildSeasonOptions(matches, seasonById)`, which builds `realSeasons` by iterating the very same
`matches`/`seasonById` pair that `resolveSeasonSelection` receives as its own `matches`/`seasonById`
arguments in `MatchesPage.tsx`. Since `MatchesPage` always calls both functions with the identical
`matches` and `seasonById` values, any season present in `sortedRealSeasons` is guaranteed by
construction to have at least one match — so `candidateHasMatches` can never evaluate `false` through
the actual page. The only place this branch is exercised is the unit test that deliberately passes a
`sortedRealSeasons` array unrelated to the `matches` array
(`MatchesPage.test.tsx:271-286`, "returns an empty array when the newest-season candidate matches
zero rows"). This isn't a functional bug — the D-09 fallback the code intends to cover is a no-op
given the current wiring — but the branch is dead code in production, and the inline comment ("D-05/
D-09") doesn't make clear that it can only fire if a future change decorrelates the two call sites'
inputs. Worth a short comment update so a future reader doesn't assume this path is exercised by real
users.

### IN-03: `buildTournamentSeasonMap` normalizes blank-check via `trim()` but stores the untrimmed value

**File:** `frontend/src/features/match/matchesFilter.ts:19-26`
**Issue:** `const season = t.season != null && t.season.trim() !== '' ? t.season : null;` checks
whether the *trimmed* string is non-blank, but stores `t.season` itself (untrimmed) when it passes.
A tournament season value of `" 2025"` and another of `"2025"` would be treated as two distinct
season buckets (different `Set` entries, different sort positions, different filter option rows)
even though a human would read them as the same season. Given season values are presumably typed
into a form rather than free-text imported, this is low-probability, but cheap to close.
**Fix:** `t.season.trim()` on the assignment, not just the blank check.

---

_Reviewed: 2026-09-13_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
