# Phase 55: Frontend Defect Fixes — Auth Redirect & Penalty Display - Context

**Gathered:** 2026-06-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Two defect fixes:

1. **AUTH-05** — When a manager/viewer's session is absent or expired, any protected screen auto-redirects to `/login` without a manual browser refresh (today it shows "Failed to load … Is the backend running?" until the user reloads).
2. **CUP-06** — The tournament detail matches table shows penalty scores in the `2 (4) – 2 (3)` notation, consistent with `MatchTable`.

**Scope note (changed during discussion):** This phase is **no longer frontend-only**. Root-cause analysis showed the auth fix requires a minimal backend change (see D-08). Both the frontend test gate AND the backend test gate apply (see Canonical References / code_context).

</domain>

<decisions>
## Implementation Decisions

### Root cause (AUTH-05) — the critical finding
- **D-08 (ROOT CAUSE):** A global 401-redirect handler **already exists** in `frontend/src/lib/queryClient.ts` (`QueryCache.onError` → `window.location.replace('/login')` on `ApiError` 401; retry disabled for 401). It never fires because **logged-out requests return HTTP 403, not 401.** `backend/.../config/SecurityConfig.java` defines no `authenticationEntryPoint` and disables `formLogin`/`httpBasic`, so Spring Security falls back to `Http403ForbiddenEntryPoint` → unauthenticated GETs to `.authenticated()` routes return **403 Forbidden**. The frontend cannot cleanly distinguish this from a viewer's forbidden-write 403.
- **D-09 (FIX — backend):** Add a custom `authenticationEntryPoint` to `SecurityConfig` returning **401 Unauthorized** for unauthenticated requests (e.g. `.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))`). This keeps the semantics clean: **401 = not authenticated (logged out / expired session)**, **403 = authenticated but forbidden (viewer attempting a write)**. The existing frontend 401 handler then works as designed. Rejected the frontend-only 403-heuristic (redirect on 403 only for GETs) — too fragile.

### Redirect mechanism (AUTH-05)
- **D-10:** On a qualifying 401, do a **full-page load to `/login`** (`window.location.replace('/login')`, already present) — hard-resets all in-memory query cache and React state, so no stale protected data can linger after logout. Chosen over an in-app SPA redirect.

### 401 exclusions — keep current local handling, never redirect (AUTH-05)
- **D-11:** `POST /api/auth/login` 401 (wrong credentials) must NOT redirect — the login page keeps showing its inline `form.setError('root')` "Invalid username or password." message (`LoginPage.tsx:44`). Note: login is a `useMutation`, so it does not pass through `QueryCache.onError` today; this exclusion becomes load-bearing **only if** a `MutationCache.onError` is added (see D-14).
- **D-12:** `GET /api/auth/me` 401 (normal logged-out startup probe) must NOT redirect — `AuthProvider` already handles it via `.catch(() => setUser(null))`. Note: `me()` is called directly (not via `useQuery`), so it does not pass through `QueryCache.onError` either; keep it that way.
- **D-13:** If the current route is already `/login`, suppress the redirect (belt-and-suspenders against reload loops).

### Token-view exemption (AUTH-05) — the public dual-auth page
- **D-14:** Exempt the **public player-view token calls** (`/api/player/{token}/*`) from the global redirect, keyed on the **API path** (NOT the route). An expired/invalid token returns 401 from the custom token `HandlerInterceptor` (INVALID_TOKEN / EXPIRED) and must keep showing `PlayerDetailPage`'s existing expired-token message — never bounce an external viewer to the manager login. A manager viewing the same `/players/:id` page uses `/api/players/{id}/view/*` (NOT exempt), so a manager's session-expiry 401 there still redirects. **Implementation implication:** the global handler must know which request path failed. `ApiError` currently carries only `{status, message}` — thread the request URL/path into `ApiError` (or otherwise make the failing path available to `QueryCache.onError`) so it can skip `/api/player/{token}/*`.

### Scope of redirect trigger (AUTH-05)
- **D-15:** Redirect on **401 only — never 403.** With D-09 in place, 403 is reserved for authenticated-but-forbidden (viewer write attempts), which must leave the viewer logged in with their existing local handling.

### Mutation coverage (AUTH-05)
- **D-16 (Claude's discretion / planner's call):** AUTH-05 says "any API call". The existing handler only covers **queries** (`QueryCache.onError`). Consider adding a mirrored `MutationCache.onError` so a 401 from a mutation while logged-out also redirects — but it MUST honor the exclusions (D-11 login, D-14 token paths). Low priority since page-load query 401s catch the common case first; planner decides whether to include.

### Penalty display (CUP-06) — fully locked
- **D-17:** Render penalties in `TournamentDetailPage` matches table using the exact `MatchTable` notation. **Verified against source:** `MatchTable.tsx:72` uses a **colon** separator, so the real notation is `2 (4) : 2 (3)` (the en-dash glyph used in earlier milestone/discussion notes was inaccurate — MatchTable is the source of truth and it is colon-separated). Parenthesised penalty count after each goals figure, shown only when both `penaltyFor` and `penaltyAgainst` are non-null. Data is already on the match object (`penaltyFor` / `penaltyAgainst`) — `TournamentDetailPage.tsx:144` currently renders only `${goalsFor} : ${goalsAgainst}` (note: the separator already matches; this change adds the penalty parentheses).
- **D-18 (Claude's discretion):** `MatchTable.tsx:70-73` already has the formatting logic. Prefer extracting a small shared formatter (e.g. in `frontend/src/types/match.ts` or a `lib` helper) and using it in both places, rather than duplicating the inline expression. Planner's call.

### Claude's Discretion
- D-16 (mutation handler inclusion) and D-18 (shared penalty formatter) are left to the planner.
- Exact `authenticationEntryPoint` wiring (D-09) is the planner/executor's to detail; the contract is "unauthenticated → 401".

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external ADRs/specs — requirements fully captured in the decisions above. The authoritative sources are the code sites listed in Existing Code Insights below, plus:

### Project rules
- `CLAUDE.md` — Authentication section (session-based, `{noop}`/`InMemoryUserDetailsManager`, AuthContext/ProtectedRoute patterns) and the **Testing & Verification** gate (frontend: `cd frontend && npm run lint && npm run test && npm run build`; backend: `cd backend && mvn -B test`).
- `.planning/REQUIREMENTS.md` — AUTH-05, CUP-06 definitions and the Out-of-Scope table.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/lib/queryClient.ts` — **already** has `QueryCache.onError` redirecting on `ApiError` 401 + 401 retry-disable. The fix mostly makes this fire (D-09) and adds the token-path exemption (D-14); possibly mirror to `MutationCache` (D-16).
- `frontend/src/api/client.ts` — `ApiError {status, message}` thrown by `handleResponse`. Likely needs a URL/path field added for D-14.
- `frontend/src/features/match/MatchTable.tsx:64-74` — canonical penalty notation `2 (4) – 2 (3)`; source to reuse/extract for CUP-06.

### Established Patterns
- All frontend API clients funnel responses through `handleResponse` → single 401 chokepoint surfaces as `ApiError` (uniform across `players.ts`, `matches.ts`, `tournaments.ts`, `stats.ts`, `playerView.ts`, `auth.ts`).
- `backend/.../config/SecurityConfig.java:56-80` — `authorizeHttpRequests` matcher chain; `/api/player/**`, `/api/auth/{login,me,logout}`, `/api/files/**` are `permitAll`; writes → `hasRole("MANAGER")`; other `/api/**` → `authenticated()`. **No `authenticationEntryPoint`** — the D-09 insertion point.
- Player token auth is a custom `HandlerInterceptor` (not Spring Security) returning 401 INVALID_TOKEN/EXPIRED for `/api/player/{token}/*` — the 401 that D-14 must exempt.

### Integration Points
- Backend: add `authenticationEntryPoint` (401) in `SecurityConfig` `exceptionHandling` (D-09). Verify with a backend test asserting an unauthenticated `/api/**` GET returns 401 (and a viewer write still returns 403).
- Frontend: `queryClient.ts` handler gains a path-based exemption (D-14); `ApiError`/`handleResponse` thread the failing URL.
- Frontend: `TournamentDetailPage.tsx:144-145` swap the score expression for the shared penalty formatter (D-17/D-18).
- App wiring is unchanged: `App.tsx` already has `/players/:id` public + the `ProtectedRoute` manager shell; `LoginPage.tsx:44` keeps inline 401 error.

</code_context>

<specifics>
## Specific Ideas

- Penalty format is a hard reference: identical to `/matches` page (`MatchTable`) → `2 (4) – 2 (3)`.
- "Logged out should go to login without a refresh" is the user's literal acceptance bar for AUTH-05.

</specifics>

<deferred>
## Deferred Ideas

- Redirect-after-login "return to the originating page" — explicitly out of scope (REQUIREMENTS.md); redirect targets `/login` only.
- Toast/notification on session expiry — out of scope; a silent redirect is sufficient.
- Backend token-refresh / session-timeout changes — out of scope; D-09 is purely the unauthenticated-response status code, not auth lifetime.

None of the above are blockers — discussion stayed within phase scope (the backend `authenticationEntryPoint` change is in-scope as the root-cause fix for AUTH-05, not scope creep).

</deferred>

---

*Phase: 55-frontend-defect-fixes-auth-redirect-penalty-display*
*Context gathered: 2026-06-26*
