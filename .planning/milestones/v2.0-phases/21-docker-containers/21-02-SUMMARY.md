---
phase: 21-docker-containers
plan: 02
subsystem: infra
tags: [docker, dockerfile, nginx, maven, spring-boot, react, vite, docker-compose]

requires:
  - phase: 21-01
    provides: VITE_API_URL wiring and CORS config enabling cross-origin browser-to-backend calls

provides:
  - Multi-stage backend Dockerfile (Maven build stage + eclipse-temurin:21-jre-alpine runtime)
  - Multi-stage frontend Dockerfile (Node build stage + nginx:alpine runtime) with VITE_* build args
  - frontend/nginx.conf with try_files for React Router deep-link support
  - docker-compose.yml orchestrating postgres + backend + frontend with healthcheck startup ordering
  - Root .env / .env.example pattern for team branding vars passed as Docker build args

affects: [22-ci-github-actions, 23-railway-deploy]

tech-stack:
  added:
    - eclipse-temurin:21-jre-alpine (backend runtime image)
    - maven:3-eclipse-temurin-21-alpine (backend build image)
    - node:24-alpine (frontend build image)
    - nginx:alpine (frontend runtime image)
  patterns:
    - Multi-stage Docker builds for both services (build stage + minimal runtime stage)
    - Vite build-time env vars passed via Docker ARG → ENV at build stage
    - docker-compose reads team branding vars from root .env file via ${VAR:-} syntax
    - Postgres healthcheck with pg_isready before backend depends_on condition: service_healthy

key-files:
  created:
    - backend/Dockerfile
    - backend/.dockerignore
    - frontend/Dockerfile
    - frontend/nginx.conf
    - frontend/.dockerignore
    - .env.example
  modified:
    - docker-compose.yml

key-decisions:
  - "Multi-stage builds: Maven/Node build stages discarded; only fat JAR / dist/ copied to minimal runtime images"
  - "mvn dependency:go-offline layer cached before src copy — rebuilds only re-download when pom.xml changes"
  - "VITE_TEAM_NAME and VITE_TEAM_LOGO_URL passed as Docker build args (not runtime env) because Vite bakes them into the JS bundle at build time"
  - "Root .env file (gitignored) holds actual team branding values; .env.example documents the required vars for new deployments"
  - "docker-compose uses ${VITE_TEAM_NAME:-} syntax so the stack starts even if .env is absent (vars default empty)"
  - "Postgres healthcheck with pg_isready prevents Flyway migration race condition on startup"
  - "uploads named volume preserves player photo uploads across container restarts"

patterns-established:
  - "Build-time env pattern: ARG + ENV in Dockerfile, build.args in docker-compose reading from root .env"
  - "Nginx try_files pattern: $uri $uri/ /index.html for React Router SPA routing"
  - "Healthcheck-gated depends_on: condition: service_healthy for DB-dependent services"

requirements-completed: [CONT-01, CONT-02, CONT-03]

duration: 90min (across two sessions with checkpoint)
completed: 2026-04-04
---

# Phase 21 Plan 02: Docker Containers Summary

**Multi-stage Dockerfiles for Spring Boot + Nginx/React with docker-compose orchestration; team branding vars baked into frontend bundle via Docker build args from root .env**

## Performance

- **Duration:** ~90 min (two sessions with human-verify checkpoint)
- **Started:** 2026-04-04
- **Completed:** 2026-04-04
- **Tasks:** 4 (3 auto + 1 checkpoint)
- **Files modified:** 7

## Accomplishments

- Backend image: Maven multi-stage build producing a ~74MB JRE-only runtime image with the Spring Boot fat JAR
- Frontend image: Node build stage baking VITE_API_URL, VITE_TEAM_NAME, and VITE_TEAM_LOGO_URL into the Vite bundle, served via nginx:alpine with React Router support
- docker-compose.yml orchestrates all three services with postgres healthcheck ensuring Flyway migrations never race the DB startup
- Team name and logo appear correctly in the containerized UI — build args flow from root .env through docker-compose into the Dockerfile ARG/ENV chain

## Task Commits

1. **Task 1: Create backend Dockerfile and .dockerignore** - `903aa98` (feat)
2. **Task 2: Create frontend Dockerfile, nginx.conf, and .dockerignore** - `1e7ff83` (feat)
3. **Task 3: Extend docker-compose.yml with backend and frontend services** - `412994c` (feat)
4. **Checkpoint fix: VITE_TEAM_NAME/VITE_TEAM_LOGO_URL build arg wiring** - `ac41036` (fix)

## Files Created/Modified

- `backend/Dockerfile` - Multi-stage Maven build → eclipse-temurin:21-jre-alpine runtime
- `backend/.dockerignore` - Excludes target/, .idea/, src/test/
- `frontend/Dockerfile` - Multi-stage Node build with VITE_* ARGs → nginx:alpine runtime
- `frontend/nginx.conf` - try_files for React Router; gzip_static on
- `frontend/.dockerignore` - Excludes node_modules/, dist/, .env*.local
- `docker-compose.yml` - Full stack: postgres (healthcheck) + backend + frontend with build args
- `.env.example` - Documents VITE_TEAM_NAME and VITE_TEAM_LOGO_URL for new deployments

## Decisions Made

- Team branding vars (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) must be Docker build args, not runtime env vars, because Vite bakes import.meta.env.* into the static JS bundle at build time — runtime env injection via nginx does not work for these.
- Root .env (gitignored, already in .gitignore) holds actual values; .env.example documents the pattern. docker-compose reads them with `${VAR:-}` so the stack starts even without .env present (branding is blank, everything else works).
- `mvn dependency:go-offline` before `COPY src` exploits Docker layer cache — Maven dependencies only re-download when pom.xml changes, not on every source edit.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed missing VITE_TEAM_NAME / VITE_TEAM_LOGO_URL build args**
- **Found during:** Task 4 checkpoint (human verification)
- **Issue:** frontend/Dockerfile only accepted VITE_API_URL as a build arg. Team name and logo are Vite build-time vars baked into the JS bundle — without ARG/ENV declarations in the Dockerfile, the vars are ignored even if passed in docker-compose build args.
- **Fix:** Added `ARG VITE_TEAM_NAME=""`, `ARG VITE_TEAM_LOGO_URL=""`, and their `ENV` counterparts to frontend/Dockerfile. Updated docker-compose.yml to pass `${VITE_TEAM_NAME:-}` and `${VITE_TEAM_LOGO_URL:-}` from root .env. Created root .env with actual values and .env.example documenting the vars.
- **Files modified:** frontend/Dockerfile, docker-compose.yml, .env.example (created)
- **Verification:** `docker exec futbold-frontend-1 grep -r "Riverbend FC" /usr/share/nginx/html/assets/` confirmed the team name is in the JS bundle after rebuild.
- **Committed in:** `ac41036`

---

**Total deviations:** 1 auto-fixed (Rule 1 - Bug)
**Impact on plan:** Necessary correctness fix — team branding vars are a documented CLAUDE.md concern (VITE_TEAM_NAME / VITE_TEAM_LOGO_URL) and must be wired for the UI to render correctly. No scope creep.

## Issues Encountered

None beyond the VITE_TEAM_NAME fix documented above.

## User Setup Required

For new deployments (or after `git clone`), create a root `.env` file with:

```
VITE_TEAM_NAME=<your team name>
VITE_TEAM_LOGO_URL=/logo.jpeg
```

Place the logo file at `frontend/public/logo.jpeg` (already gitignored via `frontend/public/logo.*`). Then run `docker compose up --build -d`.

See `.env.example` for the full template.

## Next Phase Readiness

- Phase 22 (GitHub Actions CI/CD): Dockerfiles and docker-compose.yml are ready. CI will need VITE_TEAM_NAME and VITE_TEAM_LOGO_URL as repository secrets passed as build args.
- Phase 23 (Railway deploy): docker-compose.yml is local-only; Railway uses individual Dockerfiles. The same ARG/ENV pattern applies — pass VITE_TEAM_NAME and VITE_TEAM_LOGO_URL as Railway build variables.
- The `uploads` named volume pattern will need a persistent disk solution in Railway (not a named volume).

---
*Phase: 21-docker-containers*
*Completed: 2026-04-04*
