# Phase 32: Cards Grid Page - Context

**Gathered:** 2026-04-26
**Status:** Ready for planning

<domain>
## Phase Boundary

A new `/cards` manager route that renders all active players' trading cards in a responsive grid (1 column on mobile, 2 on medium screens, 3 on large screens), with a single page-level stats filter (All Time / By Season / By Tournament) that controls all cards simultaneously. Pure frontend work — no backend changes, no new API endpoints.

</domain>

<decisions>
## Implementation Decisions

### Shared Filter Architecture
- **D-01:** Add optional controlled props to the existing `PlayerTradingCard` component. When these props are provided (tab, season, tournamentId), the card uses them for its stats query and hides its own filter Select UI. When props are absent (individual player detail page), the card remains fully self-managed — existing behavior is unchanged.
- **D-02:** `CardsPage` owns all filter state: `tab` (all-time / by-season / by-tournament), `selectedSeason`, and `selectedTournamentId`. All three are passed as controlled props into every card in the grid. Secondary selectors (season dropdown, tournament dropdown) live on the page, not per-card.

### Card Size in the Grid
- **D-03:** Cards in the grid fill their full column width (`w-full` — no `max-w-xs` cap). The existing `aspect-[3/4]` ratio is preserved so cards scale proportionally. This is more visually impactful than centering a 320px card with whitespace on the sides.

### Navigation Placement
- **D-04:** "Cards" is added to `NAV_ITEMS` after "Stats": Roster → Tournaments → Matches → Stats → **Cards** → Import. Both desktop nav and mobile drawer use `NAV_ITEMS`, so both update automatically.

### Filter Bar Behavior
- **D-05:** The stats filter bar (tab toggle + secondary selector) is sticky at the top of the page, staying visible while the manager scrolls through the card grid. Useful with 12–15 players across multiple rows.

### Claude's Discretion
- Exact sticky implementation (e.g., `sticky top-0 z-10 bg-background` with border-b, or similar — standard shadcn/ui pattern).
- Gap size between grid cells.
- Page heading text (e.g., "Cards" or "Squad Cards").
- Empty state when no active players exist.
- Loading state for the grid (spinner or skeleton cards).
- How to sort cards in the grid (jersey number ascending is the natural default).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Files to Modify
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — add optional controlled props (tab, season, tournamentId); hide filter UI when in controlled mode
- `frontend/src/components/layout/AppNav.tsx` — add `{ to: '/cards', label: 'Cards' }` to `NAV_ITEMS` after Stats entry
- `frontend/src/App.tsx` — add `/cards` route inside the ManagerLayout protected block

### Files to Create
- `frontend/src/features/cards/CardsPage.tsx` — new page; fetches active players, owns filter state, renders grid

### Existing Patterns to Follow
- `frontend/src/api/players.ts` — `playersApi.getAll()` returns `Player[]` with `active: boolean`; filter for `active === true`
- `frontend/src/api/playerView.ts` — `playerViewApi.getManagerStats(playerId, { tournamentId?, season? })` is the stats endpoint each card calls
- `frontend/src/api/stats.ts` — `statsApi.getSeasons()` for season list (reuse existing query key `['stats-seasons']`)
- `frontend/src/api/tournaments.ts` — `tournamentsApi.getAll()` for tournament list (reuse existing query key `['tournaments']`)

### CLAUDE.md Rules That Apply
- `md` breakpoint (768px) is the project-wide mobile/desktop boundary — consistent with Phases 30/31
- shadcn/ui `Select` is the established filter dropdown component
- `useQuery(['key'])` fetches data; existing query keys must be reused to share cache

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerTradingCard` (`player-detail/PlayerTradingCard.tsx`) — full card component; needs controlled-props extension. Currently: `useState` for tab/season/tournament, renders its own Select row, calls `playerViewApi.getManagerStats`.
- `playersApi.getAll()` — returns `Player[]` (id, name, jerseyNumber, photoUrl, active, positions); filter `active === true` for the grid
- `['stats-seasons']` and `['tournaments']` query keys — already populated from other pages; CardsPage can share the cache
- `NAV_ITEMS` array in `AppNav.tsx` — single source of truth for both desktop nav and mobile drawer; adding one entry updates both

### Established Patterns
- Responsive grid: use Tailwind `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3` — no third-party grid library needed
- shadcn/ui `Select` + Tailwind for filter dropdowns — consistent with Stats page filter pattern
- `hidden md:block` / `md:hidden` breakpoint classes — established in Phase 30

### Integration Points
- `/cards` route joins the ManagerLayout protected block in `App.tsx` — same auth guard as all other manager pages
- `AppNav.tsx` `NAV_ITEMS` drives both desktop and mobile nav — one entry, two surfaces updated

</code_context>

<specifics>
## Specific Ideas

- In grid mode, `PlayerTradingCard` shows no filter selectors of its own — the page-level sticky filter bar is the only control.
- The existing individual player detail page (`PlayerDetailPage`) is unchanged — `PlayerTradingCard` without controlled props still works exactly as before.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 32-cards-grid-page*
*Context gathered: 2026-04-26*
