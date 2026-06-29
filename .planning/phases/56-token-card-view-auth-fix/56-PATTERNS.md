# Phase 56: Token Card-View Auth Fix - Pattern Map

**Mapped:** 2026-06-28
**Files analyzed:** 8
**Analogs found:** 8 / 8

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/.../PlayerViewController.java` | controller | request-response | same file (existing `getStats`/`getMatchHistory` methods) | exact |
| `backend/.../PlayerViewInterceptor.java` | middleware | request-response | same file (read-only confirm — no change expected) | exact |
| `backend/.../PlayerViewControllerIT.java` | test | request-response | same file (existing `getStats_validToken_returns200WithAggregates` etc.) | exact |
| `frontend/src/api/playerView.ts` | utility | request-response | same file (existing `getStats(token)` / `getMatchHistory(token)`) | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | same file (lines 55-65 query blocks + lines 110-121 cardStats query) | exact |
| `frontend/src/lib/queryClient.ts` | config | request-response | same file (lines 19-31 `shouldRedirectOn401`) | exact |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | component | request-response | same file (lines 82-93 error branch) | exact |
| `frontend/src/api/client.ts` | utility | request-response | same file (lines 1-18 `ApiError` / `handleResponse`) | exact — read-only confirm |

---

## Pattern Assignments

### `PlayerViewController.java` — ADD `GET /api/player/{token}/seasons` and `GET /api/player/{token}/tournaments`

**Analog:** same file, lines 63-85 (`getStats` / `getMatchHistory`)

**Existing token-endpoint pattern** (`PlayerViewController.java` lines 63-85):
```java
// Imports to add:
import com.futbold.stats.StatsService;
import com.futbold.tournament.TournamentService;
import com.futbold.tournament.TournamentDto;

// Existing field (already present):
private final PlayerViewService playerViewService;

// New fields to inject (add alongside playerViewService):
private final StatsService statsService;
private final TournamentService tournamentService;

// Pattern — copy structure from getMatchHistory (no HttpServletRequest needed since
// these endpoints do NOT need resolvedPlayer; they return global lists):
@GetMapping("/api/player/{token}/seasons")
public List<String> getSeasons(@PathVariable String token) {
    // PlayerViewInterceptor has already validated the token at this point.
    // No resolvedPlayer needed — return global season list.
    return statsService.getDistinctSeasons();
}

@GetMapping("/api/player/{token}/tournaments")
public List<TournamentDto.TournamentResponse> getTournaments(@PathVariable String token) {
    return tournamentService.findAll();
}
```

**Service method signatures to delegate to:**
- `StatsService.getDistinctSeasons()` — `public List<String> getDistinctSeasons()` (line 285 of `StatsService.java`)
- `TournamentService.findAll()` — `public List<TournamentDto.TournamentResponse> findAll()` (line 29 of `TournamentService.java`)

**Return types:**
- `AggregateStatsController.java` line 22: `@GetMapping("/api/stats/seasons") public List<String> getDistinctSeasons()`
- `TournamentController.java` lines 18-20: `@GetMapping public List<TournamentDto.TournamentResponse> getAll()`

**Key constraint:** the `@PathVariable String token` is required (interceptor path pattern uses `{token}`), but the controller body does NOT need to use it — the interceptor has already validated it before the method is invoked.

---

### `PlayerViewInterceptor.java` — Read-only confirm (no change expected)

**Analog:** same file (lines 27-28)

**Existing path pattern** (`PlayerViewInterceptor.java` lines 27-28):
```java
String pattern = "/api/player/{token}/**";

if (!pathMatcher.match(pattern, path)) {
    return true;
}
```

**Confirmation:** The Ant `/**` wildcard already covers any suffix after `{token}/`, including `/seasons` and `/tournaments`. The numeric pass-through (line 37) uses `tokenString.matches("\\d+")` — UUID tokens will never match `\d+`, so the new endpoints pass through the full validation flow correctly.

**Error codes written by the interceptor** (lines 45, 51, 57 — these are what the frontend reads):
```java
writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "INVALID_TOKEN", "Invalid or missing token");
writeError(response, HttpServletResponse.SC_UNAUTHORIZED, "EXPIRED", "Token has expired");
```

**No change needed** to this file. Document here only as a confirmation reference.

---

### `PlayerViewControllerIT.java` — ADD tests for the two new token endpoints

**Analog:** same file, lines 59-158 (existing `playerStatsUrl` / `playerMatchesUrl` helper + test structure)

**URL helper pattern** (lines 59-69 — copy to add new helpers):
```java
private String playerSeasonsUrl(String token) {
    return "http://localhost:" + port + "/api/player/" + token + "/seasons";
}

private String playerTournamentsUrl(String token) {
    return "http://localhost:" + port + "/api/player/" + token + "/tournaments";
}
```

**Happy-path test pattern** (lines 119-131 — mirror for seasons and tournaments):
```java
@Test
void getSeasons_validToken_returns200() {
    var tokenResponse = restTemplate.postForEntity(
            playerTokenUrl(playerId), null, PlayerViewDto.TokenResponse.class);
    String token = tokenResponse.getBody().token();

    var response = restTemplate.getForEntity(playerSeasonsUrl(token), List.class);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
    // Seasons list may be empty (no match data seeded) — just assert it's not null
    assertThat(response.getBody()).isNotNull();
}
```

**Invalid/expired token test pattern** (lines 134-158 — mirror for the new endpoints):
```java
@Test
void getSeasons_invalidToken_returns401() {
    String randomToken = UUID.randomUUID().toString();
    var response = restTemplate.getForEntity(playerSeasonsUrl(randomToken), Map.class);
    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
}

@Test
void getTournaments_invalidToken_returns401() {
    String randomToken = UUID.randomUUID().toString();
    var response = restTemplate.getForEntity(playerTournamentsUrl(randomToken), Map.class);
    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    assertThat(response.getBody()).containsEntry("error", "INVALID_TOKEN");
}
```

**Test class structure** (`PlayerViewControllerIT.java` lines 28-55 — reuse same `@SpringBootTest` + Testcontainers setup; add new tests in the same class):
```java
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Testcontainers
class PlayerViewControllerIT {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
            .withDatabaseName("futbold_test")
            .withUsername("futbold")
            .withPassword("futbold");

    @DynamicPropertySource
    static void configureDataSource(DynamicPropertyRegistry registry) { ... }

    @Autowired TestRestTemplate restTemplate;
    @Autowired PlayerRepository playerRepository;
    @Autowired PlayerAccessTokenRepository tokenRepository;
    @LocalServerPort int port;
}
```

---

### `frontend/src/api/playerView.ts` — ADD `getSeasons(token)` / `getTournaments(token)`

**Analog:** same file, lines 7-18 (`getStats` / `getMatchHistory`)

**Exact pattern to copy** (`playerView.ts` lines 16-18):
```typescript
// getMatchHistory is the cleanest template (no query params):
getMatchHistory: (token: string) =>
  fetch(`${BASE}/${token}/matches`, { credentials: 'include' }).then(r =>
    handleResponse<MatchHistoryResponse>(r)
  ),
```

**New methods to add (mirror exactly):**
```typescript
getSeasons: (token: string): Promise<string[]> =>
  fetch(`${BASE}/${token}/seasons`, { credentials: 'include' }).then(r =>
    handleResponse<string[]>(r)
  ),
getTournaments: (token: string): Promise<Tournament[]> =>
  fetch(`${BASE}/${token}/tournaments`, { credentials: 'include' }).then(r =>
    handleResponse<Tournament[]>(r)
  ),
```

**Type note:** `Tournament` is already defined in `frontend/src/types/tournament.ts` and imported by `tournamentsApi`. Import it here or declare a minimal inline type that matches `{ id: number; name: string }` — use whatever `PlayerTradingCard` already destructures from `tournamentsApi.getAll()`.

**`BASE` value** (line 4): `const BASE = \`${API_BASE}/api/player\`` — already singular `/api/player`, correct for the new endpoints.

---

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` — SWAP seasons/tournaments queries when `token` is present

**Analog:** same file, lines 55-65 (the two filter-data queries) and lines 110-121 (the cardStats query that already branches on `token`)

**Current broken queries** (`PlayerTradingCard.tsx` lines 55-65):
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

**Replacement pattern — mirror the cardStats query's token branch** (lines 110-121):
```typescript
// cardStats query (lines 110-121) — existing token-branch pattern to copy:
const { data: cardStats, isLoading, isFetching } = useQuery({
  queryKey: [
    'player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, ...
  ],
  queryFn: () =>
    token
      ? playerViewApi.getStats(token, filterParams)
      : playerViewApi.getManagerStats(playerId, filterParams),
  enabled: !isEmptySelection,
});
```

**New filter queries (replace lines 55-65):**
```typescript
const { data: seasons = [] } = useQuery({
  queryKey: token ? ['player-view', 'seasons', token] : ['stats-seasons'],
  queryFn: () =>
    token ? playerViewApi.getSeasons(token) : statsApi.getSeasons(),
  enabled: !isControlled,
});

const { data: tournaments = [] } = useQuery({
  queryKey: token ? ['player-view', 'tournaments', token] : ['tournaments'],
  queryFn: () =>
    token ? playerViewApi.getTournaments(token) : tournamentsApi.getAll(),
  enabled: !isControlled,
});
```

**Import additions needed** (line 5 already has `import { statsApi } from '@/api/stats'`; line 6 has `tournamentsApi`): no new imports needed — `playerViewApi` is already imported on line 4.

**Type for `getTournaments` return value** — `tournamentsApi.getAll()` returns `Tournament[]`. The card only uses `t.id` and `t.name` (lines 181-184), so the type is compatible with whatever `playerViewApi.getTournaments` returns, as long as it has those two fields.

---

### `frontend/src/lib/queryClient.ts` — GENERALIZE `shouldRedirectOn401` exemption

**Analog:** same file, lines 19-31

**Current narrow regex** (line 25):
```typescript
if (/\/api\/player\/[^/]+\/(stats|matches)(?=[/?#]|$)/.test(error.url)) return false;
```

**Replacement — generalized prefix match** (D-04):
```typescript
// D-14 generalized (Phase 56): exempt the entire public token boundary.
// Matches: /api/player/{uuid}/anything
// Does NOT match:
//   /api/player/{numericId}/token  (numeric segment — manager share-link W2 guard)
//   /api/players/{id}/view/*       (plural "players" — manager view, must redirect)
// The [^/]+ segment is non-numeric-only because numeric IDs pass through the
// interceptor without token validation and do NOT need the exemption.
if (/\/api\/player\/[^/\d][^/]*\//.test(error.url)) return false;
```

**Alternative using URL-parsing helper** (Claude's discretion per D-04):
```typescript
function isPublicTokenPath(url: string): boolean {
  // Matches /api/player/{non-numeric-token}/... (any verb)
  // Excludes /api/player/{numericId}/token and /api/players/...
  const m = url.match(/\/api\/player\/([^/?#]+)\//);
  return m != null && !/^\d+$/.test(m[1]);
}

if (isPublicTokenPath(error.url)) return false;
```

**Guard tests that MUST still pass** (document for the test suite):
- `/api/player/abc-uuid/stats` → exempt (no redirect) ✓
- `/api/player/abc-uuid/matches` → exempt ✓
- `/api/player/abc-uuid/seasons` → NEW: must be exempt ✓
- `/api/player/abc-uuid/tournaments` → NEW: must be exempt ✓
- `/api/player/123/token` → NOT exempt (numeric segment → redirect) ✓
- `/api/players/123/view/stats` → NOT exempt (plural → redirect) ✓

---

### `frontend/src/features/player-detail/PlayerDetailPage.tsx` — ADD `INVALID_TOKEN` error branch

**Analog:** same file, lines 82-93 (existing `EXPIRED` branch)

**Current error branch** (`PlayerDetailPage.tsx` lines 82-93):
```typescript
// 3. Stats error
if (statsQuery.error) {
  const isExpired = (statsQuery.error as Error & { code?: string }).code === 'EXPIRED';
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <p className="text-center text-muted-foreground max-w-sm">
        {isExpired
          ? 'This link has expired. Ask your manager for a new one.'
          : 'Player not found.'}
      </p>
    </div>
  );
}
```

**CRITICAL — `ApiError` carries `message`, NOT `code`** (`client.ts` lines 1-18):
```typescript
// ApiError shape:
export class ApiError extends Error {
  readonly status: number;
  readonly url: string;
  constructor(status: number, message: string, url = '') {
    super(message);  // message becomes this.message
    ...
  }
}

// handleResponse throws:
throw new ApiError(res.status, (body as { error?: string }).error ?? 'Request failed', res.url);
//                              ^^^^^^^^^^^^^^^^^^^^^^^^^^^
// The JSON `{ "error": "EXPIRED" }` body's "error" field becomes the ApiError MESSAGE,
// NOT a separate `code` field.
```

**Consequence:** `(statsQuery.error as Error & { code?: string }).code` on line 83 is always `undefined`. The existing `isExpired` check currently never fires. The correct property to read is `.message`:

```typescript
// Replace lines 82-93:
if (statsQuery.error) {
  const errMsg = (statsQuery.error as Error).message;
  const isExpired = errMsg === 'EXPIRED';
  const isInvalidToken = errMsg === 'INVALID_TOKEN';
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <p className="text-center text-muted-foreground max-w-sm">
        {isExpired
          ? 'This link has expired. Ask your manager for a new one.'
          : isInvalidToken
          ? 'This player link is invalid. Ask your manager for a new one.'
          : 'Player not found.'}
      </p>
    </div>
  );
}
```

**Note for planner/executor:** The fix to read `.message` instead of `.code` is a latent bug fix (the EXPIRED branch was silently broken) that falls naturally within D-05's scope. It is not a scope expansion.

---

### `frontend/src/api/client.ts` — Read-only confirm

**No change needed.** `ApiError` (lines 1-10) has `status` and `url` but no `code` field. The `error` string from the JSON body is passed as the constructor's `message` argument, making it available as `.message` on the thrown error. The `PlayerDetailPage` fix (above) reads `.message` — this is the correct property and requires no change to `client.ts`.

---

## Shared Patterns

### Token endpoint pattern (controller)
**Source:** `PlayerViewController.java` lines 63-85
**Apply to:** `getSeasons` and `getTournaments` endpoints
```java
// Use @PathVariable String token to match the interceptor's path template,
// but do NOT use the token value in the method body — interceptor already validated it.
@GetMapping("/api/player/{token}/seasons")
public ReturnType methodName(@PathVariable String token) {
    return service.methodName();
}
```

### Token fetch pattern (frontend API)
**Source:** `playerView.ts` lines 16-18
**Apply to:** `getSeasons(token)` and `getTournaments(token)` in `playerView.ts`
```typescript
methodName: (token: string) =>
  fetch(`${BASE}/${token}/endpoint`, { credentials: 'include' }).then(r =>
    handleResponse<ReturnType>(r)
  ),
```

### Token-aware query branching (component)
**Source:** `PlayerTradingCard.tsx` lines 110-121 (cardStats query)
**Apply to:** seasons and tournaments queries in `PlayerTradingCard.tsx`
```typescript
queryKey: token ? ['player-view', 'key', token] : ['manager-key'],
queryFn: () => token ? playerViewApi.method(token) : managerApi.method(),
```

### Testcontainers IT — token endpoint test structure
**Source:** `PlayerViewControllerIT.java` lines 28-158
**Apply to:** new seasons/tournaments IT tests in the same file
```java
// 1. POST /api/player/{playerId}/token to get a valid token
// 2. GET /api/player/{token}/new-endpoint → assert 200
// 3. GET /api/player/{randomUUID}/new-endpoint → assert 401 + {"error":"INVALID_TOKEN"}
```

---

## No Analog Found

None — all files have direct analogs in the codebase (most are modifications to existing files following patterns already present in those same files).

---

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/playerview/`, `backend/src/main/java/com/futbold/stats/`, `backend/src/main/java/com/futbold/tournament/`, `backend/src/test/java/com/futbold/playerview/`, `backend/src/test/java/com/futbold/auth/`, `frontend/src/api/`, `frontend/src/lib/`, `frontend/src/features/player-detail/`
**Files scanned:** 14
**Pattern extraction date:** 2026-06-28
