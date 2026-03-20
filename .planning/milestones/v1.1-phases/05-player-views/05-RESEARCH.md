# Phase 5: Player Views - Research

**Researched:** 2026-03-09
**Domain:** Token-based read-only player access — Spring HandlerInterceptor + React standalone route
**Confidence:** HIGH

## Summary

Phase 5 adds a token-based read-only player portal. The database table (`player_access_tokens`) is already in the V1 schema with the correct columns and a covering index on `token`. The backend work is a new `com.futbold.playerview/` feature slice with: a `PlayerAccessToken` entity, a `PlayerAccessTokenRepository`, a `PlayerViewService` (token generation/validation + data aggregation), a `HandlerInterceptor` (registered only for `/api/player/**`), and two read-only controllers. No Spring Security is involved. The frontend work is: a "Get Link" dialog wired into the existing roster table, a standalone `/p/:token` route that bypasses `AppNav`, a tabbed Stats + Match History layout, and a small `playerViewApi` module.

The most technically novel part is the interceptor pattern. Spring's `HandlerInterceptor.preHandle()` runs before the controller, can short-circuit with a 401 response, and can attach attributes via `request.setAttribute()` so controllers don't repeat DB lookups. This is a clean, lightweight alternative to Spring Security for a single narrow use-case. The project already has `WebConfig implements WebMvcConfigurer` — interceptor registration is one `addInterceptors()` override away.

**Primary recommendation:** Keep the interceptor narrow — register it ONLY for `/api/player/**` via `registry.addInterceptor(...).addPathPatterns("/api/player/**")`. Token validation and player resolution happen once in `preHandle()`; controllers read the pre-resolved player from the request attribute.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Use a custom `HandlerInterceptor` — no Spring Security at all
- Interceptor registered only for `/api/player/**` (no impact on existing manager routes)
- Token extracted from path variable (not a header)
- Interceptor validates token against `player_access_tokens` table, resolves player, attaches entity/ID as request attribute — controllers read from attribute, no redundant DB lookups
- Expired tokens → distinct `401` with `EXPIRED` error code; invalid/unknown tokens → generic `401`
- Endpoints: `GET /api/player/{token}/stats` and `GET /api/player/{token}/matches`
- Token in path, scoped per request
- Player sees: aggregate stats (apps, goals, assists, minutes), aggregate position breakdown (minutes per position), only matches they appeared in, per-match stat line + position breakdown + personal events
- No team-wide data: no other players' stats, no squad list
- One active token per player at a time; 1-year expiry; manager can regenerate (old link stops immediately)
- Token generated on demand — not auto-created on player creation
- "Get Link" action on existing RosterPage table row
- Dialog: if no token → "Generate Link" button; if token exists → URL + copy + "Regenerate" (with confirmation)
- Route: `/p/{token}` — completely separate from manager shell (no AppNav)
- Header: app logo + "Futbold" + team name — from `app.team.name` / `app.team.logo-url` env vars (Spring `@Value`)
- Player identity below header: name + jersey number
- Tabbed layout: Stats tab (default) + Match History tab
  - Stats tab: aggregate stat cards + position breakdown
  - Match History tab: matches newest-first; each entry has date, opponent, result, stat line + events
- Error states: expired → "This link has expired. Ask your manager for a new one." / invalid → "Link not found."
- Same origin — no CORS changes needed
- Team name/logo from application config (env vars), not a DB table

### Claude's Discretion
- Exact shadcn/ui components for stat cards and match list
- Loading skeleton or spinner design
- Exact copy of error messages
- Whether to reuse `AggregateStatsTable` or build simpler stat cards (simpler card layout is preferred)

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PLAY-01 | Manager can generate a read-only link for any player — no player registration required | `player_access_tokens` table already in schema; `PlayerAccessTokenRepository` + service handles generation; "Get Link" dialog in roster table |
| PLAY-02 | Player sees their own per-match and season aggregate stats, scoped server-side to their identity | Interceptor resolves player once and attaches as request attribute; two read endpoints aggregate from existing `player_match_stats` and `player_match_position_minutes` tables; existing `StatsService.getPlayerStatBreakdown()` can be adapted |
| PLAY-03 | Player can view past match results via their link | Match data comes from `matches` table joined through `match_squads` to scope to the player; result (W/D/L) is already a derived field in `MatchDto.MatchResponse` |
</phase_requirements>

---

## Standard Stack

### Core (all already installed — no new dependencies needed)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Spring Boot | 3.4.3 | Backend framework | Project standard |
| Spring Data JPA | (Boot-managed) | `PlayerAccessToken` repository | Project standard |
| Lombok | (Boot-managed) | Entity/builder boilerplate | Project standard |
| React | 19.2.0 | Frontend framework | Project standard |
| TanStack Query | v5.90.21 | Data fetching on player page | Project standard |
| react-router-dom | 7.13.1 | `/p/:token` route | Project standard |
| shadcn/ui (Radix) | radix-ui 1.4.3 | Dialog, Button, Tabs | Project standard |
| Tailwind v4 | (Vite plugin) | Styling | Project standard |
| lucide-react | 0.575.0 | Copy icon in link dialog | Project standard |

### New shadcn/ui Component Required

| Component | Source | Notes |
|-----------|--------|-------|
| Tabs | `@radix-ui/react-tabs` (already installed) | Not yet scaffolded in `src/components/ui/tabs.tsx` — must be added (shadcn CLI or manual) |

`@radix-ui/react-tabs` is confirmed present in `node_modules/@radix-ui/react-tabs`. The `tabs.tsx` shadcn wrapper just needs to be created in `frontend/src/components/ui/`.

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom HandlerInterceptor | Spring Security filter chain | Spring Security adds significant config overhead for a single unauthenticated-read use case; interceptor is 40 lines |
| Token in path | Token in Authorization header | Path token is simpler for share-link UX; header would require custom JS logic on the player side |
| Stat cards (plain divs) | AggregateStatsTable (TanStack Table) | TanStack Table designed for multi-row sortable data; single-player read-only view needs no sorting — stat cards are cleaner |

**Installation:** No new backend or frontend packages required. Only the `tabs.tsx` shadcn wrapper needs to be added.

---

## Architecture Patterns

### Recommended Project Structure

```
backend/src/main/java/com/futbold/playerview/
├── PlayerAccessToken.java          # JPA entity mapping player_access_tokens
├── PlayerAccessTokenRepository.java
├── PlayerViewService.java          # token lifecycle + data aggregation
├── PlayerViewInterceptor.java      # HandlerInterceptor impl
├── PlayerViewController.java       # GET /api/player/{token}/stats + /matches
└── PlayerViewDto.java              # response records

frontend/src/features/player-view/
├── PlayerViewPage.tsx              # standalone page (no AppNav)
├── PlayerViewHeader.tsx            # logo + team name + player identity
├── StatsTab.tsx                    # stat cards + position breakdown
├── MatchHistoryTab.tsx             # match list
└── usePlayerView.ts                # TanStack Query hooks for token-scoped APIs

frontend/src/api/
└── playerView.ts                   # playerViewApi — fetch /api/player/{token}/...

frontend/src/components/ui/
└── tabs.tsx                        # new shadcn/ui Tabs wrapper

frontend/src/features/roster/
└── GetLinkDialog.tsx               # new dialog for "Get Link" action
```

### Pattern 1: HandlerInterceptor for Token Auth

**What:** `HandlerInterceptor.preHandle()` intercepts all `/api/player/**` requests, extracts the token path segment, validates against the DB, and attaches the resolved `Player` as a request attribute. Returns `false` (short-circuits) on invalid/expired tokens, writing the 401 JSON response directly.

**When to use:** Narrow unauthenticated-read use cases where you don't want Spring Security's full machinery.

**Example:**
```java
// PlayerViewInterceptor.java
@Component
@RequiredArgsConstructor
public class PlayerViewInterceptor implements HandlerInterceptor {

    private final PlayerAccessTokenRepository tokenRepository;

    @Override
    public boolean preHandle(HttpServletRequest request,
                             HttpServletResponse response,
                             Object handler) throws Exception {
        // Extract token from URI: /api/player/{token}/...
        String uri = request.getRequestURI();
        String[] parts = uri.split("/");
        // parts: ["", "api", "player", "{token}", "stats"|"matches"]
        if (parts.length < 4) {
            writeError(response, HttpStatus.UNAUTHORIZED, "Invalid token");
            return false;
        }
        String tokenValue = parts[3];

        PlayerAccessToken token = tokenRepository.findByToken(UUID.fromString(tokenValue))
            .orElse(null);

        if (token == null) {
            writeError(response, HttpStatus.UNAUTHORIZED, "Invalid token");
            return false;
        }
        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            writeErrorWithCode(response, HttpStatus.UNAUTHORIZED, "EXPIRED", "Token has expired");
            return false;
        }

        request.setAttribute("resolvedPlayer", token.getPlayer());
        return true;
    }
}

// WebConfig.java — add to existing WebMvcConfigurer
@Override
public void addInterceptors(InterceptorRegistry registry) {
    registry.addInterceptor(playerViewInterceptor)
            .addPathPatterns("/api/player/**");
}
```

### Pattern 2: Controller reads resolved player from request attribute

**What:** Controllers receive the `HttpServletRequest`, cast the attribute set by the interceptor — no duplicate DB lookup.

```java
@GetMapping("/api/player/{token}/stats")
public PlayerViewDto.StatsResponse getStats(
        @PathVariable String token,
        HttpServletRequest request) {
    Player player = (Player) request.getAttribute("resolvedPlayer");
    return playerViewService.getPlayerStats(player);
}
```

### Pattern 3: Token lifecycle in service

**What:** `PlayerViewService` handles: generate (create or replace), regenerate (delete old + create), and token lookup. One active token per player enforced by deleting the existing token before inserting.

```java
@Transactional
public PlayerAccessToken generateToken(Long playerId) {
    Player player = playerRepository.findById(playerId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Player not found"));
    // Delete existing token (one-active-at-a-time)
    tokenRepository.deleteByPlayerId(playerId);
    PlayerAccessToken token = PlayerAccessToken.builder()
        .player(player)
        .expiresAt(LocalDateTime.now().plusYears(1))
        .build();
    return tokenRepository.save(token);
}
```

### Pattern 4: Standalone route in React (no AppNav)

**What:** `/p/:token` route is registered OUTSIDE the `<AppNav>` wrapper in `App.tsx`.

```tsx
// App.tsx — add before closing </Routes>
<Route path="/p/:token" element={<PlayerViewPage />} />
```

The `PlayerViewPage` renders its own minimal header (logo + team name + player identity), completely separate from the manager shell.

### Pattern 5: Error state handling on the player page

**What:** A 401 from `/api/player/{token}/stats` must distinguish EXPIRED from invalid. The API module checks the error body's `error` field for the "EXPIRED" code.

```typescript
// playerView.ts
async function handlePlayerResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    const err = new Error((body as { error?: string }).error ?? 'Request failed');
    (err as any).code = (body as { error?: string }).error;
    throw err;
  }
  return res.json() as Promise<T>;
}
```

`PlayerViewPage` checks `error.code === 'EXPIRED'` to decide which error message to show.

### Anti-Patterns to Avoid

- **Don't resolve the token in each controller separately.** The interceptor is the single resolution point — controllers only read the attribute.
- **Don't use Spring Security for this feature.** It would require a full `SecurityFilterChain` bean, `UserDetailsService`, and principal setup for what is essentially a lookup-by-UUID read.
- **Don't share the manager API module for player endpoints.** Player view endpoints have a different base path structure (`/api/player/{token}/...`). Create a dedicated `playerViewApi` to keep concerns separate and to handle the EXPIRED error code distinction cleanly.
- **Don't use `Math.abs(hash) % N` for palette colors.** Per CLAUDE.md: use `(hash >>> 0) % N`. (Not applicable here since the player view is single-player and needs no avatar palette, but noting for any future additions.)
- **Don't add the `/p/:token` route inside the `<AppNav>` wrapper.** It must be outside so the nav bar never renders on the player page.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Tabs UI | Custom tab switcher | shadcn Tabs (`@radix-ui/react-tabs` — already installed) | Keyboard nav, ARIA roles, active state all handled |
| UUID token generation | Custom UUID generator | Postgres `gen_random_uuid()` (already in schema default) | DB-side generation, already wired in `player_access_tokens.token DEFAULT gen_random_uuid()` |
| Copy to clipboard | Custom clipboard code | `navigator.clipboard.writeText()` | Browser native API, no library needed |
| Token interception | Spring Security filter | Spring `HandlerInterceptor` (locked decision) | Simpler, already decided |
| Match result derivation | Custom W/D/L logic | Already computed in `MatchService` as `result` field on `MatchResponse` | Don't duplicate the logic |

**Key insight:** The DB schema, the match result derivation, the per-player stat breakdown query (`StatsService.getPlayerStatBreakdown()` / `PlayerMatchStatRepository.findByPlayerIdWithMatch()`), and the position-minutes aggregation are all already built. The player view service mostly assembles data from existing queries.

---

## Common Pitfalls

### Pitfall 1: Interceptor URI parsing breaks on context path changes

**What goes wrong:** Splitting `request.getRequestURI()` by `/` and assuming fixed index positions (e.g. `parts[3]` = token) breaks if a context path is set.

**Why it happens:** `getRequestURI()` includes the servlet context path. Currently no context path is set (`server.port=8080`, no `server.servlet.context-path`), so `parts[3]` is safe — but it's fragile.

**How to avoid:** Use a path pattern match to extract the token, or use Spring's `UriTemplate`/`AntPathMatcher` to extract the variable cleanly. Alternatively, since the token is also a `@PathVariable` in the controller, a slightly simpler approach is to use a `@RequestAttribute` annotation in the controller and rely on the interceptor putting the attribute — but the token must be parsed in the interceptor from the URI.

**Safer approach:**
```java
// In interceptor: use AntPathMatcher
private static final AntPathMatcher matcher = new AntPathMatcher();
String token = matcher.extractUriTemplateVariables(
    "/api/player/{token}/**", request.getRequestURI()).get("token");
```

### Pitfall 2: Interceptor fires before OPTIONS preflight (CORS) — not an issue here

**What goes wrong:** If CORS preflight OPTIONS requests hit the interceptor, they can be incorrectly rejected with 401.

**Why it happens:** Spring MVC's `CorsFilter` runs before interceptors in some configurations.

**How to avoid:** Not a concern for this project — same origin, no CORS changes needed (locked decision). Document this so future cross-origin scenarios don't skip this check.

### Pitfall 3: Token attribute not set when controller is called

**What goes wrong:** Controller calls `(Player) request.getAttribute("resolvedPlayer")` and gets `null`, causing NPE.

**Why it happens:** If `preHandle()` returned `true` without setting the attribute in some code path (e.g. a `null` check that falls through).

**How to avoid:** Assert non-null in `preHandle()` before setting. Add a defensive null check in the controller with a clear error message. Write an integration test that confirms the attribute is present.

### Pitfall 4: One-active-token-per-player race condition (low severity)

**What goes wrong:** Two concurrent "Generate Link" clicks create two tokens for the same player.

**Why it happens:** The `deleteByPlayerId` + `save` is not atomic without a DB constraint.

**How to avoid:** Add a `UNIQUE (player_id)` constraint on `player_access_tokens` in a **new Flyway migration** (`V2__unique_token_per_player.sql`). Then catch `DataIntegrityViolationException` and retry or return the existing token. Note: the current V1 schema does NOT have this constraint (only `UNIQUE (token)` exists). This is a real gap to address.

**Warning signs:** No immediate sign — this would be a rare race in practice. But adding the constraint is a one-liner migration.

### Pitfall 5: Regenerate dialog re-open does not reset state (Radix Dialog mount)

**What goes wrong:** User opens "Get Link" dialog for Player A, sees the URL. Closes dialog. Opens for Player B — old Player A URL still shown until query resolves.

**Why it happens:** Radix Dialog keeps children mounted when closed. The `useQuery` result from Player A is cached. Per CLAUDE.md: always include `open` in the `useEffect` dependency array.

**How to avoid:** The `GetLinkDialog` component must key its query on `{playerId, open}` or use `enabled: open && playerId != null`. Clear any local state in a `useEffect` that includes `open` in the dependency array.

### Pitfall 6: GlobalExceptionHandler doesn't cover the EXPIRED code distinction

**What goes wrong:** Throwing `new ResponseStatusException(HttpStatus.UNAUTHORIZED, "EXPIRED")` from the interceptor uses the `ResponseStatusException` path, but the interceptor runs before Spring MVC can invoke `@RestControllerAdvice` — the exception handler never fires for interceptor exceptions.

**Why it happens:** `GlobalExceptionHandler` is a `@RestControllerAdvice` — it only handles exceptions thrown from controllers/service methods inside the dispatcher. `preHandle()` exceptions are not routed through it.

**How to avoid:** Write the 401 response directly in the interceptor using `HttpServletResponse` (set status + write JSON body manually), and return `false`. Do NOT throw `ResponseStatusException` from the interceptor — it won't be caught by `GlobalExceptionHandler`.

```java
private void writeError(HttpServletResponse response, HttpStatus status,
                        String errorCode, String message) throws IOException {
    response.setStatus(status.value());
    response.setContentType("application/json");
    response.getWriter().write(
        "{\"error\":\"" + errorCode + "\",\"message\":\"" + message + "\"}");
}
```

---

## Code Examples

Verified from existing codebase patterns:

### PlayerAccessToken Entity
```java
// com/futbold/playerview/PlayerAccessToken.java
@Entity
@Table(name = "player_access_tokens")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PlayerAccessToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @Column(nullable = false, unique = true)
    private UUID token;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (token == null) token = UUID.randomUUID();
        this.createdAt = LocalDateTime.now();
    }
}
```

Note: The DB column default is `gen_random_uuid()` — the entity can also generate via `UUID.randomUUID()` in `@PrePersist` if not set. Either approach works; letting the DB generate is cleaner (just don't set the field).

### PlayerViewDto Response Records
```java
// com/futbold/playerview/PlayerViewDto.java
public class PlayerViewDto {

    public record PlayerInfo(Long id, String name, Integer jerseyNumber) {}

    public record PositionMinute(String position, int minutes) {}

    public record StatsResponse(
        PlayerInfo player,
        long appearances,
        long goals,
        long assists,
        long minutesPlayed,
        List<PositionMinute> positionBreakdown // aggregate across all matches
    ) {}

    public record MatchEntry(
        Long matchId,
        String matchDate,     // ISO string
        String opponent,
        String result,        // "W", "D", "L", or null
        Integer goalsFor,
        Integer goalsAgainst,
        int playerGoals,
        int playerAssists,
        int playerMinutes,
        List<PositionMinute> positionMinutes,
        List<MatchEventEntry> events
    ) {}

    public record MatchEventEntry(
        String eventType,     // "GOAL", "ASSIST", "YELLOW_CARD", "RED_CARD"
        Integer minute
    ) {}

    public record MatchHistoryResponse(
        PlayerInfo player,
        List<MatchEntry> matches   // newest first
    ) {}

    // Manager-side token response
    public record TokenResponse(
        Long playerId,
        String shareUrl,      // full URL e.g. http://localhost:5173/p/{token}
        String expiresAt      // ISO string
    ) {}
}
```

### TanStack Query hooks for player view (frontend)
```typescript
// frontend/src/features/player-view/usePlayerView.ts
import { useQuery } from '@tanstack/react-query';
import { playerViewApi } from '@/api/playerView';

export function usePlayerStats(token: string) {
  return useQuery({
    queryKey: ['player-view', 'stats', token],
    queryFn: () => playerViewApi.getStats(token),
    retry: false,   // don't retry on 401
  });
}

export function usePlayerMatchHistory(token: string) {
  return useQuery({
    queryKey: ['player-view', 'matches', token],
    queryFn: () => playerViewApi.getMatchHistory(token),
    retry: false,
  });
}
```

### Tabs component wrapper (shadcn/ui pattern, based on installed Radix)
```tsx
// frontend/src/components/ui/tabs.tsx
import * as TabsPrimitive from '@radix-ui/react-tabs';
// Standard shadcn/ui Tabs wrapper with new-york/slate styling
```

The exact shadcn wrapper code matches the project's existing component pattern (class-variance-authority + cn utility). Follow the same structure as `dialog.tsx` in the project.

### Manager-side "Get Link" column addition
```tsx
// In columns.tsx — add to actions cell alongside existing Edit/Deactivate/Delete
<Button variant="ghost" size="sm" onClick={() => actions.onGetLink(player)}>
  Get Link
</Button>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Spring Security for all auth | Custom `HandlerInterceptor` for token-only routes | v1.1 (locked decision) | No Spring Security dependency needed; lighter config |
| Token stored in memory / Redis | Postgres `player_access_tokens` table | Schema already designed | No additional infrastructure |
| Separate player registration | UUID token share link | Design decision | Zero friction for players |

**Deprecated/outdated in context of this phase:**
- The `Stats` button in `columns.tsx` is currently `disabled` with a comment "placeholder link for Phase 3." Phase 5 replaces this with a "Get Link" button (or adds it alongside). The disabled Stats button was for Phase 3 manager stats view — that's on `StatsPage`, not on the roster row. The disabled button can simply be removed or replaced by "Get Link".

---

## Open Questions

1. **`shareUrl` base URL construction in backend**
   - What we know: The backend returns a `TokenResponse` with the full shareable URL. The frontend origin is `localhost:5173` in dev and a prod domain in production.
   - What's unclear: The backend shouldn't hardcode `localhost:5173`. Options: (a) backend returns only the token UUID and the frontend constructs the full URL using `window.location.origin`; (b) backend exposes a configurable `app.base-url` property.
   - Recommendation: Simplest approach — backend returns only `{ token: UUID, expiresAt }` and the frontend constructs `${window.location.origin}/p/${token}`. This avoids any backend config for URL construction.

2. **`UNIQUE (player_id)` constraint on `player_access_tokens`**
   - What we know: Current V1 schema only has `UNIQUE (token)`, not `UNIQUE (player_id)`.
   - What's unclear: Do we need a migration to enforce one-token-per-player at the DB level?
   - Recommendation: Yes, add `V2__unique_token_per_player.sql` with `ALTER TABLE player_access_tokens ADD CONSTRAINT uq_player_access_tokens_player UNIQUE (player_id)`. The service's `deleteByPlayerId` + `save` pattern already enforces this in application code, but a DB constraint makes it bulletproof and documents the invariant.

3. **Match events included in player view scope**
   - What we know: The CONTEXT says "personal match events (goals, assists, cards they were involved in)." The `match_events` table has `player_id`, `assist_player_id`, and `player_out_id`.
   - What's unclear: Which events count as "involving" the player — only where `player_id = ?`, or also where they are `assist_player_id` or `player_out_id`?
   - Recommendation: Include events where `player_id = playerId` OR `assist_player_id = playerId` (for assist credit) OR `player_out_id = playerId` (for substitution). This gives the player full visibility of their own match activity.

---

## Validation Architecture

> `workflow.nyquist_validation` is absent in `.planning/config.json` — treating as enabled.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | JUnit 5 + Spring Boot Test + Testcontainers 1.20.4 (backend) |
| Config file | `pom.xml` — testcontainers BOM; `@Testcontainers(disabledWithoutDocker=true)` on IT classes |
| Quick run command | `cd backend && mvn test -pl . -Dtest=PlayerViewInterceptorTest -q` (unit test, no Docker) |
| Full suite command | `cd backend && mvn verify -q` (integration tests skip on dev without Docker) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PLAY-01 | `POST /api/player/{playerId}/token` creates token; `GET /api/player/{token}/stats` returns 200 with valid token | Integration | `mvn test -Dtest=PlayerViewControllerIT` | ❌ Wave 0 |
| PLAY-01 | Regenerate token invalidates old token (old token returns 401) | Integration | `mvn test -Dtest=PlayerViewControllerIT` | ❌ Wave 0 |
| PLAY-02 | Expired token returns `401 {"error":"EXPIRED"}` | Unit (interceptor) | `mvn test -Dtest=PlayerViewInterceptorTest` | ❌ Wave 0 |
| PLAY-02 | Invalid/unknown token returns generic `401` | Unit (interceptor) | `mvn test -Dtest=PlayerViewInterceptorTest` | ❌ Wave 0 |
| PLAY-02 | `/api/player/{token}/stats` response contains correct aggregate stats for the player | Integration | `mvn test -Dtest=PlayerViewControllerIT` | ❌ Wave 0 |
| PLAY-03 | `/api/player/{token}/matches` returns only matches the player appeared in, newest first | Integration | `mvn test -Dtest=PlayerViewControllerIT` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `cd backend && mvn test -Dtest=PlayerViewInterceptorTest -q` (unit only, no Docker)
- **Per wave merge:** `cd backend && mvn verify -q`
- **Phase gate:** Full suite green (IT tests with Docker or CI) before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java` — unit tests for interceptor logic (covers PLAY-02 token validation)
- [ ] `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — integration tests for all endpoints (covers PLAY-01, PLAY-02, PLAY-03)

*(No new test infrastructure needed — Testcontainers BOM and JUnit already configured in pom.xml)*

---

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection — all patterns confirmed from reading existing source files:
  - `backend/src/main/java/com/futbold/config/WebConfig.java` — confirms `WebMvcConfigurer` pattern
  - `backend/src/main/java/com/futbold/config/GlobalExceptionHandler.java` — confirms error response pattern
  - `backend/src/main/java/com/futbold/stats/StatsService.java` — confirms `getPlayerStatBreakdown()` exists
  - `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` — confirms `findByPlayerIdWithMatch()` JPQL query
  - `backend/src/main/resources/db/migration/V1__create_schema.sql` — confirms `player_access_tokens` table and `idx_player_access_tokens_token` index
  - `frontend/src/App.tsx` — confirms routing structure for adding standalone route
  - `frontend/node_modules/@radix-ui/react-tabs` — confirms package is installed
  - `frontend/src/components/ui/` — confirms `tabs.tsx` not yet created
  - `frontend/package.json` — confirms all required dependencies already present

### Secondary (MEDIUM confidence)
- Spring Framework documentation pattern for `HandlerInterceptor.preHandle()` — standard Spring MVC pattern, well-established

### Tertiary (LOW confidence)
- None

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all packages confirmed installed from node_modules and pom.xml
- Architecture: HIGH — interceptor pattern is standard Spring MVC; all integration points confirmed from reading actual source files
- Pitfalls: HIGH — pitfalls derived from reading existing code (Radix Dialog mount, GlobalExceptionHandler scope) and schema inspection (missing UNIQUE constraint)

**Research date:** 2026-03-09
**Valid until:** 2026-04-09 (stable stack — 30 days)
