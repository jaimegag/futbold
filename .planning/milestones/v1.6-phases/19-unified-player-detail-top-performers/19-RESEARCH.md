# Phase 19: Unified Player Detail & Top Performers — Research

**Researched:** 2026-03-29
**Domain:** React Router dual-auth routing, TanStack Query, Spring Boot REST
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** `/players/:id` is the new canonical URL. The `:id` is the numeric player ID.
- **D-02:** External users pass `?token=uuid` as a query param. The page checks auth state first; if no session, falls back to token validation.
- **D-03:** Old `/p/:token` route is **removed** — 404 for old links. No redirect. Existing token records remain valid in the DB (reused at the new URL when managers share the new format).
- **D-04:** "Get Link" in the roster table and on the detail page generates `/players/:id?token=uuid` (not `/p/:token`).
- **D-05:** Same stats and match history content for both manager and external users.
- **D-06:** Manager (authenticated session) sees the full AppNav at the top.
- **D-07:** External users (token only, no session) see the standalone layout — no AppNav, same as the current `PlayerViewPage` design.
- **D-08:** Manager sees two action buttons in the player header: **Edit** (opens existing PlayerForm dialog) and **Get Link** (opens existing GetLinkDialog). External users see neither.
- **D-09:** In the roster table, the player **name cell becomes a clickable link** to `/players/:id`. No new icon or button needed.
- **D-10:** Top performers is a **mini-table** positioned **below** the main AggregateStatsTable (not above, not cards).
- **D-11:** Shows **two rows only**: Top Scorer and Top Assister. Most minutes is excluded.
- **D-12:** Responds to the existing tab filter — re-queries when the tab or tournament/season selector changes.
- **D-13:** If no stats exist for the current filter (e.g., empty tournament), the section is hidden or shows an empty state gracefully.

### Claude's Discretion

- Mini-table column structure (e.g., label | player name | value) — planner decides
- Whether the mini-table has a section heading ("Top Performers") — planner decides
- How the frontend determines manager vs external context (check `useAuth()` → if `user` is non-null = manager; if null but token in URL = external) — executor implements

### Deferred Ideas (OUT OF SCOPE)

- Most minutes as a top performer stat (user explicitly excluded from this phase)
- Player detail page showing additional manager-only data beyond stats (e.g. internal notes)
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CARD-01 | `/players/:id` is the unified player detail page — manager accesses via session, external users via `?token=uuid` query param | Route must be outside ProtectedRoute in App.tsx; `useAuth()` determines layout/actions; `useSearchParams` reads `?token` |
| CARD-02 | "Get Link" generates `/players/:id?token=uuid`; existing token records remain valid | One-line change in `GetLinkDialog.tsx` shareUrl construction; no backend change needed |
| CARD-03 | External users see read-only content — stats and match history (no manager actions) | Conditional rendering via `user` from `useAuth()` — null = external, non-null = manager |
| STAT-10 | Stats page shows a top performers section — top scorer, top assister — filterable by tournament tab | New backend endpoint `/api/stats/top-performers` (or derive from existing aggregate query); new `TopPerformersTable` component in stats feature |
</phase_requirements>

---

## Summary

Phase 19 is a medium-complexity frontend-heavy phase with a small backend addition. The core work is refactoring the routing and layout logic for the player detail page, and adding a top performers mini-table to the Stats page.

The existing `PlayerViewPage` and its sub-components (`PlayerViewHeader`, `StatsTab`, `MatchHistoryTab`) are fully reusable. The unified page at `/players/:id` is a new component that wraps those same pieces, conditionally rendering manager actions (Edit / Get Link buttons) and the AppNav shell depending on auth state from `useAuth()`.

The top performers feature requires a new backend endpoint that computes top scorer and top assister from existing `PlayerMatchStat` data (same filter parameters as the existing aggregate stats query). On the frontend, the existing `aggregateStats` query result already contains all the data needed — top scorer and top assister can be derived client-side from the already-fetched `aggregateStats` array without a second network call.

**Primary recommendation:** Derive top performers from the already-fetched `aggregateStats` data in `StatsPage` rather than adding a dedicated backend endpoint. `aggregateStats` is already sorted by goals desc; top assister requires one client-side sort pass. This eliminates a backend round-trip and keeps the top performers section reactive to tab/filter changes automatically.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React Router v6 | already installed | `useParams`, `useSearchParams`, route definition | Project standard |
| TanStack Query v5 | already installed | Data fetching, cache, query keys | Project standard |
| shadcn/ui (new-york) | already installed | UI primitives (Table, Dialog, Button) | Project standard |
| Tailwind v4 | already installed | Styling | Project standard |

No new npm packages are required for this phase.

---

## Architecture Patterns

### Recommended Project Structure

```
frontend/src/features/player-detail/       # NEW feature folder
├── PlayerDetailPage.tsx                   # unified page (replaces PlayerViewPage at new route)
frontend/src/features/player-view/         # EXISTING — sub-components stay here, reused
├── PlayerViewHeader.tsx                   # reused as-is
├── StatsTab.tsx                           # reused as-is
├── MatchHistoryTab.tsx                    # reused as-is
├── usePlayerView.ts                       # reused as-is
frontend/src/features/stats/
├── TopPerformersTable.tsx                 # NEW component
├── StatsPage.tsx                          # modified — add TopPerformersTable below AggregateStatsTable
frontend/src/features/roster/
├── columns.tsx                            # modified — name cell becomes <Link>
├── GetLinkDialog.tsx                      # modified — shareUrl format change
frontend/src/App.tsx                       # modified — add /players/:id, remove /p/:token
```

### Pattern 1: Dual-Auth Unified Page

The `/players/:id` route must be placed **outside** the `ProtectedRoute` wrapper in `App.tsx` because it must be accessible without a session (external users). The component itself uses `useAuth()` to conditionally render the correct layout and actions.

```tsx
// App.tsx — route definition
// Source: existing App.tsx pattern + CONTEXT.md D-02/D-06/D-07

// Outside ProtectedRoute:
<Route path="/players/:id" element={<PlayerDetailPage />} />

// Remove:
<Route path="/p/:token" element={<PlayerViewPage />} />
```

```tsx
// PlayerDetailPage.tsx — auth-conditional rendering
// Source: AuthContext.tsx + CONTEXT.md D-06/D-07/D-08

export function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user, isLoading } = useAuth();
  const token = searchParams.get('token');
  const isManager = !!user;

  // Manager: fetch via session (standard /api/players/:id endpoint)
  // External: fetch via token (/api/player/:token/stats)
  // ... conditional query logic
}
```

**Key constraint:** `AuthProvider` is already at the root level (wraps all routes in `App.tsx`), so `useAuth()` works inside a route that is outside `ProtectedRoute`. The `isLoading` state during the initial `/api/auth/me` check means the page must handle the loading state before deciding which layout to render — avoid a flash of external layout for a manager.

### Pattern 2: Manager vs External Layout Branching

```tsx
// Manager layout: render inside a div that mimics ManagerLayout
// but only when isManager === true
if (isLoading) return <LoadingSpinner />;

if (isManager) {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main>...</main>  {/* with Edit + Get Link buttons */}
    </div>
  );
}

// External layout: same as current PlayerViewPage structure
return (
  <div className="min-h-screen bg-background">
    <PlayerViewHeader ... />
    <main>...</main>  {/* stats + match history only */}
  </div>
);
```

**Important:** When `isLoading` is true and a `?token` is present, render a neutral loading spinner rather than defaulting to the external layout. This prevents managers who share their link from seeing a flash of the external view.

### Pattern 3: Top Performers — Client-Side Derivation

The `aggregateStats` array is already fetched and available in `StatsPage`. It contains `goals`, `assists`, `minutesPlayed`, `playerId`, and `playerName`. Top performers can be derived without a new API call:

```tsx
// In StatsPage.tsx — derive top performers from aggregateStats
// Source: StatsPage.tsx + StatsDto.AggregateStatResponse fields

const topScorer = aggregateStats.length > 0
  ? [...aggregateStats].sort((a, b) => b.goals - a.goals)[0]
  : null;

const topAssister = aggregateStats.length > 0
  ? [...aggregateStats].sort((a, b) => b.assists - a.assists)[0]
  : null;
```

Since `aggregateStats` is already sorted by goals desc (backend ORDER BY), the top scorer is simply `aggregateStats[0]`. Only one sort pass needed for top assister.

### Pattern 4: GetLinkDialog URL Format Change

Only the `shareUrl` constant needs updating in `GetLinkDialog.tsx`:

```tsx
// Before (line 55-57 in GetLinkDialog.tsx):
const shareUrl = generatedToken
  ? `${window.location.origin}/p/${generatedToken}`
  : null;

// After:
const shareUrl = generatedToken && player
  ? `${window.location.origin}/players/${player.id}?token=${generatedToken}`
  : null;
```

`player.id` is already available in the component via the `player` prop (type `Player`).

### Pattern 5: Roster Name Cell as Link

In `columns.tsx`, the `name` column cell currently renders a plain `<span>`. It becomes a React Router `<Link>`:

```tsx
// columns.tsx — name cell
import { Link } from 'react-router-dom';

cell: ({ row }) => (
  <Link
    to={`/players/${row.original.id}`}
    className={row.original.active ? 'font-medium hover:underline' : 'font-medium opacity-50 line-through pointer-events-none'}
  >
    {row.original.name}
  </Link>
),
```

`row.original.id` is available because `Player` type already has `id: number`.

### TopPerformersTable Component

A simple two-row display below `AggregateStatsTable`. When `aggregateStats` is empty (D-13), the component returns null.

Suggested column structure (planner discretion confirmed): **Category | Player | Value**

```tsx
// TopPerformersTable.tsx
interface TopPerformer {
  category: string;
  playerName: string;
  value: number;
}

interface TopPerformersTableProps {
  data: AggregateStat[];  // pass aggregateStats from StatsPage
}

export function TopPerformersTable({ data }: TopPerformersTableProps) {
  if (data.length === 0) return null;

  const topScorer = [...data].sort((a, b) => b.goals - a.goals)[0];
  const topAssister = [...data].sort((a, b) => b.assists - a.assists)[0];

  const rows: TopPerformer[] = [
    { category: 'Top Scorer', playerName: topScorer.playerName, value: topScorer.goals },
    { category: 'Top Assister', playerName: topAssister.playerName, value: topAssister.assists },
  ];

  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-2">Top Performers</h3>
      <table className="w-full text-sm border-collapse">
        <tbody className="divide-y">
          {rows.map(row => (
            <tr key={row.category}>
              <td className="py-2 pr-3 text-muted-foreground text-xs">{row.category}</td>
              <td className="py-2 pr-3 font-medium">{row.playerName}</td>
              <td className="py-2 tabular-nums">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Anti-Patterns to Avoid

- **Placing `/players/:id` inside ProtectedRoute:** It would redirect external users (no session) to `/login`. The route must be at the same level as `/login` and `/p/:token` — outside the `ProtectedRoute` wrapper.
- **Fetching top performers via a new API endpoint:** Adds backend work and a network round-trip for data already available in `aggregateStats`. Only justified if the aggregateStats array becomes too large to scan client-side (not a concern at team scale — max ~30 players).
- **Rendering manager layout before `isLoading` resolves:** Causes flash of external layout for managers opening their own links. Always gate the layout branch on `isLoading === false`.
- **Using `useParams` for the token in the new route:** The token is now a `?token=uuid` query param, not a path segment. Use `useSearchParams`, not `useParams`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Auth state check | Custom auth hook or context | `useAuth()` from `@/hooks/useAuth` | Already implemented in Phase 18; provides `user` + `isLoading` |
| URL param reading | Manual `window.location.search` parsing | `useSearchParams()` from react-router-dom | Type-safe, reactive |
| Navigation link | `<a href="...">` | `<Link to="...">` from react-router-dom | Client-side navigation, no page reload |
| Stats data sort | Custom sort utility | Native Array `.sort()` on already-fetched data | No library needed at this scale |

---

## Common Pitfalls

### Pitfall 1: Flash of External Layout for Managers

**What goes wrong:** Manager opens `/players/5`. `useAuth()` returns `isLoading: true` initially. Page renders external layout (no AppNav, no action buttons) for ~100ms until session check resolves. Manager sees a flash.

**Why it happens:** `AuthProvider` checks `/api/auth/me` on mount. This is async. Before it resolves, `user` is `null`.

**How to avoid:** Always render a neutral loading state (spinner or blank) when `isLoading === true`, regardless of token presence. Only branch on manager vs external after `isLoading === false`.

**Warning signs:** Manager sees the standalone layout briefly before the full app shell appears.

### Pitfall 2: External User with No Token Gets Blank / 404

**What goes wrong:** Someone navigates to `/players/5` with no session and no `?token` param. The page tries to fetch via neither path, or throws an error.

**How to avoid:** When `isLoading === false && !user && !token`, render an explicit "Access denied" / "Link not found" message — same error state as the current `PlayerViewPage` for invalid tokens.

### Pitfall 3: Manager Fetch Uses Wrong API Path

**What goes wrong:** The unified page always passes the token to `/api/player/:token/stats` even when a manager session is present. Manager data comes back correctly (if token exists) but manager actions appear to work against token-auth context rather than session.

**How to avoid:** When `isManager === true`, fetch player data via the session-authenticated manager APIs (`/api/players/:id`, `/api/players/:id/stats`). When `isManager === false`, use `/api/player/:token/stats`. These are different endpoints with different auth paths.

**Detail:** The existing `usePlayerStats(token)` hook in `usePlayerView.ts` is for external access only. Manager-side player stats are fetched via `/api/players/:id/stats` (already exists in `statsApi.getPlayerStatBreakdown()`). Check what data the manager detail page needs and use the appropriate endpoint.

### Pitfall 4: `aggregateStats` Empty State Breaks Top Performers

**What goes wrong:** The `TopPerformersTable` receives an empty array (e.g., tournament with no completed matches). Array spread-sort on empty array returns empty, `[0]` is `undefined`, causes JS error when accessing `.playerName`.

**How to avoid:** Guard at the top of `TopPerformersTable`: `if (data.length === 0) return null;` per D-13.

### Pitfall 5: GetLinkDialog Opens from Player Detail Page Without `player` prop

**What goes wrong:** If `GetLinkDialog` is reused on the player detail page, the `player` prop must be populated. If the detail page fetches player data asynchronously, `player` may be `null` when the dialog triggers.

**How to avoid:** Only render `GetLinkDialog` when player data has loaded. Disable "Get Link" button while loading.

---

## Code Examples

### Manager Data Fetch (Session-Auth)

The manager detail page should use the existing manager-facing player API. The `/api/players/:id/stats` endpoint already exists in `AggregateStatsController`:

```java
// AggregateStatsController.java — already exists
@GetMapping("/api/players/{playerId}/stats")
public List<StatsDto.MatchBreakdownRowResponse> getPlayerStatBreakdown(@PathVariable Long playerId)
```

And `statsApi.getPlayerStatBreakdown(playerId)` in `frontend/src/api/stats.ts` already calls this.

For player info (name, jersey number, photo), the existing `/api/players/:id` manager endpoint returns a `Player` object (same as roster list items).

### Token-Based Data Fetch (External Users)

```tsx
// usePlayerView.ts — already exists, use as-is for external access
usePlayerStats(token: string)        // → /api/player/:token/stats
usePlayerMatchHistory(token: string) // → /api/player/:token/matches
```

### Inserting TopPerformersTable in StatsPage

```tsx
// StatsPage.tsx — modified rendering block (inside isLoading === false branch)
<AggregateStatsTable
  data={aggregateStats}
  onRowClick={(id, name) => setBreakdownPlayer({ id, name })}
  showMinPerGame={tab === 'by-tournament'}
  showPctMinutes={tab === 'by-tournament'}
/>
<TopPerformersTable data={aggregateStats} />   {/* NEW — placed after AggregateStatsTable */}
<PositionBreakdownTable data={positionBreakdown} />
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `/p/:token` standalone route | `/players/:id?token=uuid` unified route | Phase 19 | Old links 404; token records DB unchanged |
| Name cell = plain `<span>` in roster | Name cell = `<Link>` to player detail | Phase 19 | Direct navigation to player profile |
| Top performers: not implemented | Mini-table derived from aggregateStats | Phase 19 | No new API needed |

---

## Open Questions

1. **Manager detail page data source for stats/match history**
   - What we know: `/api/player/:token/stats` returns aggregated totals + position breakdown. `/api/players/:id/stats` returns per-match breakdown rows. These are different shapes.
   - What's unclear: Which shape does the manager view of the player detail page need? The CONTEXT says "same stats and match history content for both manager and external users" (D-05).
   - Recommendation: Use the external (token-based) data shape for both, because `StatsTab` and `MatchHistoryTab` are built for that shape (`StatsResponse` / `MatchHistoryResponse` from `playerView.ts`). When a manager visits, if they have a valid token for that player, use the token path. If no token exists yet, prompt manager to generate one or fall back to alternative. **Preferred alternative:** Extend `PlayerViewService.getPlayerStats(Player)` / `getMatchHistory(Player)` to accept a player ID and call them from a new manager-facing endpoint `GET /api/players/:id/view` that is session-authenticated. This avoids requiring a token for the manager to see their own player's stats in the unified view. This is a small backend addition with clean separation of concerns.

2. **What happens when manager visits `/players/:id` for a player they haven't generated a token for yet?**
   - What we know: Manager is identified by session (`user` from `useAuth()`). They don't need a token.
   - Recommendation: Manager fetch must not depend on token presence. Introduce manager-specific API calls (session auth) to `GET /api/players/:id` (already exists) for player info, and a new `GET /api/players/:id/player-view` (or reuse existing aggregate endpoints) for stats. See Open Question 1 above.

---

## Environment Availability

Step 2.6: SKIPPED (no external tool dependencies — this phase is frontend refactor + small backend addition using existing libraries/frameworks).

---

## Validation Architecture

`workflow.nyquist_validation` key is absent from `.planning/config.json` — treated as enabled.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | none — configured inline via vite.config.ts (no separate vitest.config.ts found) |
| Quick run command | `cd /Users/jaime/workspace/futbold/frontend && npm test` |
| Full suite command | `cd /Users/jaime/workspace/futbold/frontend && npm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| CARD-01 | `/players/:id` accessible without session (external) | manual smoke | navigate to `/players/:id?token=...` without login | N/A |
| CARD-01 | `/players/:id` shows AppNav when manager session present | manual smoke | log in, navigate to `/players/:id` | N/A |
| CARD-02 | GetLinkDialog generates `/players/:id?token=uuid` URL | unit | `npm test` → test GetLinkDialog shareUrl | ❌ Wave 0 |
| CARD-03 | External users see no Edit/Get Link buttons | manual smoke | open link without session | N/A |
| STAT-10 | TopPerformersTable shows correct top scorer/assister | unit | `npm test` → test TopPerformersTable derivation | ❌ Wave 0 |
| STAT-10 | TopPerformersTable returns null when data empty | unit | `npm test` → test empty state | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `cd /Users/jaime/workspace/futbold/frontend && npm test`
- **Per wave merge:** `cd /Users/jaime/workspace/futbold/frontend && npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `frontend/src/features/stats/TopPerformersTable.test.tsx` — covers STAT-10 derivation logic and empty state
- [ ] `frontend/src/features/roster/GetLinkDialog.test.tsx` — covers CARD-02 shareUrl format

Note: Vitest is already installed and `npm test` already runs. No framework install needed. A `vitest.config.ts` or inline `test` block in `vite.config.ts` may be needed to configure jsdom environment — check `CupBracketSection.test.ts` pattern for existing test setup precedent.

---

## Project Constraints (from CLAUDE.md)

These directives apply to all implementation tasks in this phase:

- Use `z.number()` + `valueAsNumber` for numeric form inputs (not `z.coerce.number()`)
- Always include `open` in `useEffect` dependency arrays for Radix Dialog reset effects
- Use `PALETTE[index % PALETTE.length]` for avatar colors (not name hashing)
- Use `(hash >>> 0) % N` not `Math.abs(hash) % N` for hash modulo
- Pass `selected={field.value.includes(pos)}` to position badge components
- Backend: `ResponseStatusException` from service, caught by `GlobalExceptionHandler`
- Backend: `DataIntegrityViolationException` caught at service for 409 on unique constraint violations
- Frontend features in `frontend/src/features/<feature>/`
- Backend: Entity → Repository → Service → Controller per feature slice
- Delete requires `confirm()` guard in UI; deactivate/reactivate do not
- No new Flyway migrations needed (schema is complete — no new tables required for this phase)
- Docker Desktop not installed: Testcontainers tests use `disabledWithoutDocker=true` (skip gracefully)

---

## Sources

### Primary (HIGH confidence)
- Direct code inspection of existing source files — `App.tsx`, `AuthContext.tsx`, `ProtectedRoute.tsx`, `PlayerViewPage.tsx`, `usePlayerView.ts`, `GetLinkDialog.tsx`, `columns.tsx`, `StatsPage.tsx`, `AggregateStatsTable.tsx`, `PlayerMatchStatRepository.java`, `PlayerViewController.java`, `AggregateStatsController.java`, `StatsService.java`, `PlayerViewInterceptor.java`, `SecurityConfig.java`
- `frontend/package.json` — confirmed Vitest 4.0.18, no new dependencies needed
- `.planning/phases/19-unified-player-detail-top-performers/19-CONTEXT.md` — locked decisions
- `.planning/REQUIREMENTS.md` — requirement text for CARD-01 through CARD-03, STAT-10

### Secondary (MEDIUM confidence)
- `.planning/STATE.md` — accumulated context notes about Phase 19 interceptor and token record migration scope

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already in use, no new dependencies
- Architecture: HIGH — based on direct code inspection of all relevant existing files
- Pitfalls: HIGH — identified from code inspection (flash of external layout, empty array guard, wrong API path)
- Top performers derivation: HIGH — `aggregateStats` array shape confirmed from `StatsDto.AggregateStatResponse` and `types/stats.ts`

**Research date:** 2026-03-29
**Valid until:** 2026-04-28 (stable stack, internal codebase)
