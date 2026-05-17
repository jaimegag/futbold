# Phase 35: PlayerTradingCard Bug Fixes - Context

**Gathered:** 2026-05-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Three surgical bug fixes to `frontend/src/features/player-detail/PlayerTradingCard.tsx`. No other files change. Fixes address a critical query cache collision (BUG-03) and two warnings (BUG-04, BUG-05) identified in the Phase 34 code review.

</domain>

<decisions>
## Implementation Decisions

### BUG-03: Token missing from query key (critical)
- **D-01:** Add `token ?? 'manager'` as a discriminant in the card stats query key array so manager and public token sessions never share a cache entry.
  ```ts
  queryKey: ['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, effectiveTournamentId, effectiveSeason],
  ```

### BUG-04: Seasons/tournaments queries fire in controlled mode (warning)
- **D-02:** Add `enabled: !isControlled` to both the `stats-seasons` and `tournaments` useQuery calls. In grid mode (`/cards`), every card instance will skip these network calls entirely.
  ```ts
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

### BUG-05: Stale stats shown on tab switch (warning)
- **D-03:** Keep initial load behavior unchanged — `isLoading` (first fetch only) still shows `'—'` for all three stat values.
- **D-04:** For background refetches (tab switch), apply `opacity-50` to the stats section wrapper (`mt-auto` div containing wave SVG + stats row) when `isFetching && !isLoading`. Dim only — no spinner.
- **D-05:** Scope of dim: stats section only (wave + stats row). Photo, player name, and position badges remain fully visible during refetch.
- **D-06:** Implementation sketch:
  ```tsx
  <div className={`mt-auto${isFetching && !isLoading ? ' opacity-50' : ''}`}>
    {/* wave SVG */}
    {/* stats row */}
  </div>
  ```

### Verification
- **D-07:** BUG-03 — verify by opening manager view and public `/p/:token` view for the same player in separate browser tabs; confirm the Network tab shows distinct request paths (one via `/api/players/{id}/...`, one via `/api/player-view/{token}/...`).
- **D-08:** BUG-04 — verify by navigating to `/cards`, opening DevTools Network tab, confirming no requests to `/api/stats/seasons` or `/api/tournaments` fire per card (deduplicated to zero after the filter bar's single shared fetch).
- **D-09:** BUG-05 — verify by switching tabs on a card in the manager view; confirm the stats section dims briefly before new numbers appear instead of silently updating.

### Folded Todos
All three pending todos resolve directly to this phase:
- `trading-card-token-query-key.md` → BUG-03 (D-01)
- `trading-card-conditional-queries.md` → BUG-04 (D-02)
- `trading-card-isfetching-guard.md` → BUG-05 (D-03 through D-06)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Component Under Change
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — sole file to modify; lines 50–81 contain all three bug locations

### Bug Specifications (todos — read these for exact fix prescriptions)
- `.planning/todos/pending/trading-card-token-query-key.md` — BUG-03 exact fix with code snippet
- `.planning/todos/pending/trading-card-conditional-queries.md` — BUG-04 exact fix with code snippet
- `.planning/todos/pending/trading-card-isfetching-guard.md` — BUG-05 fix options (D-03/D-04 above are the chosen approach)

### Requirements
- `.planning/REQUIREMENTS.md` §BUG-03 — "Trading card query key includes token prop — manager and public token routes never share cached stats"
- `.planning/REQUIREMENTS.md` §BUG-04 — "Seasons/tournaments queries skip network calls when PlayerTradingCard is in controlled (grid) mode"
- `.planning/REQUIREMENTS.md` §BUG-05 — "Card stats re-fetch shows loading indicator via isFetching — no stale data silently displayed on tab switch"

### Pages That Render the Card
- `frontend/src/features/cards/CardsPage.tsx` — grid mode (controlled); verify BUG-04 fix here
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — detail page (uncontrolled); verify BUG-05 fix here
- `frontend/src/features/player-view/PlayerViewPage.tsx` — public token view; verify BUG-03 fix here

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerTradingCard.tsx:47` — `isControlled = controlledTab !== undefined` — already computed; use directly for BUG-04 `enabled` guard
- `PlayerTradingCard.tsx:75` — `{ data: cardStats, isLoading }` — destructure `isFetching` here too for BUG-05
- `PlayerTradingCard.tsx:239` — `<div className="mt-auto">` — this is the wrapper to receive `opacity-50` for BUG-05

### Established Patterns
- `isControlled` gate is already used to hide the Select filter row (line 110) — same pattern applies to `enabled` guard
- `token ?? 'manager'` discriminant keeps the key human-readable and grep-friendly

### Integration Points
- BUG-03 query key change affects both manager path (`playerViewApi.getManagerStats`) and token path (`playerViewApi.getStats`) — both live in the same `useQuery` call
- BUG-04: `seasons` and `tournaments` default to `[]` when queries are disabled — effectiveSeason and effectiveTournamentId computations use those arrays only in the uncontrolled path, so no downstream breakage

</code_context>

<specifics>
## Specific Ideas

- User confirmed dim-only opacity approach (no spinner) — subtlety is intentional
- Stats section dims only (not whole card) — photo/name/badges should stay crisp
- Initial load (blank `—` values) is preserved as a distinct state from background refetch (dim overlay)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 35-PlayerTradingCard Bug Fixes*
*Context gathered: 2026-05-16*
