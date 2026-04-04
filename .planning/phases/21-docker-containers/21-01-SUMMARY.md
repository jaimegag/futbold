---
phase: 21-docker-containers
plan: "01"
subsystem: frontend-api, backend-security
tags: [docker, cors, frontend-api, session-auth, cross-origin]
dependency_graph:
  requires: []
  provides: [CONT-01, CONT-03]
  affects: [frontend/src/api, backend/src/main/java/com/futbold/config]
tech_stack:
  added: []
  patterns: [API_BASE env var prefix, credentials:include on all fetch, Spring CORS configurationSource]
key_files:
  created:
    - frontend/src/api/config.ts
  modified:
    - frontend/src/api/auth.ts
    - frontend/src/api/players.ts
    - frontend/src/api/matches.ts
    - frontend/src/api/tournaments.ts
    - frontend/src/api/stats.ts
    - frontend/src/api/imports.ts
    - frontend/src/api/playerView.ts
    - backend/src/main/java/com/futbold/config/SecurityConfig.java
decisions:
  - "Use VITE_API_URL ?? '' as default so empty string preserves Vite dev proxy behavior"
  - "setAllowedOrigins to specific localhost origins (not wildcard) because allowCredentials(true) requires explicit origins"
  - "http://localhost and http://localhost:80 both needed — browsers sometimes include/omit default port 80"
metrics:
  duration_minutes: 15
  completed_date: "2026-04-04T12:45:16Z"
  tasks_completed: 2
  tasks_total: 2
  files_created: 1
  files_modified: 8
---

# Phase 21 Plan 01: Frontend API Layer + Backend CORS Summary

**One-liner:** Configurable API_BASE via VITE_API_URL prefix on all 7 frontend API files with credentials:include, plus Spring Security CORS allowing http://localhost with credentials for Docker separate-ports topology.

## What Was Built

### Task 1: Frontend API Layer Wiring (commit fdd5dbd)

Created `frontend/src/api/config.ts` that exports `API_BASE = import.meta.env.VITE_API_URL ?? ''`. Updated all 7 frontend API files to:
- Import `API_BASE` from `./config`
- Replace hardcoded `const BASE = '/api...'` with `const BASE = \`${API_BASE}/api...\``
- Add `credentials: 'include'` to every fetch call

Also fixed 4 inline hardcoded `/api/...` paths in `playerView.ts` that bypassed the BASE constant.

The empty-string default means all existing Vite dev proxy behavior is preserved — no env var change needed in dev.

### Task 2: Backend CORS (commit 4643c1a)

Added `.cors()` configuration as the first entry in `SecurityConfig.filterChain()`. Configuration:
- Allowed origins: `http://localhost` and `http://localhost:80`
- Allowed methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
- Allowed headers: `*`
- `setAllowCredentials(true)` — critical for cross-origin JSESSIONID cookie transmission

Added imports: `java.util.List` and `org.springframework.web.cors.CorsConfiguration`.

## Verification Results

- `grep -r "const BASE = '/api" frontend/src/api/` — zero matches (PASS)
- `grep -rn "'/api/" frontend/src/api/playerView.ts` — zero matches (PASS)
- All 7 API files have `credentials: 'include'` on all fetch calls (PASS)
- `mvn compile -q` — succeeds without errors (PASS)
- `npm test` — 6 tests pass (PASS)

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — all API connections are wired to real backend endpoints.

## Self-Check: PASSED
