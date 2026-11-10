---
phase: 22-production-configuration
plan: "01"
subsystem: backend-config
tags: [spring-boot, cors, env-vars, prod-profile, security-config]
dependency_graph:
  requires: []
  provides: [prod-spring-profile, cors-env-var-injection]
  affects: [SecurityConfig, application-local.yml, application-prod.yml]
tech_stack:
  added: []
  patterns: [spring-profile-inheritance, @Value-injection]
key_files:
  created:
    - backend/src/main/resources/application-prod.yml
  modified:
    - backend/src/main/java/com/futbold/config/SecurityConfig.java
    - backend/src/main/resources/application-local.yml
decisions:
  - "app.allowed-origin injected via @Value — single string, not a list; List.of(allowedOrigin) wrapper satisfies Spring CORS API"
  - "application-prod.yml uses ${DATABASE_JDBC_URL} per D-01 — Railway JDBC URL includes credentials inline; no datasource username/password keys needed"
  - "manager.username/password in prod have NO default fallbacks — missing env var fails fast at startup instead of silently using admin"
metrics:
  duration: "1m 15s"
  completed_date: "2026-04-05"
  tasks_completed: 3
  tasks_total: 3
  files_changed: 3
---

# Phase 22 Plan 01: Production Spring Profile and CORS @Value Injection Summary

**One-liner:** Spring prod profile reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars only — no committed secrets, CORS restricted to injected origin.

## What Was Built

Three surgical changes to prepare the backend for Railway deployment:

1. **SecurityConfig.java** — Added `@Value("${app.allowed-origin}") private String allowedOrigin;` field and replaced the hardcoded `List.of("http://localhost", "http://localhost:80")` with `List.of(allowedOrigin)`. CORS origin is now fully config-driven.

2. **application-local.yml** — Appended `app.allowed-origin: http://localhost` block. Local dev (Homebrew postgres, `mvn spring-boot:run`, `docker-compose up`) remains zero-config.

3. **application-prod.yml** (new file) — Production Spring profile using env-var-only placeholders:
   - `spring.datasource.url: ${DATABASE_JDBC_URL}` — Railway's pre-formatted JDBC URL
   - `app.allowed-origin: ${ALLOWED_ORIGIN}` — frontend domain set at Railway deploy time
   - `manager.username: ${MANAGER_USERNAME}` / `manager.password: ${MANAGER_PASSWORD}` — no `:default` fallbacks so missing prod env vars fail fast

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Inject allowed-origin via @Value in SecurityConfig | 4f02df2 | SecurityConfig.java |
| 2 | Add app.allowed-origin to application-local.yml | 0ec045a | application-local.yml |
| 3 | Create application-prod.yml with env-var-only config | 4284458 | application-prod.yml |

## Verification Results

- `mvn -q compile` exits 0 with all three files in place
- `grep -A2 setAllowedOrigins` confirms `List.of(allowedOrigin)` — not a hardcoded string
- No secrets grep on `application-prod.yml` finds no actual credential values — only `${VAR}` placeholders
- All acceptance criteria met for all 3 tasks

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — all env var placeholders are intentional and documented. Values will be supplied as Railway dashboard env vars at deploy time (Phase 23).

## Self-Check: PASSED

Files verified:
- FOUND: backend/src/main/resources/application-prod.yml
- FOUND: backend/src/main/java/com/futbold/config/SecurityConfig.java (modified)
- FOUND: backend/src/main/resources/application-local.yml (modified)

Commits verified:
- FOUND: 4f02df2 feat(22-01): inject allowed-origin via @Value in SecurityConfig
- FOUND: 0ec045a chore(22-01): add app.allowed-origin to application-local.yml
- FOUND: 4284458 chore(22-01): create application-prod.yml with env-var-only config
