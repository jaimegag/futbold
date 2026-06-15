---
phase: 44-multi-select-filters
reviewed: 2026-06-15T00:00:00Z
depth: standard
files_reviewed: 16
files_reviewed_list:
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
  - backend/src/main/java/com/futbold/stats/AggregateStatsController.java
  - backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java
  - backend/src/main/java/com/futbold/stats/StatsService.java
  - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
  - frontend/src/api/playerView.ts
  - frontend/src/api/stats.ts
  - frontend/src/components/ui/checkbox.tsx
  - frontend/src/components/ui/multi-select-dropdown.tsx
  - frontend/src/components/ui/popover.tsx
  - frontend/src/features/cards/CardsPage.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/types/stats.ts
findings:
  critical: 2
  warning: 2
  info: 1
  total: 5
status: issues_found
---

# Phase 44: Code Review Report

**Reviewed:** 2026-06-15T00:00:00Z
**Depth:** standard
**Files Reviewed:** 16
**Status:** issues_found

## Summary

This phase adds multi-value tournament/season filtering across the aggregate stats, position breakdown, per-player breakdown, and player trading card views. The backend JPQL pattern (`IS NULL OR ... IN :param` with empty-list-to-null conversion at the service layer) is implemented correctly and consistently in all five affected queries. The per-player weighted `%Min` denominator is computed per-player (not globally), and the integration test fixture explicitly catches the global-denominator regression. The `card-stats` queryKey correctly includes the `token` discriminant and conditionally spreads only the active tab's selection arrays.

Two blockers were found: a double-toggle defect in `MultiSelectDropdown` when the user clicks the option label text, and a NullPointerException crash reachable via numeric path segments on the public `/api/player/**` endpoints. Two warnings cover a queryKey construction inefficiency in `StatsPage` that causes unnecessary refetches, and a React effect dependency that re-runs on every render across three components.

---

## Critical Issues

### CR-01: Double-toggle bug in MultiSelectDropdown — label click toggles item twice (net no-op)

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:106-128`

**Issue:** Each option row is structured as:
```
<div onClick={() => toggleOption(value)}>       ← row click handler
  <Checkbox onCheckedChange={() => toggleOption(value)}
            onClick={e => e.stopPropagation()} />  ← stops checkbox click from reaching row
  <label htmlFor={option.value}>text</label>
</div>
```
Clicking the **Checkbox element** works correctly: `onCheckedChange` fires once and `e.stopPropagation()` on the checkbox's `onClick` prevents the event from reaching the row's `onClick`. However, clicking the **label text** triggers two calls to `toggleOption`:

1. The browser follows `htmlFor` and synthesizes a click on the Checkbox → `onCheckedChange` fires → `toggleOption` [call 1]. The checkbox's `onClick` stops *that synthesized click* from reaching the row div.
2. The original click on the `<label>` itself continues bubbling through the DOM: `label → div` → the row div's `onClick` fires → `toggleOption` [call 2].

Two toggle calls cancel each other out. Clicking a label appears to have no effect — the item never changes state when the user clicks the text portion of any option.

**Fix:** Add `e.stopPropagation()` to the label's `onClick`, or remove the row div's `onClick` and rely solely on `onCheckedChange`:

```tsx
// Option A — stop the label click from reaching the row div:
<label
  htmlFor={option.value}
  className="cursor-pointer text-sm"
  onClick={e => e.stopPropagation()}
>
  {option.label}
</label>

// Option B (simpler) — remove the div's onClick entirely,
// let onCheckedChange be the single toggle path, and make
// the label's click reach the checkbox via htmlFor only:
<div
  role="option"
  aria-selected={checked}
  className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-accent"
  // no onClick here
>
  <Checkbox id={option.value} checked={checked}
            onCheckedChange={() => toggleOption(option.value)} />
  <label htmlFor={option.value} className="cursor-pointer text-sm w-full">
    {option.label}
  </label>
</div>
```

---

### CR-02: NullPointerException crash on public endpoints when path token is numeric

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewController.java:67,75`
**Also:** `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java:37-38`

**Issue:** `PlayerViewInterceptor` is registered for `/api/player/**` and intentionally passes through requests where the path variable is numeric (to allow the manager token-management endpoints `/api/player/{playerId}/token`). However, the player-facing stats endpoints share the same path prefix:

- `GET /api/player/{token}/stats`
- `GET /api/player/{token}/matches`

When a request arrives at `/api/player/42/stats`, the interceptor sees `"42"` matches `\d+` and returns `true` without setting the `resolvedPlayer` request attribute. The controller then casts `request.getAttribute("resolvedPlayer")` — which returns `null` — to `Player` (a null cast in Java succeeds and yields `null`). The `null` reference is passed to `playerViewService.getPlayerStats(null, ...)`, which dereferences it at `player.getId()` (line 67 of `PlayerViewService`) and throws a `NullPointerException`, returning HTTP 500 from a public, unauthenticated endpoint.

Any caller can crash this endpoint by substituting a numeric string for the UUID token. It requires no authentication (`/api/player/**` is `permitAll`).

**Fix:** After the numeric-pass-through guard in the interceptor, add a route-suffix check to distinguish token-management (`/token`) from player-facing paths (`/stats`, `/matches`). Alternatively, add a null guard in the controller:

```java
// PlayerViewController — guard before delegating to service
@GetMapping("/api/player/{token}/stats")
public PlayerViewDto.StatsResponse getStats(
        @PathVariable String token,
        @RequestParam(required = false) List<Long> tournamentIds,
        @RequestParam(required = false) List<String> seasons,
        HttpServletRequest request) {
    Player player = (Player) request.getAttribute("resolvedPlayer");
    if (player == null) {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or missing token");
    }
    return playerViewService.getPlayerStats(player, tournamentIds, seasons);
}
```

Apply the same guard to `getMatchHistory` at line 75. The same fix should be applied symmetrically in both token-facing endpoints.

---

## Warnings

### WR-01: StatsPage queryKey always spreads both filter arrays regardless of active tab — causes unnecessary refetches

**File:** `frontend/src/features/stats/StatsPage.tsx:56-61,77-82`

**Issue:** Both the `aggregate-stats` and `position-breakdown` queries construct their cache keys by unconditionally spreading both `selectedTournamentIds` and `selectedSeasons`:

```ts
queryKey: [
  'aggregate-stats',
  tab,
  ...[...selectedTournamentIds].sort(),  // always included
  ...[...selectedSeasons].sort(),         // always included
],
```

When the user switches from "By Tournament" (tournaments `['1','2']`) to "By Season" (season `['2024']`), `selectedTournamentIds` retains its value `['1','2']` in state. The new key becomes `['aggregate-stats', 'by-season', '1', '2', '2024']` even though the API call only passes `{ seasons: ['2024'] }`. When the user switches back to "By Tournament", the key becomes `['aggregate-stats', 'by-tournament', '1', '2', '2024']`, which differs from the original `['aggregate-stats', 'by-tournament', '1', '2']` — a cache miss that triggers an unnecessary network request for data that was already cached. This affects both queries and happens every time the user cycles through tabs.

Note: `PlayerTradingCard` has the correct pattern: it conditionally spreads only the active tab's array, avoiding this issue entirely.

**Fix:** Spread only the array relevant to the current tab:

```ts
queryKey: [
  'aggregate-stats',
  tab,
  ...(tab === 'by-tournament' ? [...selectedTournamentIds].sort() : []),
  ...(tab === 'by-season'     ? [...selectedSeasons].sort()       : []),
],
```

Apply the same fix to the `position-breakdown` queryKey (lines 77–82).

---

### WR-02: `sortedSeasons` useEffect runs on every render — new array reference each time

**File:** `frontend/src/features/stats/StatsPage.tsx:31,44-49`
**Also:** `frontend/src/features/cards/CardsPage.tsx:41,54-59`
**Also:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:64,77-82`

**Issue:** All three components derive `sortedSeasons` inline on every render:

```ts
const sortedSeasons = [...seasons].sort((a, b) => b.localeCompare(a));
```

This expression creates a new array reference on every render. Each of these three components then lists `sortedSeasons` as a `useEffect` dependency:

```ts
useEffect(() => {
  if (!seededSeasons.current && sortedSeasons.length > 0) { ... }
}, [sortedSeasons]);  // new ref every render → effect fires every render
```

React compares dependency values by reference. Because `sortedSeasons` is always a new array object, the effect re-runs on every render even when the underlying `seasons` data has not changed. The `useRef` guard prevents double-seeding, so functionally the result is correct, but the effect body executes (and its if-condition is evaluated) on every render of the component for as long as it stays mounted. Under normal usage (many cards rendered in `CardsPage` grid mode) this scales linearly with re-renders.

**Fix:** Memoize `sortedSeasons` so its reference only changes when `seasons` changes:

```ts
const sortedSeasons = useMemo(
  () => [...seasons].sort((a, b) => b.localeCompare(a)),
  [seasons]
);
```

Apply in all three components: `StatsPage`, `CardsPage`, and `PlayerTradingCard`.

---

## Info

### IN-01: MultiSelectDropdown uses option value as DOM `id` without namespacing — latent collision risk

**File:** `frontend/src/components/ui/multi-select-dropdown.tsx:116`

**Issue:** `<Checkbox id={option.value} ...>` and `<label htmlFor={option.value}>` use the raw option value string as the element `id`. For tournament options this is the numeric ID string (e.g. `"1"`, `"2"`); for season options it is the season string (e.g. `"2024"`). Current usage always renders only one dropdown at a time per page, so there are no active collisions. However, if two `MultiSelectDropdown` instances are ever mounted simultaneously with overlapping option values — or if the component is reused in a context where numeric IDs and other short strings collide — the `htmlFor` association would bind the label to the wrong checkbox across dropdowns, breaking toggle behaviour silently.

**Fix:** Accept an optional `instanceId` prop and prefix it onto the `id`:

```tsx
const checkboxId = `${instanceId ?? 'msd'}-${option.value}`;
// then:
<Checkbox id={checkboxId} ... />
<label htmlFor={checkboxId}>...</label>
```

---

_Reviewed: 2026-06-15T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
