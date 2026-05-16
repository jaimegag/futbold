# Pitfalls Research — v2.5 Cloud Run Deployment

**Project:** Futbold v2.5
**Based on:** Direct analysis of actual project config files + GCP Cloud Run deployment patterns
**Researched:** 2026-05-16
**Confidence:** MEDIUM-HIGH (verified against actual `application-prod.yml`, `nginx.conf`, Dockerfiles, `ci.yml`)

---

## Cloud SQL Connectivity

### Pitfall 1: Wrong JDBC URL Format for Cloud SQL Connector

The existing `DATABASE_JDBC_URL` on Railway is `jdbc:postgresql://HOST:5432/DB` — standard TCP. That format does NOT work with the Cloud SQL Connector. Using it causes "No such file" errors at startup.

**Correct Cloud SQL Connector format:**
```
jdbc:postgresql:///DATABASE_NAME?cloudSqlInstance=PROJECT:REGION:INSTANCE&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=USER&password=PASS
```
- Triple-slash `///` — no host; connector supplies the socket path
- `cloudSqlInstance` = connection name from Cloud Console (`project:region:instance`)
- `spring.datasource.url: ${DATABASE_JDBC_URL}` in `application-prod.yml` requires **no change** — only the value changes

**Prevention:** Update `DATABASE_JDBC_URL` in Secret Manager to Connector format. Verify library README at `https://github.com/GoogleCloudPlatform/cloud-sql-jdbc-socket-factory` before implementing.

**Phase:** GCR-02

---

### Pitfall 2: `--set-cloudsql-instances` Missing from Deploy Command

Even with the correct JDBC URL, the Cloud SQL Connector requires the Cloud Run service to declare the Cloud SQL instance. Without `--set-cloudsql-instances PROJECT:REGION:INSTANCE` in `gcloud run deploy`, the `/cloudsql/` socket directory is never created → connector throws "No such file or directory."

**Prevention:** Always include `--set-cloudsql-instances` in the deploy command. Verify in Cloud Run console: the service's "Cloud SQL connections" section should list the instance.

**Phase:** GCR-02

---

### Pitfall 3: Runtime Service Account Lacks `cloudsql.client` Role

The Cloud SQL Connector authenticates via the Cloud Run service account. If it lacks `roles/cloudsql.client`, the connector throws "UNAUTHENTICATED" at first connection — not at deploy time.

**Prevention:** Create a dedicated runtime SA; grant `roles/cloudsql.client` at the project level. Assign it to the Cloud Run service via `--service-account SA_EMAIL`. Keep deployer SA (GitHub Actions) separate.

**Phase:** GCR-01 (bootstrap)

---

### Pitfall 4: Database Not Created Before First Deploy

Cloud SQL instance creation does NOT create the application database. Flyway fails on first deploy with "FATAL: database 'futbold' does not exist" — looks like a connection error, not a Flyway error.

**Prevention:** Before first Cloud Run backend deploy, run:
```sql
CREATE DATABASE futbold;
CREATE USER futbold WITH PASSWORD '...';
GRANT ALL PRIVILEGES ON DATABASE futbold TO futbold;
```
Via: `gcloud sql connect INSTANCE_NAME --user=postgres`

This must be a prerequisite step in the GCR-02 phase plan.

**Phase:** GCR-02 (prerequisite)

---

## Connection Pooling

### Pitfall 5: Pool × Instance Count Exceeds Cloud SQL `max_connections`

Current config: `maximum-pool-size: 5`. Safe for one instance. Cloud Run can scale horizontally. With 5 connections × N instances, total can exceed Cloud SQL `max_connections` (25 on db-f1-micro, 100 on db-g1-small).

**Prevention:**
- Set `--max-instances 3` on backend Cloud Run service (single-manager app; no horizontal scale needed)
- Formula: `max_connections / max_instances ≥ pool_size + buffer`
- Keep `minimum-idle: 0` (existing — correct for Cloud Run)
- Keep `keepalive-time: 60000` — Cloud Run NAT can drop idle TCP connections

**Phase:** GCR-02

---

### Pitfall 6: `connection-timeout` Too Low for Cold Cloud SQL Connections

First Cloud SQL Connector connection takes 3–5 seconds. Current `connection-timeout: 20000` (20s) is fine. Do not reduce it.

**Phase:** GCR-02

---

## Cold Starts

### Pitfall 7: Spring Boot Cold Start = 15–20s at `min-instances=0`

Cloud Run default is `min-instances=0`. Spring Boot with JPA + Flyway + HikariCP takes 15–20s cold. For a single-manager daily-use app, the backend will almost always be cold when opened.

**Prevention:** Set `--min-instances 1` on backend. Cost: ~$7–12/month. Frontend (Nginx, <1s startup) can stay at `min-instances=0`.

Optional JVM tuning if min-instances is rejected: add `-XX:+TieredCompilation -XX:TieredStopAtLevel=1` to backend Dockerfile ENTRYPOINT (reduces startup ~30% at the cost of slightly lower throughput).

**Phase:** GCR-02

---

### Pitfall 8: OOM Kill at `--memory 256Mi`

Spring Boot with JPA + connection pool will OOM-kill during startup at 256MB.

**Prevention:** Set `--memory 512Mi` minimum for backend. Frontend (Nginx) can use `--memory 128Mi`.

**Phase:** GCR-02

---

### Pitfall 9: CPU Throttling Slows Flyway Migrations at Startup

Cloud Run throttles CPU when no requests are being processed. Flyway runs during startup (before first request) — CPU is throttled. On first deploy (running all 11 migrations) this can cause a very long startup time.

**Prevention:** Add `--cpu-boost` flag to `gcloud run deploy` — allocates full CPU during container startup.

**Phase:** GCR-02

---

## Secrets

### Pitfall 10: `VITE_*` Vars Cannot Come From Secret Manager

`VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` are baked into the JS bundle at `npm run build` time. Secret Manager secrets are only injected at container startup — too late for Vite.

**Prevention:** Pass as `--build-arg` in the GitHub Actions `docker build` step (stored as GitHub Actions secrets, not Secret Manager). Matches existing Railway workflow pattern.

**Phase:** GCR-03 and GCR-06

---

### Pitfall 11: Pin `DATABASE_JDBC_URL` to a Specific Secret Version

Using `DATABASE_JDBC_URL:latest` means new instances get the new value during secret rotation while old instances still use the old value — intermittent auth failures.

**Prevention:** Pin to a specific version: `DATABASE_JDBC_URL:1`. Update the pin during planned rotations. `latest` is acceptable for R2 credentials (rarely rotated).

**Phase:** GCR-04

---

### Pitfall 12: Grant `secretAccessor` at Project Level, Not Per-Secret

Per-secret IAM means adding a new secret later requires a new IAM grant — easy to miss for R2 secrets added after initial setup.

**Prevention:** Grant `roles/secretmanager.secretAccessor` at the **project level** for the Cloud Run runtime SA.

**Phase:** GCR-01 (bootstrap)

---

## Workload Identity Federation

### Pitfall 13: Wrong Attribute Condition — Use `attribute.repository`, Not `google.subject`

The `sub` claim for GitHub Actions includes the branch name. Matching `google.subject` directly requires knowing the exact branch. `attribute.repository` is simpler and correct.

**Correct:**
```
attribute.repository == "OWNER/REPO"
```

**Phase:** GCR-01 and GCR-06

---

### Pitfall 14: WIF Provider Path Requires Numeric Project Number

`workload_identity_provider` in `google-github-actions/auth@v2` must use numeric project number, not project ID string.

```
projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID
```

Get it: `gcloud projects describe PROJECT_ID --format='value(projectNumber)'`

**Phase:** GCR-01 and GCR-06

---

### Pitfall 15: Missing `id-token: write` Permission on Deploy Job

Without `id-token: write` at the job level, `google-github-actions/auth@v2` fails to issue the OIDC token.

```yaml
permissions:
  contents: read
  id-token: write
```

**Phase:** GCR-06

---

## CORS and Session Cookies

### Pitfall 16: `SameSite=None; Secure` Already Correct — Do NOT Change It

The existing `application-prod.yml` settings are correct for Cloud Run cross-origin deployments. Cloud Run backend and frontend are on different origins — same reason as Railway.

**If removed:** every API call returns 401. Do not touch `same-site: none`, `secure: true`, or `forward-headers-strategy: native`.

**Phase:** GCR-02 (verify only)

---

### Pitfall 17: `ALLOWED_ORIGIN` Must Point to the Cloud Run Frontend URL

Railway and Cloud Run are fully isolated environments — each backend only serves its own frontend. The Cloud Run backend's `ALLOWED_ORIGIN` secret is set independently of Railway's.

Before custom domains (testing): set the Cloud Run backend's `ALLOWED_ORIGIN` to the frontend Cloud Run URL (`https://frontend-xxxx-uc.a.run.app`). After custom domains: update to the Cloud Run frontend custom domain. `*.run.app` wildcard is NOT supported in CORS — exact origin URL required.

**Phase:** GCR-02, GCR-03, GCR-05

---

## Nginx on Cloud Run

### Pitfall 18: Nginx Hardcoded to Port 80 — Cloud Run Routes to `$PORT` (8080 default)

The current `nginx.conf` hardcodes `listen 80;`. Cloud Run's default PORT is 8080. Port mismatch → health check failure → "Container failed to start."

**Prevention (recommended — no Dockerfile change):** Pass `--port 80` to `gcloud run deploy` for the frontend service. Cloud Run routes to port 80, matching the existing nginx.conf. Zero change to any file.

**Phase:** GCR-03

---

### Pitfall 19: Do NOT Add Nginx `/api/*` Proxy Pass

Routing API calls through the frontend Nginx couples frontend and backend scaling, complicates routing, and is not how this app works on Railway.

**Prevention:** Keep existing architecture — browser makes cross-origin API calls directly to backend service.

---

### Pitfall 20: Do NOT Add `USER nonroot` to Frontend Dockerfile

Nginx master must run as root to write its PID file. A `USER nonroot` directive will cause startup failure.

**Phase:** GCR-03

---

## Flyway Migrations

### Pitfall 21: Do NOT Set `baseline-on-migrate: true`

On a fresh Cloud SQL database, `baseline-on-migrate: true` would skip all 11 migrations. The app starts but fails with "relation does not exist."

**Current config is correct:** `baseline-on-migrate: false`. Fresh Cloud SQL DB has no schema history table — Flyway correctly runs V1 through V11.

**Phase:** GCR-02

---

### Pitfall 22: V12 Reserved for Next Application Feature

Cloud Run deployment requires no schema changes. Do not create a V12 migration for deployment work. Reserve V12 for the next application-level feature (BUG fixes do not require schema changes).

---

## Custom Domains

### Pitfall 23: Domain Ownership Verification Blocks Domain Mapping

`gcloud run domain-mappings create` fails if the domain isn't verified in the GCP project via Google Search Console. DNS TXT verification can take up to 48 hours.

**Prevention:** Do domain ownership verification in GCR-01 (bootstrap), not GCR-05. Don't discover this blocker during the domain mapping phase.

**Phase:** GCR-01 (early verification)

---

### Pitfall 24: Cloud Run Domain Mapping Only Available in Specific Regions

Not all Cloud Run regions support `gcloud run domain-mappings`. Unavailable regions require a full Global LB + serverless NEG setup (significantly more complex).

**Prevention:** Deploy to `us-central1` — most mature Cloud Run region. Verify domain mapping support: `gcloud run domain-mappings list --region=us-central1`.

**Phase:** GCR-01

---

### Pitfall 25: DNS Cutover Creates Mixed-Origin Session Failures

During cutover from Railway to Cloud Run custom domains, some resolvers still point to Railway. Railway sessions are invalid on Cloud Run — intermittent 401s.

**Prevention:** Test Cloud Run fully on `*.run.app` URLs first. Log out before DNS cutover. Set low DNS TTL (300s) before switching. Coordinate since this is a single-user app.

**Phase:** GCR-05

---

## GitHub Actions Workflow

### Pitfall 26: Wrong Docker Build Context

The backend Dockerfile uses relative paths (`COPY pom.xml .`) that expect `backend/` as build context. Using `-f backend/Dockerfile .` with repo root as context causes "COPY failed: file not found."

**Correct:**
```yaml
docker build -t $IMAGE backend/
# NOT: docker build -f backend/Dockerfile -t $IMAGE .
```
Same for frontend: `docker build -t $IMAGE frontend/`

**Phase:** GCR-06

---

### Pitfall 27: Do NOT Add Cloud Run Steps to Existing `ci.yml`

The existing `ci.yml` triggers on every push to main. Adding Cloud Run deploy steps there would trigger unintended deploys before infrastructure is ready.

**Prevention:** Create a separate `deploy-cloudrun.yml` with `on: workflow_dispatch` only. Keep `ci.yml` unchanged.

**Phase:** GCR-06

---

## Phase-Specific Warning Summary

| Phase | Critical Pitfalls |
|-------|-------------------|
| GCR-01 (Bootstrap) | Use `us-central1`; verify domain mapping support; do domain ownership verification early; WIF numeric project number |
| GCR-02 (Backend) | Cloud SQL Connector JDBC URL format; `--set-cloudsql-instances`; create DB before deploy; `min-instances 1`; `--memory 512Mi`; `--cpu-boost`; `--max-instances 3` |
| GCR-03 (Frontend) | `--port 80` on deploy; `VITE_*` as build args not Secret Manager |
| GCR-04 (Secrets) | Pin `DATABASE_JDBC_URL` to version; project-level `secretAccessor` grant |
| GCR-05 (Domains) | Update `ALLOWED_ORIGIN`; test on `*.run.app` before DNS cutover |
| GCR-06 (CI/CD) | `id-token: write` permission; correct docker build context; separate workflow file |
