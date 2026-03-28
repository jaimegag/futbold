# Phase 18: Manager Authentication - Context

**Gathered:** 2026-03-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Add username + password login to the app: a `/login` page, Spring Security session-based auth protecting all manager API routes, session persistence across browser refresh, and a logout action in the nav. Credentials are configured via environment variables. No new DB tables.

</domain>

<decisions>
## Implementation Decisions

### Auth Mechanism
- **D-01:** Use Spring Security with server-side **session cookies** (not JWT). Browser stores an httpOnly session cookie; server maintains session state.
- **D-02:** **Disable CSRF protection** — app is single-origin with no cross-site form submissions; disabling keeps frontend clean with no token header boilerplate.
- **D-03:** Manager credentials stored as **env vars only** — `MANAGER_USERNAME` and `MANAGER_PASSWORD` (bcrypt-hashed) in `application.yml` / environment. No Flyway migration, no DB table. V12 migration is NOT triggered by this phase.

### Session Lifetime
- **D-04:** Session lives **until explicit logout** — no auto-expiry timeout. Manager is never forced to re-login unless they log out or the server restarts. Set `server.servlet.session.timeout` to a large value (e.g., `-1` or `0` for no timeout, or very long like `604800s` / 7 days).

### Frontend Auth State
- **D-05:** Auth state managed via a `GET /api/auth/me` call on app mount. Returns 200 + `{ username }` if session valid, 401 if not. An `AuthContext` / `useAuth` hook holds the result.
- **D-06:** `ProtectedRoute` wrapper in React redirects to `/login` when unauthenticated.
- **D-07:** While the session check is in-flight, render **nothing / blank screen** — no spinner, no flash of protected content.
- **D-08:** After successful login, always redirect to **/roster** (not the original destination).

### Logout Placement
- **D-09:** Logout lives in a **user icon + dropdown** on the right side of `AppNav`. Clicking the icon opens a small dropdown containing "Log out". Extensible for future profile settings.
- **D-10:** Logout calls `POST /api/auth/logout`, which invalidates the server session, then redirects frontend to `/login`.

### Spring Security Integration Notes
- **D-11:** The existing `PlayerViewInterceptor` on `/api/player/**` must remain functional. Spring Security config must permit `/api/player/{token}/**` for unauthenticated access (these are token-authenticated separately).
- **D-12:** The `GET /api/auth/me` and `POST /api/auth/logout` and `POST /api/auth/login` endpoints must be permitted without session (login endpoint obviously, me/logout guarded by Spring Security itself).

### Claude's Discretion
- Login page styling — clean form, consistent with shadcn/ui; Claude chooses layout
- Error message wording for invalid credentials — generic "Invalid credentials" is sufficient
- Specific Spring Security `SecurityFilterChain` bean shape
- Whether to use `InMemoryUserDetailsManager` or a custom `UserDetailsService` for env var credentials

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` — AUTH-01, AUTH-02, AUTH-03, AUTH-04 (the 4 auth requirements for this phase)

### Existing Auth Code
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` — existing token interceptor that must keep working; Spring Security config must not break it
- `backend/src/main/java/com/futbold/config/WebConfig.java` — registers the interceptor; may need to coexist with SecurityFilterChain
- `frontend/src/App.tsx` — current routing structure; ProtectedRoute wraps ManagerLayout routes
- `frontend/src/components/layout/AppNav.tsx` — nav bar where user icon + dropdown will be added

### Config
- `backend/src/main/resources/application.yml` — where `MANAGER_USERNAME` / `MANAGER_PASSWORD` env var bindings go

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `shadcn/ui` components (Input, Button, Label, Form) — reuse for login form
- `react-hook-form` + Zod — use for login form validation (consistent with all other forms)
- `AppNav.tsx` — add user icon + dropdown to the right end

### Established Patterns
- All API calls go through TanStack Query (`useQuery` / `useMutation`) — login/logout mutations follow the same pattern
- `ResponseStatusException` at service layer → `GlobalExceptionHandler` → JSON error (use for 401 on bad credentials)
- `application.yml` env var bindings via `${ENV_VAR:default}` — use same pattern for MANAGER_USERNAME/PASSWORD

### Integration Points
- `App.tsx` — add `/login` route outside `ManagerLayout`; wrap `ManagerLayout` in `ProtectedRoute`
- `WebConfig.java` — Spring Security `SecurityFilterChain` bean must be added; interceptor registration stays
- Spring Security **is NOT yet in pom.xml** — `spring-boot-starter-security` dependency must be added

</code_context>

<specifics>
## Specific Ideas

- No specific UI references given — standard login form with shadcn/ui components
- User icon in AppNav is a new element; a simple user circle icon (lucide-react has `UserCircle`) with a shadcn/ui `DropdownMenu` is the right fit

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 18-manager-authentication*
*Context gathered: 2026-03-28*
