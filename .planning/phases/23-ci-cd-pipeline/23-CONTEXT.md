# Phase 23: CI/CD Pipeline - Context

**Gathered:** 2026-04-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up a GitHub Actions workflow that runs the full test suite (backend unit + Testcontainers ITs, frontend tsc + ESLint + Vitest) on every push to main, then deploys to Railway automatically if all tests pass.

Phase 23 scope includes:
- Create GitHub remote repository (private) and push local repo to it
- GitHub Actions workflow file (`.github/workflows/ci.yml`)
- Railway project creation from scratch: project, backend service, frontend service, Postgres plugin, env vars, custom domains
- Railway setup runbook (markdown doc) — manual steps documented for reference
- Wire Railway CLI token as a GitHub secret so GHA can trigger deploys

Out of scope: app code changes, new Flyway migrations, monitoring/alerting, staging environment.

</domain>

<decisions>
## Implementation Decisions

### GitHub Repository
- **D-01:** Create a private GitHub repository. Push the existing local repo to it as the remote.

### GHA Workflow Structure
- **D-02:** Single workflow file (`.github/workflows/ci.yml`) with three jobs:
  1. `test-backend` — Maven unit tests + Testcontainers ITs (runs in parallel with `test-frontend`)
  2. `test-frontend` — `tsc --noEmit` + ESLint + Vitest (runs in parallel with `test-backend`)
  3. `deploy` — Railway CLI deploy, runs only after both test jobs pass (`needs: [test-backend, test-frontend]`)

### Railway Deploy Trigger
- **D-03:** Railway's native auto-deploy is **disabled** for both services. Deployment is triggered exclusively by the `deploy` GHA job via Railway CLI using a `RAILWAY_TOKEN` stored as a GitHub secret.
- A failed test job prevents the `deploy` job from running — tests always gate every deploy.

### Deploy Source
- **D-04:** Railway builds from GitHub using the existing Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile`). Railway is connected to the GitHub repo. GHA calls `railway up` (or equivalent CLI deploy command) per service.

### Testcontainers in CI
- **D-05:** GHA Ubuntu runners have Docker available — Testcontainers ITs run without modification.
- Postgres image: `postgres:16` (matches local dev and existing IT configuration).
- No Docker Hub authentication needed for this project scale.
- GHA's built-in Docker layer caching (via `actions/cache`) used to speed up repeated runs.

### Railway Project Setup
- **D-06:** Railway project created from scratch as part of this phase:
  - Two services: `backend` (Spring Boot) and `frontend` (React/Nginx)
  - Railway Postgres plugin for the production database
  - Env vars set on Railway dashboard: `DATABASE_JDBC_URL`, `ALLOWED_ORIGIN`, `MANAGER_USERNAME`, `MANAGER_PASSWORD`, `SPRING_PROFILES_ACTIVE=prod` (backend); `VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` (frontend build vars)
  - Custom domains wired (frontend domain + `api.*` subdomain)
- **D-07:** A Railway setup runbook (e.g., `RAILWAY-SETUP.md` or similar) documents all manual Railway dashboard steps so the setup is reproducible.

### Claude's Discretion
- Maven and npm/pnpm dependency caching strategy in GHA (standard `actions/cache` patterns)
- Exact Railway CLI commands (`railway up`, `railway deploy`, or API call) — use whatever the current Railway CLI version supports
- Whether to split into separate workflow files or keep one file
- Test timeout values for Testcontainers ITs in CI

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` §Pipeline — PIPE-01, PIPE-02, PIPE-03

### Prior Phase Context
- `.planning/phases/22-production-configuration/22-CONTEXT.md` — prod env vars, Spring prod profile, Testcontainers IT setup
- `.planning/phases/21-docker-containers/21-CONTEXT.md` — Dockerfile locations, docker-compose topology, VITE_API_URL as build arg

### Existing Dockerfiles and Config
- `backend/Dockerfile` — multi-stage Maven build → JRE image
- `frontend/Dockerfile` — Vite build → Nginx static serve
- `docker-compose.yml` — local stack reference (postgres + backend + frontend)
- `backend/pom.xml` — Maven build config, Java 21, test dependencies
- `frontend/package.json` — Vite scripts, tsc, ESLint, Vitest config

### Test Files (backend ITs — Testcontainers)
- `backend/src/test/java/com/futbold/player/PlayerControllerIT.java`
- `backend/src/test/java/com/futbold/match/MatchControllerIT.java`
- `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java`
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java`

</canonical_refs>
