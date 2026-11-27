---
phase: 143-frontend-residuals
reviewed: 2026-11-27T08:05:59Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
  necessity: 0
status: clean
---

# Phase 143: Code Review Report (plan 143-03, gap G-143-2)

**Reviewed:** 2026-11-27T08:05:59Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** clean

## Summary

**Scope.** The diff `b49778f1..HEAD` over the three listed files, which is the single code commit `a910f7e5`. The "+N more" / "Show less" toggle no longer has an `aria-label`, so its accessible name is computed from its content. The card and rank context moves word for word into a `hidden` span that sits next to the button, and the button points at it with `aria-describedby`. The span's id is a `useId()` base joined with the card stat and the rank value. This review replaces the 143-01/02 review. That review's three findings are recorded as fixed in `143-REVIEW-DISPOSITION.md` and are not raised again.

**Component (`TopPerformersTable.tsx`).** I traced every rendered state and found no defect.
- **Name.** With no `aria-label`, the name comes from the button's only child, `{toggleText}`. The span is a sibling outside the button, so it cannot join the name. Even if it moved inside the button, name-from-content skips `hidden` descendants. The tests' `toggle.contains(el)` check pins the placement anyway.
- **Description.** Hidden content that `aria-describedby` points at still counts toward the description under the accname rules, in Chrome and in jsdom's `dom-accessibility-api`. The tests resolve the exact description strings, so this holds in jsdom too.
- **Layout.** `src/index.css` imports `tailwindcss`. Tailwind 4.3's preflight (`node_modules/tailwindcss/preflight.css:396`) sets `[hidden]:where(:not([hidden='until-found'])) { display: none !important; }`, so the span takes no cell in the `grid-cols-[2rem_2rem_1fr]` rank grid. It is also a `span`, not a `div`, so `rankGroupsIn` and the "ordinal is the group's first child" assertions are unaffected.
- **Id uniqueness.** Rank values are distinct within a card because `rankPlayers` builds them from a `Set`, and the stat differs between the two cards. `useId` separates component instances. Each page has one instance: `StatsPage.tsx:170` and `TournamentDetailPage.tsx:299`. The id holds no whitespace, so it is a valid single IDREF.
- **Expand and collapse.** The id does not depend on `isExpanded`. The Fragment keeps the button in the same child slot of the rank `div`, so React keeps the same DOM node across a click and focus is not lost.
- **Rules of hooks.** `useId()` is called before the `variant === 'stats' && data.length === 0` early return. Lint is clean.
- **Pluralisation.** In the description, the noun follows its own count (`hiddenCount` when collapsed, `rank.players.length` when expanded) and the unit follows `rank.value`, matching the old name's words with the visible-text prefix and the comma removed.
- **Comments.** I found no comment still describing the superseded prefix or label-in-name rule, and no remaining reference to the old combined name anywhere in `frontend/src`, `docs/` or `README.md`.

**Tests.** I checked each test against mutations a later edit might plausibly make:
- **Span moved inside the button:** caught by the `contains` check.
- **`sr-only` instead of `hidden`:** caught by `hasAttribute('hidden')`.
- **Span rendered when no toggle shows:** caught by the new `[hidden]` null check in Behavior Test 1.
- **Expanded state counting `hiddenCount` instead of `rank.players.length`:** caught where the two counts pluralise differently. That is Behavior Test 4 (`top scorer` / `top scorers tied at 3 goals`) and the `/tournaments/:id` test.
- **`aria-label` reintroduced with extra words:** caught by every exact-name query.
- **Id that changes on toggle, or two toggles sharing an id:** caught by the STAT-29 `aria-describedby` equality and the three-distinct-ids check.

The executor's red-check recorded the rewritten lookups failing against the old source: TopPerformersTable 11 failed, TournamentDetailPage 1 failed, both with the expected "Unable to find an accessible element" message. That is consistent with the old name being the combined string.

**Considered and not raised:**
- `TournamentDetailPage.test.tsx:735`, the `getAllByRole(..., { name: toggle.textContent })` containment check, cannot fail once lines 733-734 pass. Line 733 already queries that exact name and line 734 pins the text. It is redundant but harmless, and it does not affect test reliability.
- The collapsed description keeps the noun's count from its original "+N more ..." sentence. A 4-way tie therefore reads "top scorer tied at 5 goals" when announced on its own. That is the locked "word for word" contract of the plan's must-haves and an operator decision, not a defect.
- `toggleContext`'s `undefined` branch is never rendered. It is the deliberate 105 IN-02 shape, which this diff carries over from `toggleText`.

**Checks run:**
- `npx eslint` on the three files: clean.
- `npx vitest run src/features/stats/TopPerformersTable.test.tsx src/features/tournament/TournamentDetailPage.test.tsx`: 65/65 passed.

I read `necessity-review.md`. Nothing in the diff guards a state that cannot occur, apart from the IN-02 carry-over noted above.

All reviewed files meet quality standards. No issues found.

---

_Reviewed: 2026-11-27T08:05:59Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
