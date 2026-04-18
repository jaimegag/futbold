---
phase: 28-session-auth-in-prod
reviewed: 2026-04-17T00:00:00Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - backend/src/main/resources/application-prod.yml
  - frontend/src/api/players.ts
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
status: issues_found
---

# Phase 28: Code Review Report

**Reviewed:** 2026-04-17
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

Three files are in scope for this phase, which centers on fixing session-based auth in production (SameSite=None + Secure cookie configuration). The `application-prod.yml` contains the core fix. The `players.ts` API module and `PlayerDetailPage.tsx` are supporting context.

The production YAML config looks correct for the stated goal, but the underlying `SecurityConfig.java` (read for context) has CSRF protection permanently disabled — a significant security gap on a session-based app. There are also two logic issues in `PlayerDetailPage.tsx` worth addressing before shipping.

---

## Critical Issues

### CR-01: CSRF protection disabled on a session-auth app

**File:** `backend/src/main/java/com/futbold/config/SecurityConfig.java:46`
**Issue:** `.csrf(csrf -> csrf.disable())` is set unconditionally. Session cookies (JSESSIONID with `SameSite=None`) are the auth mechanism. Without CSRF protection, any cross-site page can trigger authenticated state-mutating requests (POST/PUT/PATCH/DELETE) on behalf of a logged-in manager, because the browser automatically attaches the session cookie on cross-origin requests when `SameSite=None; Secure` is set.

`SameSite=None` was required to fix the cross-origin frontend-backend cookie problem, but it removes the browser's built-in CSRF defence that `SameSite=Strict/Lax` provides. The two mitigations must go together.

**Fix:** Enable Spring Security's built-in CSRF filter with cookie-based token storage (works with SPAs):
```java
.csrf(csrf -> csrf
    .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
    .csrfTokenRequestHandler(new XorCsrfTokenRequestAttributeHandler())
)
```
Then include the `X-XSRF-TOKEN` header in all mutating fetch calls on the frontend (TanStack Query's `meta` or a shared `fetchWithCsrf` wrapper reads the cookie and attaches the header). Alternatively, adopt the "double-submit cookie" pattern via a thin custom filter if the Spring default is too heavyweight for a single-user app. At minimum, document explicitly why CSRF is acceptable to leave disabled (e.g., single-user, no sensitive actions beyond data management) — but given `SameSite=None` this risk is real.

---

## Warnings

### WR-01: `playerId` used without validating `id` param

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:25`
**Issue:** `const playerId = Number(id)` converts the route param unconditionally. If `id` is missing or non-numeric (e.g. a mistyped URL), `Number(undefined)` → `NaN` and `Number('abc')` → `NaN`. This `NaN` is then passed to `playersApi.getById(NaN)`, producing a request to `/api/players/NaN`. The error surfaces only after the full auth loading cycle, and the error state (line 79–90) checks for `EXPIRED` code only — a 400/404 from the backend for `NaN` falls through to the generic "Player not found." message, which is acceptable, but `playerQuery` with `enabled: isManager` (line 55) and `NaN` as id will still fire and silently fail.

**Fix:**
```tsx
const playerId = Number(id);
if (!id || isNaN(playerId)) {
  return <div className="min-h-screen flex items-center justify-center">
    <p className="text-muted-foreground">Invalid player link.</p>
  </div>;
}
```
Guard this early, before the `authLoading` check, so queries are never enabled with an invalid id.

### WR-02: Non-manager path renders `PlayerTradingCard` with potentially `NaN` playerId

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:213`
**Issue:** The external (token-based) layout at line 213 passes `playerId` to `PlayerTradingCard`. As noted in WR-01, if `id` is absent or non-numeric, `playerId` is `NaN`. The `token` path reaches this render branch because `!!token` is true (the guard at line 68 only checks `!user && !token`). `PlayerTradingCard` receives `playerId={NaN}` which could produce a downstream fetch to `/api/player/NaN/...`.

**Fix:** The same guard proposed in WR-01 eliminates this path entirely. No additional change needed if WR-01 is addressed.

---

## Info

### IN-01: `delete` error message loses server detail

**File:** `frontend/src/api/players.ts:47`
**Issue:** The `delete` method uses a custom inline error handler (`if (!r.ok) throw new Error('Delete failed')`) instead of the shared `handleResponse` helper. This means the server's JSON error body is ignored and the user always sees the generic string "Delete failed", even when the server returns a descriptive 409 or 422 message.

**Fix:**
```ts
delete: (id: number): Promise<void> =>
  fetch(`${BASE}/players/${id}`, { method: 'DELETE', credentials: 'include' })
    .then(r => handleResponse<void>(r)),
```
`handleResponse` already handles the 204 No Content case correctly — `res.json()` on a 204 will reject, but the `if (!res.ok)` guard only runs on non-2xx responses, so successful deletes (204) skip the json parse entirely and return `undefined`.

> Note: `handleResponse` calls `res.json()` on success even for a 204. This will throw a parse error on an empty body. A small guard is worth adding: `if (res.status === 204) return undefined as T;` at the top of `handleResponse`. But this is a pre-existing issue outside phase scope.

### IN-02: `application-prod.yml` missing session timeout override

**File:** `backend/src/main/resources/application-prod.yml`
**Issue:** The base `application.yml` sets `server.servlet.session.timeout: 604800s` (7 days). Production may warrant a shorter timeout, but more practically, the prod profile has no explicit timeout, which means the 7-day value carries through silently. This is a documentation/awareness gap rather than a bug, but worth noting so it is a conscious decision.

**Fix:** Add an explicit comment or override in `application-prod.yml`:
```yaml
server:
  servlet:
    session:
      timeout: 604800s   # intentional: 7-day rolling session for manager app
      cookie:
        same-site: none
        secure: true
```

---

_Reviewed: 2026-04-17_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
