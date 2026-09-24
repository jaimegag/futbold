---
phase: 103-trading-card-filter-consolidation
reviewed: 2026-09-23T04:04:51Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - frontend/src/features/cards/CardsPage.tsx
  - frontend/src/features/match/matchesFilter.ts
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/lib/queryKeys.ts
  - frontend/src/lib/statsFilterOptions.test.ts
  - frontend/src/lib/statsFilterOptions.ts
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 103: Code Review Report

**Reviewed:** 2026-09-23T04:04:51Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Reviewed the trading-card/stats/cards filter consolidation (`useStatsFilterDefaults` in
`frontend/src/lib/statsFilterOptions.ts`) and its three consumers against `e8171511..HEAD`.

Special attention went to the render-phase reset (`if (resetKey !== lastResetKey) { setLastResetKey(...); setTab(...); setSelectedSeasons([]); setSelectedTournamentIds([]); }`)
per the review brief:
- **Infinite-render risk:** none found. The branch is React's documented "adjusting state during
  render" pattern — the single state update it performs on `lastResetKey` makes the guard condition
  false on the very next pass, so it self-terminates in exactly one extra render.
- **StrictMode:** verified empirically (scratch `renderHook`-style probe wrapped in `<StrictMode>`,
  run and discarded — not committed) across two `resetKey` transitions (fresh key, then reverting to
  a previously-seen key): zero `console.error`/`console.warn` calls. The three seeding effects guard
  correctly against StrictMode's double-invocation because they gate on a `ref.current !== resetKey`
  comparison (not a boolean flag), so the second of the two DEV-only invocations is always a no-op.
- **Effect ordering:** the three `useEffect`s (tournament seed, season seed, empty-tournament→All Time
  fallback) run in declaration order after the render-phase reset has already committed, so the
  fallback effect's `tab === 'by-tournament'` check always sees the reset's fresh value on a
  `resetKey` change, matching the D-07 intent ("tab included, before the fallback re-evaluates").

Cross-checked all three consumers (`CardsPage.tsx`, `StatsPage.tsx`, `PlayerTradingCard.tsx`) against
their pre-phase versions via `git diff e8171511..HEAD`: the refactor is behavior-preserving except the
one documented D-04 change (`StatsPage` now lands on All Time for a zero-tournament team, tested in
`StatsPage.test.tsx`). `matchesFilter.ts` and `queryKeys.ts` carry comment-only diffs, confirmed via
`git diff`. Ran the full targeted vitest suite (54 tests across the 4 affected test files),
`eslint`, and `tsc --noEmit` locally — all clean, matching the SUMMARY's claims.

No Critical issues found. One Warning (a duplicated `Tab` type this same phase's stated goal was
to eliminate) and one Info (a minor gating inconsistency, currently unreachable through any real
caller) below.

## Warnings

### WR-01: `queryKeys.ts` keeps a private duplicate of the tab union this phase consolidated

**File:** `frontend/src/lib/queryKeys.ts:15`
**Issue:** `statsFilterOptions.ts` now exports `StatsFilterTab` as the single canonical union
(`'by-tournament' | 'by-season' | 'all-time'`), and its own comment states the explicit purpose is
so "the three duplicated call sites cannot drift on order again." `queryKeys.ts` declares a fourth,
hand-written copy of the same three-literal union (`type Tab = 'all-time' | 'by-season' |
'by-tournament'`) instead of importing `StatsFilterTab`. This phase's diff touched the line
immediately above it — updating the comment from "Real `Tab` union from PlayerTradingCard.tsx /
StatsPage.tsx" to "Real `StatsFilterTab` union from lib/statsFilterOptions.ts" — without completing
the actual import, so the comment now correctly names the canonical source while the type
declaration on the next line still doesn't use it. `statsFilterOptions.ts` has no dependency on
`queryKeys.ts`, so importing it here would not create a cycle.

This is a duplication the phase's own charter (D-100-06 / this phase's D-01) was written to remove,
left half-done at exactly the one place the phase touched but didn't finish. It is not a silent
runtime-drift risk today — because `Tab` and `StatsFilterTab` are structurally identical string-literal
unions, TypeScript's structural typing means a future addition to `STATS_FILTER_OPTIONS` would
surface as a real compile error at the `queryKeys.stats.aggregate(tab, ...)` / `.positionBreakdown(...)`
/ `.cardStats(...)` call sites (fail-loud, not fail-silent) — but it is still the exact code smell
this consolidation phase exists to close out, sitting one import away from being finished.

**Fix:**
```ts
// frontend/src/lib/queryKeys.ts
import type { StatsFilterTab } from './statsFilterOptions';

// delete the local `type Tab = 'all-time' | 'by-season' | 'by-tournament';` and its comment,
// then use StatsFilterTab in its place (or keep a one-line alias: `type Tab = StatsFilterTab;`
// if the shorter local name `Tab` is preferred at each call site).
```

## Info

### IN-01: Render-phase reset in `useStatsFilterDefaults` doesn't gate on `enabled`, unlike the three seed effects

**File:** `frontend/src/lib/statsFilterOptions.ts:80-86`
**Issue:** The three `useEffect`-based seeding/fallback blocks all check `enabled` before touching
state (`if (enabled && ... )`), but the render-phase reset just above them does not:
```ts
const [lastResetKey, setLastResetKey] = useState(resetKey);
if (resetKey !== lastResetKey) {
  setLastResetKey(resetKey);
  setTab('by-tournament');
  setSelectedSeasons([]);
  setSelectedTournamentIds([]);
}
```
`PlayerTradingCard` is the only caller that ever passes both `enabled: !isControlled` and a
non-constant `resetKey`. Today this is unreachable in practice: the controlled instance in
`CardsPage.tsx` is rendered inside `<div key={player.id}>`, so React always remounts (never
re-renders in place) when the player identity — and therefore `resetKey` — would change, and every
uncontrolled instance (`PlayerDetailPage.tsx`) always has `enabled: true`. So no live caller can
hit this branch with `enabled: false` and a changed `resetKey` in the same render. Traced but not
independently verified with a scratch reproduction, given it is not currently reachable.

Flagging only because it's an inconsistency with the effects immediately below it (both should
presumably respect the same `enabled` contract) and because a future controlled caller that toggles
`controlledTab` on/off for an already-mounted, non-remounted instance (unlike today's `key`-gated
`CardsPage` usage) would silently reset internal `tab`/`selectedSeasons`/`selectedTournamentIds`
state that's unused while controlled but would then be visibly wrong the moment that instance
became uncontrolled again.

**Fix:** Gate the render-phase reset the same way the effects are gated, for consistency and
defense against a future caller:
```ts
if (enabled && resetKey !== lastResetKey) {
  setLastResetKey(resetKey);
  setTab('by-tournament');
  setSelectedSeasons([]);
  setSelectedTournamentIds([]);
}
```
Note `lastResetKey` itself would then need to stay in sync (or the guard restructured) so that
`enabled` flipping true again later still resets exactly once for a resetKey that changed while
disabled — worth confirming against a test if this is ever made reachable, rather than assuming
the straightforward gate above is sufficient.

---

_Reviewed: 2026-09-23T04:04:51Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
