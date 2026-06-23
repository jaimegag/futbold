# Phase 52: Full-Roster Cards & Direct Player Route - Pattern Map

**Mapped:** 2026-06-23
**Files analyzed:** 4 modified files (2 frontend primary, 2 frontend verify-only, 3 backend verify-only)
**Analogs found:** 4 / 4 (all files have close analogs within the same codebase)

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | `frontend/src/features/player-detail/PlayerTradingCard.tsx` (self — add to existing) | self |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | component (page) | request-response | `frontend/src/features/player-detail/PlayerDetailPage.tsx` (self — add to existing) | self |
| `frontend/src/features/cards/CardsPage.tsx` | component (page) | request-response | — (verify only, no changes) | verify |
| `backend/…/playerview/PlayerViewDto.java` | DTO | — | — (verify only — `active` NOT in `PlayerInfo`) | verify |
| `backend/…/player/PlayerService.java` | service | CRUD | — (verify only — `findOrThrow` confirmed no active filter) | verify |
| `backend/…/playerview/PlayerViewInterceptor.java` | middleware | request-response | — (verify only — no active check confirmed) | verify |
| `backend/…/playerview/PlayerViewService.java` | service | request-response | — (verify only — `getPlayerById` confirmed no active filter) | verify |

---

## Pattern Assignments

### `PlayerTradingCard.tsx` — Change 1: Empty-state cue (D-01)

**Analog:** Self — existing `isEmptySelection` / `isLoading` guard pattern (lines 93–118, 364–436)

**Existing gate pattern to extend** (`PlayerTradingCard.tsx` lines 93–95, 107–118):
```typescript
const isEmptySelection =
  (activeTab === 'by-tournament' && effectiveTournamentIds.length === 0) ||
  (activeTab === 'by-season' && effectiveSeasons.length === 0);

const { data: cardStats, isLoading, isFetching } = useQuery({
  queryKey: [...],
  queryFn: ...,
  enabled: !isEmptySelection,
});
```

**New `hasNoStats` computation to add** (after `cardStats` query, before return):
```typescript
const hasNoStats =
  !isLoading &&
  !isEmptySelection &&
  cardStats !== undefined &&
  cardStats.goals === 0 &&
  cardStats.assists === 0 &&
  cardStats.appearances === 0;
```

**Existing frosted stats panel wrapper** (lines 349–363) — this `<div>` wraps the three stat cells and is the target for opacity dimming:
```tsx
<div
  className={isFetching && !isLoading ? 'opacity-50' : ''}
  style={{
    borderRadius: '12px',
    padding: '10px 6px',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    background: 'rgba(0,0,0,0.25)',
    borderTop: '1px solid rgba(184,184,200,0.12)',
  }}
>
```

**Pattern to apply:** Wrap the three-cell `[...].map(stat => ...)` block (lines 364–436) in a `<div className={hasNoStats ? 'opacity-30' : ''}>` and render the empty-state line **after** that wrapper, still inside the frosted panel `<div>`:

```tsx
{/* Stat cells wrapper — dimmed when hasNoStats */}
<div className={hasNoStats ? 'opacity-30' : ''} style={{ display: 'flex', justifyContent: 'space-around', width: '100%' }}>
  {[/* existing GLS/AST/GP array */].map(stat => (/* existing cell JSX */))}
</div>

{/* Empty-state line — only when hasNoStats */}
{hasNoStats && (
  <p
    aria-label="No statistics for this filter selection"
    style={{
      fontSize: '11px',
      fontWeight: 500,
      color: 'rgba(255,255,255,0.38)',
      letterSpacing: '0.04em',
      textAlign: 'center',
      marginTop: '8px',
      width: '100%',
    }}
  >
    No stats for this selection
  </p>
)}
```

**Note on `display: flex` conflict:** The outer frosted panel currently has `display: 'flex'` and `justifyContent: 'space-around'` directly on it. To insert the `hasNoStats` line below the cells, change the outer panel to `flexDirection: 'column'` and `alignItems: 'center'`, moving the row-layout flex to the inner cell wrapper `<div>`.

---

### `PlayerTradingCard.tsx` — Change 2: Deactivated badge (D-02 / D-03)

**Analog:** `frontend/src/components/layout/AppNav.tsx` "Read-only" badge (lines 75–78 and 110–112)

**AppNav "Read-only" badge pattern** (`AppNav.tsx` lines 75–78):
```tsx
{!canWrite && (
  <span className="text-xs font-medium text-muted-foreground border rounded-full px-2 py-0.5 mr-2">
    Read-only
  </span>
)}
```

**`badge.tsx` outline variant** (confirmed installed, lines 7–27):
```tsx
// outline variant class string from cva:
"border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground"
// Base badge: "inline-flex items-center justify-center rounded-full border border-transparent
//              px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 ..."
```

**New prop to add to `PlayerTradingCardProps`** (after existing props, line 30):
```typescript
/** When true, renders a "Deactivated" badge in the name block (manager-only, never shown to token viewers) */
showDeactivated?: boolean;
```

**Badge placement** — inside the name/positions block (lines 279–347), between the `<h2>` player name and the position badge row `<div className="flex gap-1 ...">`:
```tsx
{showDeactivated && (
  <span
    style={{
      display: 'inline-block',
      color: 'rgba(255,255,255,0.7)',
      border: '1px solid rgba(255,255,255,0.35)',
      background: 'rgba(255,255,255,0.08)',
      borderRadius: '9999px',
      padding: '2px 8px',
      fontSize: '10px',
      fontWeight: 600,
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      marginBottom: '7px',
    }}
    aria-label="Player status: deactivated"
  >
    Deactivated
  </span>
)}
```

**Why inline style (not `<Badge variant="outline">`):** The name block sits on a dark maroon surface (`rgba(69,10,10,0.65)`). The shadcn `outline` variant uses CSS variable `border-border` and `text-foreground` which resolve to light-mode page values — illegible on the dark card background. Inline style with explicit `rgba` values is the established pattern in this card (see existing position badge styles at lines 308–340). The UI-SPEC explicitly specifies this inline approach for the card surface badge.

---

### `PlayerDetailPage.tsx` — Deactivated badge in manager layout (D-02 / D-03)

**Analog:** Same file (self) — `isManager` already computed at line 25; `playerQuery` already fetches full `Player` object with `active` field.

**Critical finding — `active` field availability:**
- `statsQuery.data.player` is typed as `PlayerInfo` (`{id, name, jerseyNumber, photoUrl}`) — does NOT include `active`. See `PlayerViewDto.java` line 7 and `playerView.ts` lines 41–46.
- `playerQuery.data` is typed as `Player` from `playersApi.getById` and includes `active: boolean` (from `PlayerDto.PlayerResponse`, line 15).
- Therefore: use `playerQuery.data?.active` (not `statsQuery.data.player.active`) for the badge condition.

**Existing manager layout header** (`PlayerDetailPage.tsx` lines 122–145):
```tsx
if (isManager) {
  const { player } = statsQuery.data;
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          {/* photo, name h1, jersey p */}
          <div className="flex-1">
            <h1 className="text-lg font-semibold">{player.name}</h1>
            <p className="text-sm text-muted-foreground">#{player.jerseyNumber}</p>
          </div>
          {/* action buttons */}
        </div>
```

**Badge to add in the manager layout** — after the `<h1>` and `<p>` elements, still inside `<div className="flex-1">`:
```tsx
import { Badge } from '@/components/ui/badge';

{/* Inside the manager flex-1 name/jersey block, after <p>: */}
{playerQuery.data && !playerQuery.data.active && (
  <Badge variant="outline" className="mt-1">Deactivated</Badge>
)}
```

The `outline` variant renders correctly on the page's light `bg-background` surface — CSS variables resolve correctly here (unlike the dark card surface).

**`showDeactivated` prop to pass to `<PlayerTradingCard>`** (line 172–175):
```tsx
{cardView ? (
  <PlayerTradingCard
    playerId={playerId}
    player={statsQuery.data.player}
    showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}
  />
) : (
  tabContent
)}
```

**Token layout (branch 6, lines 198–229) — NO changes.** The token-based `<PlayerTradingCard>` call (line 219–223) must NOT receive `showDeactivated` (it defaults to `undefined`/`false`). The `PlayerViewHeader` component also stays unchanged.

---

### `CardsPage.tsx` — Verify only

**No changes required.** The scout confirmed (CONTEXT.md) and direct reading confirms:
- Line 22–25: fetches `playersApi.getAll` with key `['players']` — all players returned by backend
- Lines 65–67: `const players = [...allPlayers].filter(p => p.active).sort(...)` — active-only client-side filter already present
- Lines 165–175: `players.map(player => <PlayerTradingCard ... />)` passes no `showDeactivated` prop (correct — grid never shows deactivated)

**No `showDeactivated` prop is passed from CardsPage.** Cards in the grid are always active players; the prop defaults to `false`/`undefined` automatically.

---

## Backend Verification Findings

These files require verification only — no code changes expected. Findings below confirm the "already works" claim from CONTEXT.md.

### `PlayerService.java` — `findOrThrow` (lines 115–118)
```java
private Player findOrThrow(Long id) {
    return playerRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
}
```
**Verdict: CONFIRMED — no `active` filter.** `findById` is plain JPA — returns deactivated players. `findById` called by both `findById(Long id)` (line 26) and `update`, `deactivate`, `reactivate`, `delete`. The `findAll()` at line 30 also has no active filter. D-05 satisfied.

### `PlayerViewInterceptor.java` — `preHandle` (lines 23–61)
```java
if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
    writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "EXPIRED", "Token has expired");
    return false;
}
request.setAttribute("resolvedPlayer", token.getPlayer());
return true;
```
**Verdict: CONFIRMED — no active check.** Interceptor checks only token existence and expiry. A deactivated player's token resolves to `resolvedPlayer` without any `active` guard. CARD-05 / D-05 satisfied.

### `PlayerViewService.java` — `getPlayerById` (lines 33–36)
```java
public Player getPlayerById(Long playerId) {
    return playerRepository.findById(playerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found: " + playerId));
}
```
**Verdict: CONFIRMED — no active filter.** The `NOT_FOUND` throws mentioned in CONTEXT.md are id-not-found guards, NOT active-status filtering. Both `getPlayerStats` (line 62) and `getMatchHistory` (line 95) accept a `Player` object passed in from the controller — they do not re-query for active status. CARD-04 / D-05 satisfied.

### `PlayerViewDto.java` — `PlayerInfo` (line 7)
```java
public record PlayerInfo(Long id, String name, Integer jerseyNumber, String photoUrl) {}
```
**Verdict: CONFIRMED — `active` is NOT in `PlayerInfo`.** The `StatsResponse` returned by both manager (`/api/players/{id}/view/stats`) and token (`/api/player/{token}/stats`) endpoints wraps a `PlayerInfo` — no `active` field. The frontend `playerView.ts` `PlayerInfo` interface (lines 41–46) matches: `{id, name, jerseyNumber, photoUrl}`. This means `statsQuery.data.player` does NOT carry `active`. The badge condition in `PlayerDetailPage` must use `playerQuery.data?.active` (from `playersApi.getById`) — not `statsQuery.data.player`.

---

## Shared Patterns

### Conditional badge rendering
**Source:** `frontend/src/components/layout/AppNav.tsx` lines 75–78
**Apply to:** `PlayerDetailPage.tsx` manager layout (use `<Badge variant="outline">`)
```tsx
{!canWrite && (
  <span className="text-xs font-medium text-muted-foreground border rounded-full px-2 py-0.5 mr-2">
    Read-only
  </span>
)}
```
On a light `bg-background` surface, the shadcn `<Badge variant="outline">` replicates this with `border-border text-foreground` CSS variables. On the dark card surface (`rgba(69,10,10,0.65)`), use inline `rgba` style directly (no Badge component — CSS vars won't resolve correctly on the dark card layer).

### Manager-vs-public context detection
**Source:** `frontend/src/features/player-detail/PlayerDetailPage.tsx` line 25
**Apply to:** `PlayerDetailPage.tsx` (already present — use existing value)
```typescript
const isManager = !!user;
```
No new hook or prop required. `isManager` is already the gating signal for the manager layout branch (lines 122–196). The deactivated badge visibility is `isManager && playerQuery.data != null && !playerQuery.data.active`.

### Opacity-based loading/fetch states
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.tsx` lines 349–351
**Apply to:** `PlayerTradingCard.tsx` stat cells wrapper (D-01)
```tsx
className={isFetching && !isLoading ? 'opacity-50' : ''}
```
The new `hasNoStats` dimming uses `opacity-30` on the **inner cell wrapper** (not the outer panel). This keeps the `isFetching` dimming on the outer panel and the `hasNoStats` dimming on the inner cell group — they can stack independently.

### TanStack Query data access
**Source:** `frontend/src/features/player-detail/PlayerDetailPage.tsx` lines 33–58
**Apply to:** `PlayerDetailPage.tsx` badge condition
```typescript
// statsQuery: PlayerViewDto.StatsResponse — player has {id, name, jerseyNumber, photoUrl} ONLY
const statsQuery = useQuery({ queryKey: ['player-detail', 'stats', playerId], ... });

// playerQuery: PlayerDto.PlayerResponse — player has {id, name, jerseyNumber, positions, photoUrl, active}
const playerQuery = useQuery<Player>({ queryKey: ['player', playerId], queryFn: () => playersApi.getById(playerId), enabled: isManager });
```
Use `playerQuery.data?.active` for the deactivated badge gate. `statsQuery.data.player` does not carry `active`.

---

## No Analog Found

None — all modified files have direct analogs in the codebase (mostly self-modifications of existing files).

---

## Critical Planning Notes

1. **`active` is NOT in `StatsResponse.player`** — the backend `PlayerViewDto.PlayerInfo` record has 4 fields (`id, name, jerseyNumber, photoUrl`). The badge condition must come from `playerQuery.data` (the `playersApi.getById` fetch already present in `PlayerDetailPage`). No backend changes are needed; this is a frontend wiring issue only.

2. **Frosted panel flex direction change required** — the outer frosted stats panel currently uses `display: flex; justifyContent: space-around` to lay out the three stat cells horizontally. To insert the "No stats" line below the cells, the panel needs `flexDirection: column` with an inner row wrapper for the cells. This is a small structural refactor within the existing panel — no visual change for the default (non-empty-state) case.

3. **`showDeactivated` prop defaults to `false`** — `CardsPage` never needs to pass it; `PlayerDetailPage` token branch (section 6) never passes it; only the manager branch of `PlayerDetailPage` passes it when `playerQuery.data != null && !playerQuery.data.active`.

4. **Backend: zero changes needed** — all three backend verify targets (`PlayerService.findOrThrow`, `PlayerViewInterceptor.preHandle`, `PlayerViewService.getPlayerById`) confirmed to have no `active` filter. CARD-04, CARD-05, D-05 are fully satisfied by existing code.

5. **UI-SPEC spacing flag resolved** — the checker flagged `padding: 2px 8px` on the card-surface badge as a non-4px vertical value. Resolution per UI-SPEC review: the card-surface badge uses inline `rgba` style (not the shadcn Badge component), so the `2px` vertical is implementation-specific to the frosted-glass context. The page-surface badge in `PlayerDetailPage` uses `<Badge variant="outline">` which inherits `py-0.5` (2px) from `badge.tsx` — same pixel value, inherited rather than declared, making it non-blocking.

---

## Metadata

**Analog search scope:** `frontend/src/features/player-detail/`, `frontend/src/features/cards/`, `frontend/src/components/layout/`, `frontend/src/components/ui/`, `backend/src/main/java/com/futbold/player/`, `backend/src/main/java/com/futbold/playerview/`
**Files read:** 10 (PlayerTradingCard.tsx, PlayerDetailPage.tsx, CardsPage.tsx, AppNav.tsx, badge.tsx, playerView.ts, PlayerService.java, PlayerViewInterceptor.java, PlayerViewService.java, PlayerViewController.java, PlayerViewDto.java, PlayerDto.java)
**Pattern extraction date:** 2026-06-23
