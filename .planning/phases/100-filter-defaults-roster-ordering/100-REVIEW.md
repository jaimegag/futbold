---
phase: 100-filter-defaults-roster-ordering
reviewed: 2026-09-21T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - frontend/src/lib/statsFilterOptions.ts
  - frontend/src/features/cards/CardsPage.tsx
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
findings:
  critical: 1
  warning: 2
  info: 1
  total: 4
status: issues_found
---

# Phase 100: Code Review Report

**Reviewed:** 2026-09-21T00:00:00Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Summary

Reviewed the CARD-21/CARD-22 filter-order/default work and the ROST-11 already-fixed
roster-grouping freeze. `STATS_FILTER_OPTIONS` correctly centralizes tab order/labels and both
consumers (`CardsPage.tsx`, `PlayerTradingCard.tsx`) render it identically — no drift found for
CARD-21/CARD-22's ordering requirement.

The ROST-11 fix itself (`withActiveFirst` / `handleSortingChange` / `ACTIVE_GROUP_SORT` in
`PlayerTable.tsx`) was traced against TanStack's actual `column.toggleSorting` implementation
(`node_modules/@tanstack/table-core/src/features/RowSorting.ts`): regardless of whether TanStack
internally chooses `replace`/`toggle`/`add` for a given click, the composed-state normalization
re-derives `[ACTIVE_GROUP_SORT, ...userSorting]` from whatever TanStack returns, so the pinned key
can't be duplicated, lost, or reordered by any of TanStack's internal branches. This part is
sound.

The one real defect found is in the **new** D-100-05 "All-Time fallback on empty tournament
list" effect in `PlayerTradingCard.tsx`: it fires unconditionally on tournament-list resolution
and overwrites whatever tab the user is currently on, including a tab the user manually switched
to *after* mount but *before* the (asynchronous, unmounted-gated-nowhere) tournaments query
settled. Unlike `CardsPage.tsx`'s twin of this effect — which is practically unreachable because
a combined `isLoading` gate keeps the tab controls out of the DOM until all three queries
including tournaments have already resolved — `PlayerTradingCard`'s uncontrolled Select is fully
interactive from the very first render, well before its `tournaments` query resolves, giving a
real (not merely theoretical) multi-hundred-millisecond window for a user to switch tabs and have
that choice silently discarded.

## Critical Issues

### CR-01: D-100-05 All-Time fallback silently discards a user's manual tab choice made during the tournaments-query loading window

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:191-202`
**Issue:**

```js
const seededEmptyTournamentFallback = useRef(false);
useEffect(() => {
  if (
    !isControlled &&
    !seededEmptyTournamentFallback.current &&
    tournamentsSuccess &&
    tournaments.length === 0
  ) {
    setTab('all-time');
    seededEmptyTournamentFallback.current = true;
  }
}, [isControlled, tournamentsSuccess, tournaments]);
```

In uncontrolled mode the `<Select>` at line 289 (`value={tab} onValueChange={(v) => setTab(v as
Tab)}`) is rendered and fully interactive on the very first paint — there is no loading gate
analogous to `CardsPage`'s combined `isLoading`. The manager-mode `tournaments` query
(`getManagerTournaments`, enabled whenever `!isControlled`) is a real network round trip that can
easily take hundreds of milliseconds. During that entire window `tab` still defaults to
`'by-tournament'`, but the user is free to click the Select and switch to `'by-season'` (or
`'all-time'`) while waiting.

When the tournaments query then resolves to an empty array (a player with no tournament
appearances — the exact case this effect targets), the effect fires regardless of what `tab` is
now set to, and forcibly overwrites it back to `'all-time'` — discarding the user's manual
`'by-season'` selection without any signal, and switching the card's displayed stats (and the
underlying `getManagerStats`/`getStats` query params, since `activeTab` drives `filterParams`) to
a different data slice than the one the user asked for.

This is reachable in real usage (not just synthetic timing): any manager or token viewer who
clicks the filter Select before the player's tournament list finishes loading — the normal case
for anyone who doesn't wait for a spinner that isn't even shown — has their choice silently
reverted a moment later. None of the existing `D-100-05` tests exercise this interleaving; every
test either resolves `getManagerTournaments`/`getTournaments` promptly via `mockResolvedValue` or
leaves it pending forever, never both switching tabs mid-flight and then letting it resolve.

**Fix:** gate the effect on the tab the user is currently on, so it only ever redirects away from
the tab it's meant to rescue, never one the user has already navigated to:

```js
useEffect(() => {
  if (
    !isControlled &&
    !seededEmptyTournamentFallback.current &&
    tournamentsSuccess &&
    tournaments.length === 0 &&
    tab === 'by-tournament' // never override a tab the user already switched to
  ) {
    setTab('all-time');
    seededEmptyTournamentFallback.current = true;
  }
}, [isControlled, tournamentsSuccess, tournaments, tab]);
```

(Marking `seededEmptyTournamentFallback.current = true` even when the guard is skipped, i.e. on
the first commit where `tournamentsSuccess && tournaments.length === 0` becomes true regardless of
`tab`, is a reasonable alternative if the intent is strictly "one chance, ever" rather than
"one chance, only while still on the affected tab" — either resolves the clobbering; pick based on
intended product behavior.)

## Warnings

### WR-01: Same unconditional-tab-override pattern in CardsPage.tsx (lower likelihood, same root cause)

**File:** `frontend/src/features/cards/CardsPage.tsx:69-75`
**Issue:** `CardsPage`'s copy of the same fallback effect has the identical missing
`tab === 'by-tournament'` guard as CR-01. It is not classified as a Critical here only because the
combined `isLoading` gate (`playersLoading || seasonsLoading || tournamentsLoading`, lines 42 and
85-91) keeps the tab buttons entirely out of the DOM until `tournaments` has already resolved —
so by the time a user can click a tab button, this effect has already run (in the same commit as
the first non-loading render) and there is no humanly-reachable window to switch tabs first. The
underlying logic is still wrong on its own terms (it doesn't check what tab the user is on before
overriding it), and any future change that relaxes the shared loading gate (e.g. rendering the tab
bar as soon as `playersLoading` clears, independent of `tournamentsLoading`) would reopen the same
race CR-01 describes.
**Fix:** apply the same `tab === 'by-tournament'` guard for consistency and defense-in-depth,
mirroring the CR-01 fix:

```js
useEffect(() => {
  if (!seededEmptyTournamentFallback.current && tournamentsSuccess && tournaments.length === 0 && tab === 'by-tournament') {
    setTab('all-time');
    seededEmptyTournamentFallback.current = true;
  }
}, [tournamentsSuccess, tournaments, tab]);
```

### WR-02: WR-01 reset effect in PlayerTradingCard runs *after* the seed effects it's meant to unblock, under-seeding a revisited player whose data is already cached

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:169-212`
**Issue:** The three one-shot seed effects (`seededTournaments`, `seededSeasons`,
`seededEmptyTournamentFallback`, lines 169-202) are declared *before* the `WR-01` guard-reset
effect (lines 204-212) that clears all three refs on `[token, playerId]` change, so the reset
effect always runs *last* within any given commit (React fires passive effects in declaration
order). If `PlayerTradingCard` is ever reused for a new `playerId` while that player's
`tournaments`/`seasons` queries are *already cached* (e.g. the user viewed that player earlier in
the same session and `staleTime` serves the cached data synchronously), the sequence on the
commit where `playerId` changes is:

1. `seededTournaments` effect runs first, sees `tournaments.length > 0` (synchronously available
   from cache) — but `seededTournaments.current` is still `true` from the *previous* player, so
   the guard blocks re-seeding.
2. The `WR-01` effect then resets `seededTournaments.current = false` — too late; nothing
   re-triggers the seed effect afterward, because its dependency (`tournaments`) won't change
   reference again for a query that's already resolved and cached.

The result: `selectedTournamentIds` (and/or `selectedSeasons`) is left holding the *previous*
player's selection. Those IDs generally won't exist in the new player's tournament list, so the
`MultiSelectDropdown` visually shows nothing selected, yet `effectiveTournamentIds.length > 0` is
still true (it's the stale array, not empty), so `isEmptySelection` is `false` and the stats query
fires anyway with a tournament filter that matches nothing — silently showing "no stats for this
selection" instead of the intended default.

Currently this path is **not reachable through the app's own navigation** — grepping the
codebase, the only place that links to `/players/:id` is `PlayerTable`/`columns.tsx` in the
roster, and `App.tsx` registers `<Route path="/players/:id" element={<PlayerDetailPage />} />`
with no player-to-player link anywhere else, so every visit to a player's detail page passes
through an unmount of `PlayerDetailPage` (there's no in-page "next/prev player" control). The
`WR-01` effect's own comment cites "the manager cardView toggle between two players" as its
motivating scenario, which doesn't currently exist in the UI. Flagging as a Warning rather than a
Blocker for that reason — but the ordering bug is real and would resurface the exact class of
defect `WR-01` was written to fix the moment such a feature (or any other reuse of this component
across a `playerId` change) is added, and no test in the file exercises the "revisit a
previously-cached player" case (all three `token`/`playerId`-reuse tests use fresh IDs whose
queries are still pending, per phase context caveat 2).
**Fix:** either reorder so the reset effect runs first (declare it before the seed effects), or
fold the reset directly into the seed effects' own dependency handling (e.g. key the refs off
`playerId`/`token` via a `useRef` holding the last-seen id, reset-and-seed in one effect body) so
seeding is evaluated after the guards are cleared within the same commit, not before.

## Info

### IN-01: Filter-seeding logic duplicated near-verbatim across three files

**File:** `frontend/src/features/cards/CardsPage.tsx:44-75`, `frontend/src/features/player-detail/PlayerTradingCard.tsx:165-202`, `frontend/src/features/stats/StatsPage.tsx:44-66`
**Issue:** The `sortedSeasons` computation, the `seededTournaments`/`seededSeasons` one-shot seed
effects, and (as of this phase) the `seededEmptyTournamentFallback` all-time-fallback effect are
duplicated nearly line-for-line across `CardsPage.tsx`, `PlayerTradingCard.tsx`, and
`StatsPage.tsx`. `defaultTournamentSelection` and `STATS_FILTER_OPTIONS` were already extracted
to shared modules to prevent exactly this kind of drift (per the `statsFilterOptions.ts` file
header comment), but the surrounding effect scaffolding — including the newly-added fallback
effect this phase introduced in two of the three places — was copy-pasted rather than extracted.
This is exactly how CR-01/WR-01 ended up as two independent, independently-incomplete copies of
the same logic instead of one correct implementation.
**Fix:** consider extracting a small shared hook (e.g. `useStatsFilterState(tournaments, seasons,
{ controlled })`) returning `{ tab, setTab, selectedTournamentIds, selectedSeasons, ... }` so the
CR-01 fix only has to be applied — and gets tested — once.

---

_Reviewed: 2026-09-21T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
