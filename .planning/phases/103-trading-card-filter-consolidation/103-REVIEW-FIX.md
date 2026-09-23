---
phase: 103-trading-card-filter-consolidation
fixed_at: 2026-09-23T07:12:08Z
review_path: /Users/jaime/workspace/futbold/.planning/phases/103-trading-card-filter-consolidation/103-REVIEW.md
iteration: 2
findings_in_scope: 2
fixed: 2
skipped: 0
status: all_fixed
---

# Phase 103: Code Review Fix Report

**Fixed at:** 2026-09-23T07:12:08Z
**Source review:** /Users/jaime/workspace/futbold/.planning/phases/103-trading-card-filter-consolidation/103-REVIEW.md
**Iteration:** 2

**Summary:**
- Findings in scope: 2 (`fix_scope: all` — WR-01 and IN-01, the review's only two findings)
- Fixed: 2 (WR-01 already fixed in a prior pass, iteration 1; IN-01 fixed this pass, iteration 2)
- Skipped: 0

**Verification environment:** ran directly in the main checkout (no isolated worktree) — the
orchestrator's config for this run specified "commit directly on main — no branches/worktrees",
consistent with this project's `branching_strategy: "none"` (`.planning/config.json`).

## Fixed Issues

### WR-01: `queryKeys.ts` keeps a private duplicate of the tab union this phase consolidated

**Fixed in a prior pass (iteration 1).** Reproduced here so this report is a complete record of
both of REVIEW.md's findings.

**Files modified:** `frontend/src/lib/queryKeys.ts`
**Commit:** 40bfabd5
**Applied fix:** `queryKeys.ts` declared a hand-written `type Tab = 'all-time' | 'by-season' |
'by-tournament';` duplicating the canonical `StatsFilterTab` union already exported by
`frontend/src/lib/statsFilterOptions.ts`. Replaced with a one-line alias importing the canonical
type, keeping all five existing `Tab`-typed call sites (`cardStats`, `aggregate`,
`positionBreakdown`) unchanged:

```ts
import type { StatsFilterTab } from './statsFilterOptions';

/** Alias for the canonical `StatsFilterTab` union from lib/statsFilterOptions.ts — there is NO 'overall' value. */
type Tab = StatsFilterTab;
```

Verified via `tsc --noEmit -p .` (project-wide, zero errors) before committing. See the prior
103-REVIEW-FIX.md (now superseded by this file) for the full account.

### IN-01: Render-phase reset in `useStatsFilterDefaults` doesn't gate on `enabled`

**Files modified:** `frontend/src/lib/statsFilterOptions.ts`, `frontend/src/lib/statsFilterOptions.test.ts`
**Commit:** 3c2abd65
**Applied fix:**

Read the current source at the cited lines (80-86) and confirmed it matched the review's
description exactly: the render-phase reset ran unconditionally on `resetKey !== lastResetKey`,
while the three `useEffect` seed/fallback blocks immediately below it all gate on `enabled`.

Before changing anything, worked through the semantics the review's own fix note flagged as
needing confirmation ("lastResetKey itself would then need to stay in sync ... so that enabled
flipping true again later still resets exactly once for a resetKey that changed while disabled").
Traced it against the phase's WR-02 cached-player-switch fix (`PlayerTradingCard.tsx`, the only
caller that ever passes `enabled: !isControlled` together with a non-constant `resetKey`):

- `PlayerTradingCard` only reaches `enabled: false` when `isControlled` (a parent passes
  `controlledTab`), in which case the hook's own `tab`/`selectedTournamentIds`/`selectedSeasons`
  are never read by the render output (`activeTab = isControlled ? controlledTab : tab`, same
  pattern for the two selection arrays) — so gating the reset on `enabled` changes nothing
  observable for any currently-reachable caller. `CardsPage.tsx` (controlled) remounts via
  `<div key={player.id}>` rather than re-rendering in place, and `PlayerDetailPage.tsx`
  (uncontrolled) always passes `enabled: true` — matching the review's own reachability note.
- The key correctness property is: because `lastResetKey` only advances inside the gated `if`,
  it deliberately does NOT advance while disabled. So however many times `resetKey` changes during
  a disabled window, the comparison against the *original* `lastResetKey` is what a later
  `enabled: true` render sees — the drift is never lost, and the reset fires exactly once, the
  first time this hook renders enabled with a resetKey that differs from the last one it was
  enabled with. Traced through several orderings (single resetKey change while disabled then
  re-enable; multiple resetKey changes while disabled then re-enable; a resetKey returning to its
  original value while disabled) — all resolve correctly under the gated form.

Applied the review's suggested fix (add `enabled &&` to the render-phase reset condition), with an
added comment recording the reasoning above and pointing at the new pinning test:

```ts
if (enabled && resetKey !== lastResetKey) {
  setLastResetKey(resetKey);
  setTab('by-tournament');
  setSelectedSeasons([]);
  setSelectedTournamentIds([]);
}
```

**New test, red-checked (per the orchestrator's instruction):** added test `(9)` to
`statsFilterOptions.test.ts` — disables the hook, changes `resetKey` while still disabled, asserts
a manually-set `tab` value survives that change (proving the reset didn't fire early), then
re-enables with the same (already-changed) `resetKey` and asserts the deferred reset now fires.
Ran this test against the pre-fix code first: it failed exactly as expected (`expected
'by-tournament' to be 'by-season'` — the old unconditional check reset `tab` immediately at the
resetKey change even while disabled, instead of deferring). Applied the fix, re-ran: test passes,
along with all 8 pre-existing tests in the file and the full WR-02 cached-switch suite in
`PlayerTradingCard.test.tsx` (26 tests) and `StatsPage.test.tsx` (10 tests) — all still green,
confirming the gate doesn't disturb the phase's existing WR-02 fix.

**Verification:**
- Tier 1: re-read the modified section — `enabled &&` present, guard comment updated, surrounding
  effects and return statement untouched.
- Tier 2: `npx tsc --noEmit` via `npm run build` (`tsc -b && vite build`) — zero type errors,
  production bundle built successfully.
- Test-level verification (beyond the standard 3-tier check, per this finding's logic-bug shape):
  red-checked the new pinning test against the pre-fix hook (confirmed it fails for the predicted
  reason), then confirmed it passes post-fix alongside the full targeted suite
  (`statsFilterOptions.test.ts`, `PlayerTradingCard.test.tsx`, `StatsPage.test.tsx` — 45 tests, all
  green).
- Committed after verification passed.

**Note on commit message:** this commit (`3c2abd65`) is missing the `Co-Authored-By: Claude Sonnet
5 <noreply@anthropic.com>` trailer the session's attribution instructions call for — an oversight
in the positional commit-message string passed to `gsd_run query commit`. Per this agent's
git-safety rules, commits are never amended outside an explicit user request or a failed-hook
recovery, so it was left as-is rather than rewritten; flagging here for visibility rather than
silently leaving it unmentioned.

## Skipped Issues

None — both findings in scope were fixed. IN-01's suggested fix was judged correct (not skipped)
after the semantic analysis above; no alternative or "unnecessary" conclusion was reached.

## Post-fix full verification (required by the orchestrator prompt, run after all fixes)

Ran in the main checkout (`frontend/`), after both commits above (40bfabd5, 3c2abd65):

- `npm run lint` — clean, zero errors/warnings.
- `npm run build` (`tsc -b && vite build`) — clean, zero type errors; production bundle built
  successfully (one pre-existing chunk-size advisory notice on the main JS bundle, unrelated to
  this change, not a failure).
- `npx vitest run --no-file-parallelism` — **44 test files, 510 tests, all passed** (40.11s; one
  more test than the prior iteration's 509, from IN-01's new pinning test). Several tests
  intentionally log expected `stderr` (SHARE-01/SHARE-02 failure-path assertions, `Missing
  Description for {DialogContent}` warnings) — all pre-existing, unrelated to this fix, and every
  one of those files reports green.

Suite is fully green; nothing left red.

---

_Fixed: 2026-09-23T07:12:08Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 2_
