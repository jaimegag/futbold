---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [spring-boot, flyway, postgres, react, vite, tailwind, shadcn, tanstack-query, typescript, maven, java21]

# Dependency graph
requires: []
provides:
  - Spring Boot 3.4.3 backend project (Maven, Java 21) on port 8080
  - Flyway V1 migration creating all 9 application tables covering all 5 phases
  - React + TypeScript frontend (Vite) on port 5173 with /api proxy to localhost:8080
  - shadcn/ui initialized with Tailwind v4 and slate base color
  - TanStack Query QueryClient singleton configured
  - Docker Compose config for Postgres 16 (used as reference; local dev uses Homebrew Postgres)
affects: [02, 03, 04, 05]

# Tech tracking
tech-stack:
  added:
    - Spring Boot 3.4.3 (spring-boot-starter-web, spring-boot-starter-data-jpa, spring-boot-starter-validation)
    - Flyway (flyway-core, flyway-database-postgresql)
    - PostgreSQL driver
    - Lombok
    - Spring DevTools
    - Vite 7 + React 19 + TypeScript
    - Tailwind CSS v4 (@tailwindcss/vite plugin)
    - shadcn/ui (new-york style, slate base, components: table, avatar, badge, form, input, button, dialog, select, label)
    - TanStack Query (@tanstack/react-query, @tanstack/react-table)
    - React Router DOM
    - React Hook Form + Zod + @hookform/resolvers
    - date-fns
    - Vitest + @testing-library/react + @testing-library/jest-dom
  patterns:
    - Spring Boot active profile = local; application-local.yml holds datasource credentials
    - Flyway migration versioning: V{N}__{description}.sql under classpath:db/migration
    - Full schema in V1: all tables for all phases (no deferred migrations for schema)
    - Vite proxy: /api/* -> localhost:8080 (avoids CORS in dev)
    - Path alias @ -> src/ in tsconfig and vite.config

key-files:
  created:
    - backend/pom.xml
    - backend/src/main/java/com/futbold/FutboldApplication.java
    - backend/src/main/resources/application.yml
    - backend/src/main/resources/application-local.yml
    - backend/src/main/resources/db/migration/V1__create_schema.sql
    - docker-compose.yml
    - frontend/vite.config.ts
    - frontend/tsconfig.app.json
    - frontend/tsconfig.json
    - frontend/src/main.tsx
    - frontend/src/App.tsx
    - frontend/src/lib/queryClient.ts
    - frontend/src/index.css
    - frontend/src/components/ui/ (9 shadcn components)
    - frontend/components.json
    - .gitignore
  modified: []

key-decisions:
  - "Full schema in V1__create_schema.sql covers all 5 phases (all 9 tables) - no deferred migrations"
  - "Local dev DB via Homebrew postgresql@16 instead of Docker Desktop (Docker Desktop not installed on dev machine)"
  - "Tailwind v4 used with @tailwindcss/vite plugin (not v3 with postcss config)"
  - "shadcn/ui new-york style with slate base color"
  - "Path alias @ configured in both tsconfig.app.json and vite.config.ts"

patterns-established:
  - "Spring profile pattern: application.yml sets active=local, application-local.yml has credentials"
  - "All DB tables defined in single V1 migration to avoid FK retrofitting costs"
  - "Frontend proxies /api/* to backend, no CORS configuration needed in dev"

requirements-completed: [ROST-01, ROST-02, ROST-03, ROST-04]

# Metrics
duration: 6min
completed: 2026-02-27
---

# Phase 1 Plan 1: Foundation - Project Scaffold Summary

**Spring Boot 3.4.3 backend with complete 9-table Flyway schema, React 19 + Vite frontend with shadcn/ui (Tailwind v4), TanStack Query, and /api proxy to localhost:8080**

## Performance

- **Duration:** ~6 min
- **Started:** 2026-02-28T04:29:04Z
- **Completed:** 2026-02-28T04:35:00Z
- **Tasks:** 3 (Task 3 was verification-only, no new files)
- **Files modified:** 21 created

## Accomplishments
- Spring Boot Maven project with all required dependencies compiles clean with Java 21
- V1 Flyway migration creates all 9 application tables (players, player_positions, tournaments, matches, match_squads, player_match_stats, player_match_position_minutes, match_events, player_access_tokens) plus flyway_schema_history — confirmed on live Postgres
- React frontend builds with zero TypeScript errors; shadcn/ui, TanStack Query, React Hook Form + Zod all wired up
- Vite dev server proxies /api/* to localhost:8080 avoiding CORS in development
- .gitignore excludes backend/target/, frontend/dist/, frontend/node_modules/

## Task Commits

Each task was committed atomically:

1. **Task 1: Create Spring Boot backend project with Flyway full schema** - `054b7b8` (feat)
2. **Task 2: Scaffold React frontend with shadcn/ui, TanStack Query, and Vite proxy** - `c881d49` (feat)
3. **Task 3: Verify Flyway migration applies cleanly against live Postgres** - (verification only, no new files committed)

**Plan metadata:** TBD (docs commit)

## Files Created/Modified
- `backend/pom.xml` - Maven project with Spring Boot 3.4.3, JPA, Flyway, PostgreSQL, Lombok, Validation
- `backend/src/main/java/com/futbold/FutboldApplication.java` - Spring Boot entry point
- `backend/src/main/resources/application.yml` - Base config: active=local, JPA validate, Flyway enabled
- `backend/src/main/resources/application-local.yml` - JDBC datasource credentials for local dev
- `backend/src/main/resources/db/migration/V1__create_schema.sql` - Complete 9-table schema for all 5 phases
- `docker-compose.yml` - Postgres 16 service at port 5432 (for Docker-capable environments)
- `frontend/vite.config.ts` - Tailwind v4 plugin, @ alias, /api proxy to :8080
- `frontend/tsconfig.app.json` - Added baseUrl + paths for @ alias
- `frontend/tsconfig.json` - Added compilerOptions with @ alias (required by shadcn init validator)
- `frontend/src/main.tsx` - QueryClientProvider wrapping App
- `frontend/src/App.tsx` - Minimal placeholder (routes added in Plan 03)
- `frontend/src/lib/queryClient.ts` - TanStack QueryClient with 1-min staleTime, retry:1
- `frontend/src/index.css` - Tailwind v4 import + shadcn CSS variables
- `frontend/src/components/ui/` - table, avatar, badge, button, dialog, form, input, label, select
- `frontend/components.json` - shadcn config (new-york, slate, Tailwind v4)
- `.gitignore` - Excludes build artifacts and node_modules

## Decisions Made
- Full schema in V1 migration: all 9 tables for all 5 phases created now, not deferred. Retrofitting FK constraints after data exists is expensive.
- Docker Compose file created as infrastructure reference, but local dev uses Homebrew postgresql@16 (Docker Desktop not installed on this machine). The docker-compose.yml is correct and ready for any Docker-capable environment.
- Tailwind CSS v4 configured via `@tailwindcss/vite` plugin (not the v3 PostCSS approach). shadcn/ui v3.x supports Tailwind v4 natively.
- Path alias `@` added to both `tsconfig.app.json` AND `tsconfig.json` (shadcn init validates in tsconfig.json root).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Installed Homebrew postgresql@16 instead of Docker Compose**
- **Found during:** Task 1 (Task 3 verification requirement)
- **Issue:** Docker Desktop not installed on dev machine (Docker binary symlinks pointing to non-existent Docker.app). Docker Compose could not start Postgres.
- **Fix:** Installed `postgresql@16` via Homebrew, started service, created `futbold` user and database. docker-compose.yml still created as written (correct for any Docker environment), but local dev uses Homebrew Postgres.
- **Files modified:** None (Homebrew installation, no file change)
- **Verification:** `pg_isready` shows localhost:5432 accepting connections; psql connects as futbold user
- **Committed in:** N/A (system-level fix)

**2. [Rule 3 - Blocking] Added @types/node for path module in vite.config.ts**
- **Found during:** Task 2 (Vite config with path.resolve)
- **Issue:** `path` module from Node.js requires @types/node for TypeScript to resolve types
- **Fix:** `npm install -D @types/node`
- **Files modified:** frontend/package.json, frontend/package-lock.json
- **Verification:** Build succeeds with no TypeScript errors
- **Committed in:** c881d49 (Task 2 commit)

**3. [Rule 3 - Blocking] Added compilerOptions to root tsconfig.json for shadcn init validator**
- **Found during:** Task 2 (shadcn init validation)
- **Issue:** shadcn init checks for import alias in `tsconfig.json` root file, not in `tsconfig.app.json`. The path alias in tsconfig.app.json was not detected.
- **Fix:** Added `compilerOptions.baseUrl` and `compilerOptions.paths` to root `tsconfig.json`
- **Files modified:** frontend/tsconfig.json
- **Verification:** shadcn init completed successfully
- **Committed in:** c881d49 (Task 2 commit)

---

**Total deviations:** 3 auto-fixed (2 blocking, 1 blocking)
**Impact on plan:** All auto-fixes necessary for plan execution. Docker workaround uses equivalent technology (Homebrew Postgres). No scope creep.

## Issues Encountered
- Docker Desktop not installed: symlinks `/usr/local/bin/docker` point to non-existent `/Applications/Docker.app`. Resolved via Homebrew Postgres. docker-compose.yml is correctly authored for when Docker is available.

## User Setup Required
None — development database runs locally via Homebrew postgresql@16. No external service configuration required. For Docker environments, `docker compose up -d` from the project root will start Postgres with the same credentials.

## Next Phase Readiness
- Backend compiles cleanly and Flyway schema is applied — Plan 02 (player REST API + JPA entities) can begin immediately
- Frontend scaffold is ready — shadcn/ui components available for Plan 03 (Roster UI)
- All 9 tables exist in the database from day one — no migration changes needed in later phases unless requirements change

## Self-Check: PASSED

- backend/pom.xml: FOUND
- FutboldApplication.java: FOUND
- application.yml: FOUND
- V1__create_schema.sql: FOUND
- docker-compose.yml: FOUND
- frontend/src/components/ui/: FOUND
- frontend/src/lib/queryClient.ts: FOUND
- frontend/vite.config.ts: FOUND
- Commit 054b7b8 (Task 1): FOUND
- Commit c881d49 (Task 2): FOUND

---
*Phase: 01-foundation*
*Completed: 2026-02-27*
