# Phase 37: Cloud Run Deployment - Context

**Gathered:** 2026-05-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Deploy the full Futbold stack to Cloud Run: Spring Boot backend connected to Cloud SQL via the Cloud SQL JDBC Connector with all 9 secrets injected from Secret Manager, and React/Nginx frontend serving the SPA from its Cloud Run URL. Phase 37 ends when the backend health-checks pass at its `*.run.app` URL and Flyway V1–V11 migrations have run on the fresh Cloud SQL database. Full end-to-end browser verification (frontend → backend via custom domains) is Phase 38.

</domain>

<decisions>
## Implementation Decisions

### min-instances
- **D-01:** `min-instances: 0` for BOTH Cloud Run services (Phase 36 D-06 confirmed). Scale to zero; cold starts accepted. Phase 37 success criterion SC-4 ("min-instances 1") is overridden by user decision — do NOT use `--min-instances 1`.

### Service URLs / Secrets
- **D-02:** Custom domains are already decided (Phase 36 D-07/D-08). Use them for all secret values from the start:
  - `VITE_API_URL` build arg = `https://api.riverbendfc.futbold.example-project-000000.co`
  - `ALLOWED_ORIGIN` secret = `https://riverbendfc.futbold.example-project-000000.co`
  - No chicken-and-egg: custom domain URLs are fixed, not derived from `*.run.app` URLs.
- **D-03:** The 9 Secret Manager secrets use SCREAMING_SNAKE_CASE names matching env var names exactly (DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL). This simplifies `--set-secrets` mapping: each secret mounts directly as its env var with no translation.
- **D-04:** Secret values sourced from `.env.local` (contains the 7 Railway production values). The 2 GCP-specific values are new: DATABASE_JDBC_URL in Cloud SQL Connector format (triple-slash), ALLOWED_ORIGIN as the frontend custom domain.

### Deployment Vehicle
- **D-05:** Deliver as **both**: a shell script `scripts/deploy-cloudrun.sh` checked into the repo AND explicit task steps in PLAN.md (same pattern as Phase 36's `bootstrap-gcp.sh`). The script handles: image build + push for both services and `gcloud run deploy` for both services. PLAN.md tasks add manual checkpoints (capture backend `*.run.app` URL after deploy, verify Flyway output in Cloud Run logs).
- **D-06:** `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` values come from `frontend/.env.local` (or the root `.env` — both contain identical values). Pass as `--build-arg` in the frontend Docker build step.

### Nginx Port (Frontend)
- **D-07:** Update `frontend/nginx.conf` → `frontend/nginx.conf.template` with `listen ${PORT};` replacing the hardcoded `listen 80;`. Update `frontend/Dockerfile` CMD to use `envsubst '$PORT' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'`. Cloud Run sends traffic to `$PORT` (default 8080); this pattern handles the mismatch without changing the deploy command.

### Phase 37 Verification Scope
- **D-08:** Phase 37 verification covers: (a) backend `*.run.app` URL responds (health check / curl), (b) Cloud Run logs confirm Flyway V1–V11 ran on fresh Cloud SQL database, (c) all 9 secrets are mounted and visible in Cloud Run service configuration, (d) frontend SPA loads at its `*.run.app` URL. Full frontend → backend e2e testing via custom domains is deferred to Phase 38.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` §GCR-02, §GCR-03, §GCR-04 — Acceptance criteria for Phase 37 (backend Cloud Run + Cloud SQL, frontend Cloud Run, Secret Manager)

### Phase 36 Context (carries forward)
- `.planning/phases/36-gcp-bootstrap/36-CONTEXT.md` — All infrastructure decisions: region (us-central1), Cloud SQL instance name/db/user/tier, Artifact Registry paths, service account names, domain names. MUST read before planning.

### Research (read before planning — contains exact gcloud commands and pitfalls)
- `.planning/research/PITFALLS.md` — Critical failure modes: wrong JDBC URL format, missing `--set-cloudsql-instances`, runtime SA missing cloudsql.client role, database not created before first deploy, pool × instance count exceeds max_connections. All directly relevant to Phase 37.
- `.planning/research/ARCHITECTURE.md` — Cloud SQL connector approach (socket factory vs Auth Proxy), JDBC URL format, what is/isn't modified.
- `.planning/research/STACK.md` — GCP services, Cloud SQL connector library, `postgres-socket-factory` version reference.
- `.planning/research/SUMMARY.md` — Executive summary with critical pitfalls section.

### Existing CI/CD (do NOT modify in this phase)
- `.github/workflows/ci.yml` — Existing Railway CI/CD workflow; Phase 37 must not touch this file.

### Frontend Files Being Modified
- `frontend/nginx.conf` → will become `frontend/nginx.conf.template` (D-07)
- `frontend/Dockerfile` — CMD line updated for envsubst pattern (D-07)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/main/resources/application-prod.yml` — Already reads all 9 secrets from env vars (`${DATABASE_JDBC_URL}`, `${ALLOWED_ORIGIN}`, `${R2_*}`, `${MANAGER_*}`). No changes needed — Secret Manager secrets mount as the same env var names.
- `backend/pom.xml` — `postgres-socket-factory` dependency already added in Phase 36. No further pom.xml changes.
- `backend/Dockerfile` — Multi-stage build (maven:3 + eclipse-temurin:21-jre-alpine). No changes needed for Cloud Run; already EXPOSE 8080.
- `frontend/Dockerfile` — Multi-stage build (node:24-alpine + nginx:alpine). CMD line needs updating for envsubst (D-07). `ARG VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` already present.
- `scripts/bootstrap-gcp.sh` — Reference this for script style, error handling, and section structure when writing `scripts/deploy-cloudrun.sh`.
- `.planning/phases/36-gcp-bootstrap/36-01-PLAN.md` — Reference for Phase 36 script+task pattern to replicate.

### Established Patterns
- `application-prod.yml` reads all config from env vars — Cloud Run env var injection (via `--set-secrets` + `--set-env-vars`) is a drop-in replacement for Railway's env var model.
- `server.forward-headers-strategy=native` already set — Cloud Run's reverse proxy is handled correctly.
- Session cookie: `same-site: none` + `secure: true` already set — works unchanged on Cloud Run HTTPS.
- Phase 36 "script + PLAN.md task steps" pattern — replicate for Phase 37 deploy script.

### Integration Points
- `gcloud run deploy futbold-backend --set-cloudsql-instances example-project-000000:us-central1:futbold-db` — **mandatory** flag; without it the Cloud SQL socket directory is never created (PITFALLS.md Pitfall 2).
- `--service-account futbold-runtime@example-project-000000.iam.gserviceaccount.com` — runtime SA with Cloud SQL Client + Secret Manager Accessor roles (provisioned in Phase 36).
- `--set-secrets` flag mounts all 9 Secret Manager secrets as env vars into the backend Cloud Run service.
- Frontend service only needs `--port 80` removed (now handled by nginx.conf.template + `$PORT`); no `--set-cloudsql-instances` or `--set-secrets` needed for frontend.

</code_context>

<specifics>
## Specific Ideas

- The deploy script should capture the backend Cloud Run URL after deploy and print it clearly — the planner/executor needs it to update ALLOWED_ORIGIN if it ever changes (not needed now, but useful for Phase 38 verification).
- Cloud Run logs are the primary way to verify Flyway ran — `gcloud run services logs read futbold-backend --limit 50` after first deploy.
- `min-instances: 0` was chosen consciously for a personal team tool with occasional use. The Phase 38 deferred note about upgrading to `min-instances: 1` if cold starts become annoying is still valid.
- `.env.local` and root `.env` both contain identical team branding (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) — source from either; not sensitive.

</specifics>

<deferred>
## Deferred Ideas

- `min-instances: 1` on backend (~$7-10/month) — still on the table if cold starts become annoying post-launch; revisit after Cloud Run is running.
- Full end-to-end browser test (frontend custom domain → backend custom domain) — Phase 38.
- Cloud Run custom domain mappings for `riverbendfc.futbold.example-project-000000.co` and `api.riverbendfc.futbold.example-project-000000.co` — Phase 38.
- `workflow_dispatch` GitHub Actions CI/CD for Cloud Run rebuilds — Phase 38.

### Reviewed Todos (not folded)
- `trading-card-conditional-queries.md`, `trading-card-isfetching-guard.md`, `trading-card-token-query-key.md` — All Phase 35 trading card bug fixes; resolved in v2.4 UAT. Not relevant to Phase 37 Cloud Run deployment.

</deferred>

---

*Phase: 37-Cloud Run Deployment*
*Context gathered: 2026-05-21*
