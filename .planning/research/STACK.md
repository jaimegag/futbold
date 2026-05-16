# Stack Research — v2.5 Cloud Run Deployment

**Project:** Futbold v2.5
**Scope:** NEW additions/changes only. Existing stack (Spring Boot 3, React 19, Vite, Postgres 16, Cloudflare R2, Railway CI/CD) is validated and unchanged unless explicitly noted.
**Researched:** 2026-05-16
**Confidence:** HIGH for GCP services/APIs; HIGH for Cloud SQL connector recommendation; MEDIUM for exact library versions (verify at bootstrap time)

---

## 1. GCP Services / APIs to Enable

| API / Service | Why Needed |
|---|---|
| `run.googleapis.com` | Cloud Run itself |
| `artifactregistry.googleapis.com` | Docker image repository (Container Registry is deprecated) |
| `sqladmin.googleapis.com` | Cloud SQL instance management |
| `secretmanager.googleapis.com` | Store and mount secrets into Cloud Run services |
| `iam.googleapis.com` | Service accounts and IAM bindings |
| `iamcredentials.googleapis.com` | Workload Identity Federation — token exchange for GitHub Actions |
| `cloudresourcemanager.googleapis.com` | IAM policy management on the project |

```bash
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  cloudresourcemanager.googleapis.com
```

NOT needed: Cloud Build, Compute Engine, GKE, Global Load Balancer (Cloud Run has built-in HTTPS termination).

---

## 2. Cloud SQL for Postgres 16

- **Version:** Cloud SQL for PostgreSQL 16 — matches Railway instance; no schema changes
- **Tier:** `db-f1-micro` (shared-core, ~25 connections) or `db-g1-small` ($25/mo, more connections) — verify `SHOW max_connections` after provisioning
- **Region:** same region as Cloud Run services (eliminates cross-region latency and egress cost)
- **Backups:** enable automated daily backups (default)
- **Connectivity:** Public IP + Cloud SQL connector (IAM-authenticated TLS tunnel) — no VPC peering needed
- **Connection name format:** `PROJECT_ID:REGION:INSTANCE_NAME`

---

## 3. Cloud SQL JDBC Connector (Recommended over Auth Proxy)

**Use the `postgres-socket-factory` Maven library, not the Auth Proxy sidecar.**

Cloud Run's single-container model makes the Auth Proxy sidecar impractical — it requires multi-container (2nd gen) setup. The connector library achieves the same IAM-authenticated TLS tunnel in-process with one Maven dependency.

| Criterion | JDBC Connector | Auth Proxy |
|---|---|---|
| Deployment model | Library in JVM — zero extra containers | Sidecar binary — requires multi-container config |
| Cloud Run support | Native — single-container service | Requires 2nd gen + multi-container |
| Dockerfile change | None — JAR is in the fat jar | Add sidecar binary, modify CMD |
| **Recommendation** | **USE THIS** | Avoid for Cloud Run |

**Maven dependency:**
```xml
<dependency>
  <groupId>com.google.cloud.sql</groupId>
  <artifactId>postgres-socket-factory</artifactId>
  <version>1.21.0</version>  <!-- verify latest at mvnrepository.com -->
</dependency>
```

**JDBC URL format (stored in Secret Manager as `DATABASE_JDBC_URL`):**
```
jdbc:postgresql:///DATABASE_NAME?cloudSqlInstance=PROJECT_ID:REGION:INSTANCE_NAME&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=DB_USER&password=DB_PASSWORD
```

- Three slashes (`///`) — no host/port; connector resolves the socket
- `spring.datasource.url: ${DATABASE_JDBC_URL}` in `application-prod.yml` **requires no change** — only the value changes
- HikariCP settings carry over unchanged; cap `maximum-pool-size: 5` per instance

---

## 4. Artifact Registry

Use Artifact Registry, not Container Registry (`gcr.io` is deprecated).

```bash
gcloud artifacts repositories create futbold \
  --repository-format=docker \
  --location=REGION
```

**Image naming:**
```
REGION-docker.pkg.dev/PROJECT_ID/futbold/backend:GIT_SHA
REGION-docker.pkg.dev/PROJECT_ID/futbold/frontend:GIT_SHA
```

Tag with `${{ github.sha }}` for immutable tags plus `:latest` for convenience.

---

## 5. IAM Setup

### Runtime Service Account (Cloud Run services)
```bash
gcloud iam service-accounts create futbold-cloudrun \
  --display-name="Futbold Cloud Run Runtime SA"
```
Roles: `roles/cloudsql.client`, `roles/secretmanager.secretAccessor`

### Deployer Service Account (GitHub Actions)
```bash
gcloud iam service-accounts create futbold-github-actions \
  --display-name="Futbold GitHub Actions Deployer"
```
Roles: `roles/run.admin`, `roles/artifactregistry.writer`, `roles/iam.serviceAccountUser`

### Workload Identity Federation (GitHub Actions → GCP, keyless)

1. Create WIF pool and OIDC provider scoped to the repository
2. Bind deployer SA to the pool
3. Use `google-github-actions/auth@v2` in workflows

```yaml
permissions:
  id-token: write
  contents: read

- uses: google-github-actions/auth@v2
  with:
    workload_identity_provider: projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github-provider
    service_account: futbold-github-actions@PROJECT_ID.iam.gserviceaccount.com
```

**GitHub Actions action versions:**
| Action | Version |
|---|---|
| `google-github-actions/auth` | v2 |
| `docker/login-action` | v3 |
| `docker/build-push-action` | v6 |
| `google-github-actions/deploy-cloudrun` | v2 |

---

## 6. Secrets Management (Google Secret Manager)

**Strategy:** Cloud Run native `--set-secrets` injection. Secrets mounted as env vars at service startup — zero application code change.

**Backend secrets to create:**

| Secret Name | Value |
|---|---|
| `DATABASE_JDBC_URL` | Full JDBC URL with connector params |
| `ALLOWED_ORIGIN` | Comma-separated frontend origins |
| `MANAGER_USERNAME` | Manager login username |
| `MANAGER_PASSWORD` | Manager login password |
| `R2_ACCOUNT_ID` | Cloudflare R2 credentials |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 credentials |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 credentials |
| `R2_BUCKET_NAME` | Cloudflare R2 credentials |
| `R2_PUBLIC_URL` | Cloudflare R2 credentials |

**Frontend:** No Secret Manager secrets — `VITE_*` vars are baked in at build time via Docker `--build-arg`.

---

## 7. Dockerfile Changes

**Backend Dockerfile: no structural changes.** Connector is a Maven dependency in the fat JAR.

**Frontend Dockerfile: no changes.** Already accepts `VITE_*` as build args.

**Nginx port:** Pass `--port=80` to `gcloud run deploy` for the frontend service — Cloud Run routes to port 80. Zero change to `nginx.conf`. This is the simplest approach; no envsubst templating needed.

---

## 8. Spring Boot Config Changes

**`application-prod.yml`: no changes.** All secrets are injected as env vars by Cloud Run. The `${ENV_VAR}` pattern works identically.

- `server.forward-headers-strategy: native` — already correct for Cloud Run (GCP reverse proxy also sends `X-Forwarded-Proto: https`)
- `SameSite=None; Secure` — already correct for Cloud Run cross-origin setup
- HikariCP `maximum-pool-size: 5`, `minimum-idle: 0` — add explicit cap to handle Cloud Run horizontal scaling

---

## 9. Custom Domain Mapping

Domain ownership verification in Google Search Console required once per domain.

```bash
gcloud run domain-mappings create \
  --service futbold-backend \
  --domain api.yourdomain.com \
  --region REGION
```

GCP provides DNS records (CNAME); TLS cert is provisioned automatically after DNS propagation.

**Topology:** `api.yourdomain.com` → backend, `yourdomain.com` → frontend — mirrors Railway.

---

## 10. What NOT to Add

| Temptation | Why to Avoid |
|---|---|
| Cloud Build | GitHub Actions already builds; two CI systems = double maintenance |
| Private IP / VPC peering for Cloud SQL | JDBC connector provides IAM-authenticated TLS over public IP; VPC not needed |
| Cloud Load Balancer + NEG | Cloud Run has built-in HTTPS ingress; LB only needed for multi-region WAF |
| Cloud CDN | Static SPA served by Nginx in Cloud Run is fine |
| GKE / Kubernetes | Cloud Run is simpler and sufficient |
| Secret Manager SDK in application code | `--set-secrets` keeps secrets transparent to the app |
| Firebase Hosting for frontend | Splits auth domains; more complexity, no benefit |
| Cloud Armor WAF | Not needed for a private single-team app |

---

## Verify at Bootstrap Time

1. `postgres-socket-factory` latest version — [mvnrepository.com](https://mvnrepository.com/artifact/com.google.cloud.sql/postgres-socket-factory)
2. Cloud SQL `max_connections` — `SHOW max_connections` after instance creation
3. WIF `attribute-mapping` attribute names — current `github-actions/auth` README
4. `google-github-actions/auth` current major version
5. `ALLOWED_ORIGIN` bootstrap sequence: deploy backend first with placeholder, get frontend URL, update secret, redeploy backend
