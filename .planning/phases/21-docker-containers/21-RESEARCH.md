# Phase 21: Docker Containers - Research

**Researched:** 2026-04-04
**Domain:** Docker multi-stage builds, Nginx static serving, Spring Boot containerization
**Confidence:** HIGH

## Summary

Phase 21 containerizes both services (Spring Boot backend, React/Vite frontend) using multi-stage Dockerfiles and extends the existing `docker-compose.yml` to bring up the full stack. The research identified one critical pre-work item not captured in CONTEXT.md: the entire frontend API layer uses relative paths (`/api/...`) that depend on the Vite dev proxy. In Docker with the separate-ports topology (D-01), the browser calls the backend directly on a different port — relative paths won't work. The frontend must be updated to prefix all API calls with `import.meta.env.VITE_API_URL` (defaulting to `''` for backward compatibility in dev) before the Docker build can succeed.

The backend Dockerfile follows a standard Maven multi-stage pattern: build stage produces the fat JAR, final stage runs it on a minimal JRE. The frontend Dockerfile follows the same pattern: Node build stage runs `npm run build`, Nginx stage serves the resulting `dist/` as static files. Nginx requires a `try_files $uri $uri/ /index.html` directive for React Router. CORS must be added to `SecurityConfig` to allow `http://localhost` (port 80) since the browser calls the backend cross-origin.

**Primary recommendation:** Treat the `VITE_API_URL` wiring and CORS addition as mandatory pre-conditions for CONT-03 — plan them as Wave 0 tasks before the Dockerfile tasks.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Separate ports — backend on `localhost:8080`, frontend on `localhost:80`. Browser calls backend directly. Does NOT use Nginx as API reverse proxy.
- **D-02:** Mirrors Railway production topology (separate subdomains). CORS already configured — Phase 22 will harden with `ALLOWED_ORIGIN`.
- **D-03:** Extend existing `docker-compose.yml` in-place. Add `backend` and `frontend` services to the file that currently only has `postgres`.
- **D-04:** Frontend Dockerfile uses `ARG VITE_API_URL=http://localhost:8080` with a default value. Works out-of-the-box for local docker-compose. Phase 22 overrides at build time for production.

### Claude's Discretion
- **Dockerfile placement:** `backend/Dockerfile` and `frontend/Dockerfile`
- **Base images:** `eclipse-temurin:21-jre-alpine` for backend final stage; `maven:3-eclipse-temurin-21-alpine` for backend build stage; `nginx:alpine` for frontend
- **Maven build in Docker:** Multi-stage — first stage builds fat JAR, second stage copies JAR to minimal JRE image
- **Nginx config:** `try_files $uri $uri/ /index.html` for React Router client-side routing
- **.dockerignore files:** Create alongside each Dockerfile

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CONT-01 | Backend can be built and run as a Docker container (multi-stage Dockerfile: Maven build → minimal JRE image) | Multi-stage Maven pattern confirmed; `spring-boot-maven-plugin` produces executable fat JAR; `eclipse-temurin:21-jre-alpine` confirmed available |
| CONT-02 | Frontend can be built and served as a Docker container (multi-stage Dockerfile: Node build → Nginx static serving) | `node:24-alpine` + `nginx:alpine` confirmed on Docker Hub; `npm run build` → `dist/` is the artifact; requires `VITE_API_URL` wiring and Nginx config |
| CONT-03 | Both services run together via docker-compose for end-to-end verification | Requires docker-compose service additions, CORS config on backend, and `VITE_API_URL` prefix in all 7 frontend API files |
</phase_requirements>

## Standard Stack

### Core
| Library/Image | Version | Purpose | Why Standard |
|---------------|---------|---------|--------------|
| maven:3-eclipse-temurin-21-alpine | latest `3-eclipse-temurin-21-alpine` | Backend build stage | Official Maven image on Eclipse Temurin JDK 21 alpine — matches project Java version |
| eclipse-temurin:21-jre-alpine | 21 (confirmed locally) | Backend runtime stage | Minimal JRE-only image, ~74MB compressed; industry standard for Spring Boot |
| node:24-alpine | 24-alpine | Frontend build stage | Matches project's Node 24 dev environment (confirmed by `@types/node: ^24.11.0`) |
| nginx:alpine | latest alpine | Frontend runtime stage | De facto standard for serving Vite static builds in Docker |

### Supporting
| Tool | Version | Purpose | When to Use |
|------|---------|---------|-------------|
| docker-compose.yml | Compose v2 spec | Multi-service orchestration | Extend in-place with `backend` and `frontend` services |

**Installation:**
```bash
# No new package installs — only Dockerfiles and config files to create
```

**Version verification:**
```bash
docker images eclipse-temurin:21-jre-alpine   # already pulled locally
docker manifest inspect maven:3-eclipse-temurin-21-alpine  # confirmed on Docker Hub
docker manifest inspect node:24-alpine          # confirmed on Docker Hub
```

## Architecture Patterns

### Recommended Project Structure
```
futbold/
├── backend/
│   ├── Dockerfile          # multi-stage Maven → JRE
│   └── .dockerignore       # exclude target/, IDE files
├── frontend/
│   ├── Dockerfile          # multi-stage Node → nginx
│   ├── .dockerignore       # exclude node_modules/, dist/
│   └── nginx.conf          # try_files + gzip config
└── docker-compose.yml      # extend in-place (postgres + backend + frontend)
```

### Pattern 1: Backend Multi-Stage Dockerfile

**What:** Stage 1 runs Maven inside Docker to produce the fat JAR. Stage 2 copies only the JAR into a minimal JRE image.
**When to use:** Always — avoids shipping Maven toolchain and source code in the runtime image.

```dockerfile
# backend/Dockerfile
FROM maven:3-eclipse-temurin-21-alpine AS build
WORKDIR /app
# Copy pom.xml first for layer caching — dependencies won't re-download unless pom.xml changes
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

**Key detail:** `mvn package -DskipTests` — integration tests require a running Postgres; Testcontainers can work inside Docker-in-Docker but that is Phase 23 (CI) scope, not Phase 21.

### Pattern 2: Frontend Multi-Stage Dockerfile

**What:** Stage 1 builds the React/Vite app as static files. Stage 2 serves them from Nginx.
**When to use:** Always for Vite-based SPAs. `VITE_API_URL` baked at build time.

```dockerfile
# frontend/Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=http://localhost:8080
RUN npm run build

FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

**Key detail:** `ARG VITE_API_URL` must be declared before `RUN npm run build` — Vite reads `VITE_*` env vars during the build step via `import.meta.env`.

### Pattern 3: Nginx Configuration for React Router

**What:** Nginx must serve `index.html` for all unmatched routes so React Router handles navigation client-side.
**When to use:** Every SPA with client-side routing.

```nginx
# frontend/nginx.conf
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # Serve pre-compressed assets if available
    gzip_static on;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Without `try_files /index.html`:** Direct navigation to any route other than `/` returns 404.

### Pattern 4: Extended docker-compose.yml

**What:** Add `backend` and `frontend` services to the existing file. Backend depends on postgres; frontend depends on backend (for startup order only — frontend is stateless).

```yaml
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_DB: futbold
      POSTGRES_USER: futbold
      POSTGRES_PASSWORD: futbold
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      SPRING_PROFILES_ACTIVE: docker
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/futbold
      SPRING_DATASOURCE_USERNAME: futbold
      SPRING_DATASOURCE_PASSWORD: futbold
    depends_on:
      - postgres

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        VITE_API_URL: http://localhost:8080
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  postgres_data:
```

**Key detail:** `SPRING_DATASOURCE_URL` uses `postgres` as the hostname (Docker DNS resolves service names). NOT `localhost`.

### Pattern 5: CORS Configuration (REQUIRED — currently missing)

**What:** Spring Security must explicitly allow cross-origin requests from `http://localhost` (port 80) since browser calls backend directly. Currently NO CORS config exists in this project — dev uses Vite proxy which avoids CORS entirely.

```java
// Add to SecurityConfig.java filterChain method, before other http config:
http.cors(cors -> cors.configurationSource(request -> {
    var config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("http://localhost", "http://localhost:80"));
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("*"));
    config.setAllowCredentials(true);   // required for JSESSIONID cookie
    return config;
}))
```

**Why `allowCredentials(true)` is critical:** Session-based auth sends JSESSIONID as a cookie. Without `allowCredentials(true)`, the browser will not attach cookies to cross-origin requests, and the session check (`GET /api/auth/me`) will always return 401.

**Phase 22 will replace the hardcoded origin with `${ALLOWED_ORIGIN}` env var.**

### Pattern 6: VITE_API_URL Wiring in Frontend API Layer (REQUIRED — currently missing)

**What:** All 7 frontend API files use hardcoded relative paths (`/api/...`). These work with Vite's dev proxy but fail in Docker where the browser must call `http://localhost:8080/api/...` directly.

**Solution:** Create a shared base URL constant that reads `import.meta.env.VITE_API_URL` (empty string by default, preserving Vite proxy behavior in dev).

```typescript
// frontend/src/api/config.ts  (new file)
export const API_BASE = import.meta.env.VITE_API_URL ?? '';
```

Then update each API file to prefix with `API_BASE`:

```typescript
// Before:
const BASE = '/api/auth';
fetch(`${BASE}/me`)

// After:
import { API_BASE } from './config';
const BASE = `${API_BASE}/api/auth`;
fetch(`${BASE}/me`)
```

**Files requiring update:** `auth.ts`, `players.ts`, `matches.ts`, `tournaments.ts`, `stats.ts`, `imports.ts`, `playerView.ts` (7 files total, including inline `/api/player/...` paths in `playerView.ts`).

**Why empty string default works:** In Vite dev, `VITE_API_URL` is not set → `API_BASE` is `''` → paths remain relative → Vite proxy handles them exactly as before. In Docker, `VITE_API_URL=http://localhost:8080` → paths become absolute → browser calls backend directly.

### Pattern 7: Spring Boot Docker Profile

**What:** The backend needs a `docker` Spring profile with the Postgres hostname set to `postgres` (Docker DNS) instead of `localhost`.

```yaml
# backend/src/main/resources/application-docker.yml
spring:
  datasource:
    url: jdbc:postgresql://postgres:5432/futbold
    username: futbold
    password: futbold
```

**Alternatively:** Pass `SPRING_DATASOURCE_URL` as an environment variable in docker-compose (as shown in Pattern 4) — Spring Boot's relaxed binding picks it up automatically. Environment variable approach is preferred for Phase 21 since Phase 22 will formalize profiles.

### Anti-Patterns to Avoid

- **Using `localhost` for backend → postgres connection:** In Docker network, service names are the hostnames. `localhost` is the container itself.
- **Setting `VITE_API_URL` as a runtime env var on the Nginx container:** Vite bakes `VITE_*` at build time. Runtime env vars have no effect. The ARG must be passed during `docker build`.
- **`allowCredentials(true)` with `allowedOrigins("*")`:** Browsers reject this combination for security reasons. Must use explicit origins with credentials.
- **Skipping `.dockerignore`:** Without ignoring `node_modules/` and `target/`, the build context is massive (100MB+) and Maven/npm re-downloads everything anyway.
- **`depends_on` alone for readiness:** `depends_on` only waits for container start, not for the service to be ready. Backend starts before Postgres is accepting connections — requires either a health check or Spring Boot retry config.
- **Building the frontend without `npm ci`:** `npm install` can update `package-lock.json`. `npm ci` is deterministic and faster in CI/Docker contexts.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Static file serving in Docker | Custom server code | `nginx:alpine` | Battle-tested, tiny image, handles gzip, HTTP/2, try_files |
| Spring Boot fat JAR | Custom packaging | `spring-boot-maven-plugin` (already configured) | Already in pom.xml; produces self-contained executable |
| Service startup ordering | Shell scripts with sleep | Docker Compose `depends_on` + Spring Boot retry | Spring Boot retries DB connections by default; compose handles ordering |
| CORS preflight responses | Manual OPTIONS handler | Spring Security `.cors()` | Spring handles OPTIONS requests automatically when CORS is configured |

**Key insight:** Docker layer caching is the force multiplier — structure Dockerfiles so dependency layers (pom.xml/package.json) are copied and resolved before source code. This makes iterative rebuilds fast.

## Common Pitfalls

### Pitfall 1: CORS blocks login in Docker stack

**What goes wrong:** Browser opens `http://localhost`, logs in, session cookie is rejected because backend at `http://localhost:8080` has no CORS config allowing `http://localhost` with credentials.
**Why it happens:** Vite dev proxy makes all requests same-origin. Docker's separate-ports topology is cross-origin. The project currently has zero CORS configuration.
**How to avoid:** Add Spring Security CORS config in `SecurityConfig` before other HTTP security config. Include `allowCredentials(true)` and explicitly list `http://localhost`.
**Warning signs:** Browser console shows "CORS error" or "No 'Access-Control-Allow-Origin' header"; network tab shows 401 on `/api/auth/me` with no CORS headers.

### Pitfall 2: VITE_API_URL baked at wrong stage

**What goes wrong:** `ARG VITE_API_URL` declared after `COPY` but before `RUN npm run build` — Docker layer cache can mask this. Or ARG declared in wrong build stage.
**Why it happens:** Docker ARGs are stage-scoped. An ARG declared in the `FROM node` stage is not available in the `FROM nginx` stage (and not needed there).
**How to avoid:** Declare `ARG VITE_API_URL` in the Node build stage, immediately before `RUN npm run build`. Verify with `docker build --build-arg VITE_API_URL=http://test:8080` and inspect the built `dist/` for the baked URL.
**Warning signs:** The app in Docker always calls `/api/...` even after setting `VITE_API_URL` — the ARG wasn't passed or was in wrong stage.

### Pitfall 3: Backend fails to connect to Postgres on startup

**What goes wrong:** Backend container starts, tries to connect to `localhost:5432`, fails. Even with `depends_on: postgres`, Postgres may not be ready to accept connections.
**Why it happens:** `depends_on` only ensures container is running, not that Postgres is ready.
**How to avoid:** Spring Boot's HikariCP retries connections. The existing `application.yml` already has `connection-timeout: 20000` and `maximum-pool-size: 5`. Also add `depends_on: postgres` in docker-compose. For robust handling, add a healthcheck to the postgres service.
**Warning signs:** Backend logs show `Connection refused` then exits; or `relation "players" does not exist` (Flyway ran before schema was ready).

### Pitfall 4: Maven build cache not utilized — slow rebuilds

**What goes wrong:** Every `docker build` re-downloads all Maven dependencies (minutes).
**Why it happens:** `COPY src ./src` placed before `mvn dependency:go-offline`, so source changes invalidate the dependency cache layer.
**How to avoid:** Copy `pom.xml` first, run `mvn dependency:go-offline`, then `COPY src`. Changes to source code only invalidate the last layer.
**Warning signs:** `docker build` consistently takes 5+ minutes even for trivial code changes.

### Pitfall 5: playerView.ts has inline `/api/player/` paths outside BASE

**What goes wrong:** Most of `playerView.ts` uses `BASE = '/api/player'` but `generateToken`, `getExistingToken`, `getManagerStats`, and `getManagerMatchHistory` have hardcoded `/api/player/...` and `/api/players/...` paths inline. These will be missed if only `BASE` is updated.
**Why it happens:** Multiple inline absolute paths in the same file — easy to miss.
**How to avoid:** Search for `'/api/` in the full file, not just `BASE` assignments.
**Warning signs:** Token generation and manager stats work in dev but silently fail in Docker (calls go to Nginx on port 80 which returns the index.html for unmatched routes, not 404).

## Code Examples

### Backend .dockerignore
```
target/
.idea/
*.iml
.git/
*.md
src/test/
```

### Frontend .dockerignore
```
node_modules/
dist/
.env.local
.env*.local
*.md
.git/
```

### Postgres healthcheck for docker-compose (optional but recommended)
```yaml
postgres:
  image: postgres:16
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U futbold -d futbold"]
    interval: 5s
    timeout: 5s
    retries: 5
  # ... rest of config

backend:
  depends_on:
    postgres:
      condition: service_healthy
```

### Verify VITE_API_URL was baked correctly
```bash
# After building frontend image, inspect the built JS bundle
docker run --rm frontend-image:latest \
  grep -r "localhost:8080" /usr/share/nginx/html/assets/ | head -5
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `docker-compose` v1 CLI | `docker compose` (v2, built into Docker CLI) | Docker 23+ | `docker compose up` (no hyphen) is the current command |
| Single-stage Dockerfile (fat images) | Multi-stage builds | Docker 17.05+ | Images 5-10x smaller |
| `.env` file injection into Nginx | Build-arg baking via Vite | Vite 2+ | Vite `VITE_*` vars are compile-time; no runtime injection |

**Deprecated/outdated:**
- `version: '3.8'` top-level key in docker-compose.yml: Still works but is obsolete in Compose v2. Omit it.
- `docker-compose` (v1 Python CLI): Replaced by `docker compose` (v2 Go plugin). Both work on macOS but v2 is canonical.

## Open Questions

1. **Spring Boot startup profile for Docker**
   - What we know: `SPRING_PROFILES_ACTIVE=docker` can be set via environment variable; `application-docker.yml` would need to be created.
   - What's unclear: Whether to use a `docker` profile file or pass individual `SPRING_DATASOURCE_URL` env vars in docker-compose. Both work.
   - Recommendation: Use environment variable override (`SPRING_DATASOURCE_URL`) in docker-compose for Phase 21 — simpler, no new profile file needed. Phase 22 creates a formal `production` profile.

2. **Player photo uploads in Docker**
   - What we know: `WebConfig` serves `/api/files/photos/**` from `app.upload.dir` (default: `uploads/photos`). In Docker, this directory is inside the container and lost on restart.
   - What's unclear: Whether to bind-mount a host volume for uploads in Phase 21.
   - Recommendation: For Phase 21 local verification, a bind mount is sufficient. Production volume handling is Phase 22 scope. Add a comment in docker-compose noting this.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Docker Desktop | All container builds | Yes | 29.3.1 | — |
| `eclipse-temurin:21-jre-alpine` | CONT-01 backend runtime | Yes (locally cached) | 21 | — |
| `maven:3-eclipse-temurin-21-alpine` | CONT-01 backend build | Yes (on Docker Hub, not cached) | latest | — |
| `node:24-alpine` | CONT-02 frontend build | Yes (on Docker Hub, not cached) | 24 | — |
| `nginx:alpine` | CONT-02 frontend serve | Yes (on Docker Hub, not cached) | alpine | — |
| Maven CLI | Local reference builds | Yes | 3.9.9 (sdkman) | — |
| Node 24 | Local reference builds | Yes | 24.5.0 | — |

**Missing dependencies with no fallback:** None.

**Missing dependencies with fallback:** None.

**Note:** First `docker build` will pull `maven:3-eclipse-temurin-21-alpine` (~650MB uncompressed) and `node:24-alpine` (~200MB). Subsequent builds use local cache.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Frontend framework | Vitest 4.0.18 |
| Frontend config | `frontend/vitest.config.ts` |
| Frontend quick run | `cd frontend && npm test` |
| Backend framework | JUnit 5 + Spring Boot Test |
| Backend quick run | `cd backend && mvn test -pl . -Dtest=CsvParserTest,PlayerViewInterceptorTest` |
| Full suite | `cd backend && mvn test` + `cd frontend && npm test` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | Notes |
|--------|----------|-----------|-------------------|-------|
| CONT-01 | Backend Docker image builds and app starts | Smoke (manual docker build) | `docker build -t futbold-backend ./backend` | Build success is the test; no unit test needed |
| CONT-01 | Backend container responds to health check | Smoke | `docker run --rm -p 8080:8080 futbold-backend -- curl http://localhost:8080/api/auth/me` | Manual smoke |
| CONT-02 | Frontend Docker image builds | Smoke (manual docker build) | `docker build --build-arg VITE_API_URL=http://localhost:8080 -t futbold-frontend ./frontend` | Build success is the test |
| CONT-02 | Nginx serves index.html for unknown route | Smoke | `curl http://localhost/some-route` returns 200 (index.html) | After `docker compose up` |
| CONT-03 | Full stack: manager can log in | E2E manual | `docker compose up -d` → open `http://localhost` → log in | End-to-end verification |
| CONT-03 | VITE_API_URL wired correctly | Unit | `npm test` covers `utils.test.ts`; manual: check Network tab in browser | Existing test suite confirms no regressions |

### Sampling Rate
- **Per task commit:** `cd frontend && npm test` (Vitest, < 5 seconds)
- **Per wave merge:** `cd backend && mvn test -DskipTests=false` + `cd frontend && npm test`
- **Phase gate:** Full `docker compose up` end-to-end login flow before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `frontend/src/api/config.ts` — new file, no test needed (env var constant); existing tests cover regressions
- [ ] No new test files required — this phase is infrastructure (Dockerfiles, config); verification is via `docker compose up` and manual smoke test

*Note: The Dockerfiles and docker-compose changes are not unit-testable. The verification protocol is explicit docker build commands followed by the end-to-end login test in CONT-03.*

## Project Constraints (from CLAUDE.md)

| Constraint | Impact on Phase 21 |
|------------|-------------------|
| Spring Boot 3, Java 21, Maven (no wrapper — use `mvn`) | Backend Dockerfile uses `mvn package`, not `./mvnw package` |
| Docker Desktop IS available | Multi-stage builds and Testcontainers work without Docker-in-Docker |
| `application-local.yml` sets `url: jdbc:postgresql://localhost:5432/futbold` | Docker environment must override datasource URL to use `postgres` hostname |
| Session-based auth (JSESSIONID) | CORS must include `allowCredentials(true)` — cookies don't send cross-origin without it |
| `MANAGER_USERNAME`/`MANAGER_PASSWORD` from env vars | docker-compose must pass these; defaults `admin/admin` work for local verification |
| No new Flyway migrations without adding a new file | Docker changes require no schema changes — no migration needed |

## Sources

### Primary (HIGH confidence)
- Direct code inspection: `frontend/src/api/*.ts` — all 7 API files use relative paths; confirmed no `VITE_API_URL` usage exists
- Direct code inspection: `backend/src/main/java/com/futbold/config/SecurityConfig.java` — confirmed zero CORS configuration
- Direct code inspection: `backend/pom.xml` — Spring Boot 3.4.3, Java 21, `spring-boot-maven-plugin` present
- Direct code inspection: `docker-compose.yml` — postgres-only, no backend/frontend services
- Docker manifest inspection: `maven:3-eclipse-temurin-21-alpine`, `node:24-alpine`, `eclipse-temurin:21-jre-alpine` all confirmed available
- `docker images` output: `eclipse-temurin:21-jre-alpine` cached locally at 74.2MB

### Secondary (MEDIUM confidence)
- Docker multi-stage build pattern: industry standard, documented at docs.docker.com — `COPY pom.xml` before `mvn dependency:go-offline` for layer caching
- Nginx `try_files $uri $uri/ /index.html` for SPAs: documented pattern, verified against nginx.org docs

### Tertiary (LOW confidence)
- None — all findings verified against source code or official tooling

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — images confirmed on Docker Hub; project config files read directly
- Architecture: HIGH — patterns derived from direct source code inspection, no ambiguity
- Pitfalls: HIGH — CORS gap and VITE_API_URL gap confirmed by reading actual source files

**Research date:** 2026-04-04
**Valid until:** 2026-05-04 (Docker image tags are stable; base image digests may update but tags won't change behavior)
