# Backend

Spring Boot 3 + Spring Data JPA + Flyway + PostgreSQL 16. This document covers production env vars (GCP Cloud Run, the live deploy target, and Railway, which is paused) and the manual GCP setup procedure. For local development see the [root README](../README.md).

## Local Development

See the root README's [Configuration](../README.md#configuration) and [Run Locally → Option B](../README.md#run-locally) sections for the full local flow. The short version:

```bash
cd backend && ./mvnw spring-boot:run
```

This uses `application-local.yml` which connects to Homebrew Postgres on `localhost:5432` (database `futbold`, user `futbold`, password `futbold`).

## Environment Variables

All backend env vars apply to GCP Cloud Run, the live deploy target, and to Railway after a restart (Railway is paused), unless otherwise noted.

| Variable | What it controls | Platform | Required | Where to set |
|----------|-----------------|----------|----------|--------------|
| `SPRING_PROFILES_ACTIVE` | Activates the `prod` Spring profile (`application-prod.yml`) | Both | Yes | Railway → backend Variables; GCR → `--set-env-vars` in `scripts/deploy-cloudrun.sh` (already set to `prod`) |
| `DATABASE_JDBC_URL` | JDBC connection string for the production Postgres | Both | Yes | Railway → backend Variables (e.g. `jdbc:postgresql://${PGHOST}:${PGPORT}/${PGDATABASE}?user=${PGUSER}&password=${PGPASSWORD}`); GCR → Secret Manager secret `DATABASE_JDBC_URL` (includes Cloud SQL Auth Proxy unix-socket path — pinned to version `:1` in deploy script) |
| `ALLOWED_ORIGIN` | CORS allowed origin for the frontend | Both | Yes | Railway → backend Variables (frontend custom domain, e.g. `https://<your-domain>`); GCR → Secret Manager secret `ALLOWED_ORIGIN` |
| `MANAGER_USERNAME` | Manager login username | Both | Yes | Railway → backend Variables; GCR → Secret Manager secret `MANAGER_USERNAME` |
| `MANAGER_PASSWORD` | Manager login password (stored as `{noop}`-prefixed plaintext — do NOT pre-bcrypt; see CLAUDE.md) | Both | Yes | Railway → backend Variables; GCR → Secret Manager secret `MANAGER_PASSWORD` |
| `VIEWER_USERNAME` | Optional read-only viewer login username. Leave both `VIEWER_USERNAME` and `VIEWER_PASSWORD` unset to disable read-only access entirely — no viewer account is created. | Both | No | Railway → backend Variables; GCR → Secret Manager secret `VIEWER_USERNAME` (see `docs/CLOUD-RUN-SETUP.md` for the create-secret prerequisite) |
| `VIEWER_PASSWORD` | Optional read-only viewer login password (plaintext, `{noop}`-prefixed). Leave both `VIEWER_USERNAME` and `VIEWER_PASSWORD` unset to disable read-only access entirely — no viewer account is created. | Both | No | Railway → backend Variables; GCR → Secret Manager secret `VIEWER_PASSWORD` |
| `APP_TEAM_NAME` | Team display name exposed by `/api/team` (defaults to `My Team` if unset) | Both | No | Railway → backend Variables; GCR → `--set-env-vars` or non-secret env var |
| `APP_TEAM_LOGO_URL` | Team logo URL exposed by `/api/team` (empty = no logo) | Both | No | Same as `APP_TEAM_NAME` |
| `R2_ACCOUNT_ID` | Cloudflare R2 account ID | Both | No | Railway → Variables; GCR → Secret Manager secret. See [docs/CLOUDFLARE-R2-SETUP.md](../docs/CLOUDFLARE-R2-SETUP.md) |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key | Both | No | Same as `R2_ACCOUNT_ID` |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key | Both | No | Same as `R2_ACCOUNT_ID` |
| `R2_BUCKET_NAME` | Cloudflare R2 bucket name | Both | No | Same as `R2_ACCOUNT_ID` |
| `R2_PUBLIC_URL` | Public base URL for R2-served photos | Both | No | Same as `R2_ACCOUNT_ID` |

**R2 fallback behavior:** When the `R2_*` vars are unset, the backend persists uploaded photos to the local volume at `app.upload.dir` (`uploads/photos`). Production deployments should set all five R2 vars to use durable object storage. Omit them only for local-only testing or single-instance deploys where restart survival is not required.

## Railway Setup

> **Paused:** Railway is not a live deploy target; Cloud Run is. [docs/RAILWAY-TEARDOWN.md](../docs/RAILWAY-TEARDOWN.md) takes Railway to $0 and covers a restart, which follows the runbook linked below.

See **[docs/RAILWAY-SETUP.md](../docs/RAILWAY-SETUP.md)** for the full step-by-step runbook. It covers creating the Railway project and Postgres plugin, configuring all backend env vars listed above, setting up custom domains, and connecting GitHub Actions for CI/CD (manual `Railway CI/CD` workflow, `workflow_dispatch`).

## GCP Cloud Run Setup

See **[docs/CLOUD-RUN-SETUP.md](../docs/CLOUD-RUN-SETUP.md)** for the full GCP Cloud Run setup runbook. It covers initial gcloud auth/config, running the bootstrap script, Cloud SQL database and user creation, Secret Manager population, domain mapping, first deploy, and rotation procedures for both the database user password and the manager/admin password.
