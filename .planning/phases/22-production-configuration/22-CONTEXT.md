# Phase 22: Production Configuration - Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Configure both services for production deployment via environment variables — no secrets in committed config files. Enable Testcontainers integration tests to run when Docker is available.

Scope:
- `application-prod.yml` — DB URL and CORS from env vars
- `SecurityConfig` — read allowed origin from `@Value` instead of hardcoded
- `application-local.yml` — add `app.allowed-origin` for local dev
- Backend Dockerfile CMD — no profile baked in (profile set via Railway env var at deploy time)
- 4 Testcontainers IT files — remove `disabledWithoutDocker = true`
- `docker-compose.yml` — no changes needed (backend defaults to `local` profile; VITE_API_URL already parameterized)

Out of scope: The actual FQDN values (frontend domain, api.* domain) — these will be set as env vars on Railway at deploy time. Phase 22 only needs the code to read them correctly.

</domain>

<decisions>
## Implementation Decisions

### Database URL
- **D-01:** `application-prod.yml` uses `spring.datasource.url: ${DATABASE_JDBC_URL}` — Railway's pre-formatted JDBC URL (`jdbc:postgresql://...`). No conversion code needed.
- No `DATABASE_URL` handling — use `DATABASE_JDBC_URL` exclusively in prod profile.

### CORS Configuration
- **D-02:** `SecurityConfig` replaces the hardcoded origin list with `@Value("${app.allowed-origin}") String allowedOrigin`. Single-value (not a list).
- `application-local.yml` adds `app.allowed-origin: http://localhost` — keeps local dev zero-config.
- `application-prod.yml` sets `app.allowed-origin: ${ALLOWED_ORIGIN}` — Railway supplies the actual frontend domain at deploy time.
- The FQDN for `ALLOWED_ORIGIN` (e.g., `https://your-domain.com`) is TBD — user will provide it when configuring Railway. Code just needs to read the env var.

### Spring Prod Profile Activation
- **D-03:** Profile is NOT baked into the backend Dockerfile CMD. Image stays profile-agnostic (defaults to `local` from `application.yml`).
- Railway sets `SPRING_PROFILES_ACTIVE=prod` as a dashboard env var at deploy time.
- Benefit: `docker-compose up` locally continues to use the `local` profile — no prod env vars required for local container testing.

### Testcontainers — disabledWithoutDocker
- **D-04:** Remove `disabledWithoutDocker = true` from all 4 `@Testcontainers` annotations. Tests will run (not skip) when Docker is available. 4 files affected:
  - `PlayerControllerIT.java`
  - `MatchControllerIT.java`
  - `TournamentControllerIT.java`
  - `PlayerViewControllerIT.java`

### VITE_API_URL (CONF-03 — already satisfied)
- **D-05:** `frontend/src/api/config.ts` already exports `export const API_BASE = import.meta.env.VITE_API_URL ?? '';`. No code changes needed. The production build will receive `VITE_API_URL=https://api.<domain>` as a Railway build env var at deploy time.

### Claude's Discretion
- Structure of `application-prod.yml` (datasource, CORS, no secrets with defaults)
- Whether to remove the `{noop}` password encoding in prod (application.yml uses `${MANAGER_PASSWORD:admin}` — prod profile should not set a default, just `${MANAGER_PASSWORD}`)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` §Configuration — CONF-01, CONF-02, CONF-03
- `.planning/REQUIREMENTS.md` §Testing — TEST-01

### Existing Config Files
- `backend/src/main/resources/application.yml` — base config; manager creds already use `${MANAGER_USERNAME:admin}` / `${MANAGER_PASSWORD:admin}`
- `backend/src/main/resources/application-local.yml` — local datasource; will gain `app.allowed-origin`

### Security
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` — CORS hardcoded here; needs `@Value` injection

### Testcontainers Tests (all 4 need `disabledWithoutDocker` removed)
- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java`
- `backend/src/test/java/com/futbold/match/MatchControllerIT.java`
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java`
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java`

### Phase 21 Context (prior decisions)
- `.planning/phases/21-docker-containers/21-CONTEXT.md` — topology decisions (separate ports, VITE_API_URL as build arg, docker-compose evolution)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `application-local.yml` — already pattern for profile-specific overrides; just add `app.allowed-origin` here
- `frontend/src/api/config.ts` — CONF-03 already done; no changes needed

### Established Patterns
- Spring profile inheritance: `application-prod.yml` only needs to define what differs from `application.yml` (datasource URL, allowed-origin)
- `@Value` injection already used in `SecurityConfig` for `manager.username` / `manager.password`

### Integration Points
- `SecurityConfig.filterChain()` — CORS config block; replace hardcoded `List.of(...)` with single `allowedOrigin` variable
- Backend Dockerfile — `CMD` line; currently `java -jar app.jar`; no profile flag added (stays profile-agnostic)

</code_context>

<specifics>
## Specific Ideas

- User confirmed the actual FQDN is not `futbold.com` — a different domain will be used. Code reads it from `ALLOWED_ORIGIN` env var, so no hardcoded domain anywhere in Phase 22.
- Phase 21 CONTEXT D-02 confirms Railway topology: browser → frontend domain + browser → api.* domain. CORS allows exactly one origin (the frontend domain).

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 22-production-configuration*
*Context gathered: 2026-04-04*
