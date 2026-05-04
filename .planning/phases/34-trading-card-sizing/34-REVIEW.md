---
phase: 34-trading-card-sizing
reviewed: 2026-05-04T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
findings:
  critical: 1
  warning: 2
  info: 1
  total: 4
status: issues_found
---

# Phase 34: Code Review Report

**Reviewed:** 2026-05-04
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

`PlayerTradingCard.tsx` implements a controlled/uncontrolled hybrid component for rendering a player's stats card. The logic for tab control and filter propagation is mostly sound, but a critical cache-poisoning bug exists in the TanStack Query key: the `token` prop is absent from the key, meaning manager and public-token views of the same player share a single cache entry. Two warning-level issues also exist: the internal seasons and tournaments queries fire unconditionally in all render modes (including every card in the grid), and the stat box in the card has no loading skeleton — it shows stale numbers or `—` with no visual indication of state. One info item covers a dead local state variable pattern when the card is in controlled mode.

---

## Critical Issues

### CR-01: `token` absent from query key — manager and token views share a cache entry

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:75-81`

**Issue:** The query key on line 76 is `['player-detail', 'card-stats', playerId, activeTab, effectiveTournamentId, effectiveSeason]`. The `token` prop, which determines *which endpoint* is called (public `playerViewApi.getStats(token, …)` vs. manager `playerViewApi.getManagerStats(playerId, …)`), is not included in the key.

If a manager opens their session (`token` is `undefined`) and loads player 5's card, then opens the same player's public link in the same browser session (providing `token`), TanStack Query returns the cached manager response because the key is identical. The inverse is also true — a token-based view could serve a manager's cached data. Because the two endpoints have different authorization contexts and could theoretically return different data (e.g. if future access control narrows what the public endpoint returns), this is a correctness and latent security defect.

**Fix:** Add `token ?? 'manager'` as a discriminant to the query key:

```typescript
queryKey: [
  'player-detail',
  'card-stats',
  playerId,
  token ?? 'manager',   // discriminate cache by auth context
  activeTab,
  effectiveTournamentId,
  effectiveSeason,
],
```

---

## Warnings

### WR-01: Seasons and tournaments queries always fire, even in fully-controlled mode

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:50-58`

**Issue:** The component unconditionally runs:

```typescript
const { data: seasons = [] } = useQuery({ queryKey: ['stats-seasons'], … });
const { data: tournaments = [] } = useQuery({ queryKey: ['tournaments'], … });
```

When `isControlled = true` (the grid path in `CardsPage`), both `seasons` and `tournaments` are never used — `effectiveSeason` and `effectiveTournamentId` come entirely from props, and the filter Select row is hidden. In the grid view, every `PlayerTradingCard` instance registers these subscriptions. TanStack Query deduplicates the network requests, but every card component still subscribes and re-renders when the shared query data changes. At 15–20 players this is a non-trivial extra render cost, and it means the component has a hidden dependency on two queries it does not need in controlled mode.

**Fix:** Gate the queries behind `enabled: !isControlled`. Because `isControlled` is a derived value (not a React state), it is stable across renders and safe to use as an `enabled` flag:

```typescript
const { data: seasons = [] } = useQuery({
  queryKey: ['stats-seasons'],
  queryFn: statsApi.getSeasons,
  enabled: !isControlled,
});

const { data: tournaments = [] } = useQuery({
  queryKey: ['tournaments'],
  queryFn: tournamentsApi.getAll,
  enabled: !isControlled,
});
```

---

### WR-02: Stats area shows `—` placeholder during load but has no skeleton — stale display on re-fetch

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:253-299`

**Issue:** The stat boxes use `isLoading ? '—' : (cardStats?.goals ?? 0)`. The `isLoading` flag from TanStack Query is only `true` on the *first* fetch when no cached data exists. On subsequent fetches (e.g. user switches tab from `all-time` to `by-season`), `isLoading` is `false` and `cardStats` still holds the previous tab's data while the new request is in flight — the card silently shows stale numbers with no loading indicator. The `isFetching` flag covers background re-fetches; `isLoading` does not.

**Fix:** Replace `isLoading` with `isFetching` for the stat values, or add a visual indicator when `isFetching && !isLoading`:

```typescript
// Destructure isFetching too
const { data: cardStats, isLoading, isFetching } = useQuery({ … });

// In the stat boxes:
value: isFetching ? '—' : (cardStats?.goals ?? 0),
```

Or alternatively add a subtle loading overlay on the stats section when `isFetching && !isLoading` to avoid the stale-data display:

```typescript
<div className="relative">
  {isFetching && !isLoading && (
    <div className="absolute inset-0 bg-black/20 rounded-lg" aria-hidden="true" />
  )}
  {/* ...stat boxes... */}
</div>
```

---

## Info

### IN-01: Local `tab`, `selectedSeason`, `selectedTournamentId` state always allocated in controlled mode

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:43-45`

**Issue:** The three `useState` calls on lines 43–45 create local state that is never read or updated when `isControlled = true`. React hooks cannot be conditional, so this cannot be eliminated outright, but the unused state slightly misleads a reader into thinking these values are active in controlled mode.

**Fix:** Add a comment making the controlled-mode lifecycle explicit, or refactor into two components (a controlled and an uncontrolled variant) if the component grows further. As a minimum, rename the internal state to signal it is the uncontrolled fallback:

```typescript
// Uncontrolled-mode local state — ignored when controlledTab is provided
const [localTab, setLocalTab] = useState<Tab>('all-time');
const [localSeason, setLocalSeason] = useState<string | null>(null);
const [localTournamentId, setLocalTournamentId] = useState<number | null>(null);
```

---

_Reviewed: 2026-05-04_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
