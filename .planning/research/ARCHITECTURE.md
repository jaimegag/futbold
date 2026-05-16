# Architecture Research — v2.5 Cloud Run Integration

**Project:** Futbold v2.5
**Focus:** How Cloud Run components integrate with the existing Spring Boot + React stack
**Researched:** 2026-05-16
**Confidence:** HIGH (Cloud SQL connector, Cloud Run secrets/env, Nginx PORT, Workload Identity — all well-documented GCP patterns)

---

## New Components

| Component | Type | Purpose |
|-----------|------|---------|
| Artifact Registry (1 repo, 2 image paths) | GCP managed | Stores backend and frontend Docker images (`futbold/backend`, `futbold/frontend`) |
| Cloud SQL instance (Postgres 16) | GCP managed | Production database; replaces Railway Postgres plugin |
| Cloud SQL database + user | Cloud SQL object | Database `futbold`, user `futbold` with password |
| Secret Manager secrets (9 secrets) | GCP managed | All env var values stored as versioned secrets |
| Cloud Run service: backend | GCP managed | Runs Spring Boot container; receives HTTPS traffic on custom domain |
| Cloud Run service: frontend | GCP managed | Runs Nginx container; receives HTTPS traffic on custom domain |
| Workload Identity pool + provider | GCP IAM | Allows GitHub Actions to authenticate to GCP without a stored service account key |
| Service account (deploy SA) | GCP IAM | Identity used by GitHub Actions via Workload Identity |
| Service account (runtime SA) | GCP IAM | Identity the Cloud Run services run as; bound to Cloud SQL Client + Secret Manager Accessor |
| Cloud Run domain mappings | GCP managed | Custom domains (same topology as Railway: `api.*` + root domain) |

---

## Modified Components

| Component | Change | Reason |
|-----------|--------|--------|
| `backend/pom.xml` | Add `postgres-socket-factory` dependency | Cloud SQL connector JAR required for socket-based JDBC connection |
| `.github/workflows/` | Add new `deploy-gcp.yml` (workflow_dispatch only) | Keep Railway and GCP deploys fully independent |
| Secret Manager `DATABASE_JDBC_URL` value | Cloud SQL connector JDBC URL format | URL format differs from Railway's plain JDBC URL; same env var name, different value |

**What is NOT modified:** `application-prod.yml`, `application.yml`, `SecurityConfig`, CORS config, session cookie settings, `docker-compose.yml`, existing Railway workflow, frontend Dockerfile, Nginx config.

---

## Cloud SQL Integration

**Approach: Cloud SQL Java Connector (socket factory) — no Auth Proxy sidecar**

The connector handles TLS and IAM authentication transparently in-process. Cloud Run's single-container model makes the Auth Proxy sidecar impractical (requires multi-container 2nd gen setup).

**Maven dependency to add to `backend/pom.xml`:**
```xml
<dependency>
  <groupId>com.google.cloud.sql</groupId>
  <artifactId>postgres-socket-factory</artifactId>
  <version>1.21.0</version>  <!-- verify latest at mvnrepository.com -->
</dependency>
```

**JDBC URL format (stored as `DATABASE_JDBC_URL` secret in Secret Manager):**
```
jdbc:postgresql:///futbold?cloudSqlInstance=PROJECT_ID:REGION:INSTANCE_NAME&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=DBPASS
```

- Three slashes (`///`) — no hostname; connector supplies the socket path
- `spring.datasource.url: ${DATABASE_JDBC_URL}` in `application-prod.yml` requires **no change** — only the value differs
- HikariCP settings unchanged; cap `maximum-pool-size: 5` to stay within Cloud SQL connection limits

**Runtime SA needs:** `roles/cloudsql.client` on the Cloud SQL instance.

---

## Spring Profile

**Use `application-prod.yml` as-is. No new `application-gcp.yml` profile needed.**

All settings are correct for Cloud Run without modification:
- `server.forward-headers-strategy: native` — Cloud Run also uses a reverse proxy that sets `X-Forwarded-Proto`
- `server.servlet.session.cookie.same-site: none` + `secure: true` — same cross-origin situation as Railway
- `spring.datasource.url: ${DATABASE_JDBC_URL}` — Cloud Run mounts Secret Manager secret as this env var
- `app.allowed-origin: ${ALLOWED_ORIGIN}` — set to the frontend Cloud Run custom domain

Set `SPRING_PROFILES_ACTIVE=prod` on the backend Cloud Run service at deploy time.

---

## Nginx Config for Cloud Run

**No changes needed.** Pass `--port=80` to `gcloud run deploy` for the frontend service. Cloud Run routes external HTTPS to container port 80. The existing `nginx.conf` with `listen 80;` works without modification.

Alternative (if `--port` flag is unavailable in a future Cloud Run version): Use `nginx.conf.template` with `envsubst` on `${PORT}` via the official nginx:alpine template mechanism. Not needed for v2.5.

---

## Frontend-to-Backend API Calls

**Approach: build-time `VITE_API_URL` (same as Railway) — no Nginx proxy block needed.**

Pass the backend Cloud Run custom domain as a Docker `--build-arg` when building the frontend image in `deploy-gcp.yml`. The React bundle calls the backend domain directly. The existing `SameSite=None; Secure` session cookie handles cross-origin auth.

```yaml
# In deploy-gcp.yml build step:
docker build \
  --build-arg VITE_API_URL=https://api.yourdomain.com \
  --build-arg VITE_TEAM_NAME=${{ secrets.VITE_TEAM_NAME }} \
  --build-arg VITE_TEAM_LOGO_URL=${{ secrets.VITE_TEAM_LOGO_URL }} \
  -t REGION-docker.pkg.dev/PROJECT_ID/futbold/frontend:${{ github.sha }} \
  ./frontend
```

These are build-time values stored in GitHub Actions secrets (not Secret Manager) — they're embedded in the public JS bundle, not sensitive.

---

## Flyway on Cloud Run

**No changes needed.** Flyway runs on Spring Boot startup as-is.

- On first deploy: Spring Boot connects to Cloud SQL via connector → Flyway runs V1–V11 (or V12) → app starts serving traffic
- Concurrent startup safety: Flyway uses Postgres advisory locks — if two instances start simultaneously, one runs migrations, the other waits safely
- V12 and future migrations follow the same pattern as all prior ones (new tables/columns, no long-running table rewrites)

---

## Data Flow

Topology is identical to Railway — same two-service model, same cross-origin session auth, same build-time frontend configuration.

```
Browser
  │ HTTPS
  ▼
Cloud Run: frontend (Nginx, --port=80)
  └─ serves static React bundle (VITE_API_URL baked in at build time)

Browser JS
  │ HTTPS (credentials: include for JSESSIONID)
  ▼
Cloud Run: backend (Spring Boot, SPRING_PROFILES_ACTIVE=prod)
  │ Cloud SQL connector socket (socketFactory in JDBC URL)
  ▼
Cloud SQL: Postgres 16 (futbold database)

Secrets: Secret Manager → mounted as env vars on Cloud Run backend
Images: Artifact Registry → pulled by Cloud Run on deploy
GitHub Actions auth: Workload Identity Federation (no stored GCP keys)
ALLOWED_ORIGIN: includes both Cloud Run backend URL and custom domain
```

---

## Build Order for Phases

| Step | Work | Depends On |
|------|------|------------|
| 1 | GCP bootstrap: enable APIs, create both SAs, configure WIF, create Artifact Registry repo | GCP project exists |
| 2 | Cloud SQL: create Postgres 16 instance + database + user | Step 1 (SA needs Cloud SQL Client role) |
| 3 | Secret Manager: populate all 9 backend secrets | Step 2 (JDBC URL needs instance connection name) |
| 4 | Add `postgres-socket-factory` to `backend/pom.xml` | Step 2 (need instance name to test locally) |
| 5 | Deploy backend Cloud Run service (manually via gcloud) | Steps 3, 4 — verify Flyway + app starts |
| 6 | Deploy frontend Cloud Run service (manually via gcloud, --port=80) | Step 5 — need backend URL for VITE_API_URL build arg |
| 7 | Map custom domains to both services | Steps 5, 6 — requires live services |
| 8 | Build `deploy-gcp.yml` GitHub Actions workflow | Steps 1–7 — workflow ties everything together |

---

## Key Architecture Decisions

1. **Only one new Maven dependency** — `postgres-socket-factory` is the sole Spring Boot code change
2. **Same env var names, different values** — `DATABASE_JDBC_URL` is the only Railway-vs-GCP difference; `application-prod.yml` unchanged
3. **No new Spring profile** — `prod` profile works on both Railway and Cloud Run
4. **Frontend build-time VITE_API_URL** — same pattern as Railway; no Nginx proxy needed
5. **Both Railway and Cloud Run can coexist** — same env var names, independent deployment workflows
6. **`--port=80` approach** — avoids any Nginx config change and keeps the existing `nginx.conf` working on both Railway and Cloud Run
7. **ALLOWED_ORIGIN bootstrap sequence** — deploy backend first with a placeholder origin, get frontend URL, update secret, redeploy backend (comma-separated already supported)

---

## Confidence Assessment

| Area | Level | Basis |
|------|-------|-------|
| Cloud SQL connector + JDBC URL format | HIGH | Canonical GCP pattern; documented for Cloud Run |
| Secret Manager env var mounting | HIGH | Standard `--set-secrets` Cloud Run feature |
| Nginx `--port=80` approach | HIGH | Cloud Run `--port` flag is documented and stable |
| Workload Identity Federation for GitHub Actions | HIGH | `google-github-actions/auth` official pattern |
| Flyway concurrent startup safety | HIGH | Postgres advisory locks are documented Flyway behavior |
| `application-prod.yml` reuse (no new profile) | HIGH | All env var names are identical; only values differ |
| `forward-headers-strategy: native` on Cloud Run | HIGH | Cloud Run reverse proxy sets `X-Forwarded-Proto`; same as Railway |
| Frontend build-time `VITE_API_URL` | HIGH | Same pattern as Railway; no architectural change |
