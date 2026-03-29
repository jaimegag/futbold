---
phase: 18-manager-authentication
plan: "02"
subsystem: auth
tags: [react, spring-security, session, tanstack-query, shadcn, react-hook-form, zod]

# Dependency graph
requires:
  - phase: 18-01
    provides: "POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout with JSESSIONID session cookie"
provides:
  - "Login page at /login with form validation and team branding"
  - "AuthContext + useAuth hook for session state across the app"
  - "ProtectedRoute component that redirects unauthenticated users to /login"
  - "AppNav user menu with UserCircle icon and Log out dropdown item"
  - "Full round-trip auth flow: login → session persists on refresh → logout invalidates session"
affects:
  - 18-manager-authentication
  - "19-unified-player-detail (ProtectedRoute wraps all manager routes)"
  - "20-trading-card-view (auth context available in all manager pages)"

# Tech tracking
tech-stack:
  added: ["shadcn dropdown-menu component"]
  patterns:
    - "AuthContext + useAuth hook for session state (fetch /api/auth/me on mount)"
    - "ProtectedRoute returns null during session check (blank screen, no flash)"
    - "useMutation for login/logout with navigate() on success"
    - "React Hook Form + Zod for login form with root-level error for API errors"

key-files:
  created:
    - frontend/src/api/auth.ts
    - frontend/src/contexts/AuthContext.tsx
    - frontend/src/hooks/useAuth.ts
    - frontend/src/components/auth/ProtectedRoute.tsx
    - frontend/src/features/auth/LoginPage.tsx
    - frontend/src/features/auth/useAuthMutations.ts
    - frontend/src/components/ui/dropdown-menu.tsx
  modified:
    - frontend/src/App.tsx
    - frontend/src/components/layout/AppNav.tsx

key-decisions:
  - "ProtectedRoute returns null (not a spinner) during session check — blank screen prevents flash of protected content"
  - "AuthProvider wraps content inside BrowserRouter so mutations can call useNavigate()"
  - "Bug fix applied: pre-hashed bcrypt value in application.yml replaced with plaintext + runtime encoding in SecurityConfig to fix login failures"

patterns-established:
  - "AuthContext pattern: createContext + Provider that fetches /api/auth/me on mount, exposes user/isLoading/setUser"
  - "Login error pattern: useMutation onError calls form.setError('root', ...) for API-level error display"
  - "ProtectedRoute: null on isLoading, Navigate on no user, children otherwise"

requirements-completed: [AUTH-01, AUTH-02, AUTH-03, AUTH-04]

# Metrics
duration: 30min
completed: 2026-03-29
---

# Phase 18 Plan 02: Frontend Auth Layer Summary

**React login page + AuthContext session check + ProtectedRoute guard + AppNav user menu wiring all manager routes behind username/password auth**

## Performance

- **Duration:** ~30 min
- **Started:** 2026-03-29T03:02:32Z
- **Completed:** 2026-03-29
- **Tasks:** 3 (including human verification)
- **Files modified:** 9

## Accomplishments

- Login page at `/login` with React Hook Form + Zod validation, team branding (logo + name from env vars), "Welcome back" heading, and inline "Invalid username or password." error
- AuthContext fetches `GET /api/auth/me` on mount; ProtectedRoute returns null during loading (blank screen, no content flash) and redirects to `/login` when unauthenticated
- AppNav updated with `UserCircle` icon + shadcn DropdownMenu containing "Log out" — logout calls `POST /api/auth/logout` and redirects to `/login`
- All manager routes wrapped in ProtectedRoute; `/p/:token` player view and `/login` remain outside auth guard
- Human verification confirmed all 10 flow steps pass including session persistence on browser refresh

## Task Commits

Each task was committed atomically:

1. **Task 1: Create auth API layer, AuthContext, ProtectedRoute, and LoginPage** - `a9cfb07` (feat)
2. **Task 2: Install dropdown-menu, update App.tsx routing, and add user menu to AppNav** - `1527015` (feat)
3. **Task 3: Verify full auth flow end-to-end** - human checkpoint, approved by user
4. **Bug fix: encode password at startup** - `f71cf19` (fix)

## Files Created/Modified

- `frontend/src/api/auth.ts` - Auth API module: `authApi.login()`, `authApi.me()`, `authApi.logout()`
- `frontend/src/contexts/AuthContext.tsx` - `AuthProvider` fetches `/api/auth/me` on mount, exposes `user`, `isLoading`, `setUser`
- `frontend/src/hooks/useAuth.ts` - `useAuth()` hook consuming `AuthContext`
- `frontend/src/components/auth/ProtectedRoute.tsx` - Route guard: null on loading, redirect to /login if no user
- `frontend/src/features/auth/LoginPage.tsx` - Login form with team branding, RHF + Zod, redirects authenticated users
- `frontend/src/features/auth/useAuthMutations.ts` - `useLogin` and `useLogout` mutations with navigation
- `frontend/src/components/ui/dropdown-menu.tsx` - shadcn DropdownMenu component (installed via npx shadcn)
- `frontend/src/App.tsx` - `AuthProvider` + `ProtectedRoute` wrapping ManagerLayout; `/login` route added
- `frontend/src/components/layout/AppNav.tsx` - User icon button + DropdownMenu with "Log out"

## Decisions Made

- `ProtectedRoute` returns `null` during session check rather than a loading spinner — matches UI-SPEC D-07 (blank screen, no flash of protected content)
- `AuthProvider` placed inside `BrowserRouter` in App.tsx so that `useNavigate()` works inside `useLogin` and `useLogout` mutations
- Bug fix applied (see Deviations): pre-computed bcrypt hash stored in `application.yml` caused login failures; replaced with plaintext password + `PasswordEncoderFactories.createDelegatingPasswordEncoder()` at startup

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Pre-hashed bcrypt value in application.yml rejected at runtime**
- **Found during:** Task 3 verification (end-to-end auth flow)
- **Issue:** The `$2a$...` bcrypt hash stored in `application.yml` was being re-encoded by Spring Security's DelegatingPasswordEncoder, causing every login attempt to fail with 401
- **Fix:** Changed `application.yml` to store plaintext `admin` password (wrapped in `{noop}` prefix handled by `InMemoryUserDetailsManager`) and updated `SecurityConfig.java` to use `PasswordEncoderFactories.createDelegatingPasswordEncoder()` at startup so the encoding happens correctly
- **Files modified:** `backend/src/main/resources/application.yml`, `backend/src/main/java/com/futbold/auth/SecurityConfig.java`
- **Verification:** Login with admin/admin succeeds; 10-step end-to-end flow all pass
- **Committed in:** `f71cf19` (dedicated fix commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - Bug)
**Impact on plan:** Critical fix — auth would not work without it. No scope creep.

## Issues Encountered

None beyond the bcrypt encoding bug documented above.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All manager routes are now behind session auth — Phase 19 can build `/players/:id` as a protected manager route and add `?token=uuid` support for player access on the same URL
- `AuthContext` and `useAuth()` hook available app-wide for any Phase 19/20 pages that need to show manager-only actions
- `/p/:token` player view route is untouched and still works — Phase 19 will migrate it to `/players/:id?token=uuid`

---
*Phase: 18-manager-authentication*
*Completed: 2026-03-29*
