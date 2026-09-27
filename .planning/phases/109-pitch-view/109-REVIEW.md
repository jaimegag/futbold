---
phase: 109-pitch-view
reviewed: 2026-09-26T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  - frontend/src/features/player-detail/PlayerPitchView.tsx
  - frontend/src/features/player-detail/usePlayerStatsFilter.ts
  - frontend/src/features/player-view/StatsTab.test.tsx
  - frontend/src/features/player-view/StatsTab.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
findings:
  critical: 0
  warning: 3
  info: 6
  total: 9
status: issues_found
---

# Phase 109: Code Review Report

**Reviewed:** 2026-09-26T00:00:00Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Reviewed the page-owned shared filter (`usePlayerStatsFilter`), the new Pitch view, the Stats
view's switch to the filtered response, and the `PositionPitchCard`/`ValueModeToggle` extraction
from `/stats`. Called code was traced too: `useStatsFilterDefaults`, `queryKeys.players.cardStats`,
`PlayerTradingCard`'s controlled path, `playerViewApi`, `shouldRedirectOn401`, and TanStack Query
5.90's `QueryObserver.createResult`.

What holds up:
- **The token/session split (D-05, SC-3) is correct.** `effectiveToken` is the URL token only
  when there is no session. Every token-viewer request goes to `/api/player/{token}/…`, which
  `shouldRedirectOn401` exempts from the login redirect.
- **The card and the filter share one cache entry.** Both build byte-identical `cardStats` keys
  and equivalent params.
- **Hook order is stable.** The filter hook runs before any early return.
- **The player-switch placeholder guard works.** It blocks the P7 cross-player leak.
- **The `/stats` markup is unchanged** after the extraction.

The defects are in how `filteredState` is derived. It is built from the wrong TanStack flags:
- `isFetching` is used where `isPlaceholderData` is meant.
- `isError` is checked ahead of existing data.

It also turns a failed options query into a "please select" prompt the user cannot act on.
Nothing is security-relevant or causes data loss, so there are no critical findings.

## Warnings

### WR-01: `refreshing` is driven by `isFetching`, so Stats/Pitch dim on every background refetch, not just a filter change

**File:** `frontend/src/features/player-detail/usePlayerStatsFilter.ts:130`
**Issue:** `refreshing: statsQuery.isFetching` is true for *any* fetch of the key, not only while
a new selection's placeholder is on screen. The app default is `staleTime: 60_000` with
`refetchOnWindowFocus` on (`lib/queryClient.ts`). Two things cause a refetch of the shared
`cardStats` entry once it is stale:
- refocusing the tab after 60s;
- switching Pitch → Card, which mounts the card's own observer on that key.

The filter hook's observer lives in `PlayerDetailPage`, which is always mounted, so it sees
`isFetching: true`. The whole Stats view or pitch then drops to `opacity-50` for the length of a
background request, even though the data on screen is current and belongs to the selected
filter. D-12 describes dimming only "while a filter change is loading". P5 and S4 cannot catch
this: they only exercise the filter-change path, where both flags are true.
**Fix:** Dim only while a placeholder is standing in for the requested selection:
```ts
filteredState = { kind: 'ready', stats: statsQuery.data, refreshing: statsQuery.isPlaceholderData };
```

### WR-02: A failed background refetch replaces a valid pitch and Stats view with an error, while the Card keeps showing the same data

**File:** `frontend/src/features/player-detail/usePlayerStatsFilter.ts:125-131`
**Issue:** `statsQuery.isError` is checked before `statsQuery.data`. In TanStack v5, a refetch
that fails on a query that already has data sets `status: 'error'` and keeps `data`. So this
sequence replaces good data with an error:
1. The laptop wakes and the tab is focused before the network is back.
2. The refetch-on-focus of a stale filtered query fails, after its one retry.
3. `filteredState` becomes `{ kind: 'error' }`.
4. Pitch and Stats swap valid data for "Could not load stats for this selection."

That state persists until the next focus or remount. Meanwhile the Card, which reads the same
cache entry through its own observer and never checks `isError`, keeps rendering it. The views
D-01 promises "always describe the same games" now disagree on whether there are any games.
**Fix:** Prefer data that is already there, and only report an error when there is nothing to show:
```ts
} else if (statsQuery.data !== undefined) {
  filteredState = { kind: 'ready', stats: statsQuery.data, refreshing: statsQuery.isPlaceholderData };
} else if (statsQuery.isError) {
  filteredState = { kind: 'error' };
} else {
  filteredState = { kind: 'loading' };
}
```

### WR-03: A failed filter-options query shows "Select a tournament/season…" with no dropdown to select from

**File:** `frontend/src/features/player-detail/usePlayerStatsFilter.ts:118-124` (rendering at `frontend/src/features/player-detail/PlayerDetailPage.tsx:200-223`)
**Issue:** `activeTabOptionsFetched` uses `isFetched`, which in v5 is
`dataUpdateCount > 0 || errorUpdateCount > 0`, so it is also true after a **failure**. Suppose
`getTournaments(token)` or `getManagerTournaments(id)` errors (network, 5xx, token revoked
between the page query and this one):
- `tournamentsSuccess` is false, so the D-100-05 All Time fallback never fires.
- The selection stays empty and `filteredState` becomes `empty-selection`.
- Pitch shows "Select a tournament to see positions."; Stats shows four `—` and the same prompt.
- The page's filter row only renders the Tournament dropdown when `tournaments.length > 0`
  (line 212), so there is nothing to select.

The user is told to do something the UI does not offer, and the real fault is never shown. The
same dead end happens on By Season when the seasons query fails or resolves to `[]` (line 200
hides the dropdown; P6/S2 actually encode the `[]` case as the expected prompt).
**Fix:** Report the options failure, and don't prompt for a list that has nothing in it:
```ts
const activeOptionsQuery = tab === 'by-season' ? seasonsQuery : tournamentsQuery;
const activeOptions = tab === 'by-season' ? seasons : tournaments;
if (isEmptySelection) {
  if (activeOptionsQuery.isError) filteredState = { kind: 'error' };
  else if (!activeOptionsQuery.isFetched) filteredState = { kind: 'loading' };
  else if (activeOptions.length === 0) filteredState = { kind: 'error' }; // or a dedicated "no seasons/tournaments yet" kind
  else filteredState = { kind: 'empty-selection', tab: tab === 'by-season' ? 'by-season' : 'by-tournament' };
}
```

## Info

### IN-01: The pre-seed "loading" guard does not cover the seed-effect window its comment claims to cover

**File:** `frontend/src/features/player-detail/usePlayerStatsFilter.ts:116-124`
**Issue:** The comment says the options query "decides whether 'nothing selected' is a real
state … or just the pre-seed window". But `isFetched` flips true in the render where the options
land. Neither of the following has run yet at that point, because both are `useEffect`s in
`useStatsFilterDefaults`:
- the seed `setSelectedTournamentIds(defaultTournamentSelection(...))`;
- the empty-list → All Time fallback.

So one render commits `empty-selection` ("Select a tournament to see positions.") before settling
to `loading` → `ready`. Whether that frame is painted depends on React's passive-effect flushing
for the query-cache update. The jsdom tests all `findBy…` past it and cannot observe it.
**Fix:** Have `useStatsFilterDefaults` expose whether it has seeded for the current `resetKey`
(e.g. `seeded: tournamentsSeededFor.current === resetKey`, or the equivalent for seasons), and
treat an empty selection as `loading` until then. Otherwise drop the overclaim from the comment.

### IN-02: The keep-previous guard compares the response's player id with the URL id, which a token URL does not bind

**File:** `frontend/src/features/player-detail/usePlayerStatsFilter.ts:112-113`
**Issue:** On the token path, the stats come from `/api/player/{token}/stats`, which ignores the
`:id` route segment. On `/players/7?token=<token-for-player-5>`, or an `id` that parses to `NaN`,
`previousData.player.id === playerId` is never true. D-12's keep-previous is then silently
disabled, and every filter change flashes "Loading…". The guard's intent is "same player
context", and `resetKey` already encodes that.
**Fix:** Guard on the query context instead of the payload's id. For example, keep the
placeholder only when the previous query's key shares this hook's
`['player-detail','card-stats', playerId, token ?? 'manager']` prefix. Use the `previousQuery`
second argument TanStack passes to `placeholderData`.

### IN-03: Filter queries now fire before the token is validated

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:94-98`
**Issue:** Before this phase, the card's seasons/tournaments/card-stats queries could only fire
after the page's `statsQuery` succeeded, because the card mounted after the loading/error gates.
Now `usePlayerStatsFilter` is enabled by `!authLoading && (isManager || !!token)` alone. An
expired or invalid token therefore fires three extra token-endpoint requests, each retried once
under the app default, whose failures are never shown (the page renders the EXPIRED/INVALID
message). These endpoints are exempt from the 401 redirect, so there is no functional defect.
**Fix:** Optional. Add `&& statsQuery.isSuccess` to `enabled` for the token path if the extra
traffic matters; the cost is that the first filtered load becomes serial.

### IN-04: The filter row and the D-05 token/session branching are copy-pasted from `PlayerTradingCard`

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:189-226`, `frontend/src/features/player-detail/usePlayerStatsFilter.ts:52-66`
**Issue:** The filter row duplicates `PlayerTradingCard.tsx:253-288`. The seasons/tournaments
query branching, which is the SC-3-relevant decision of which endpoint a token viewer hits,
duplicates `PlayerTradingCard.tsx:143-155`. The hook's own comment says they are kept "in
lockstep" by copying. D-100-06 centralized `STATS_FILTER_OPTIONS` for exactly this class of drift.
**Fix:** Have the card's uncontrolled path call `usePlayerStatsFilter` and render one shared
`<PlayerStatsFilterRow filter={…} />`. The endpoint split then exists once.

### IN-05: Small dead or redundant code, and prompt copy that doesn't fit the Stats view

**File:** `frontend/src/features/player-detail/usePlayerStatsFilter.ts:16`, `frontend/src/features/player-detail/PlayerDetailPage.tsx:182,302,350`
**Issue:**
- `EMPTY_SELECTION_PROMPT` is exported but only used inside its own module.
- `filteredStateMessage(...) ?? undefined` is redundant in the non-ready branch, where the
  message is never null.
- `<>{statsView}</>` wraps a single element in a fragment for no reason.
- On the Stats view the prompt reads "Select a season to see **positions**." while all four
  totals are also blanked, so the copy describes only the Pitch use.

**Fix:** Drop the `export`, the `?? undefined` and the fragments. Consider copy that fits both
views (e.g. "Select a season to see stats.") or pass per-view copy.

### IN-06: The extraction moved `useIsPhoneViewport` from once per grid to once per card on `/stats`

**File:** `frontend/src/features/stats/PositionBreakdownTable.tsx:193-194`, `312-320`
**Issue:** Before this phase, `PitchView` called `useIsPhoneViewport()` once and every card read
the shared value. Now each `PositionPitchCard` owns a `useState(false)` plus its own `matchMedia`
listener. Markup is unchanged. But on a phone, a card that mounts while the pitch grid is already
showing (a player entering the list after a `/stats` filter change) renders desktop px sizing
until its own effect flips it. There are also N listeners instead of one. This is a small
behavioral drift against D-09's "`/stats`'s existing behavior … must stay unchanged".
**Fix:** Add an optional `isPhone?: boolean` prop to `PositionPitchCard`. `PitchView` passes its
single hook's value, and the card only calls its own `useIsPhoneViewport()` when the prop is
omitted (the player page). Alternatively, back the hook with `useSyncExternalStore` so the first
render is already correct.

---

_Reviewed: 2026-09-26T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_

## Fix Status (2026-09-27, after UAT)

| Finding | Status | Commit |
|---------|--------|--------|
| WR-01 | fixed: `refreshing` follows `isPlaceholderData` (test W1) | `779034e5` |
| WR-02 | fixed: existing data wins over `isError` (test W2) | `779034e5` |
| WR-03 | fixed: options error gives `error`, an empty list gives the new `no-options` kind ("No seasons yet." / "No tournaments yet.") (test W3; P6/S2 updated) | `779034e5` |

All five tests fail against the unfixed hook. The frontend gate is green (lint, 561/561 tests, build).
