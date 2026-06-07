# Backend

Spring Boot 3 + Spring Data JPA + Flyway + PostgreSQL 16. This document covers production env vars (Railway and GCP Cloud Run) and the manual GCP setup procedure. For local development see the [root README](../README.md).

## Local Development

See the root README's [Configuration](../README.md#configuration) and [Run Locally → Option B](../README.md#run-locally) sections for the full local flow. The short version:

```bash
cd backend && mvn spring-boot:run
```

This uses `application-local.yml` which connects to Homebrew Postgres on `localhost:5432` (database `futbold`, user `futbold`, password `futbold`).

## Environment Variables

All backend env vars apply to both Railway and GCP Cloud Run unless otherwise noted.

| Variable | What it controls | Platform | Required | Where to set |
|----------|-----------------|----------|----------|--------------|
| `SPRING_PROFILES_ACTIVE` | Activates the `prod` Spring profile (`application-prod.yml`) | Both | Yes | Railway → backend Variables; GCR → `--set-env-vars` in `scripts/deploy-cloudrun.sh` (already set to `prod`) |
| `DATABASE_JDBC_URL` | JDBC connection string for the production Postgres | Both | Yes | Railway → backend Variables (e.g. `jdbc:postgresql://${PGHOST}:${PGPORT}/${PGDATABASE}?user=${PGUSER}&password=${PGPASSWORD}`); GCR → Secret Manager secret `DATABASE_JDBC_URL` (includes Cloud SQL Auth Proxy unix-socket path — pinned to version `:1` in deploy script) |
| `ALLOWED_ORIGIN` | CORS allowed origin for the frontend | Both | Yes | Railway → backend Variables (frontend custom domain, e.g. `https://riverbendfc.example.com`); GCR → Secret Manager secret `ALLOWED_ORIGIN` |
| `MANAGER_USERNAME` | Manager login username | Both | Yes | Railway → backend Variables; GCR → Secret Manager secret `MANAGER_USERNAME` |
| `MANAGER_PASSWORD` | Manager login password (stored as `{noop}`-prefixed plaintext — do NOT pre-bcrypt; see CLAUDE.md) | Both | Yes | Railway → backend Variables; GCR → Secret Manager secret `MANAGER_PASSWORD` |
| `APP_TEAM_NAME` | Team display name exposed by `/api/team` (defaults to `My Team` if unset) | Both | No | Railway → backend Variables; GCR → `--set-env-vars` or non-secret env var |
| `APP_TEAM_LOGO_URL` | Team logo URL exposed by `/api/team` (empty = no logo) | Both | No | Same as `APP_TEAM_NAME` |
| `R2_ACCOUNT_ID` | Cloudflare R2 account ID | Both | No | Railway → Variables; GCR → Secret Manager secret. See [docs/CLOUDFLARE-R2-SETUP.md](../docs/CLOUDFLARE-R2-SETUP.md) |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key | Both | No | Same as `R2_ACCOUNT_ID` |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key | Both | No | Same as `R2_ACCOUNT_ID` |
| `R2_BUCKET_NAME` | Cloudflare R2 bucket name | Both | No | Same as `R2_ACCOUNT_ID` |
| `R2_PUBLIC_URL` | Public base URL for R2-served photos | Both | No | Same as `R2_ACCOUNT_ID` |

**R2 fallback behavior:** When the `R2_*` vars are unset, the backend persists uploaded photos to the local volume at `app.upload.dir` (`uploads/photos`). Production deployments should set all five R2 vars to use durable object storage. Omit them only for local-only testing or single-instance deploys where restart survival is not required.

## Railway Setup

See **[docs/RAILWAY-SETUP.md](../docs/RAILWAY-SETUP.md)** for the full step-by-step runbook. It covers creating the Railway project and Postgres plugin, configuring all backend env vars listed above, setting up custom domains, and connecting GitHub Actions for CI/CD (automated deploy on push to `main`).

## GCP Cloud Run Setup

### One-Time Bootstrap

```bash
bash scripts/bootstrap-gcp.sh
```

What the script does:

- **Enables GCP APIs:** Cloud Run, Artifact Registry, Cloud SQL Admin, Secret Manager, IAM, IAM Credentials, Cloud Resource Manager
- **Creates service accounts:** `futbold-runtime` (runtime) and `futbold-deployer` (CI/CD GitHub Actions)
- **Grants runtime SA roles:** `roles/cloudsql.client`, `roles/secretmanager.secretAccessor`
- **Grants deployer SA roles:** `roles/artifactregistry.writer`, `roles/run.developer`, plus `serviceAccountTokenCreator` (self-impersonation for WIF token exchange) and `serviceAccountUser` on the runtime SA
- **Sets up Workload Identity Federation:** pool `github-pool` and OIDC provider `github-provider`, restricted to the `jaimegag/futbold` repository
- **Creates Artifact Registry** Docker repo `futbold` in `us-central1`
- **Creates Cloud SQL instance** `futbold-db` (Postgres 16, tier `db-f1-micro`, ENTERPRISE edition)

### Manual Post-Script Steps

1. **Verify domain ownership** in Google Search Console (the bootstrap script prints this reminder). DNS TXT record propagation can take up to 48 hours — start immediately after running the bootstrap.

2. **Create the Cloud SQL database and user** (the bootstrap script intentionally does not write credentials):
   ```bash
   gcloud sql connect futbold-db --user=postgres
   ```
   Then in the SQL prompt:
   ```sql
   CREATE DATABASE futbold;
   CREATE USER futbold WITH PASSWORD '<chosen-password>';
   GRANT ALL ON DATABASE futbold TO futbold;
   \connect futbold
   GRANT ALL ON SCHEMA public TO futbold;
   ```

3. **Populate Secret Manager** with all required secrets:
   ```bash
   # Template (repeat for each secret):
   gcloud secrets create <NAME> --replication-policy=automatic --project=example-project-000000
   echo -n '<value>' | gcloud secrets versions add <NAME> --data-file=-
   ```
   Secrets to create: `DATABASE_JDBC_URL`, `ALLOWED_ORIGIN`, `MANAGER_USERNAME`, `MANAGER_PASSWORD`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`.

   > **Note:** The deploy script pins `DATABASE_JDBC_URL` to version `:1`. If you add a new secret version, update the `--set-secrets` flag in `scripts/deploy-cloudrun.sh` accordingly.

4. **Map custom domains** for both Cloud Run services:
   - Backend: `api.<your-domain>` — `gcloud beta run domain-mappings create --service=futbold-backend --domain=api.<your-domain> --region=us-central1`
   - Frontend: `<your-domain>` — `gcloud beta run domain-mappings create --service=futbold-frontend --domain=<your-domain> --region=us-central1`

5. **First deploy** — export team branding vars and run the deploy script:
   ```bash
   export VITE_TEAM_NAME="My Team Name"
   export VITE_TEAM_LOGO_URL="/logo.jpeg"
   bash scripts/deploy-cloudrun.sh
   ```
   Subsequent deploys can use the `Cloud Run CI/CD` GitHub Actions workflow.

### What CI/CD Handles Automatically

The `.github/workflows/ci-cloudrun.yml` workflow (`workflow_dispatch` — triggered manually, not on push):

- **Authenticates to GCP** via Workload Identity Federation (no long-lived service account keys stored in GitHub)
- **Builds and pushes** the backend Docker image to Artifact Registry
- **Builds and pushes** the frontend Docker image with `VITE_*` build args sourced from GitHub Actions repository Variables (`vars.VITE_TEAM_NAME`, `vars.VITE_TEAM_LOGO_URL`)
- **Deploys both Cloud Run services** with the canonical flags: service account, Cloud SQL instance connection, `--set-secrets` for Secret Manager values, `--port=80` for the frontend (required — Cloud Run defaults to 8080), `--cpu-boost` for the backend (allows Flyway migration on startup without timeout)
