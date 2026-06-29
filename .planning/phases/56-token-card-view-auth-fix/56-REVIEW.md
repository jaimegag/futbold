---
phase: 56-token-card-view-auth-fix
reviewed: 2026-06-29T00:00:00Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - backend/src/main/java/com/futbold/playerview/PlayerViewController.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - frontend/src/api/playerView.ts
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/lib/queryClient.ts
  - frontend/src/lib/queryClient.test.ts
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
status: issues_found
---

# Phase 56: Code Review Report

**Reviewed:** 2026-06-29
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Summary

Phase 56 adds two token-scoped filter endpoints (`/api/player/{token}/seasons|tournaments`), generalises the `shouldRedirectOn401` exemption to cover the full public token path prefix, and adds a distinct "invalid link" error message. The core decisions (D-01 through D-05) are correctly implemented: the new endpoints sit behind `PlayerViewInterceptor` (registered on `/api/player/**`), delegate to existing services without duplicating logic, expose no write/manager-only data, and the 401-redirect exemption correctly distinguishes UUID token paths from numeric manager paths. The `ApiError` shape carries the backend error code in `.message`, and `PlayerDetailPage` reads `.message` — the wiring is correct.

Three warnings and two info items follow. None are showstoppers, but WR-01 is a latent correctness bug that will surface if the card is ever embedded in a context where it re-mounts with a new token (e.g., navigating between two players in token mode without a full page reload).

## Warnings

### WR-01: Seeding refs not reset on token change — stale filter defaults if card re-mounts with a different token

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:73-87`

**Issue:** `seededTournaments` and `seededSeasons` are `useRef(false)`. They are set to `true` on first seed and never reset. If the component re-mounts or the `token` prop changes while the component stays mounted (hypothetical in current routing, but the component is also reused in manager mode), the refs remain `true` and the seed effects never re-fire. This means the filter defaults (first tournament / newest season) silently fail to populate for the second player — the dropdowns appear empty and the stats fetch fires with no filter, returning the all-time aggregate instead of the scoped result the user expects.

This is latent today (each token URL triggers a fresh page load), but the `PlayerTradingCard` is also used in the manager `cardView` toggle without navigation, and the same re-mount scenario can be forced by opening a player card, closing it, and opening a different player — if TanStack Query serves the cached data instantly and React re-uses the component tree.

**Fix:** Reset the refs inside the seed effects (or replace them with state) so a change in the options list re-evaluates the condition:

```typescript
// Reset seeded ref whenever tournaments list identity changes (new player context)
useEffect(() => {
  seededTournaments.current = false;
}, [token]);  // or on playerId change if preferred

useEffect(() => {
  seededSeasons.current = false;
}, [token]);
```

Alternatively, make seeding key on the list's content hash so a fresh list always triggers a re-seed:

```typescript
useEffect(() => {
  if (!isControlled && tournaments.length > 0) {
    setSelectedTournamentIds([String(tournaments[0].id)]);
  }
}, [isControlled, tournaments.length > 0 && tournaments[0]?.id]);  // explicit key, not ref guard
```

---

### WR-02: `getSeasons`/`getTournaments` endpoints ignore `resolvedPlayer` — no guard if interceptor skips

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewController.java:92-104`

**Issue:** The existing `getStats` and `getMatchHistory` handlers defensively check `request.getAttribute("resolvedPlayer") != null` and throw 404 if the attribute is absent. The new `getSeasons` and `getTournaments` handlers omit this guard entirely — they neither read nor check `resolvedPlayer`. The interceptor is correctly registered on `/api/player/**` and today always runs before these handlers; however, if the interceptor registration ever changes (path pattern narrowed, Spring Security filter ordering shift, or a future `excludePathPatterns` addition), these endpoints would silently serve global data unauthenticated with no fail-safe.

This is a defense-in-depth gap rather than an immediate bug (the interceptor currently covers the paths), but it breaks the established pattern visible in the same file.

**Fix:** Add the same null check the other token handlers use:

```java
@GetMapping("/api/player/{token}/seasons")
public List<String> getSeasons(@PathVariable String token, HttpServletRequest request) {
    if (request.getAttribute("resolvedPlayer") == null) {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token required");
    }
    return statsService.getDistinctSeasons();
}

@GetMapping("/api/player/{token}/tournaments")
public List<TournamentDto.TournamentResponse> getTournaments(
        @PathVariable String token, HttpServletRequest request) {
    if (request.getAttribute("resolvedPlayer") == null) {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token required");
    }
    return tournamentService.findAll();
}
```

---

### WR-03: Token-mode uncontrolled path not tested for secondary query routing

**File:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx:97-190`

**Issue:** The test suite verifies that the manager (no-token) path calls `statsApi.getSeasons` and `tournamentsApi.getAll` (BUG-04 negative control at line 179). It does NOT have a corresponding test asserting that when `token` is present in uncontrolled mode the card calls `playerViewApi.getSeasons(token)` and `playerViewApi.getTournaments(token)` instead. The mock for `playerViewApi.getSeasons` is set up (line 15: `vi.fn(() => Promise.resolve([]))`) but is never asserted against in any test. The BUG-03 cache isolation test (line 110) only exercises the card-stats query path, not the filter-option queries.

If a future refactor accidentally swaps the token/manager branch in `PlayerTradingCard.tsx` lines 59 and 65, the manager's session-authenticated endpoints would be called for token viewers (returning 401 and triggering the redirect guard), and this test suite would not catch it.

**Fix:** Add one test case for the token uncontrolled path:

```typescript
it('calls playerViewApi.getSeasons and getTournaments (not manager endpoints) when token is present', async () => {
  const mockGetSeasons = playerViewApi.getSeasons as ReturnType<typeof vi.fn>;
  const mockGetTournaments = playerViewApi.getTournaments as ReturnType<typeof vi.fn>;
  mockGetSeasons.mockResolvedValue([]);
  mockGetTournaments.mockResolvedValue([]);
  mockPlayerViewApi.getStats.mockResolvedValue(makeStats(0));

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <PlayerTradingCard playerId={1} player={PLAYER} token="abc123" />
    </QueryClientProvider>
  );

  expect(mockGetSeasons).toHaveBeenCalledWith('abc123');
  expect(mockGetTournaments).toHaveBeenCalledWith('abc123');
  expect(mockStatsApi.getSeasons).not.toHaveBeenCalled();
  expect(mockTournamentsApi.getAll).not.toHaveBeenCalled();
});
```

---

## Info

### IN-01: `PlayerDetailPage.tsx` error branch casts to `Error` instead of `ApiError`

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:83`

**Issue:** The error branch casts `statsQuery.error as Error` and reads `.message`. This works today because `ApiError` extends `Error` and `handleResponse` sets the backend error code string as the message. However, the cast discards type information that would make the intent explicit and would fail silently if the error is ever not an `ApiError` (e.g., a network failure throws a plain `TypeError: Failed to fetch`, whose `.message` is the JS error string, not a backend code — it would fall through to "Player not found." which may be confusing).

**Fix:** Cast to `ApiError` and check the status before reading `.message`:

```typescript
import { ApiError } from '@/api/client';

if (statsQuery.error) {
  const err = statsQuery.error;
  const errCode = err instanceof ApiError ? err.message : '';
  const isExpired = errCode === 'EXPIRED';
  const isInvalidToken = errCode === 'INVALID_TOKEN';
  // ...
}
```

---

### IN-02: IT setUp does not clear tournament data between tests — `getTournaments` response is non-deterministic

**File:** `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java:80-92`

**Issue:** `@BeforeEach` clears `tokenRepository` and `playerRepository` but does not clear tournament data. `getTournaments_validToken_returns200` asserts only that the response body is not null and the status is 200 (line 221), which is adequate. However, if another IT class in the same application context seeded tournament rows that were not rolled back (Testcontainers reuses the schema across tests in the same container lifecycle), the list may be non-empty. This does not cause a test failure today but makes the assertion weaker than it could be.

Not a correctness bug for the feature; just a note on test data isolation.

**Fix:** Either assert nothing beyond `isNotNull()` (as currently done — acceptable), or add `tournamentRepository.deleteAll()` in `setUp()` and assert the response is an empty list for a clean-slate test, consistent with the `getMatches_validToken_returnsOnlyPlayerMatches` pattern.

---

_Reviewed: 2026-06-29_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
