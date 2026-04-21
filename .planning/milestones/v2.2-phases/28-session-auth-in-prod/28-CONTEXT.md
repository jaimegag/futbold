# Phase 28: Session Auth in Prod - Context

**Gathered:** 2026-04-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix the Edit and Get Link buttons invisible to authenticated managers on the Railway-deployed app.

Root cause hypothesis: JSESSIONID session cookie defaults to `SameSite=Lax`, which prevents the browser from including it in cross-origin fetch requests (frontend domain → api.* backend domain). Fix requires `SameSite=None` + `Secure=true` on the session cookie in production.

Scope: backend cookie configuration in `application-prod.yml` + verify Railway CORS env vars. No frontend changes, no new UI.

</domain>

<decisions>
## Implementation Decisions

### Diagnosis
- **D-01:** Root cause is a hypothesis (SameSite=Lax), not yet confirmed in browser devtools. The plan MUST include a diagnosis step first: log into prod, open devtools Network/Application tab, inspect the `Set-Cookie` header and confirm `SameSite` value before writing any code.
- **D-02:** If devtools confirm SameSite=Lax (or absent), proceed with the SameSite=None + Secure fix. If a different root cause is found, re-scope before implementing.

### Cookie Fix
- **D-03:** Fix placement is `application-prod.yml` only — not `application.yml` (local dev uses HTTP and `SameSite=None` requires `Secure`, which would break local). Add:
  ```yaml
  server:
    servlet:
      session:
        cookie:
          same-site: none
          secure: true
  ```
- **D-04:** `Secure=true` is safe in prod because `server.forward-headers-strategy=native` is already set — Spring trusts the `X-Forwarded-Proto: https` header from Railway's reverse proxy.

### CORS Verification
- **D-05:** Also verify that the `ALLOWED_ORIGIN` env var in Railway is set to the exact frontend domain (no trailing slash, no wildcard). SecurityConfig already has `setAllowCredentials(true)` and `allowedOrigins` wired from that env var — it just needs the value to be correct.

### Test Strategy
- **D-06:** No new integration tests. Verification is manual Railway UAT: log in on live app, navigate to `/players/{id}`, confirm Edit and Get Link buttons are visible and functional. Existing 37 ITs must still pass.

### Claude's Discretion
- Order of operations within the plan (diagnosis → code fix → deploy → UAT) is at planner's discretion.
- Whether to document the confirmed root cause in PROJECT.md Key Decisions after UAT is at executor's discretion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing Security Configuration
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` — CORS config, session management, `@Profile("!it")` annotation
- `backend/src/main/resources/application.yml` — base session timeout config (`server.servlet.session.timeout`)
- `backend/src/main/resources/application-prod.yml` — prod-only overrides; `forward-headers-strategy=native` already here; this is where the cookie fix goes

### Auth Flow
- `backend/src/main/java/com/futbold/auth/AuthController.java` — login/me/logout endpoints
- `frontend/src/contexts/AuthContext.tsx` — calls `GET /api/auth/me` with `credentials: 'include'` on mount
- `frontend/src/api/auth.ts` — all fetch calls use `credentials: 'include'`

### Phase 28 Requirement
- `.planning/REQUIREMENTS.md` §BUG-02 — "Manager sees Edit and Get Link buttons in `/players/{id}` when authenticated via session cookie in prod"

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `application-prod.yml` is already the prod override file — add cookie properties here (no new file needed)
- `server.forward-headers-strategy: native` already present in `application-prod.yml` — enables `Secure` cookie flag to work behind Railway proxy

### Established Patterns
- Environment-specific config via Spring profiles (`application.yml` base + `application-prod.yml` override) — follow this pattern
- No `SameSite` config anywhere today — Spring Boot defaults to `Lax`

### Integration Points
- `SecurityConfig.filterChain` has `.sessionManagement(session -> session.maximumSessions(1))` — no explicit cookie config, this is where Secure/SameSite can also be set programmatically if YAML isn't sufficient
- `PlayerDetailPage.tsx` renders Edit/Get Link only when `user` (from `useAuth()`) is non-null — the fix must make `/api/auth/me` return 200 so `user` resolves

</code_context>

<specifics>
## Specific Ideas

- Diagnosis is explicit step 1 — don't skip it even though SameSite is the likely fix
- ALLOWED_ORIGIN Railway env var check is in scope — verify exact domain value while in prod

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 28-session-auth-in-prod*
*Context gathered: 2026-04-17*
