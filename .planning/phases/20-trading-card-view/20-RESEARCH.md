# Phase 20: Trading Card View - Research

**Researched:** 2026-03-30
**Domain:** Frontend UI (dark trading card component) + Backend (filtered stats endpoint)
**Confidence:** HIGH

## Summary

Phase 20 adds a manager-only toggle on `/players/:id` that switches between the existing table view and a new FIFA/Panini-style portrait trading card. The card displays player identity, filtered stats (All Time / By Season / By Tournament), and position percentage badges.

The work splits cleanly into two layers. On the backend, `GET /api/players/{id}/view/stats` must accept optional `tournamentId` and `season` query parameters — the filtering logic already exists in `findAggregateStats` in `PlayerMatchStatRepository` and needs to be adapted for single-player scope inside `PlayerViewService.getPlayerStats`. On the frontend, a new `PlayerTradingCard` component renders the dark-gradient card, a `cardView` boolean controls which branch of `PlayerDetailPage` is shown, and the card's filter selector mirrors the existing `StatsPage` tab/Select pattern.

No new tables, no new migrations, no new routes. The `PALETTE` array, `tournamentsApi.getAll()`, and `statsApi.getSeasons()` are reused directly.

**Primary recommendation:** Implement in two plans — Plan A (backend: add filter params to stats endpoint) and Plan B (frontend: card component + toggle in PlayerDetailPage).

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Card Toggle Entry Point**
- D-01: A card icon button is added to the manager header row (alongside the existing Edit and Get Link buttons). Pressing it switches the page from table view to card view.
- D-02: The same button acts as a toggle — pressing it again returns to table view. No separate "back" control.
- D-03: The toggle is manager-only. External (token) users see neither the button nor the card view.
- D-04: Toggle state is local component state (not URL-based). Navigating away and back resets to table view.

**Card Stats Selector**
- D-05: The card has a stats selector matching the Stats page pattern: All Time / By Season / By Tournament. When "By Season" is selected, a second Select lists available seasons. When "By Tournament", lists tournaments.
- D-06: Backend extends `GET /api/players/{id}/view/stats` with optional query params: `?tournamentId=` and `?season=`. No params = all-time aggregate (existing behavior preserved).
- D-07: Frontend card component fetches from the extended endpoint when a filter is selected. Uses TanStack Query with `queryKey` including the selected filter so it re-fetches on change.

**Card Visual Design**
- D-08: Dark gradient FIFA-style portrait card. Background: diagonal gradient from `slate-900` to `slate-700`. Card has a fixed portrait ratio (roughly 2:3 or 3:4).
- D-09: Layout top to bottom:
  1. Player photo (top portion, centered, fills most of the card width)
  2. Player name (bold, light text)
  3. Jersey number on its own row (e.g. `#7`, smaller/muted)
  4. Position badges row — all positions the player has minutes for, each badge shows the position abbreviation + % of time (e.g. `MID 65%`, `FWD 35%`). Each badge has a distinct gradient color background.
  5. Horizontal divider
  6. Stats row: Goals | Assists | Games Played (3 columns, labeled GLS / AST / GP)
- D-10: Stats shown on the card are filtered by the currently selected context (All Time / By Season / By Tournament). Responding to the selector is mandatory.
- D-11: The position % is derived from `positionBreakdown` in the stats response — minutes per position divided by total minutes played.

**Photo Fallback**
- D-12: When a player has no photo, the photo area shows the player's initials on a colored background using the existing `PALETTE` (same palette as roster avatars in `PlayerAvatar.tsx`). Use `playerId % PALETTE.length` for deterministic color assignment.

### Claude's Discretion

- Exact card dimensions / max-width — planner decides (portrait ratio must be visually clear)
- Whether the stats selector is a shadcn Select or custom tab buttons — planner decides (Select preferred for 3+ options)
- Exact gradient CSS values for position badge colors — executor decides (use distinct but harmonious colors from the dark palette)
- Whether tournaments and seasons are fetched fresh for the card or reused from existing queries in PlayerDetailPage — planner decides

### Deferred Ideas (OUT OF SCOPE)

- Exporting / downloading the card as an image
- Sharing the card directly (separate share URL for card view)
- Card available to external (token) users
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CARD-04 | Manager sees a toggle between table view (existing stats/match history) and card view | `isManager = !!user` already gates manager content in `PlayerDetailPage.tsx`; a `cardView` boolean state + icon button in the existing `div.flex.gap-2` header row handles this |
| CARD-05 | Card view shows a trading card (portrait ratio) with player photo, name, jersey number, total goals, assists, minutes played, and % time per position | `StatsResponse` already contains all needed fields (`goals`, `assists`, `appearances`, `minutesPlayed`, `positionBreakdown`); photo fallback via PALETTE confirmed in `PlayerAvatar.tsx` |
| CARD-06 | A dropdown above the card switches displayed stats between season and per-tournament breakdown | Backend filter params to add to `getManagerStats`; TanStack Query key `['player-detail', 'stats', playerId, tournamentId, season]` pattern; seasons from `statsApi.getSeasons()`, tournaments from `tournamentsApi.getAll()` |
| CARD-07 | Card uses a visually distinctive design (trading card style) | Tailwind utility classes for diagonal gradient (`bg-gradient-to-br from-slate-900 to-slate-700`), aspect-ratio (`aspect-[3/4]`), fixed max-width — no new libraries required |
</phase_requirements>

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19 (project standard) | Component rendering | Project stack |
| Tailwind v4 | v4 (project standard) | Styling: gradient, aspect-ratio, dark palette | Project stack |
| shadcn/ui (new-york, slate) | current | Select, Badge, Button components | Project standard; already used in StatsPage |
| TanStack Query v5 | v5 (project standard) | Filtered stats fetch with queryKey params | Project standard; pattern established in StatsPage |
| Spring Boot 3 / Spring Data JPA | 3.x (project standard) | Backend endpoint extension | Project stack |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `tournamentsApi.getAll()` (existing) | — | Populate tournament selector on card | Already used in StatsPage; reuse same query |
| `statsApi.getSeasons()` (existing) | — | Populate season selector on card | Already used in StatsPage; reuse same query |
| `PALETTE` from `PlayerAvatar.tsx` | — | Photo fallback background color | Reuse directly — deterministic via `playerId % PALETTE.length` |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Tailwind aspect-ratio utility | Explicit width/height percentages | Tailwind `aspect-[3/4]` is cleaner and responsive by default |
| Reusing existing StatsPage queries | Fresh queries in card | Fresh queries add no overhead and keep card isolated from StatsPage cache state; both approaches valid — planner decides |

**No new package installations required.** All dependencies are already present.

---

## Architecture Patterns

### Recommended File Structure (new files only)
```
frontend/src/features/player-detail/
└── PlayerTradingCard.tsx        # new: self-contained card component
```

The card component lives alongside `PlayerDetailPage.tsx` in the `player-detail` feature slice since it is tightly coupled to that page.

### Pattern 1: Manager Toggle in PlayerDetailPage
**What:** A `cardView` boolean `useState` controls whether the page renders the existing Tabs section or the `PlayerTradingCard`. The toggle button is added to the manager header `div.flex.gap-2` row alongside Edit and Get Link.

**When to use:** D-01 through D-04 are all satisfied by local state — no URL, no context.

**Example (existing structure to extend):**
```typescript
// Source: frontend/src/features/player-detail/PlayerDetailPage.tsx (lines 138–155)
// Existing button row:
<div className="flex gap-2">
  <Button size="sm" variant="default" onClick={() => setEditOpen(true)} ...>Edit</Button>
  <Button size="sm" variant="outline" onClick={() => setGetLinkOpen(true)} ...>Get Link</Button>
  {/* ADD: card toggle button here */}
</div>
// Below header:
{cardView ? <PlayerTradingCard ... /> : tabContent}
```

### Pattern 2: Filtered Stats Query in PlayerTradingCard
**What:** The card manages its own `tab`, `selectedSeason`, `selectedTournamentId` state (mirrors StatsPage). It issues a `useQuery` to the extended `getManagerStats` endpoint with filter params in the queryKey.

**When to use:** D-07 — card always fetches its own filtered data; the existing all-time `statsQuery` in `PlayerDetailPage` continues to drive the table view.

**Example (pattern from StatsPage):**
```typescript
// Source: frontend/src/features/stats/StatsPage.tsx (lines 41–51)
const { data: aggregateStats } = useQuery({
  queryKey: ['aggregate-stats', tab, effectiveSeason, effectiveTournamentId],
  queryFn: () => statsApi.getAggregateStats({ tournamentId: ..., season: ... }),
});
// Same pattern for card:
const { data: cardStats } = useQuery({
  queryKey: ['player-detail', 'stats', playerId, selectedTab, tournamentId, season],
  queryFn: () => playerViewApi.getManagerStats(playerId, { tournamentId, season }),
});
```

### Pattern 3: Position Badge Percentage Calculation
**What:** `positionBreakdown` from `StatsResponse` contains `{ position: string, minutes: number }[]`. Total minutes = sum of all minutes in the breakdown. Each badge shows `Math.round((pm.minutes / total) * 100)`.

**When to use:** D-11 — this is the only supported derivation path. Do not use `minutesPlayed` from the root stats object for this calculation (it may differ from positional total if there is untracked time).

```typescript
// Derived from: StatsResponse.positionBreakdown (frontend/src/api/playerView.ts lines 54-59)
const total = positionBreakdown.reduce((s, pm) => s + pm.minutes, 0);
const badges = positionBreakdown.map(pm => ({
  position: pm.position,
  pct: total > 0 ? Math.round((pm.minutes / total) * 100) : 0,
}));
```

### Pattern 4: Backend Filtered Stats — Adapt findAggregateStats for Single Player
**What:** `PlayerViewService.getPlayerStats(Player)` currently calls `statRepository.findByPlayerIdWithMatch(playerId)` (no filter). To support `tournamentId` / `season` params, either:
  - (a) Add a new repository method `findByPlayerIdWithMatchFiltered(playerId, tournamentId, season)` using the same JPQL filter pattern as `findAggregateStats`, or
  - (b) Reuse `findByPlayerIdWithMatch` and filter in-memory on the Java side after fetching all records.

Option (a) is preferred for correctness at scale. Option (b) is acceptable since player stat sets are small (< 100 rows per player). **Planner decides, executor implements.**

**New controller method signature:**
```java
// Source: PlayerViewController.java line 17-21 (to extend)
@GetMapping("/api/players/{playerId}/view/stats")
public PlayerViewDto.StatsResponse getManagerPlayerStats(
        @PathVariable Long playerId,
        @RequestParam(required = false) Long tournamentId,
        @RequestParam(required = false) String season) {
    Player player = playerViewService.getPlayerById(playerId);
    return playerViewService.getPlayerStats(player, tournamentId, season);
}
```

### Pattern 5: Photo Fallback with PALETTE
**What:** When `player.photoUrl` is null, display a div (not an `<img>`) with initials and a background color from `PALETTE[playerId % PALETTE.length]`.

```typescript
// Source: frontend/src/features/roster/PlayerAvatar.tsx (lines 3-7)
// PALETTE is exported — import and reuse directly
const PALETTE = ['bg-slate-500', 'bg-zinc-500', 'bg-red-500', ...];
// For card: playerId % PALETTE.length (D-12, not row.index)
const bgClass = PALETTE[player.id % PALETTE.length];
```

Note: `PALETTE` is currently not exported from `PlayerAvatar.tsx`. The executor must either export it or copy it into `PlayerTradingCard.tsx`. Exporting is preferable to avoid drift.

### Anti-Patterns to Avoid
- **Name-hashing for PALETTE color:** Documented in CLAUDE.md — birthday-paradox collisions at 7+ players. Use `playerId % PALETTE.length`.
- **Putting card query inside existing `statsQuery` in PlayerDetailPage:** The card needs its own filtered query with its own queryKey. Merging them creates a single endpoint call that doesn't re-trigger on filter changes for the card.
- **Using `minutesPlayed` from StatsResponse root as the denominator for position %:** Use `sum(positionBreakdown[].minutes)` as denominator (D-11).
- **Making `PlayerTradingCard` stateless / passing filtered data from parent:** The card should own its filter state and fetch from the extended endpoint itself. The parent's `statsQuery` remains unfiltered for the table view.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Season list for selector | Custom season discovery logic | `statsApi.getSeasons()` — existing `/api/stats/seasons` endpoint | Already fetched in StatsPage; same TanStack Query cache |
| Tournament list for selector | Custom tournament fetch | `tournamentsApi.getAll()` — existing `/api/tournaments` endpoint | Already fetched in StatsPage and elsewhere |
| Gradient background | CSS-in-JS or inline style | Tailwind `bg-gradient-to-br from-slate-900 to-slate-700` | Tailwind v4 utility, no custom CSS needed |
| Portrait aspect ratio enforcement | Manual height calculation | Tailwind `aspect-[3/4]` on card container | Responsive, works across viewport sizes |

---

## Common Pitfalls

### Pitfall 1: PALETTE Not Exported from PlayerAvatar.tsx
**What goes wrong:** `PlayerTradingCard.tsx` imports PALETTE but it is not exported — build error or duplication.
**Why it happens:** `PlayerAvatar.tsx` declares PALETTE as a module-internal constant.
**How to avoid:** Export PALETTE from `PlayerAvatar.tsx` (or create a shared `palette.ts` constant) as part of Plan B Wave 0. Do not copy-paste.
**Warning signs:** If executor copies the array, future palette changes will diverge.

### Pitfall 2: Existing `statsQuery` queryKey Collision with Card Query
**What goes wrong:** Card filter selection triggers a re-fetch that overwrites or conflicts with the `['player-detail', 'stats', playerId]` entry already in the TanStack Query cache (used by the table view's display of stats in the header).
**Why it happens:** If the card uses the same queryKey pattern as the unfiltered table-view query.
**How to avoid:** Card query key MUST include the filter params: `['player-detail', 'stats', playerId, tab, tournamentId, season]`. The unfiltered table-view query key `['player-detail', 'stats', playerId]` stays unchanged.

### Pitfall 3: `getManagerStats` Frontend API Function Doesn't Accept Params Yet
**What goes wrong:** Frontend calls `playerViewApi.getManagerStats(playerId)` — this function has no params for `tournamentId` / `season` (confirmed in `frontend/src/api/playerView.ts` line 34–35).
**Why it happens:** The backend endpoint doesn't accept these params yet and the frontend function doesn't pass them.
**How to avoid:** Plan A (backend) and Plan B (frontend) must both update — backend adds `@RequestParam`, frontend extends `getManagerStats` signature. Do both in the same phase; Plan A before Plan B.

### Pitfall 4: Position % Rounding Sums to ≠ 100%
**What goes wrong:** Individual rounded percentages display as, e.g., `MID 34%, FWD 33%, DEF 33%` summing to 100, but three-position splits can round to 99% or 101% with naive `Math.round`.
**Why it happens:** Floating point rounding of each item independently.
**How to avoid:** This is display-only cosmetic data. Naive `Math.round` is acceptable — the user sees approximate percentages. Do NOT implement largest-remainder rounding unless explicitly requested.
**Warning signs:** Not a bug; just a UX note for the executor.

### Pitfall 5: Card Rendered When No Stats Yet
**What goes wrong:** Player has zero appearances — `positionBreakdown` is empty, `minutesPlayed` is 0, division-by-zero in % calculation.
**Why it happens:** New players with no match data.
**How to avoid:** Guard `total > 0` before computing percentages (pattern shown in Architecture Pattern 3 above). Show `0%` or omit position badges entirely when total is 0.

### Pitfall 6: `aspect-[3/4]` Requires Tailwind v4 JIT
**What goes wrong:** Arbitrary aspect ratio classes (`aspect-[3/4]`) may not compile in some configurations.
**Why it happens:** Tailwind v4 is on the project stack and supports arbitrary values. This is NOT an issue here.
**How to avoid:** No action required — project already uses Tailwind v4. Confidence: HIGH.

---

## Code Examples

### Backend: Extended Controller Method
```java
// Extend PlayerViewController.java getManagerPlayerStats
@GetMapping("/api/players/{playerId}/view/stats")
public PlayerViewDto.StatsResponse getManagerPlayerStats(
        @PathVariable Long playerId,
        @RequestParam(required = false) Long tournamentId,
        @RequestParam(required = false) String season) {
    Player player = playerViewService.getPlayerById(playerId);
    return playerViewService.getPlayerStats(player, tournamentId, season);
}
```

### Backend: Extended Service Method (Option A — new repository query)
```java
// New signature for PlayerViewService.getPlayerStats
@Transactional(readOnly = true)
public PlayerViewDto.StatsResponse getPlayerStats(Player player, Long tournamentId, String season) {
    List<PlayerMatchStat> stats = (tournamentId != null || season != null)
        ? statRepository.findByPlayerIdWithMatchFiltered(player.getId(), tournamentId, season)
        : statRepository.findByPlayerIdWithMatch(player.getId());
    // ... rest of aggregation logic unchanged
}
```

### Backend: New Repository Method (Option A)
```java
// Add to PlayerMatchStatRepository.java
@Query("""
    SELECT pms FROM PlayerMatchStat pms
    JOIN FETCH pms.match m
    JOIN FETCH m.tournament t
    LEFT JOIN FETCH pms.positionMinutes
    WHERE pms.player.id = :playerId
      AND (:tournamentId IS NULL OR m.tournament.id = :tournamentId)
      AND (:season IS NULL OR t.season = :season)
    ORDER BY m.matchDate DESC
    """)
List<PlayerMatchStat> findByPlayerIdWithMatchFiltered(
    @Param("playerId") Long playerId,
    @Param("tournamentId") Long tournamentId,
    @Param("season") String season);
```

### Frontend: Extended API Function
```typescript
// Extend playerViewApi.getManagerStats in frontend/src/api/playerView.ts
getManagerStats: (playerId: number, params?: { tournamentId?: number; season?: string }) => {
  const query = params
    ? new URLSearchParams(
        Object.entries(params)
          .filter(([, v]) => v != null)
          .map(([k, v]) => [k, String(v)])
      ).toString()
    : '';
  return fetch(`/api/players/${playerId}/view/stats${query ? '?' + query : ''}`)
    .then(r => handleResponse<StatsResponse>(r));
},
```

### Frontend: Card Stats Query
```typescript
// In PlayerTradingCard.tsx
const { data: cardStats, isLoading } = useQuery({
  queryKey: ['player-detail', 'stats', playerId, tab, effectiveTournamentId, effectiveSeason],
  queryFn: () =>
    playerViewApi.getManagerStats(playerId, {
      tournamentId: tab === 'by-tournament' ? effectiveTournamentId ?? undefined : undefined,
      season: tab === 'by-season' ? effectiveSeason ?? undefined : undefined,
    }),
});
```

### Frontend: Card Container Skeleton (Tailwind)
```tsx
// Portrait ratio, dark gradient, fixed max-width — executor decides exact value (e.g. max-w-xs or max-w-sm)
<div className="w-full max-w-xs mx-auto rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-slate-700 shadow-2xl aspect-[3/4] flex flex-col text-white">
  {/* Photo area — top ~50% */}
  {/* Name + jersey number */}
  {/* Position badges */}
  {/* Divider */}
  {/* Stats row: GLS | AST | GP */}
</div>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `/p/:token` route for player views | `/players/:id?token=uuid` | Phase 19 | Player detail page is now unified — card toggle only needs to exist in one page |
| `getPlayerStats` takes only `Player` | Extend to accept `tournamentId?` and `season?` | Phase 20 (this phase) | Existing all-time behavior preserved when params absent |

---

## Environment Availability

Step 2.6: SKIPPED — this phase is code/config changes only. No external tools, CLI utilities, or services beyond the existing project stack (Homebrew Postgres, Maven, Node/Vite) are required.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | JUnit 5 + Testcontainers (backend); no frontend test framework configured |
| Config file | `backend/src/test/` (JUnit auto-discovered) |
| Quick run command | `cd /Users/jaime/workspace/futbold/backend && mvn test -pl . -Dtest=PlayerViewControllerIT -q` (skips if no Docker) |
| Full suite command | `cd /Users/jaime/workspace/futbold/backend && mvn test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CARD-04 | Toggle button visible to manager, absent for token user | manual-only | — | N/A |
| CARD-05 | Card displays correct player photo/initials, name, jersey, stats, position badges | manual-only | — | N/A |
| CARD-06 | `GET /api/players/{id}/view/stats?tournamentId=X` returns filtered stats | integration | `mvn test -Dtest=PlayerViewControllerIT` | ❌ Wave 0 — add to existing IT |
| CARD-07 | Card visually distinguishable from table view | manual-only | — | N/A |

**Manual-only justification:** Frontend visual requirements (CARD-04, CARD-05, CARD-07) require browser rendering to verify. No frontend test framework is configured in the project (confirmed: no `vitest.config.*`, `jest.config.*`, or `*.test.*` files outside `node_modules`).

### Sampling Rate
- **Per task commit:** `cd /Users/jaime/workspace/futbold/backend && mvn test -Dtest=PlayerViewControllerIT -q` (skips gracefully without Docker)
- **Per wave merge:** `cd /Users/jaime/workspace/futbold/backend && mvn test`
- **Phase gate:** Backend tests green + manual browser UAT before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] Add `getManagerStats_withTournamentFilter_returnsFilteredStats` test to `PlayerViewControllerIT.java` — covers CARD-06
- [ ] Add `getManagerStats_withSeasonFilter_returnsFilteredStats` test to `PlayerViewControllerIT.java` — covers CARD-06
- [ ] Add `getManagerStats_withNoParams_returnsAllTimeStats` regression test — ensures existing behavior preserved (backward compat)

---

## Open Questions

1. **Exporting PALETTE from PlayerAvatar.tsx**
   - What we know: `PALETTE` is currently module-private in `PlayerAvatar.tsx`
   - What's unclear: Whether the executor should export it from `PlayerAvatar.tsx` or create a new `src/lib/palette.ts` shared constant
   - Recommendation: Export from `PlayerAvatar.tsx` — it's the canonical source. A separate file adds indirection without benefit.

2. **Filter queries reused from PlayerDetailPage vs. fresh in PlayerTradingCard**
   - What we know: `tournamentsApi.getAll()` and `statsApi.getSeasons()` have the same queryKeys used in StatsPage, so TanStack Query will return cached results at no extra cost
   - What's unclear: Whether to issue fresh `useQuery` calls inside `PlayerTradingCard` or hoist the data from `PlayerDetailPage`
   - Recommendation: Issue fresh `useQuery` calls inside `PlayerTradingCard` — TanStack Query deduplicates; card remains self-contained and avoids prop-drilling. (Claude's Discretion item D item — planner confirms.)

3. **Backend filter strategy: new repository query vs. in-memory filter**
   - What we know: Option A (new JPQL query) is cleaner; Option B (filter in-memory) is simpler. Player stat row count is small per player (< 100 records typical).
   - What's unclear: Which the planner prefers
   - Recommendation: Option A (new repository query) — mirrors existing `findAggregateStats` pattern, avoids loading unneeded rows, and future-proofs for larger datasets.

---

## Sources

### Primary (HIGH confidence)
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — manager layout structure, existing query patterns, auth gate pattern
- `frontend/src/api/playerView.ts` — `StatsResponse` type, `getManagerStats` signature
- `frontend/src/features/roster/PlayerAvatar.tsx` — PALETTE array, initials fallback
- `frontend/src/features/stats/StatsPage.tsx` — selector pattern (tab + shadcn Select)
- `frontend/src/api/stats.ts` — `getSeasons()`, `getAggregateStats()` filter param pattern
- `backend/.../PlayerViewController.java` — existing endpoint to extend
- `backend/.../PlayerViewService.java` — `getPlayerStats` method to extend
- `backend/.../PlayerViewDto.java` — `StatsResponse` record fields confirmed
- `backend/.../PlayerMatchStatRepository.java` — `findByPlayerIdWithMatch`, `findAggregateStats` JPQL patterns
- `CLAUDE.md` — PALETTE color assignment rule, Tailwind v4, shadcn new-york slate, TanStack Query patterns

### Secondary (MEDIUM confidence)
- `backend/.../PlayerViewControllerIT.java` — confirms existing test infrastructure and Testcontainers pattern for new filter tests

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — confirmed from existing codebase; no new libraries
- Architecture: HIGH — all patterns derived from existing working code
- Pitfalls: HIGH — derived from CLAUDE.md documented rules + direct code inspection
- Backend extension: HIGH — `findAggregateStats` JPQL is a direct analogue for the new per-player query

**Research date:** 2026-03-30
**Valid until:** 2026-04-30 (stable stack — Tailwind v4, React 19, Spring Boot 3 all pinned in project)
