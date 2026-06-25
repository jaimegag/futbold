# GCP Cloud Run Setup Runbook

This runbook documents every manual step required to provision Futbold on GCP Cloud Run from scratch and covers ongoing operations and rotation procedures. All commands are exact — do not paraphrase or abbreviate.

**Identifiers** used throughout:
- Project id: `${PROJECT_ID}` — **substitute your own** (set once in A-1 below; this deployment used `example-project-000000`)
- Region: `us-central1`
- Cloud SQL instance: `futbold-db`
- Cloud SQL database/user: `futbold`
- Artifact Registry repo: `futbold`
- Docker host: `us-central1-docker.pkg.dev`
- Runtime service account: `futbold-runtime@${PROJECT_ID}.iam.gserviceaccount.com`
- Deployer service account: `futbold-deployer@${PROJECT_ID}.iam.gserviceaccount.com`

> **⚠ Project portability:** This runbook parameterizes the project id as `${PROJECT_ID}`,
> but the committed scripts and CI workflow currently **hardcode** the original project id
> `example-project-000000` (and the project number `000000000000` in the Workload Identity Federation
> provider path). If you deploy under a different project, you must also edit those literals in
> `scripts/bootstrap-gcp.sh`, `scripts/deploy-cloudrun.sh`, and
> `.github/workflows/ci-cloudrun.yml` before running them.

---

## Part A — One-Time Bootstrap

### A-1. Authenticate and configure gcloud

Run these four commands in order before doing anything else:

```bash
# Set your GCP project id once — every command below references it.
export PROJECT_ID=<your-gcp-project-id>   # this deployment used: example-project-000000

gcloud auth login
gcloud auth application-default login
gcloud auth application-default set-quota-project "${PROJECT_ID}"
gcloud config set project "${PROJECT_ID}"
```

The `set-quota-project` step is required if you have multiple GCP projects — it routes quota billing for Application Default Credentials to your project.

### A-2. Run the bootstrap script

```bash
bash scripts/bootstrap-gcp.sh
```

The script performs all infrastructure provisioning in a single run (idempotent re-runs are safe for most steps):

| Step | What it does |
|------|-------------|
| APIs | Enables Cloud Run, Artifact Registry, Cloud SQL Admin, Secret Manager, IAM, IAM Credentials, Cloud Resource Manager |
| Service accounts | Creates `futbold-runtime` (Cloud Run runtime) and `futbold-deployer` (GitHub Actions CI/CD) |
| Runtime SA IAM | Grants `roles/cloudsql.client` and `roles/secretmanager.secretAccessor` at project level |
| Deployer SA IAM | Grants `roles/artifactregistry.writer` and `roles/run.developer` at project level; `roles/iam.serviceAccountTokenCreator` (self-impersonation for WIF token exchange); `roles/iam.serviceAccountUser` on the runtime SA |
| WIF | Creates WIF pool `github-pool` and OIDC provider `github-provider`, restricted to attribute `attribute.repository == 'jaimegag/futbold'`; binds deployer SA to the pool |
| Artifact Registry | Creates Docker repository `futbold` in `us-central1` |
| Cloud SQL | Creates instance `futbold-db` (Postgres 16, `db-f1-micro`, `--edition=ENTERPRISE`, region `us-central1`) |

**Important:** GCP now requires `--edition=ENTERPRISE` for all new `db-f1-micro` Postgres 16 instances (enforced since late 2024). Without this flag the instance creation will fail.

After the script finishes it prints a reminder to verify domain ownership in Google Search Console. **Start domain verification immediately** — DNS TXT propagation can take up to 48 hours.

### A-3. Create the Cloud SQL database and user

The bootstrap script does not write any credentials. Create the database and user via gcloud sql admin commands:

```bash
# Generate a strong random password and capture it into a shell variable
# (keeps it out of your terminal scrollback; base64 of 32 bytes ≈ 44 chars).
PW=$(openssl rand -base64 32)
echo "$PW"   # copy this into your password manager now — you need it for DATABASE_JDBC_URL below

# Create the database user WITH the generated password.
# NOTE: `gcloud sql users create` does NOT prompt for a password — you MUST pass
# --password explicitly, or the user is created with an EMPTY password and every
# backend connection will fail authentication.
gcloud sql users create futbold \
  --instance=futbold-db \
  --password="$PW" \
  --project="${PROJECT_ID}"

# Create the database
gcloud sql databases create futbold \
  --instance=futbold-db \
  --project="${PROJECT_ID}"
```

**Record the generated password out-of-band** (password manager or secure notes) — you will need it in the next step to populate the `DATABASE_JDBC_URL` secret. No explicit `GRANT` step is required; the `gcloud sql users create` command provisions the user with the necessary permissions and the app works without additional SQL grants (verified against the live instance during initial provisioning).

> **URL-encode the password in `DATABASE_JDBC_URL`.** A `base64` password can contain `+`, `/`, and `=`, which are significant inside a JDBC URL query string (`+` decodes to a space). URL-encode the value before embedding it (e.g. `+`→`%2B`, `/`→`%2F`, `=`→`%3D`), or generate a URL-safe password instead: `openssl rand -base64 32 | tr '+/' '-_' | tr -d '='`.

**Do NOT** use `gcloud sql connect` + `CREATE DATABASE`/`CREATE USER`/`GRANT` SQL — the gcloud admin commands above are the real mechanism used to provision this instance.

### A-4. Populate Secret Manager

Create and populate each required secret. Repeat the template for every secret in the list:

```bash
# Create the secret (once per secret name)
gcloud secrets create <NAME> \
  --replication-policy=automatic \
  --project="${PROJECT_ID}"

# Add the first version
echo -n '<value>' | gcloud secrets versions add <NAME> --data-file=-
```

Required secrets:

| Secret name | Value |
|-------------|-------|
| `DATABASE_JDBC_URL` | Full JDBC URL with Cloud SQL Auth Proxy unix-socket path, e.g. `jdbc:postgresql:///<database>?cloudSqlInstance=<your-project-id>:us-central1:futbold-db&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=<generated-password>` |
| `ALLOWED_ORIGIN` | Frontend custom domain (e.g. `https://<your-frontend-domain>`) |
| `MANAGER_USERNAME` | Manager login username |
| `MANAGER_PASSWORD` | Manager login password (plaintext, stored as `{noop}`-prefixed via Spring Security) |
| `VIEWER_USERNAME` | Optional read-only viewer login username (omit to disable viewer access entirely — no viewer account is created) |
| `VIEWER_PASSWORD` | Optional read-only viewer login password (plaintext, `{noop}`-prefixed; omit to disable viewer access entirely — no viewer account is created) |
| `R2_ACCOUNT_ID` | Cloudflare R2 account ID (optional; see `docs/CLOUDFLARE-R2-SETUP.md`) |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key (optional) |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key (optional) |
| `R2_BUCKET_NAME` | Cloudflare R2 bucket name (optional) |
| `R2_PUBLIC_URL` | Cloudflare R2 public base URL (optional) |

#### Enable viewer access (required before deploy — both secrets must exist)

The deploy script references `VIEWER_USERNAME:latest` and `VIEWER_PASSWORD:latest` in `--set-secrets`. A `:latest` reference to a secret that does not yet exist in Secret Manager **fails the deploy** — both secrets must be created before the first deploy after this change, even if you do not intend to create a viewer account.

If you want to enable the optional read-only viewer account, create the secrets with your chosen credentials:

```bash
gcloud secrets create VIEWER_USERNAME \
  --replication-policy=automatic \
  --project="${PROJECT_ID}"

gcloud secrets create VIEWER_PASSWORD \
  --replication-policy=automatic \
  --project="${PROJECT_ID}"

echo -n '<viewer-username>' | gcloud secrets versions add VIEWER_USERNAME --data-file=-
echo -n '<viewer-password>' | gcloud secrets versions add VIEWER_PASSWORD --data-file=-
```

If you do not want a viewer account (opt-out), you must still create the secrets — supply placeholder values (e.g. a random string). The viewer account is activated only when both `VIEWER_USERNAME` and `VIEWER_PASSWORD` are non-blank; a placeholder value that you never share keeps the viewer account inactive while satisfying the `:latest` reference.

> **Version pin:** The deploy script reads `DATABASE_JDBC_URL` pinned to version `:1` (`DATABASE_JDBC_URL=DATABASE_JDBC_URL:1`). If you need to rotate the database password (see Part C-1), the new secret version number must be updated in `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`.

### A-5. Configure Docker for Artifact Registry

Run this once before the first image push. It configures Docker to authenticate against the Artifact Registry host:

```bash
gcloud auth configure-docker us-central1-docker.pkg.dev
```

Without this step, `docker push` to `us-central1-docker.pkg.dev` will fail with an authorization error.

Also make sure Docker Desktop is running before any image build or push commands.

### A-6. Map custom domains

Map both Cloud Run services to custom domains (requires domain ownership verified in A-2):

```bash
# Backend
gcloud beta run domain-mappings create \
  --service=futbold-backend \
  --domain=api.<your-domain> \
  --region=us-central1 \
  --project="${PROJECT_ID}"

# Frontend
gcloud beta run domain-mappings create \
  --service=futbold-frontend \
  --domain=<your-domain> \
  --region=us-central1 \
  --project="${PROJECT_ID}"
```

GCP will provide DNS records (CNAME or A) to add at your registrar. Add them and wait for propagation.

> **gcloud beta component:** If `gcloud beta` is not installed, run `gcloud components install beta --quiet`.

### A-7. First deploy

The very first deploy uses the local script (the GitHub Actions workflow isn't usable until its repository Variables/Secrets are set in A-8). Export team branding variables, then run the deploy script:

```bash
export VITE_TEAM_NAME="My Team Name"
export VITE_TEAM_LOGO_URL="https://example.com/logo.png"
bash scripts/deploy-cloudrun.sh
```

> These two `export`s are needed **only for the local script** — it bakes the `VITE_*` values at Docker build time and cannot read GitHub repository Variables. The CI workflow (A-8 / B-1) reads the same values from repository Variables, so when you deploy via CI you export nothing.

The script builds and pushes Docker images for both the backend and frontend, then deploys both Cloud Run services with the canonical flags (service account, Cloud SQL instance connection, `--set-secrets`, `--port=80` for the frontend, `--cpu-boost` for the backend).

Both services are deployed at `--min-instances=0` (scale-to-zero). For the cost analysis and rationale behind this decision, see [docs/CLOUD-RUN-COST.md](./CLOUD-RUN-COST.md).

After the first deploy, subsequent deploys can use the `ci-cloudrun.yml` GitHub Actions workflow (`workflow_dispatch`). The workflow authenticates via Workload Identity Federation (no long-lived service account keys stored in GitHub), builds and pushes images, and deploys both services. Before that workflow can run, configure the repository Variables and Secret it reads (next step).

### A-8. Configure GitHub Actions repository Variables & Secrets

The `ci-cloudrun.yml` workflow reads frontend build args from repository **Variables** and the GCP project number from a repository **Secret**. Set these once (replace the example values), or the workflow run will build the frontend with empty branding and fail Workload Identity Federation.

| Name | Kind | Used for |
|------|------|----------|
| `VITE_TEAM_NAME` | Variable | Frontend team name build arg |
| `VITE_TEAM_LOGO_URL` | Variable | Frontend team logo URL build arg |
| `VITE_CARD_TEMPLATE_URL` | Variable | Trading-card background image build arg (optional — leave unset for the maroon fallback) |
| `GCP_PROJECT_NUMBER` | Secret | GCP project **number** used in the WIF provider path (e.g. `000000000000`) |

**Via the `gh` CLI** (run from the repo root):

```bash
gh variable set VITE_TEAM_NAME --body "My Team Name"
gh variable set VITE_TEAM_LOGO_URL --body "https://example.com/logo.png"
gh variable set VITE_CARD_TEMPLATE_URL --body "https://example.com/card-bg.png"   # optional

gh secret set GCP_PROJECT_NUMBER --body "<your-gcp-project-number>"
```

Find your project number with `gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)'`.

**Via the browser:** GitHub → repo **Settings** → **Secrets and variables** → **Actions**. Add `VITE_*` under the **Variables** tab and `GCP_PROJECT_NUMBER` under the **Secrets** tab.

> Verify with `gh variable list` and `gh secret list`.

---

## Part B — Ongoing Operations

### B-1. Deploying a new version

**Option 1 — GitHub Actions (the default for routine redeploys):**

Go to GitHub → Actions → "Cloud Run CI/CD" → Run workflow. The `workflow_dispatch` run builds and pushes both images and deploys both services with the same flags as the local script — sourcing `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL` / `VITE_CARD_TEMPLATE_URL` from the repository **Variables** set in A-8. **No local setup or exports needed.** This is the normal way to ship a new version.

**Option 2 — Local script (deploy from your machine, without CI):**

Use this only when you want to deploy without GitHub Actions (e.g. the first bootstrap deploy, or CI is unavailable). The `export`s are required because the script can't read repository Variables:

```bash
export VITE_TEAM_NAME="My Team Name"
export VITE_TEAM_LOGO_URL="https://example.com/logo.png"
bash scripts/deploy-cloudrun.sh
```

Both paths run the identical `gcloud run deploy` flags (including `--set-secrets=…:latest`), so either one picks up newly-added secret versions.

### B-2. Viewing logs

```bash
# Backend service logs
gcloud run services logs read futbold-backend \
  --limit 100 \
  --region us-central1 \
  --project "${PROJECT_ID}"

# Frontend service logs
gcloud run services logs read futbold-frontend \
  --limit 100 \
  --region us-central1 \
  --project "${PROJECT_ID}"
```

### B-3. Checking service status

```bash
gcloud run services list \
  --region=us-central1 \
  --project="${PROJECT_ID}"
```

---

## Part C — Rotation Procedures

### C-1. Rotate Cloud SQL user password (futbold DB user)

The Cloud SQL `futbold` user password is used inside the `DATABASE_JDBC_URL` secret. Rotation requires three steps: generate a new password, apply it at Cloud SQL, and push the new JDBC URL to Secret Manager.

**Step 1: Generate a new password:**

```bash
openssl rand -base64 32
```

Record the new password in your password manager.

**Step 2: Apply the new password to the Cloud SQL user:**

```bash
gcloud sql users set-password futbold \
  --instance=futbold-db \
  --password=<new-generated-password> \
  --project="${PROJECT_ID}"
```

**Step 3: Push an updated `DATABASE_JDBC_URL` secret version:**

Construct the new JDBC URL with the updated password (URL-encode the password — see the note in A-3), then add it as a new Secret Manager version:

```bash
echo -n 'jdbc:postgresql:///<database>?cloudSqlInstance=<your-project-id>:us-central1:futbold-db&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=<url-encoded-new-password>' \
  | gcloud secrets versions add DATABASE_JDBC_URL --data-file=-
```

**Step 4: Update the version pin in BOTH deploy files, then redeploy:**

`DATABASE_JDBC_URL` is pinned to version `:1` (`DATABASE_JDBC_URL=DATABASE_JDBC_URL:1`) in **both** `scripts/deploy-cloudrun.sh` AND `.github/workflows/ci-cloudrun.yml`. After adding a new version, bump the pin from `:1` to the new version number in **both** files — a stale pin in the file you don't update will silently re-break auth the next time that path deploys. (This pin is the one case where you must edit a file before redeploying; `MANAGER_PASSWORD` etc. use `:latest` and need no edit.)

Then redeploy. The default is the **GitHub Actions** workflow (Actions → "Cloud Run CI/CD" → Run workflow), which now carries the bumped pin from `ci-cloudrun.yml`. To deploy from your machine instead, run `bash scripts/deploy-cloudrun.sh` (with the `VITE_*` exports from B-1).

### C-2. Rotate manager/admin password

The manager password is a **human-chosen strong passphrase** — not an `openssl rand` hex string. It is typed by a human at the application login screen, so a random binary string is impractical. The operator chooses a strong passphrase and records it in their password manager. **The actual secret value is NEVER written into this repo or any documentation.**

**Step 1: Push the new password to Secret Manager:**

```bash
echo -n '<your-new-passphrase>' | gcloud secrets versions add MANAGER_PASSWORD --data-file=-
```

Both deploy paths read `MANAGER_PASSWORD:latest`, so the new version is picked up by the next deploy automatically — no file edits and no pin bump needed (unlike the Cloud SQL rotation in C-1).

**Step 2: Redeploy to roll a fresh revision** (any normal redeploy works — it just needs to create a new revision so the running instance re-reads `:latest`):

- **Default — GitHub Actions:** GitHub → Actions → "Cloud Run CI/CD" → Run workflow. No local setup or exports needed (it uses the repository Variables from A-8). This is the simplest way to apply the rotation.
- **Alternative — local script** (deploy from your machine, without CI):

  ```bash
  export VITE_TEAM_NAME="My Team Name"
  export VITE_TEAM_LOGO_URL="https://example.com/logo.png"
  bash scripts/deploy-cloudrun.sh
  ```

A fresh Cloud Run revision is created that reads `MANAGER_PASSWORD:latest`. Re-running the deploy script (or the GitHub Actions workflow) is the canonical rotation pickup path — no separate `run services update` command is needed.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `command not found: gcloud` | gcloud SDK not on PATH | Add the SDK `bin/` to `$PATH`, e.g. `export PATH="$HOME/google-cloud-sdk/bin:$PATH"`, or reinstall via https://cloud.google.com/sdk/docs/install |
| Cloud SQL instance creation fails — "edition not supported" or "tier requires ENTERPRISE" | `db-f1-micro` on Postgres 16 requires `--edition=ENTERPRISE` (GCP enforcement since late 2024) | `bootstrap-gcp.sh` already includes `--edition=ENTERPRISE` — re-run it. To create the instance manually instead: `gcloud sql instances create futbold-db --database-version=POSTGRES_16 --tier=db-f1-micro --edition=ENTERPRISE --region=us-central1 --project="${PROJECT_ID}"` |
| `gcloud beta` not installed | gcloud beta component not present | Run `gcloud components install beta --quiet` |
| `docker push` fails with unauthorized | Docker not configured for Artifact Registry | Run `gcloud auth configure-docker us-central1-docker.pkg.dev` (step A-5) |
| `docker push` fails with HTTP 500 or "daemon not running" | Docker Desktop not running | Start Docker Desktop and wait for it to be ready, then retry |
| Cloud Run frontend returns 503 / health check fails | `--port=80` missing from frontend deploy | The deploy script already sets `--port=80` for the frontend. Verify it is present in any manual `gcloud run deploy` call — Cloud Run defaults to 8080 and nginx listens on 80 |
| First request after idle takes 5–15 seconds | JVM cold start (scale-to-zero) | Expected — `--cpu-boost` accelerates startup but does not eliminate cold-start latency. See [docs/CLOUD-RUN-COST.md](./CLOUD-RUN-COST.md) for the cost analysis if you want to evaluate `min-instances=1` |
