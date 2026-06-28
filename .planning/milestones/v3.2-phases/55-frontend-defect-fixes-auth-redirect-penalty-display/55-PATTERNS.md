# Phase 55: Frontend Defect Fixes — Auth Redirect & Penalty Display - Pattern Map

**Mapped:** 2026-06-26
**Files analyzed:** 5 modified + 2 new test files
**Analogs found:** 6 / 7

> This phase modifies EXISTING files only (plus optionally new test files). Every "analog" below is either the file being edited (in-place pattern to extend) or a sibling file demonstrating the convention to copy.

## File Classification

| Modified/New File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `backend/.../config/SecurityConfig.java` | config (security) | request-response | self (extend `exceptionHandling`) | in-place |
| `backend/.../auth/SecurityConfigEntryPointTest.java` (NEW) | test | request-response | `backend/.../auth/ViewerAuthorizationTest.java` | exact |
| `frontend/src/api/client.ts` | utility (api) | request-response | self (extend `ApiError`/`handleResponse`) | in-place |
| `frontend/src/lib/queryClient.ts` | config (query) | event-driven | self (extend `QueryCache.onError`) | in-place |
| `frontend/src/types/match.ts` (or `lib/`) | utility (formatter) | transform | `MatchTable.tsx:69-73` inline expr | role-match |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | component | transform | `MatchTable.tsx:63-75` | exact |
| `frontend/src/lib/queryClient.test.ts` (NEW) | test | event-driven | `frontend/src/features/match/MatchTable.test.tsx` | role-match |

---

## Pattern Assignments

### `backend/.../config/SecurityConfig.java` (config, D-09)

**File:** `backend/src/main/java/com/futbold/config/SecurityConfig.java`

**Current chain — the D-09 insertion point** (lines 55–80). There is currently **no `.exceptionHandling(...)`** between `.csrf(...)` and `.authorizeHttpRequests(...)`; with `formLogin`/`httpBasic` disabled, Spring falls back to `Http403ForbiddenEntryPoint`:

```java
.csrf(csrf -> csrf.disable())
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/login", "/api/auth/me", "/api/auth/logout").permitAll()
    .requestMatchers("/api/player/**").permitAll()
    .requestMatchers("/api/files/**").permitAll()
    .requestMatchers("/api/import/**").hasRole("MANAGER")
    .requestMatchers(HttpMethod.POST,   "/api/**").hasRole("MANAGER")
    // ... PUT / PATCH / DELETE → hasRole("MANAGER")
    .requestMatchers("/api/**").authenticated()
    .anyRequest().permitAll()
)
.sessionManagement(session -> session.maximumSessions(1))
.formLogin(form -> form.disable())
.httpBasic(basic -> basic.disable())
.logout(logout -> logout.disable());
```

**Pattern to add — insert one `exceptionHandling` block** (slot it adjacent to the `authorizeHttpRequests`/`sessionManagement` chain):

```java
.exceptionHandling(e -> e
    .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
```

**New imports required** (add to the import block, lines 1–22):

```java
import org.springframework.http.HttpStatus;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
```

> `org.springframework.http.HttpMethod` is already imported (line 10); `HttpStatus` is the sibling enum in the same package.

**Why this is correct (contract):** `HttpStatusEntryPoint` fires for **unauthenticated** requests against `.authenticated()`/`hasRole(...)` matchers → returns **401**. The `AccessDeniedHandler` (separate path) still returns **403** for an *authenticated* viewer hitting a `hasRole("MANAGER")` write. So 401 = logged out / expired, 403 = authenticated-but-forbidden. Setting `authenticationEntryPoint` does NOT change the 403 access-denied path, so `ViewerAuthorizationTest`'s existing 403 assertions remain green.

**Untouched:** `/api/player/**` (line 62) is `permitAll` — the custom token `HandlerInterceptor` (not Spring Security) issues its own 401 for INVALID_TOKEN/EXPIRED there. That 401 is handled on the frontend by the D-14 path exemption, not here.

---

### `backend/.../auth/SecurityConfigEntryPointTest.java` (NEW test, D-09 verification)

**Analog:** `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` (read in full — copy this harness verbatim)

This is the exact harness the planner should clone. Key reusable scaffolding:

**Slice + config wiring** (lines 39–48): `@WebMvcTest(AuthController.class)` + `@Import(SecurityConfig.class)` loads the REAL `SecurityConfig` (`@Profile("!it")` active, `TestSecurityConfig` inactive because the `it` profile is not activated):

```java
@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
@ActiveProfiles("authz-test")
@TestPropertySource(properties = {
    "manager.username=admin",
    "manager.password=admin",
    "viewer.username=viewer",
    "viewer.password=viewer",
    "app.allowed-origin=http://localhost:5173"
})
```

**Required `@MockBean`s** (lines 61–70) — without these the slice context fails to start:

```java
@MockBean private AuthenticationManager authenticationManager;
@MockBean private PlayerAccessTokenRepository playerAccessTokenRepository;
```

**The two NEW assertions the planner must add** (model on the `viewerGetPlayers_notForbidden` / `viewerPostPlayers_returns403` tests, lines 76–152):

```java
// NEW: unauthenticated GET to an .authenticated() route -> now 401 (was 403 before D-09)
@Test
@DisplayName("Unauthenticated GET /api/players -> 401")
void unauthenticatedGet_returns401() throws Exception {
    mockMvc.perform(get("/api/players"))
            .andExpect(status().isUnauthorized());   // 401
}

// REGRESSION GUARD: authenticated viewer write still 403 (unchanged by D-09)
@Test
@WithMockUser(roles = "VIEWER")
@DisplayName("VIEWER POST /api/players -> still 403 after entry-point change")
void viewerWrite_stillForbidden() throws Exception {
    mockMvc.perform(post("/api/players").contentType("application/json").content("{}"))
            .andExpect(status().isForbidden());       // 403
}
```

> Planner's call: add these two tests **into `ViewerAuthorizationTest`** (cohesive — same SecurityConfig contract) rather than a new file. The 401-on-unauthenticated assertion is genuinely new behavior; the 403 viewer-write test already exists at lines 79–84 and serves as the regression guard.

**Static imports already present in the analog** (lines 18–20): `MockMvcRequestBuilders.*`, `MockMvcResultMatchers.*`, `org.hamcrest.Matchers.*`.

---

### `frontend/src/api/client.ts` (utility, D-14)

**File:** `frontend/src/api/client.ts` (16 lines, read in full)

**Current — `ApiError` carries only `{status, message}`:**

```typescript
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, (body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}
```

**Pattern to add — thread the URL via `res.url` (zero call-site changes):**

The native `fetch` `Response` exposes `res.url` (the resolved request URL). Because EVERY api client funnels through `handleResponse(res)` (confirmed across `players.ts`, `tournaments.ts`, `stats.ts`, `imports.ts`, `playerView.ts`, `auth.ts` — all 6 call `handleResponse<T>(r)`), enriching `ApiError` from `res.url` requires **no edits to any call site**:

```typescript
export class ApiError extends Error {
  readonly status: number;
  readonly url: string;                       // NEW
  constructor(status: number, message: string, url = '') {  // NEW param
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;                           // NEW
  }
}

export async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(res.status, (body as { error?: string }).error ?? 'Request failed', res.url); // NEW arg
  }
  return res.json() as Promise<T>;
}
```

> `url` defaults to `''` so the constructor stays backward-compatible with any direct `new ApiError(...)` callers. `res.url` is an absolute URL (includes `API_BASE`), so the D-14 exemption check must match on path substring, not equality — see queryClient pattern below.

**Exemption target paths (from `playerView.ts`, read in full):**
- **Public token (EXEMPT, D-14):** `${BASE}/${token}/stats`, `${BASE}/${token}/matches` where `BASE = ${API_BASE}/api/player` → matches `/api/player/{token}/*`.
- **Manager view (NOT exempt, D-14):** `${API_BASE}/api/players/${playerId}/view/stats|matches` → `/api/players/{id}/view/*`. Note the `s` in `players` distinguishes the two — the exemption regex must be anchored to `/api/player/` (singular, no `s`) to avoid accidentally exempting the manager path.

---

### `frontend/src/lib/queryClient.ts` (config, D-10/D-13/D-14, optional D-16)

**File:** `frontend/src/lib/queryClient.ts` (22 lines, read in full)

**Current handler — already redirects on 401, retry already disabled for 401:**

```typescript
import { QueryClient, QueryCache } from '@tanstack/react-query'
import { ApiError } from '@/api/client'

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        window.location.replace('/login');
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status === 401) return false;
        return failureCount < 1;
      },
    },
  },
})
```

**Pattern to add — path exemption (D-14) + already-on-login guard (D-13):**

```typescript
function shouldRedirectOn401(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.status !== 401) return false;
  // D-14: public player-view token calls keep their own expired-token UI.
  // Anchor on singular "/api/player/" — manager view path "/api/players/.../view"
  // (note the 's') must NOT be exempted.
  if (/\/api\/player\/[^/]+\//.test(error.url)) return false;
  // D-13: never bounce when already on the login page (reload-loop guard)
  if (window.location.pathname === '/login') return false;
  return true;
}
```

Then in `QueryCache.onError`:

```typescript
onError: (error) => {
  if (shouldRedirectOn401(error)) {
    window.location.replace('/login');   // D-10: full-page load, hard-resets cache
  }
},
```

**D-16 (planner's discretion) — mirrored `MutationCache.onError`:** if added, import `MutationCache` from `@tanstack/react-query`, pass `mutationCache: new MutationCache({ onError: ... })` reusing the SAME `shouldRedirectOn401` helper. This automatically honors:
- **D-11** (login wrong-credentials 401): `POST /api/auth/login` returns 401, but `LoginPage.onSubmit` already attaches a per-call `onError` (`form.setError('root', ...)`, `LoginPage.tsx:43-45`). A global `MutationCache.onError` fires *in addition* to the local one — to honor D-11, also exempt `/api/auth/login` in `shouldRedirectOn401` (add `if (error.url.includes('/api/auth/login')) return false;`).
- **D-14** token paths already excluded by the shared helper.

> **D-12 confirmed safe:** `GET /api/auth/me` is called via `authApi.me()` directly in `AuthContext.tsx:18-20` (`.catch(() => setUser(null))`), NOT via `useQuery` — so it never reaches `QueryCache.onError`. No exemption needed for `/me` in the query path. Likewise login is a `useMutation` (`useAuthMutations.ts`) and does not reach `QueryCache.onError` today (only relevant if D-16 mutation handler is added).

---

### Shared penalty formatter (utility, D-17/D-18)

**Source pattern:** `frontend/src/features/match/MatchTable.tsx:67-74` (the canonical `2 (4) – 2 (3)` notation, here rendered as `1 (3) : 1 (2)`):

```typescript
const m = row.original;
if (m.goalsFor == null) return <span className="tabular-nums">–</span>;
// Intertwined per-team notation per UI-SPEC D-06: "1 (3) : 1 (2)"
const score =
  `${m.goalsFor}${m.penaltyFor != null && m.penaltyAgainst != null ? ` (${m.penaltyFor})` : ''}` +
  ` : ` +
  `${m.goalsAgainst}${m.penaltyFor != null && m.penaltyAgainst != null ? ` (${m.penaltyAgainst})` : ''}`;
return <span className="tabular-nums">{score}</span>;
```

**Recommended home (D-18):** add a pure formatter to `frontend/src/types/match.ts` (the `Match` type and its `penaltyFor`/`penaltyAgainst` fields already live there, lines 20–35 — `penaltyFor: number | null; penaltyAgainst: number | null;`). Co-locating the formatter with the type keeps the import graph clean (both `MatchTable` and `TournamentDetailPage` already import from `@/types/match`).

```typescript
// frontend/src/types/match.ts
/**
 * Score with intertwined penalty notation: "2 (4) : 2 (3)".
 * Penalties shown only when BOTH penaltyFor and penaltyAgainst are non-null.
 * Returns "–" when goalsFor is null (not yet played / no score).
 */
export function formatMatchScore(m: Pick<Match, 'goalsFor' | 'goalsAgainst' | 'penaltyFor' | 'penaltyAgainst'>): string {
  if (m.goalsFor == null || m.goalsAgainst == null) return '–';
  const pens = m.penaltyFor != null && m.penaltyAgainst != null;
  const home = `${m.goalsFor}${pens ? ` (${m.penaltyFor})` : ''}`;
  const away = `${m.goalsAgainst}${pens ? ` (${m.penaltyAgainst})` : ''}`;
  return `${home} : ${away}`;
}
```

> Note: `MatchTable` renders `–` for `goalsFor == null` and uses ` : ` separator. `TournamentDetailPage` currently renders `– : –` for the empty case. The shared helper above returns a single `–`; if the planner wants to preserve TournamentDetail's `– : –` empty display, handle the empty case at the call site rather than in the formatter, OR standardize on one. Recommend standardizing on `MatchTable`'s behavior since CUP-06 says "consistent with MatchTable."

**Then `MatchTable.tsx:67-74` simplifies to:**

```typescript
cell: ({ row }) => <span className="tabular-nums">{formatMatchScore(row.original)}</span>,
```

---

### `frontend/src/features/tournament/TournamentDetailPage.tsx` (component, D-17)

**File:** `frontend/src/features/tournament/TournamentDetailPage.tsx`

**Current — lines 143-147, plain `goalsFor : goalsAgainst` with no penalty notation:**

```tsx
<td className="px-4 py-2 tabular-nums">
  {match.goalsFor != null && match.goalsAgainst != null
    ? `${match.goalsFor} : ${match.goalsAgainst}`
    : '– : –'}
</td>
```

**Pattern to apply — swap for the shared formatter:**

```tsx
<td className="px-4 py-2 tabular-nums">
  {formatMatchScore(match)}
</td>
```

Add the import: `import { formatMatchScore } from '@/types/match';` (the file already maps `tournamentMatches` of type `Match`, line 127).

> This is the literal CUP-06 fix: penalties (`match.penaltyFor` / `match.penaltyAgainst`, already on the object) now render as `2 (4) : 2 (3)` here exactly as on `/matches`.

---

### `frontend/src/lib/queryClient.test.ts` (NEW test) — optional but recommended

**Analog:** `frontend/src/features/match/MatchTable.test.tsx` (read in full — the project's vitest conventions)

**Vitest config** (`frontend/vitest.config.ts`): `environment: 'jsdom'`, `globals: true` (so `describe`/`it`/`expect` are global — no import needed), `setupFiles: []`, `@` alias → `./src`. Test invocation per CLAUDE.md: `cd frontend && npm run lint && npm run test && npm run build`.

**Conventions to copy from the analog:**
- `import { vi } from 'vitest'` for mocks (line 3).
- Factory helper for fixtures (`makeMatch`, lines 7–22).
- `describe(...)` / `it(...)` globals, `expect(...).toContain(...)` assertions.

**What the queryClient handler test should assert** (the planner specifies exact form):
- A 401 `ApiError` with a NON-exempt url (e.g. `…/api/players`) triggers `window.location.replace('/login')` — mock `window.location.replace` via `vi.fn()`.
- A 401 `ApiError` with an EXEMPT url (`…/api/player/{token}/stats`) does NOT redirect (D-14).
- When `window.location.pathname === '/login'`, no redirect (D-13).
- Because the redirect logic is most testable in isolation, **extract `shouldRedirectOn401` as a named export** from `queryClient.ts` so the test imports the pure predicate (avoids needing to mock the full `QueryCache.onError` wiring).

> A formatter test for `formatMatchScore` belongs next to the existing `MatchTable.test.tsx` penalty test (lines 44–71), which already asserts `'1 (3) : 1 (2)'` — extend or mirror that to cover the shared helper directly.

---

## Shared Patterns

### 401-vs-403 contract (cross-cutting, backend + frontend)
**Source of truth:** `SecurityConfig.java` `exceptionHandling` (D-09) + `queryClient.ts` `shouldRedirectOn401`.
**Apply to:** all `/api/**` calls.
- **401** = unauthenticated (logged out / expired session) → frontend redirects to `/login` (except token paths, login, already-on-login).
- **403** = authenticated-but-forbidden (viewer write) → frontend leaves user logged in, local handling only.

### Uniform API chokepoint
**Source:** `frontend/src/api/client.ts` `handleResponse`.
**Apply to:** all api modules — every one funnels through `handleResponse(r)`, so threading `res.url` into `ApiError` is a single-file change with global reach. Do NOT add per-call URL plumbing.

### Path-based exemption anchoring
**Source:** `playerView.ts` BASE constants.
**Apply to:** the D-14 regex. Anchor on `/api/player/` (singular). The manager view path `/api/players/{id}/view/*` (plural) must remain redirect-eligible. The trailing-slash + token segment (`/api/player/{token}/`) disambiguates from the bare `POST /api/player/{id}/token` share-link generation if needed.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `frontend/src/lib/queryClient.test.ts` (NEW) | test | event-driven | No existing test exercises `QueryCache.onError` / `window.location.replace`. Closest convention source is `MatchTable.test.tsx` (rendering test), but the queryClient handler test is structurally new (mock `window.location`, import a pure predicate). Planner uses vitest conventions from the analog but writes the assertions fresh. |

---

## Metadata

**Analog search scope:** `backend/src/test/java/com/futbold/auth/`, `backend/src/main/java/com/futbold/config/`, `frontend/src/api/`, `frontend/src/lib/`, `frontend/src/features/match/`, `frontend/src/features/tournament/`, `frontend/src/contexts/`, `frontend/src/features/auth/`, `frontend/src/types/`
**Files scanned:** ~14
**Pattern extraction date:** 2026-06-26
