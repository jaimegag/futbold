# Phase 50: Viewer Role - Context

**Gathered:** 2026-06-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a second, read-only account (`ROLE_VIEWER`) to the existing session-auth system. A logged-in viewer can browse every manager screen and see the same data the manager sees, but **cannot modify anything** — every write is blocked at both the UI (controls hidden) and the API (HTTP 403). Covers VIEW-01..05.

**Not in this phase:** per-user accounts, granular permissions, OAuth, anything cup/penalty (Phase 51) or cards (Phase 52) related.

</domain>

<decisions>
## Implementation Decisions

### Import access for viewer
- **D-01:** Viewers do **not** see the Import nav item or `/import` page at all — import is fundamentally a write workflow. This overrides the earlier "viewer sees CSV-import preview" wording in VIEW-02; the import preview is intentionally excluded from viewer scope.
- **D-02:** Because import is fully hidden, the backend can block **all** of `/api/import/**` for viewers (MANAGER-only). No per-endpoint preview exception is needed — this keeps the write-blocking rule clean.

### Write-blocking enforcement (VIEW-04)
- **D-03:** Enforce writes by **HTTP method** at the Spring Security layer: `POST`/`PUT`/`PATCH`/`DELETE` under `/api/**` require `ROLE_MANAGER`; `GET` is allowed for both `MANAGER` and `VIEWER`. Note the two existing POST endpoints that are reads-in-disguise (`/api/import/parse`) are MANAGER-only anyway under D-02, so no method-based false-blocks remain. Auth endpoints (`/api/auth/login|me|logout`) and public endpoints (`/api/player/**`, `/api/files/**`) keep their current `permitAll`. *(Mechanism is a recommendation; planner/researcher confirms exact matcher rules — but the method-based approach is the locked direction.)*

### Read-only indicator (VIEW-05)
- **D-04:** Show a small **"Read-only" badge/pill in the nav bar** (AppNav, near the team name / user area). Always visible, unobtrusive, no layout shift. No full-width banner.

### Control visibility (VIEW-03)
- **D-05:** **Hide** all write controls entirely for viewers — add/edit/delete/deactivate/reactivate buttons, row action menus, "Add" CTAs, and forms. Do NOT show disabled/greyed controls with tooltips. The viewer sees a clean read-only app.

### Viewer account config (VIEW-01)
- **D-06:** The viewer account is **optional** — register it only when both `viewer.username` and `viewer.password` are configured (mirroring `manager.username`/`manager.password`). If unset, no viewer account exists and those credentials are rejected at login. App must start fine without viewer creds. Suggested config keys: `viewer.username` / `viewer.password` (env: `VIEWER_USERNAME` / `VIEWER_PASSWORD`).

### Role exposure (supports D-04/D-05)
- **D-07:** Expose the authenticated user's **role** to the frontend. `GET /api/auth/me` currently returns only `{username}` — add a role field (e.g. `{username, role}` where role ∈ `MANAGER`/`VIEWER`). `AuthContext` / `AuthUser` gain a role concept the UI gates on. *(Exact payload shape is planner's call; the requirement is that the frontend can reliably tell viewer from manager.)*

### Claude's Discretion
- Exact Spring Security matcher syntax and whether to use method-matchers vs `@PreAuthorize`.
- Exact JSON shape of the role on `/me` and `/login`.
- The concrete frontend gating primitive (e.g. a `useCanWrite()`/`useIsViewer()` hook vs inline `user.role` checks) — but keep it DRY across pages.
- Viewer landing route — default to the same `/roster` the manager lands on unless a reason emerges.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Auth (existing implementation — extend, don't replace)
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` — current path-based authz (`/api/** → authenticated`), `InMemoryUserDetailsManager` with single MANAGER user, `BCryptPasswordEncoder`. This is where role/method rules and the optional viewer user are added.
- `backend/src/main/java/com/futbold/auth/AuthController.java` — `/login`, `/me` (returns `{username}` only — add role here), `/logout`.
- `backend/src/main/java/com/futbold/csvimport/CsvImportController.java` — `/api/import/parse` + `/api/import/confirm` (both POST); both MANAGER-only per D-02.
- `frontend/src/contexts/AuthContext.tsx` — `AuthProvider` fetches `/api/auth/me` on mount; add role to context.
- `frontend/src/api/auth.ts` — `AuthUser` type + `authApi.me()`; add role field.
- `frontend/src/components/auth/ProtectedRoute.tsx` — manager-route gate (viewer is still authenticated, so this stays permissive to viewers; per-control hiding handles the rest).
- `frontend/src/App.tsx` — route table (`/players/:id` standalone dual-auth; manager routes under `ProtectedRoute`/`ManagerLayout`).

### Project guidelines
- `CLAUDE.md` § Authentication — session-based (JSESSIONID), `{noop}`/DelegatingPasswordEncoder note. ⚠ Stale where it cites `/p/:token`; actual player route is `/players/:id?token=` (not relevant to this phase but noted).
- `.planning/REQUIREMENTS.md` — VIEW-01..05.

No external specs/ADRs beyond the above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `InMemoryUserDetailsManager` in `SecurityConfig` — add a second `User.builder()....roles("VIEWER")` (conditionally, per D-06) to the same manager.
- `AuthContext` + `useAuth` hook — already provides `user`; extend `AuthUser` with `role` so any component can gate.
- `AppNav` (manager nav) — host for the read-only badge (D-04) and the place to conditionally drop the Import nav item for viewers (D-01).

### Established Patterns
- Backend authz is currently **path-based only** (no method or role distinction) — this phase introduces the first method/role-based rules.
- Frontend route protection via `ProtectedRoute` returns `null` during session check, `<Navigate to="/login">` when unauthenticated. Viewers ARE authenticated, so they pass `ProtectedRoute`; write-hiding is done per-control, not per-route (except Import page/nav, which is viewer-hidden).
- `ResponseStatusException` → `GlobalExceptionHandler` → JSON error is the house error pattern; a 403 from Spring Security is filter-level (before controllers) — verify it returns a sensible body / the frontend handles 403 gracefully.

### Integration Points
- `SecurityConfig.filterChain` — method + role matchers; `/api/import/**` → MANAGER.
- `SecurityConfig.userDetailsService` — optional viewer user.
- `AuthController.me()` (and optionally `login()`) — emit role.
- Every manager feature page + `AppNav` — conditionally hide write controls when `role === VIEWER`.

</code_context>

<specifics>
## Specific Ideas

- "Read-only" badge lives in the nav bar (not a banner) — keep it small and always-on.
- Viewer should feel like a clean, browse-only version of the app, not a manager UI full of dead/disabled buttons.

</specifics>

<deferred>
## Deferred Ideas

- CSV-import **preview** access for viewers — explicitly cut from viewer scope (D-01). If ever wanted, it would need a per-endpoint allowlist for `/api/import/parse`.
- Per-user accounts / granular permissions / OAuth — already in REQUIREMENTS.md "Future" / "Out of Scope".

None beyond the above — discussion stayed within phase scope.

</deferred>

---

*Phase: 50-viewer-role*
*Context gathered: 2026-06-19*
