# Phase 55: Frontend Defect Fixes — Auth Redirect & Penalty Display - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-26
**Phase:** 55-frontend-defect-fixes-auth-redirect-penalty-display
**Areas discussed:** Redirect mechanism, 401 exclusions, Token-view exemption, 401 vs 403 scoping, Root-cause fix

---

## Redirect mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| Full-page load to /login | `window.location` to /login; hard-resets all in-memory cache + React state; simplest, most robust | ✓ |
| SPA redirect via auth state | `setUser(null)` → ProtectedRoute navigates in-app, no reload; smoother but needs a module-level bridge + manual cache clear | |

**User's choice:** Full-page load to /login
**Notes:** Existing `queryClient.ts` already does `window.location.replace('/login')`.

---

## 401 exclusions (keep current local handling)

| Option | Description | Selected |
|--------|-------------|----------|
| Login bad-password 401 | POST /api/auth/login 401 stays on the login page with inline error | ✓ |
| auth/me probe 401 | GET /api/auth/me 401 is the normal logged-out signal AuthProvider handles | ✓ |
| Already on /login | Suppress redirect when already on /login (anti reload-loop) | ✓ |

**User's choice:** All three excluded
**Notes:** login + me are permitAll and don't pass through QueryCache today; exclusions become load-bearing only if a MutationCache handler is added.

---

## Token-view exemption (/players/:id dual-auth page)

| Option | Description | Selected |
|--------|-------------|----------|
| Exempt by API path | Suppress redirect for /api/player/{token}/* only; manager /api/players/{id}/view/* still redirects | ✓ |
| Exempt by route | Suppress redirect for the whole /players/:id route; simpler but manager session-expiry there wouldn't redirect | |

**User's choice:** Exempt by API path
**Notes:** Expired token returns 401 from the custom HandlerInterceptor; must keep PlayerDetailPage's expired-token message.

---

## 401 vs 403 scoping

| Option | Description | Selected |
|--------|-------------|----------|
| Redirect on 401 only | 403 (viewer-forbidden write) left to local handling; viewer stays logged in | ✓ |
| Redirect on 401 and 403 | Simpler, but wrongly bounces a logged-in viewer to login on a forbidden write | |

**User's choice:** Redirect on 401 only

---

## Root-cause fix (surfaced during analysis)

Discovery: logged-out requests return **403, not 401** (Spring `Http403ForbiddenEntryPoint` default — no `authenticationEntryPoint` in `SecurityConfig`), so the existing frontend 401 handler never fires. This collides with "401 only, never 403" because viewer-forbidden writes also return 403.

| Option | Description | Selected |
|--------|-------------|----------|
| Tiny backend fix → return 401 | Add `authenticationEntryPoint` to SecurityConfig returning 401 for unauthenticated; keeps 401/403 clean; existing frontend handler works | ✓ |
| Frontend-only heuristic on 403 | Redirect on 403 only for GET reads, never on writes; stays frontend-only but fragile | |

**User's choice:** Tiny backend fix → return 401
**Notes:** Expands the milestone beyond frontend-only — backend test gate (`mvn -B test`) now applies in addition to the frontend gate.

---

## Claude's Discretion

- Whether to add a mirrored `MutationCache.onError` for mutation 401s (D-16).
- Whether to extract a shared penalty formatter vs inline (D-18).
- Exact `authenticationEntryPoint` wiring details (D-09).

## Deferred Ideas

- Redirect-after-login "return to originating page" — out of scope.
- Toast/notification on session expiry — out of scope.
- Backend token-refresh / session-timeout changes — out of scope.
