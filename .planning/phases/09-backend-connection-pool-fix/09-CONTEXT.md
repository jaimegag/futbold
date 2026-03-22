# Phase 9: Backend Connection Pool Fix - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Add explicit HikariCP connection pool configuration to eliminate "HikariPool-1 - Thread starvation or clock leap detected" warnings. No schema changes, no new endpoints, no frontend work. Pure backend configuration.

</domain>

<decisions>
## Implementation Decisions

### Config placement
- Add HikariCP settings to `application.yml` (applies to all profiles — local, prod, CI)
- No profile-specific pool config needed; single manager app with simple CRUD workload
- Do NOT add pool settings to `application-local.yml` (keep that file minimal: just datasource URL/credentials)

### Claude's Discretion
- Exact pool size, timeout, and keepalive values — use best-practice values appropriate for a single-user CRUD app backed by local/hosted PostgreSQL
- Whether to add `leakDetectionThreshold` for debugging long-held connections

</decisions>

<canonical_refs>
## Canonical References

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Current state
- `backend/src/main/resources/application.yml` — no HikariCP config at all; Spring Boot running on defaults (`maximumPoolSize: 10`, no keepalive, 30s connectionTimeout)
- `backend/src/main/resources/application-local.yml` — only datasource URL/username/password; no pool settings
- HikariCP is the default Spring Boot connection pool (no additional dependency needed)

### Established Patterns
- Profile system: `application.yml` (base) + `application-local.yml` (dev overrides, gitignored for secrets)
- Decision: pool config goes in `application.yml`, not profile files

### Integration Points
- No code changes needed — only `application.yml` config additions under `spring.datasource.hikari`

</code_context>

<specifics>
## Specific Ideas

No specific requirements — open to standard HikariCP tuning approaches for a single-user Spring Boot + PostgreSQL app.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 09-backend-connection-pool-fix*
*Context gathered: 2026-03-21*
