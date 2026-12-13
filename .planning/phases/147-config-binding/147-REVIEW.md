---
phase: 147-config-binding
reviewed: 2026-12-13T21:29:10Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/roster/usePlayerMutations.ts
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
  necessity: 0
status: issues_found
---

# Phase 147: Code Review Report (gap-closure plan 147-03, G-147-1)

**Reviewed:** 2026-12-13T21:29:10Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

This is an incremental review of `git diff 3adf21cb HEAD` over the two files plan 147-03 changed. It replaces the earlier phase-147 review of plans 01 and 02. That review survives in git at `3adf21cb`, and `147-REVIEW-DISPOSITION.md` tracks its findings.

**The fix is correct.** The new `invalidatePlayerQueries` helper (`usePlayerMutations.ts:9-15`) invalidates `['players']`, `['player', id]` and `['player-detail', 'stats', id]`. Those are the exact keys behind each piece of player identity the manager layout shows:
- the header avatar, name and jersey, from `statsQuery` (`PlayerDetailPage.tsx:55-58, 256-264`)
- the trading card, from the same `statsQuery.data.player` (`PlayerDetailPage.tsx:298`, `PlayerTradingCard.tsx:370-375`)
- the Edit dialog defaults and the Deactivated badge, from `playerQuery` (`PlayerDetailPage.tsx:80-84, 266, 299`)

Traced and found sound:
- **`mutateAsync` order.** `onSuccess` returns the `Promise.all`, so `mutateAsync` resolves only after the active refetches. In `PlayerForm.onSubmit` the update's refetch therefore finishes before the upload starts, and the two never overlap.
- **Refetch errors.** `invalidateQueries` swallows refetch errors unless `throwOnError` is set, so a failed refetch cannot reject the mutation and surface as a form error.
- **Roster page.** On `/roster` the per-player keys are inactive, so invalidating them only marks them stale. Deactivate and reactivate trigger no extra request.
- **Untouched cache entries.** I checked that leaving out `detailMatches` and `cardStats` hides nothing a user can see. Neither `StatsTab` (`features/player-view/StatsTab.tsx`) nor `PositionPitchCard` with `showName={false}` renders `player.name`, `jerseyNumber` or `photoUrl` from the filtered response.

**The regression test passes on its own:** `vitest run --no-file-parallelism` on `PlayerDetailPage.test.tsx` gave 23 passed. The SUMMARY records the red check.

Findings:
- **WR-01:** the test's end-state assertion is weaker than its precondition and its own name.
- **IN-01:** the helper's comment overstates what it lists (a cheap prose fix).
- **IN-02:** the same defect class remains in other hooks, outside these two files. It is recorded only so the orchestrator can route it.

No necessity findings: each of the three invalidations backs a visible surface named above.

## Warnings

### WR-01: G-147-1 end state accepts one image where the test name promises two (card and header)

**File:** `frontend/src/features/player-detail/PlayerDetailPage.test.tsx:818-822`
**Issue:** The precondition pins both images with `expect(imgs).toHaveLength(2)` (line 796), but the end state checks only `expect(imgs.length).toBeGreaterThan(0)` before testing each `src`. The test is named "replaces the card **and header** photo". Suppose that after the upload the card stopped rendering its `<img>`, for example by falling back to the initials branch at `PlayerTradingCard.tsx:370-378` because it read a different or empty source, while the header showed the new URL. The test would still pass, so it passes a case its own name says it catches. That makes it a test defect under CLAUDE.md rule 2(b), not a new guard. The looser count is not needed for the closing dialog either. While Radix marks the page `aria-hidden`, `getAllByRole` throws and `waitFor` retries, so an exact count settles the same way.
**Fix:** Pin the count in the end state, the same way the precondition does:
```tsx
await waitFor(() => {
  const imgs = screen.getAllByRole('img', { name: 'Test Player' });
  expect(imgs).toHaveLength(2);
  imgs.forEach((img) => expect(img.getAttribute('src')).toBe(NEW));
});
```
This tightens the existing regression test. It adds no new test.

## Info

### IN-01: Helper comment says it lists "the per-player keys the detail page reads", but two of them are deliberately left out

**File:** `frontend/src/features/roster/usePlayerMutations.ts:7-8`
**Issue:** The comment ends "so the per-player keys the detail page reads are listed here". The detail page also reads `queryKeys.players.detailMatches(playerId)` (`PlayerDetailPage.tsx:69`) and `queryKeys.players.cardStats(...)` (through `usePlayerStatsFilter.ts:110` and `PlayerTradingCard.tsx:204`). The helper leaves both out on purpose, because neither renders anything these mutations change (SUMMARY key-decisions). A later reader who trusts the comment could assume match history and the filtered card stats are refreshed too. CLAUDE.md rule 2(b) says to fix a known-wrong sentence rather than leave it.
**Fix:** Reword so the comment says which keys are listed and why, for example:
```ts
// players.all is not a prefix of the per-player keys (G-147-1), and queryKeys.ts keeps exact keys
// per its own header note, so the per-player keys that carry the player's photo, name, jersey and
// active flag (detail, detailStats) are listed here; detailMatches and cardStats carry none of them.
```

### IN-02: The same defect class remains in other mutation hooks (pre-existing, outside the reviewed files)

**File:** `frontend/src/features/match/useStatsMutations.ts:16,30` (also `useMatchMutations.ts:38,83,115`, `useImportMutations.ts:41`)
**Issue:** These hooks change data that the player page shows: goals, assists, minutes and position minutes, which feed `detailStats` and `cardStats`. Their only player-side invalidation is `queryKeys.players.all`. The helper's own comment states why that does not reach `['player-detail', ...]`. The global staleTime is 60s (`lib/queryClient.ts:59`). So a manager who views `/players/:id`, saves match stats, and returns within 60s sees the old totals on the card and in the Stats view. Phase 142 WR-01 fixed this same class for `aggregateAll`. This finding is not caused by plan 147-03 and is not in its two files. It is recorded so the orchestrator can decide where it goes under rule 2(b): a fix plan in this phase, a `/gsd-quick` task, or a written carry-forward reason.
**Fix:** Where match stats change, also invalidate the `['player-detail']` prefix, following the `stats.aggregateAll` precedent. That means adding a prefix entry such as `players.detailAll: ['player-detail'] as const` to `queryKeys.ts`, documented like `aggregateAll`. It reaches `detailStats`, `detailMatches` and `cardStats` for every player in one call.

---

_Reviewed: 2026-12-13T21:29:10Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
