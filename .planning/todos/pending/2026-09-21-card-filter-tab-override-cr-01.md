---
created: 2026-09-21
resolves_phase: null
source: 100-REVIEW.md (CR-01, WR-01) — commit 3db2b93f
severity: blocker
---

# Empty-tournaments fallback overrides an explicit user tab choice (CR-01 + WR-01)

Found by the Phase 100 advisory code review. **Verified against the source, not just relayed.**
Phase 100 is complete and stays complete — this is a defect in code that phase shipped, not a
reversal of it.

## CR-01 — the real one

`frontend/src/features/player-detail/PlayerTradingCard.tsx:192-202`

The D-100-05 "All-Time fallback" effect fires `setTab('all-time')` whenever the tournaments query
resolves successfully to an empty list, with **no check of which tab the user is currently on**:

```tsx
const seededEmptyTournamentFallback = useRef(false);
useEffect(() => {
  if (
    !isControlled &&
    !seededEmptyTournamentFallback.current &&
    tournamentsSuccess &&
    tournaments.length === 0
  ) {
    setTab('all-time');          // <-- unconditional
    seededEmptyTournamentFallback.current = true;
  }
}, [isControlled, tournamentsSuccess, tournaments]);
```

**Why it's reachable:** in uncontrolled mode the filter `<Select>` (~line 289) is interactive from
first paint, well before the async `getManagerTournaments` / `getTournaments` query resolves. A user
who clicks **By Season** during that loading window is silently reverted to **All Time** when the
empty response lands — and the underlying stats query switches data slices under them.

**Fix:** guard the override so it only applies when the user is still on the tab that has become
unusable.

```tsx
if (… && tab === 'by-tournament') { setTab('all-time'); … }
```

Add `tab` to the dependency array. Keep the one-shot ref so it still fires at most once per player.

## WR-01 — same bug, second copy

`frontend/src/features/cards/CardsPage.tsx:69-75` has the identical missing guard. Currently
unreachable because a combined `isLoading` gate keeps the tab bar out of the DOM until tournaments
has resolved — but fix it too, for consistency and because that gate is the only thing holding it.

## Test to add (none exists)

No current test interleaves *"user switches tab"* with *"tournaments later resolves empty"*. Add
one to `PlayerTradingCard.test.tsx`: render uncontrolled with a deferred tournaments query, switch
to By Season, then resolve the query empty, and assert the tab is **still By Season**.

## Before marking done

- `cd frontend && npm run lint && npm run test && npm run build` — CLAUDE.md makes this mandatory
  for anything touching `frontend/`.
- The full `vitest run` is flaky on this box under default parallelism; re-run with
  `--no-file-parallelism` before treating a failure as real.
- jsdom has no layout engine. It *can* observe this one (it's state, not layout), so a test is
  genuinely possible here — unlike the ROST-11 freeze, which needed a real browser.

## Related, deliberately NOT in scope

**IN-01:** the filter-seeding scaffolding (`sortedSeasons`, the seed effects, and now this fallback
effect) is duplicated near-verbatim across `CardsPage.tsx`, `PlayerTradingCard.tsx` and
`StatsPage.tsx`. That duplication is exactly *why* CR-01 and WR-01 exist as two independently
incomplete copies. Collapsing it is already filed as **CARD-F1** in REQUIREMENTS.md (deferred out
of v5.2). Fix the two guards now; CARD-F1 is what prevents a third copy drifting.

**WR-02** (`PlayerTradingCard.tsx:169-212`, dormant): the guard-reset effect is declared *after*
the three seed effects it is meant to unblock, so React's declaration-order effect execution means
that on a `playerId` change with already-cached data the seeds run first, see the previous player's
still-true guards, and skip re-seeding. Currently unreachable — `App.tsx` has no player-to-player
link, so there is always an intervening unmount — but it is dead code for the exact reuse case it
was written to handle. Moving the reset effect *above* the seed effects would fix it. Recorded
here rather than fixed, since it cannot currently be triggered or tested end-to-end.
