---
status: complete
phase: 82-frontend-ux-fixes
source: [82-VERIFICATION.md]
started: 2026-08-17T22:05:00Z
updated: 2026-08-18T12:10:00Z
---

## Current Test

number: null
name: All tests complete
awaiting: none

## Tests

### 1. Long tournament name does not distort mobile match-card height (UX-09)
expected: On a narrow viewport at /matches, find a match whose tournament name is 75+ characters and confirm its metadata line renders clipped on ONE line with an ellipsis, and that the card is the same height as its neighbours. Card height matches neighbouring cards; no wrapped second line.
result: pass
note: "User confirmed the /matches card stack behaves correctly. While testing, two ADJACENT long-name defects were found — G-82-A (match detail badge, out of UX-09 scope, still open) and G-82-B (/tournaments card stack, IN UX-09 scope, FIXED in-phase, commit e7347a9). Neither is a Phase 82 regression: `git diff e52aed3..HEAD` shows this phase never touched either surface. G-82-B was a LATENT pre-existing defect that D-09 and D-01 both mis-cleared."

### 2. Post-import back navigation returns to /import (UX-10, flagged assumption)
expected: Run a CSV import to completion, click "View Match", then click the back link on the resulting match-detail page. Back link returns to the import page (/import) — the plan's stated and accepted consequence of applying the generic D-03 rule with no special case for this entry path.
result: pass
note: "Closes the CONTEXT.md flagged assumption the operator deliberately declined to decide at discuss time. The generic D-03 rule was applied with no hardcoded /import literal, and its accepted consequence is now confirmed by observation rather than by source assertion alone. This was one of the two `backstop` truths the verifier abstained on (reason: no test drives the full parse/confirm/navigate flow)."

### 3. Viewer sees no write controls on LeagueStandingsTable; manager sees all three (VIEW-06)
expected: Log in as a ROLE_VIEWER, open a LEAGUE tournament detail page, and confirm the standings table renders fully with no Edit, Del, or + Add team control; then log in as a ROLE_MANAGER and confirm all three appear and still work. Viewer sees full data, zero write controls; manager sees full data plus all three control groups, fully functional.
result: pass
note: "VIEW-06 confirmed live in both roles — closes the last leg of D-06 coverage, which 82-01-PLAN.md deferred to phase UAT as an explicitly non-blocking human check. Framing per CONTEXT.md holds: this is UX consistency, NOT a security fix. Server-side enforcement at SecurityConfig.java:69-72 is the real authorization boundary and was untouched by this phase."

### 4. All four match-detail entry paths return to their origin (UX-10)
expected: Walk all four match-detail entry paths and click back each time — tournament matches table (desktop row and mobile card) and cup bracket "View" link both return to the tournament page; /matches returns to /matches and still reads "← Matches". Then refresh the browser while on match detail and confirm the back link falls back to "← Matches" rather than breaking.
result: pass
note: "All four D-10 entry paths confirmed live, including the /matches adjacency case reading '← Matches' (the D-04 planner resolution) and the refresh fallback. A separate scroll-position issue was observed on the way — recorded as G-82-C. It is NOT a back-navigation defect and does not qualify this pass."

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-82-A
  truth: "A long tournament name on the match detail page (/matches/{id}) is handled deliberately — truncated with an ellipsis or wrapped — rather than hard-clipped mid-word."
  status: resolved
  deferred_to: .planning/todos/pending/2026-08-18-match-detail-tournament-badge-clips-mid-word.md
  deferred_reason: "Operator decision 2026-08-18: out of UX-09 scope (not a card stack), pre-existing, filed rather than folded into Phase 82."
  reason: "User reported while testing test 1: at /matches/{id} the tournament name label gets cropped."
  severity: cosmetic
  test: 1
  surfaced_during: test 1 (adjacent surface, not the tested one)
  regression: false
  diagnosis: "The name renders in a shadcn <Badge> (MatchDetailPage.tsx:254-256). badgeVariants carries `whitespace-nowrap shrink-0 overflow-hidden` and `w-fit` with NO `text-ellipsis`, so once the badge exceeds the space its parent (`flex items-center gap-2 shrink-0`) allows, the text is clipped hard with no ellipsis. Pre-existing: Phase 82 never touched this markup."
  scope_note: "OUTSIDE UX-09 as written — the requirement names the mobile CARD-STACKS on /matches and /tournaments, not the match detail page."
  artifacts: []
  missing: []

- gap_id: G-82-B
  truth: "A long tournament name at /tournaments never collides with the Edit/Delete row actions."
  status: resolved
  reason: "User reported while testing test 1: at /tournaments with a narrow viewport, the tournament name 'Test T with a really long name to test phase 82 a bit more' overlaps the edit and delete icons."
  severity: major
  test: 1
  surfaced_during: test 1 (adjacent surface, not the tested one)
  regression: false
  repro: "Viewport width < 486px, tournament named 'Test T with a really long name to test phase 82 a bit more'. Confirmed by user 2026-08-18."
  diagnosis: "CONFIRMED (first hypothesis — desktop-table shrink-0 — was FALSIFIED by the user's <486px measurement, which is well below the md/768px breakpoint; the affected surface is the MOBILE CARD STACK). Root cause: `TournamentTable.tsx:128` is the only card-stack name element rendered as a `<button>`. Browsers lay out a button's children in an anonymous inner box, so `overflow:hidden` / `text-overflow:ellipsis` applied TO the button does not clip that inner box, and the button retains an intrinsic content-derived minimum width that `min-w-0` on its parent div cannot override. It therefore shrinks normally until the name's intrinsic width exceeds the available space, then stops and slides under the `shrink-0` TournamentRowActions — matching the observed ~486px threshold exactly. Discriminator: the two card stacks that behave correctly use non-button elements — `MatchTable.tsx:187` `<span … truncate block>` and `PlayerTable.tsx:95` `<Link … block truncate>`."
  fix_shape: "Mirror the working pattern — move `truncate` onto an inner `<span>` inside the button (and/or add `min-w-0` to the button itself). One file, one element: frontend/src/features/tournament/TournamentTable.tsx:126-133."
  scope_note: "IN SCOPE for UX-09 as written — the requirement names long names distorting 'the mobile card-stacks on /matches and /tournaments', and this is the /tournaments mobile card stack. D-09 declared it already handled by checking that a `truncate` class was PRESENT, without establishing that truncate actually functions on a `<button>`. D-01's evidence test asserted the tournament card's height stays bounded and PASSED — it could not have caught this, because jsdom has no layout engine. This is precisely the blind spot the verifier flagged as a `backstop` truth requiring human eyes, and human eyes found it."
  artifacts:
    - frontend/src/features/tournament/TournamentTable.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx
  missing: []
  status_note: "RESOLVED in-phase 2026-08-18 (operator elected in-phase gap closure). Fix: truncate moved to an inner <span>, button given `block w-full min-w-0`. Verified in a REAL BROWSER against the compiled Tailwind CSS at 400px — before: 376px name box vs 307px available, 59.4px overrun, scrollWidth === clientWidth (no ellipsis); after: 10px clearance, ellipsized 376->307, icons visible. Regression test `the truncating name element is not the <button> itself, and the button can shrink` teeth-proven by apply-then-revert (FAILs with `expected \'BUTTON\' not to be \'BUTTON\'`). NOTE: the pre-existing D-01 proof test STILL PASSED against the buggy shape during that revert — empirical proof that asserting the presence of a truncate class could never catch this. That test was corrected to walk up via closest(.flex-1) instead of pinning parentElement."

- gap_id: G-82-C
  truth: "Navigating forward into a new page lands the user at the top of that page, not at the previous page's scroll offset."
  status: resolved
  deferred_to: .planning/todos/pending/2026-08-18-no-scroll-reset-on-route-navigation.md
  deferred_reason: "Operator decision 2026-08-18: app-wide navigation behavior, out of UX-10 scope, and a naive fix would regress back navigation — needs its own UAT pass."
  reason: "User reported while testing test 4: entering match detail from the cup bracket 'View' link while scrolled down keeps the scroll offset, so the top of the match view is off-screen."
  severity: minor
  test: 4
  surfaced_during: test 4 (adjacent behavior, not the tested one)
  regression: false
  diagnosis: "APP-WIDE, not cup-bracket-specific, and pre-existing. The app has NO scroll handling on navigation: `grep -rn 'ScrollRestoration|ScrollToTop|window.scroll'` over frontend/src returns only PlayerDetailPage.tsx:42's unrelated in-page scrollIntoView. React Router does not reset scroll on navigation by default, so EVERY route change inherits the previous page's offset. The cup bracket simply happens to be long enough to make it visible. App.tsx:35 uses <BrowserRouter> + <Routes> (not the data-router API), so <ScrollRestoration> is unavailable — the correct fix is a small ScrollToTop effect component mounted inside the router."
  design_caution: "A blanket scroll-to-top on every navigation would REGRESS back navigation, where returning to a list at the user's previous position is the expected behavior. Any fix must distinguish PUSH from POP (e.g. useNavigationType), which is why this is not a safe drive-by change."
  scope_note: "OUT OF SCOPE for Phase 82. UX-10 governs where the back link LANDS, not scroll offset; the phase's fence is 'no new product surface'. Fixing this changes navigation behavior on every route in the app."
  artifacts: []
  missing: []
