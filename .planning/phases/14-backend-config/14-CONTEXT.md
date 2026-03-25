# Phase 14: Backend & Config - Context

**Gathered:** 2026-03-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix the intermittent HikariPool housekeeper warning and add `.claude/` to `.gitignore`. No frontend changes. No new endpoints or migrations.

</domain>

<decisions>
## Implementation Decisions

### HikariPool Warning (BACK-02)
- **D-01:** Fix by setting `minimum-idle: 0` in `application.yml` — pool drains completely when idle; no idle connections for housekeeper to manage during inactive periods
- **D-02:** Do NOT add logback suppression — user prefers the principled config fix over log noise suppression

### .gitignore (DEV-01)
- **D-03:** Add `.claude/` entry to `.gitignore` — no subdirectory specificity needed

### Carrying forward from Phase 09
- **D-04:** HikariCP settings live in `application.yml` and apply uniformly to all environments (local and prod)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### HikariCP Config
- `backend/src/main/resources/application.yml` — existing HikariCP configuration; D-01 modifies `minimum-idle` here
- `backend/src/main/resources/application-local.yml` — local overrides (check for any pool settings that may conflict)

### Git Config
- `.gitignore` — add `.claude/` entry

No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- No new components needed — pure config changes

### Established Patterns
- HikariCP is configured in `application.yml` under `spring.datasource.hikari.*`
- Current pool: `maximum-pool-size: 5`, `minimum-idle: 2`, `keepalive-time: 60000`, `idle-timeout: 300000`, `max-lifetime: 600000`
- D-01 changes `minimum-idle` from `2` to `0`

### Integration Points
- No code changes; config-only

</code_context>

<specifics>
## Specific Ideas

No specific requirements — straightforward config edits.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 14-backend-config*
*Context gathered: 2026-03-25*
