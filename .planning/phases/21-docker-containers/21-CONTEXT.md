# Phase 21: Docker Containers - Context

**Gathered:** 2026-04-04
**Status:** Ready for planning

<domain>
## Phase Boundary

Build and run both services (Spring Boot backend, React/Vite frontend) as production-ready Docker containers. End-to-end verification via docker-compose locally — manager can log in and use the app through the containerized stack.

Phase 21 scope is limited to: Dockerfiles + updated docker-compose.yml. Production env var configuration (CONF-01 through CONF-03, TEST-01) belongs to Phase 22.

</domain>

<decisions>
## Implementation Decisions

### API Routing Topology
- **D-01:** Separate ports — backend exposed on `localhost:8080`, frontend on `localhost:80`. Browser calls backend directly. Does NOT use Nginx as an API reverse proxy.
- **D-02:** This mirrors the Railway production topology (browser → `futbold.com` + browser → `api.futbold.com`). CORS is already configured in the backend; Phase 22 will harden it with `ALLOWED_ORIGIN`.

### docker-compose.yml Evolution
- **D-03:** Extend the existing `docker-compose.yml` in-place. Add `backend` and `frontend` services to the existing file (which currently only has `postgres`). One file for the whole stack.

### VITE_API_URL at Build Time
- **D-04:** Frontend Dockerfile uses `ARG VITE_API_URL=http://localhost:8080` with a default value. Works out-of-the-box for local docker-compose. Phase 22 will override this at build time for production (e.g., `https://api.futbold.com`).

### Claude's Discretion
- **Dockerfile placement:** Standard location — `backend/Dockerfile` and `frontend/Dockerfile` (each service owns its own Dockerfile, referenced via `context:` in docker-compose.yml)
- **Base images:** Standard choices — `eclipse-temurin:21-jre-alpine` (or similar slim JRE) for backend multi-stage build; `nginx:alpine` for frontend static serving
- **Maven build in Docker:** Use multi-stage build — first stage builds the fat JAR (`maven:3-eclipse-temurin-21-alpine`), second stage copies JAR to minimal JRE image
- **Nginx config:** Needs `try_files $uri $uri/ /index.html` for React Router client-side routing support
- **.dockerignore files:** Create alongside each Dockerfile to exclude `node_modules`, `target/`, IDE files, etc.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase Requirements
- `.planning/REQUIREMENTS.md` §Containers — CONT-01, CONT-02, CONT-03 (the three requirements this phase must satisfy)

### Project Configuration
- `docker-compose.yml` — existing file to be extended in-place (currently postgres-only)
- `backend/pom.xml` — Maven build config; Java 21; `spring-boot-maven-plugin` produces executable JAR
- `frontend/package.json` — Vite build scripts; Node 24.x dev environment

### Authentication (relevant for end-to-end verify)
- `backend/src/main/resources/application.yml` — current Spring Security / JSESSIONID / session config
- The backend already has CORS configured for local dev; docker-compose local topology (separate ports) means CORS must allow `http://localhost` (port 80)

No external ADRs or specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `docker-compose.yml` (root): Already defines `postgres:16` service + `postgres_data` volume. Backend and frontend services will be added to this file.

### Established Patterns
- Backend artifact: Spring Boot fat JAR produced by `mvn package` via `spring-boot-maven-plugin`
- Frontend artifact: Static files in `dist/` produced by `npm run build`
- No existing nginx.conf — needs to be created in `frontend/` for the Docker build

### Integration Points
- Backend connects to postgres via JDBC; in docker-compose the backend must use `postgres` as the DB hostname (Docker DNS), not `localhost`
- Frontend container is stateless — serves pre-built static files, no runtime env vars possible (Vite bakes `VITE_*` at build time)

</code_context>

<specifics>
## Specific Ideas

- The existing `docker-compose.yml` comment in STATE.md: "for CI/prod reference" — this confirms it should evolve to include all services, not stay postgres-only

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 21-docker-containers*
*Context gathered: 2026-04-04*
