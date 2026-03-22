# Phase 9: Backend Connection Pool Fix - Research

**Researched:** 2026-03-21
**Domain:** HikariCP connection pool configuration, Spring Boot YAML
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Add HikariCP settings to `application.yml` (applies to all profiles — local, prod, CI)
- No profile-specific pool config needed; single manager app with simple CRUD workload
- Do NOT add pool settings to `application-local.yml` (keep that file minimal: just datasource URL/credentials)

### Claude's Discretion
- Exact pool size, timeout, and keepalive values — use best-practice values appropriate for a single-user CRUD app backed by local/hosted PostgreSQL
- Whether to add `leakDetectionThreshold` for debugging long-held connections

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| BACK-01 | App connection pool is tuned to eliminate HikariPool thread starvation warnings under normal load | HikariCP YAML property names, recommended values for single-user CRUD, root-cause analysis of starvation warning |
</phase_requirements>

---

## Summary

The "HikariPool-1 - Thread starvation or clock leap detected" warning is fired by HikariCP's internal HouseKeeper thread when it notices that its scheduled 30-second housekeeping interval ran significantly late. On a dev machine or lightly-loaded server this commonly happens because Spring Boot's default configuration has no `keepalive-time`, no explicit `max-lifetime`, and a `connection-timeout` of 30 seconds that can cause brief lock contention with the HouseKeeper. Setting explicit, conservative values silences the warning under normal CRUD load.

For a single-user CRUD app the fix is small: a pool of 5 connections maximum (well above what this app ever needs, well below any PostgreSQL limit), explicit `max-lifetime` slightly below PostgreSQL's `tcp_keepalives_idle` default, a `keepalive-time` to prevent idle connections from being silently dropped by NAT/firewalls, and tight timeouts. All of this is pure `application.yml` config — zero code changes.

`leakDetectionThreshold` is recommended as a development safety net. It logs a warning if a connection is held longer than a threshold (e.g., 10 seconds), which helps detect slow queries or forgotten `@Transactional` boundaries before they become production issues.

**Primary recommendation:** Add a `spring.datasource.hikari` block to `application.yml` with `maximum-pool-size: 5`, `minimum-idle: 2`, `connection-timeout: 20000`, `idle-timeout: 300000`, `max-lifetime: 600000`, `keepalive-time: 60000`, and optionally `leak-detection-threshold: 10000`.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| HikariCP | 5.1.0 (bundled with Spring Boot 3.4.3) | JDBC connection pool | Spring Boot's default pool since 2.0; fastest, lowest overhead JVM pool |

No additional dependencies are needed — HikariCP is already on the classpath via `spring-boot-starter-data-jpa`.

**Version verified:** `mvn dependency:tree -Dincludes=com.zaxxer:HikariCP` confirmed 5.1.0.

---

## Architecture Patterns

### Recommended Project Structure
No structural change. Config goes under:
```
backend/src/main/resources/
└── application.yml    # add spring.datasource.hikari block here
```

### Pattern 1: Explicit HikariCP Block in application.yml
**What:** Add a `spring.datasource.hikari` section with all relevant pool properties stated explicitly rather than relying on defaults.
**When to use:** Always — explicit beats implicit for operational clarity.

**Example:**
```yaml
# Source: https://github.com/brettwooldridge/HikariCP#configuration-knobs-baby
spring:
  datasource:
    hikari:
      maximum-pool-size: 5
      minimum-idle: 2
      connection-timeout: 20000        # 20s — fail fast if pool exhausted
      idle-timeout: 300000             # 5 min — retire idle connections
      max-lifetime: 600000             # 10 min — well under PG's default 2h tcp keepalive
      keepalive-time: 60000            # 1 min — prevent NAT/firewall drops on idle connections
      leak-detection-threshold: 10000  # 10s — warn if connection held unexpectedly long (dev safety net)
```

### Pool Size Rationale
HikariCP's own wiki ("About Pool Sizing") recommends: `connections = (core_count * 2) + effective_spindle_count`. For a typical 4-core dev/prod machine with SSD that gives ~9. For a single-user CRUD app that never issues concurrent requests, `maximum-pool-size: 5` is generous and leaves headroom for any background tasks (Flyway, health checks).

Setting `minimum-idle` below `maximum-pool-size` (e.g., 2) lets HikariCP shrink the pool when idle, which is appropriate for a lightly-loaded app that may sit idle for long stretches between use.

### Anti-Patterns to Avoid
- **Keeping all defaults:** The `connection-timeout` default is 30s (too long for fast-fail UX), and there is no `keepalive-time` by default — idle connections can be silently dropped by NAT, causing the next request to fail.
- **Oversized pool:** Setting `maximum-pool-size: 100` for a single-user app wastes PostgreSQL backend processes and increases lock contention in the pool itself.
- **Profile-splitting pool config:** The decision is to keep pool config in `application.yml` only — splitting across profiles adds complexity with no benefit for this app.
- **Setting `minimum-idle` equal to `maximum-pool-size`:** Creates a fixed-size pool that never shrinks; fine for high-traffic apps, over-resourced for a lightly-used manager tool.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Connection keepalive | Custom JDBC wrapper that pings on borrow | `keepalive-time` property | HikariCP sends a lightweight keepalive query on idle connections automatically |
| Leak detection | Manual connection tracking / AOP logging | `leak-detection-threshold` property | Built into HikariCP; zero code required |
| Pool health monitoring | Custom `/actuator` endpoint | Spring Boot Actuator (already available) + HikariCP's built-in MBean | Already wired if Actuator is on classpath |

---

## Common Pitfalls

### Pitfall 1: max-lifetime Must Be Less Than PostgreSQL's Connection Timeout
**What goes wrong:** PostgreSQL by default has `tcp_keepalives_idle` and also enforces `idle_in_transaction_session_timeout`. If HikariCP's `max-lifetime` exceeds the database-side connection lifetime, PostgreSQL closes the connection while HikariCP thinks it's still valid — next borrow fails with "Connection is closed."
**Why it happens:** Default `max-lifetime` in HikariCP is 30 minutes (1800000ms). Most managed PostgreSQL services (RDS, Supabase, Render) enforce shorter timeouts (commonly 10–20 min).
**How to avoid:** Set `max-lifetime` to several seconds less than the database's own connection limit. `600000` (10 min) is conservative and safe across all common providers.
**Warning signs:** `HikariPool-1 - Failed to validate connection ... (This connection has been closed.)` in logs.

### Pitfall 2: keepalive-time and idle-timeout Interaction
**What goes wrong:** If `keepalive-time` is set longer than `idle-timeout`, connections can be retired before the keepalive runs, defeating the purpose.
**How to avoid:** Always set `keepalive-time` < `idle-timeout`. With `idle-timeout: 300000` (5 min) and `keepalive-time: 60000` (1 min), keepalives run every minute and connections only retire after 5 min of inactivity — they'll always be kept alive unless intentionally idle for longer.

### Pitfall 3: leak-detection-threshold Noise in Tests
**What goes wrong:** Long-running integration tests may hold connections longer than `leak-detection-threshold`, generating false-positive leak warnings in test logs.
**Why it happens:** Testcontainers tests with large data setup can take >10s.
**How to avoid:** For this project, Testcontainers tests are skipped on dev (`disabledWithoutDocker=true`), so false positives will only appear in CI. Either accept the noise or disable leak detection in a test profile. Since the app doesn't currently have a test-specific profile, accept the noise for now — it provides useful signal.

### Pitfall 4: YAML Property Name Casing
**What goes wrong:** Mixing camelCase and kebab-case in YAML (e.g., `maximumPoolSize` vs `maximum-pool-size`).
**How to avoid:** Spring Boot's relaxed binding accepts both, but **kebab-case is the canonical style** for `.yml` files. Use `maximum-pool-size`, `connection-timeout`, etc. consistently.

---

## Code Examples

### Complete hikari block for application.yml
```yaml
# Source: HikariCP official docs (https://github.com/brettwooldridge/HikariCP)
# Placed under existing `spring:` key in application.yml
spring:
  datasource:
    hikari:
      maximum-pool-size: 5
      minimum-idle: 2
      connection-timeout: 20000        # 20s
      idle-timeout: 300000             # 5 min
      max-lifetime: 600000             # 10 min
      keepalive-time: 60000            # 1 min
      leak-detection-threshold: 10000  # 10s (optional — aids debugging)
```

This block slots alongside the existing `spring.datasource` keys which live in `application-local.yml` (URL/credentials). The `hikari` sub-key is independent of `url`/`username`/`password`, so no changes to `application-local.yml` are needed.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Accept HikariCP defaults | Explicit pool config in application.yml | Best practice from HikariCP 4.x+ | Eliminates starvation warnings, prevents silent connection drops |
| `housekeeping-period-ms=3600000` (emergency mitigation) | Proper pool sizing + keepalive-time | N/A — housekeeping slowdown is a workaround, not a fix | Fixes root cause instead of masking symptom |

**Not needed for this app:**
- `housekeeping-period-ms`: Slowing the housekeeper is an emergency mitigation for apps with HouseKeeper lock contention caused by health-check endpoints blocking on DB. This app has no Actuator health check doing DB queries by default.
- `data-source-properties` / socket timeout: Advanced PostgreSQL socket-level tuning; not needed for CRUD app on stable local/hosted DB.

---

## Validation Architecture

> `nyquist_validation` key is absent from `.planning/config.json` — treated as enabled.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | JUnit 5 + Spring Boot Test (`@SpringBootTest`) |
| Config file | None — Spring Boot auto-configures |
| Quick run command | `mvn test -pl backend` |
| Full suite command | `mvn test -pl backend` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| BACK-01 | HikariCP pool config is applied (no thread starvation warnings under normal load) | manual-only | N/A | N/A |

**BACK-01 is manual-only** because:
1. Thread starvation warnings are observable only at runtime under real workload conditions — not reproducible in a unit test.
2. The config change itself is pure YAML with no conditional logic to unit-test.
3. Verification is: start the app, observe logs — absence of warnings confirms fix.

### Sampling Rate
- **Per task commit:** N/A — no automated test for this phase.
- **Phase gate:** Start backend, confirm no `Thread starvation` warning in startup/initial request logs.

### Wave 0 Gaps
None — no test files need to be created for this phase.

---

## Open Questions

1. **leakDetectionThreshold: include or not?**
   - What we know: It's a debugging aid; adds a log warning if any connection is held > 10s. Low noise risk for a lightly-used CRUD app. Zero runtime cost when no leak is present.
   - What's unclear: Whether the team wants the extra noise in CI logs from Testcontainers tests.
   - Recommendation: Include it at `10000ms`. It protects against future query regressions and slow transactions. If CI noise becomes a problem, it can be removed in a follow-up.

---

## Sources

### Primary (HIGH confidence)
- [HikariCP GitHub README](https://github.com/brettwooldridge/HikariCP) — property names, defaults, keepalive-time, leak-detection-threshold
- [HikariCP Pool Sizing Wiki](https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing) — pool size formula and rationale
- `mvn dependency:tree` — confirmed HikariCP 5.1.0 in project

### Secondary (MEDIUM confidence)
- [HikariCP Thread Starvation Issue #2290](https://github.com/brettwooldridge/HikariCP/issues/2290) — recent report with housekeeping delta pattern
- [Medium: HouseKeeper lock contention case study](https://medium.com/@kanhaaggarwal/what-happened-the-hikari-housekeeper-thread-it-runs-frequently-by-default-and-retires-maintains-c8da0fbb6159) — explains starvation mechanism
- [Baeldung: Configuring Hikari Connection Pool with Spring Boot](https://www.baeldung.com/spring-boot-hikari) — YAML property names and Spring Boot integration
- [W3Tutorials: Thread Starvation Warning Explained](https://www.w3tutorials.net/blog/log-warning-thread-starvation-or-clock-leap-detected-housekeeper-delta-springhikariconnectionpool/) — root cause analysis

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified version via `mvn dependency:tree`; no new dependencies needed
- Architecture: HIGH — pure YAML config, no code changes; pattern confirmed against official HikariCP docs
- Pitfalls: HIGH — sourced from HikariCP GitHub issues and official documentation

**Research date:** 2026-03-21
**Valid until:** 2026-09-21 (HikariCP config properties are stable; only version numbers change)
