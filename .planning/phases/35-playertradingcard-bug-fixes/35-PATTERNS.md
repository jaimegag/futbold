# Phase 35: PlayerTradingCard Bug Fixes - Pattern Map

**Mapped:** 2026-05-16
**Files analyzed:** 1 (single-file modification)
**Analogs found:** 1 / 1 (the file is its own best analog — all three fixes are internal, self-contained edits)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | itself (internal patterns) | exact |

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` (self — all fixes are internal line edits)

---

#### BUG-03: Query key discriminant (line 76)

**Current code (line 75-81):**
```typescript
const { data: cardStats, isLoading } = useQuery({
  queryKey: ['player-detail', 'card-stats', playerId, activeTab, effectiveTournamentId, effectiveSeason],
  queryFn: () =>
    token
      ? playerViewApi.getStats(token, filterParams)
      : playerViewApi.getManagerStats(playerId, filterParams),
});
```

**Fix — insert `token ?? 'manager'` as the 4th element of the key array (line 76):**
```typescript
const { data: cardStats, isLoading } = useQuery({
  queryKey: ['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, effectiveTournamentId, effectiveSeason],
  queryFn: () =>
    token
      ? playerViewApi.getStats(token, filterParams)
      : playerViewApi.getManagerStats(playerId, filterParams),
});
```

**Why:** Manager and public-token sessions for the same `playerId` share an identical cache entry without this discriminant. Adding `token ?? 'manager'` makes each session's cache entry distinct.

---

#### BUG-04: `enabled` guard on seasons and tournaments queries (lines 50-58)

**Current code (lines 50-58):**
```typescript
const { data: seasons = [] } = useQuery({
  queryKey: ['stats-seasons'],
  queryFn: statsApi.getSeasons,
});

const { data: tournaments = [] } = useQuery({
  queryKey: ['tournaments'],
  queryFn: tournamentsApi.getAll,
});
```

**Fix — add `enabled: !isControlled` to both queries:**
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

**`isControlled` is already computed at line 47:**
```typescript
const isControlled = controlledTab !== undefined;
```

**Why:** In grid mode (`/cards`), every card instance is controlled (`controlledTab` is always provided). These queries are only consumed by the Select filter row, which is hidden when `isControlled` is true (see line 110: `{!isControlled && (...)}`). The `enabled: false` path returns `[]` by default — `effectiveSeason` and `effectiveTournamentId` fall through to null safely because they use the controlled props in that branch (lines 63-68), not the query data.

---

#### BUG-05: `isFetching` destructure + `opacity-50` on stats section (lines 75, 239)

**Current destructure (line 75):**
```typescript
const { data: cardStats, isLoading } = useQuery({
```

**Fix — also destructure `isFetching`:**
```typescript
const { data: cardStats, isLoading, isFetching } = useQuery({
```

**Current stats section wrapper (line 239):**
```tsx
<div className="mt-auto">
```

**Fix — apply conditional `opacity-50` when a background refetch is in progress:**
```tsx
<div className={`mt-auto${isFetching && !isLoading ? ' opacity-50' : ''}`}>
```

**Scope of the dim:** The `mt-auto` div (line 239) wraps the wave SVG and stats row only. Photo, player name, and position badges (all above this div) remain fully visible during refetch.

**Why `isFetching && !isLoading`:** `isLoading` is true only on the very first fetch (no cached data yet) — it already shows `'—'` placeholder values. `isFetching` is true on every fetch including background refetches (tab switch). The compound guard `isFetching && !isLoading` applies the dim only during background refetches, leaving the initial blank-state behavior unchanged.

---

## Shared Patterns

### isControlled gate
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`, line 47 + line 110
**Apply to:** BUG-04 `enabled` guard
```typescript
// Line 47 — already computed, use directly
const isControlled = controlledTab !== undefined;

// Line 110 — existing use of the same gate (reference pattern)
{!isControlled && (
  <div className="flex items-center gap-2 mb-4 ...">
    {/* Select filter row */}
  </div>
)}
```
The `enabled: !isControlled` option mirrors this exact same condition.

---

## No Analog Found

None — all three fixes are internal edits to existing patterns within the single file. No new files are created and no external analog search was required.

## Edit Location Reference

For the implementor, the three precise edit sites in `PlayerTradingCard.tsx`:

| Bug | Line(s) | Edit |
|-----|---------|------|
| BUG-03 | 76 | Insert `token ?? 'manager',` before `activeTab` in queryKey array |
| BUG-04 | 50-53 and 55-58 | Add `enabled: !isControlled,` to both useQuery option objects |
| BUG-05 | 75 and 239 | Destructure `isFetching` from useQuery; add conditional class to `mt-auto` div |

## Metadata

**Analog search scope:** Single file — `frontend/src/features/player-detail/PlayerTradingCard.tsx` (305 lines, read in full)
**Files scanned:** 4 (PlayerTradingCard.tsx + 3 todo specs)
**Pattern extraction date:** 2026-05-16
