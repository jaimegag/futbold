# Features Research — v2.5 Cloud Run Deployment

**Project:** Futbold v2.5
**Focus:** Cloud Run deployment features, capabilities, and classification
**Researched:** 2026-05-16
**Confidence:** HIGH — core Cloud Run mechanics are stable, well-documented GCP platform

---

## Table Stakes

All 6 GCR requirements are table stakes — none is optional for a functional deployment.

| Feature | Complexity | Notes |
|---------|------------|-------|
| GCP project + APIs enabled | Low | Cloud Run, Cloud SQL Admin, Artifact Registry, Secret Manager, IAM |
| Artifact Registry for Docker images | Low | GCP-native image registry; Docker Hub is not the right path |
| Cloud SQL Postgres 16 instance | Medium | Must match Railway schema; Flyway runs on first backend startup |
| Cloud SQL Java Connector from backend | Medium | Maven dependency + JDBC URL format change; replaces plain TCP socket |
| Backend Cloud Run service | Medium | Service account needs Cloud SQL Client + Secret Manager Accessor roles |
| Frontend Cloud Run service (Nginx) | Low | Stateless; simplest Cloud Run service |
| All secrets in Secret Manager | Medium | `--set-secrets` in gcloud deploy maps secret names to env vars |
| Custom domains on both services | Medium | Backend: `api.*`, frontend: `www.*` or apex — mirrors Railway topology |
| workflow_dispatch GitHub Actions workflow | Medium | Separate from Railway workflow; WIF auth; build-push-deploy two services |
| Workload Identity Federation | Medium | One-time GCP bootstrap; eliminates stored key files |

---

## Differentiators (Nice-to-Have, Not Blocking for v2.5)

| Feature | Value | Effort |
|---------|-------|--------|
| `min-instances: 1` on backend | Eliminates 8–20s Spring Boot cold starts | Trivial (config flag) — **strongly recommended** |
| CPU always-allocated on backend | Better p99 latency; JVM GC runs without throttling | Trivial (config flag) — pair with min-instances |
| `/actuator/health` liveness probe | Prevents traffic to warming instances | Low — Spring Boot Actuator already present |
| Structured JSON logging (Logback) | Makes Cloud Logging filtering practical | Low — Logback JSON encoder config |
| Cloud Monitoring uptime check | Alerts if service goes fully down | Low — manual setup in GCP console |

---

## Anti-Features / Deferred

| Anti-Feature | Why Avoid |
|--------------|-----------|
| Cloud CDN / Global Load Balancer | Massive infra complexity; overkill for single-manager app |
| VPC peering for Cloud SQL | Private IP setup is complex; Cloud SQL connector (public IP + IAM) is sufficient |
| GraalVM native image | Solves cold starts but build complexity is high; min-instances=1 is simpler |
| Multi-region deployment | Not needed for this scale |
| Migrating photos from R2 to Cloud Storage | R2 is working and decoupled from hosting; explicitly out of scope for v2.5 |
| Cloud Armor WAF | Enterprise feature; private team app doesn't need it |
| YAML service manifests | gcloud CLI commands are sufficient for two services |

---

## Cold Start Notes

- **Spring Boot full stack** (JPA + Security + Flyway + HikariCP): **8–20 seconds** cold start on Cloud Run
- **Nginx**: under 1 second — cold start is not a concern for the frontend
- **Recommended fix:** `min-instances: 1` + CPU always-allocated on backend service
- With `min-instances: 1`, the Cloud Run backend behaves like Railway — always warm
- **Not recommended for v2.5:** GraalVM native (high build complexity) or JVM startup flags (marginal gain)

---

## Connection Pooling

- Use **Cloud SQL Java Connector library** (`postgres-socket-factory` Maven artifact), not cloud-sql-proxy sidecar
- JDBC URL format: `jdbc:postgresql:///dbname?cloudSqlInstance=project:region:instance&socketFactory=com.google.cloud.sql.postgres.SocketFactory`
- HikariCP: `maximum-pool-size: 5`, `minimum-idle: 0` (preserves existing tuning pattern)
- Cloud SQL free/micro tier: 25–100 total connections; pool of 5/instance gives safe headroom for 2–5 scaled instances

---

## Custom Domain Mapping

- **Use Cloud Run regional custom domains** (not legacy domain mappings, not full Global LB + NEG)
- For Cloudflare DNS: CNAME records must be **DNS-only (grey cloud)** — proxied records block Cloud Run TLS provisioning
- Certificate provisioning is automatic after DNS resolves; allow 15–30 minutes
- Add both Cloud Run backend URL and custom domain to `app.allowed-origin` (comma-separated, already supported)

---

## GitHub Actions Workflow Structure

```yaml
# deploy-gcp.yml
on:
  workflow_dispatch:

jobs:
  build-and-push:
    steps:
      - google-github-actions/auth@v2      # Workload Identity Federation
      - docker/login-action                # Artifact Registry
      - Build backend image                # no build args — secrets are runtime
      - Build frontend image               # --build-arg VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL
      - Push both images to Artifact Registry

  deploy:
    needs: build-and-push
    steps:
      - google-github-actions/auth@v2
      - gcloud run deploy backend-service \
          --set-secrets DATABASE_JDBC_URL=...,MANAGER_USERNAME=...,... \
          --min-instances 1 \
          --region us-central1
      - gcloud run deploy frontend-service \
          --region us-central1
```

**Key note:** `VITE_*` env vars are baked at Docker build time (build args), NOT runtime env vars. They cannot come from Secret Manager.

---

## Monitoring

**Built-in (zero setup):** Request logs, container logs (stdout/stderr), request count/latency metrics, error reporting, revision history with rollback capability.

**Needs setup for v2.5:** Nothing mandatory. Nice-to-have: uptime check alert in Cloud Monitoring console.

**Defer:** Distributed tracing, log-based metrics, custom dashboards.

---

## Open Questions

- **Cloud SQL tier:** `db-f1-micro` (25-connection limit, free) vs `db-g1-small` ($25/mo, more connections) — verify against pool requirements
- **Cloud Run region:** Should match Cloud SQL region for low-latency connection
- **Cloudflare DNS + Cloud Run TLS:** Grey-cloud DNS-only required; verify during implementation
- **Session cookie on Cloud Run:** `SameSite=None; Secure` pattern should transfer unchanged (same cross-origin reason as Railway)
