# GCP Cloud Run Setup Runbook

This runbook documents every manual step required to provision Futbold on GCP Cloud Run from scratch and covers ongoing operations and rotation procedures. All commands are exact — do not paraphrase or abbreviate.

**Identifiers** used throughout:
- Project id: `${PROJECT_ID}` — **substitute your own** (set once in A-1 below)
- Region: `us-central1`
- Cloud SQL instance: `futbold-db`
- Cloud SQL database/user: `futbold`
- Artifact Registry repo: `futbold`
- Docker host: `us-central1-docker.pkg.dev`
- Runtime service account: `futbold-runtime@${PROJECT_ID}.iam.gserviceaccount.com`
- Deployer service account: `futbold-deployer@${PROJECT_ID}.iam.gserviceaccount.com`

Every script and workflow this deployment uses (`scripts/bootstrap-gcp.sh`,
`scripts/deploy-cloudrun.sh`, `.github/workflows/ci-cloudrun.yml`) resolves its identity from
configuration — local environment/`local/deploy.env` for the scripts, GitHub repository
Secrets/Variables for the workflow (A-8). Nothing below needs a repository edit to run under a
different project.

The shell blocks below are written for bash. Pasting them into zsh, the macOS default, works too once
you run `setopt interactivecomments` in that shell: without it, zsh runs each `#` comment line as a
command and prints an error for it (usually `command not found: #`) before going on to the next line.

---

## Part A — One-Time Bootstrap

### A-1. Authenticate and configure gcloud

Fill in these values once — every later command in this runbook, and both deploy paths, resolve
their identity from these same names, so this is the only place you edit:

```bash
# Set once for this session — substitute your own values.
export PROJECT_ID=<your-gcp-project-id>
export REGION=us-central1

# Derived from the two lines above — one place to edit, not restated elsewhere in this document.
export SQL_INSTANCE_CONN="${PROJECT_ID}:${REGION}:futbold-db"
export RUNTIME_SA="futbold-runtime@${PROJECT_ID}.iam.gserviceaccount.com"
export DEPLOYER_SA="futbold-deployer@${PROJECT_ID}.iam.gserviceaccount.com"

# Both custom-domain hostnames this deployment serves (mapped in A-6).
export BACKEND_URL=https://api.<your-domain>
export FRONTEND_URL=https://<your-domain>

gcloud auth login
gcloud auth application-default login
gcloud auth application-default set-quota-project "${PROJECT_ID}"
gcloud config set project "${PROJECT_ID}"
```

The `set-quota-project` step is required if you have multiple GCP projects — it routes quota billing for Application Default Credentials to your project.

These exports persist for the rest of this shell session, which is what makes A-7's first deploy
work with no further setup. For a deploy in a **new** session — including every rotation in Part
C — either re-run this block or use the gitignored `local/deploy.env` file documented in B-1,
which `scripts/deploy-cloudrun.sh` loads automatically.

### A-2. Run the bootstrap script

`scripts/bootstrap-gcp.sh` also requires your GitHub repository path and apex domain — export
them alongside `PROJECT_ID` from A-1:

```bash
# gates the WIF trust boundary below
export GITHUB_REPO=<your-github-org>/<your-github-repo>
# used in the closing DNS reminder of the script
export APEX_DOMAIN=<your-domain>

bash scripts/bootstrap-gcp.sh
```

The script performs all infrastructure provisioning in a single run. It is **not** re-runnable: under `set -euo pipefail` it stops at the first resource that already exists (the service accounts in step 4), so after a partial failure, finish the remaining steps by hand rather than re-running it:

| Step | What it does |
|------|-------------|
| APIs | Enables Cloud Run, Artifact Registry, Cloud SQL Admin, Secret Manager, IAM, IAM Credentials, Cloud Resource Manager |
| Service accounts | Creates `futbold-runtime` (Cloud Run runtime) and `futbold-deployer` (GitHub Actions CI/CD) |
| Runtime SA IAM | Grants `roles/cloudsql.client` and `roles/secretmanager.secretAccessor` at project level |
| Deployer SA IAM | Grants `roles/artifactregistry.writer` and `roles/run.developer` at project level; `roles/iam.serviceAccountTokenCreator` (self-impersonation for WIF token exchange); `roles/iam.serviceAccountUser` on the runtime SA |
| WIF | Creates WIF pool `github-pool` and OIDC provider `github-provider`, restricted to attribute `attribute.repository == '${GITHUB_REPO}'`; binds deployer SA to the pool |
| Artifact Registry | Creates Docker repository `futbold` in `us-central1` |
| Cloud SQL | Creates instance `futbold-db` (Postgres 16, `db-f1-micro`, `--edition=ENTERPRISE`, region `us-central1`) with daily automated backups on (`--backup-start-time=10:00`, UTC; the default 7 retained) |

**Important:** GCP now requires `--edition=ENTERPRISE` for all new `db-f1-micro` Postgres 16 instances (enforced since late 2024). Without this flag the instance creation will fail.

**Verify automated backups.** Bootstrap turns on Cloud SQL daily automated backups. Confirm the setting:

```bash
gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)" --project="${PROJECT_ID}"
```

Expected output (excerpt; other keys omitted):

```yaml
settings:
  backupConfiguration:
    backupRetentionSettings:
      retainedBackups: 7
      retentionUnit: COUNT
    enabled: true
    startTime: 10:00
```

Some gcloud versions print the time quoted (`startTime: '10:00'`); it is the same value.

The first backup runs in the next backup window, which opens at 10:00 UTC and lasts a few hours, so allow up to about 24 hours plus that window (roughly 28 hours) after the instance is created. Until then the command below lists no backups, which is expected and not a fault. After the first run it lists one:

```bash
gcloud sql backups list --instance=futbold-db --project="${PROJECT_ID}"
```

If `describe` shows `enabled: false`, see the backups row under [Troubleshooting](#troubleshooting).

Backup storage for a database this size is negligible. No cost has been measured, so no figure is given here.

After the script finishes it prints a reminder to verify domain ownership in Google Search Console. **Start domain verification immediately** — DNS TXT propagation can take up to 48 hours.

### A-3. Create the Cloud SQL database and user

The bootstrap script does not write any credentials. Create the database and user via gcloud sql admin commands:

```bash
# Generate a strong random password and capture it into a shell variable
# (32 random bytes in URL-safe base64, about 43 chars, because it goes into a JDBC URL).
DB_PW=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
# copy this into your password manager now — you need it for DATABASE_JDBC_URL below
echo "$DB_PW"

# Create the database user WITH the generated password.
# NOTE: gcloud sql users create does NOT prompt for a password — you MUST pass
# --password explicitly, or the user is created with an EMPTY password and every
# backend connection will fail authentication.
gcloud sql users create futbold \
  --instance=futbold-db \
  --password="$DB_PW" \
  --project="${PROJECT_ID}"

# Create the database
gcloud sql databases create futbold \
  --instance=futbold-db \
  --project="${PROJECT_ID}"
```

**Record the generated password out-of-band** (password manager or secure notes) — you will need it in the next step to populate the `DATABASE_JDBC_URL` secret. No explicit `GRANT` step is required; the `gcloud sql users create` command provisions the user with the necessary permissions and the app works without additional SQL grants (verified against the live instance during initial provisioning).

> **Why the URL-safe form.** A plain `base64` password can contain `+`, `/`, and `=`, which are significant inside a JDBC URL query string (`+` decodes to a space). The form above has none of them, so it goes into `DATABASE_JDBC_URL` as it is. If you use a password of your own instead, URL-encode it there (e.g. `+`→`%2B`, `/`→`%2F`, `=`→`%3D`).

**Do NOT** use `gcloud sql connect` + `CREATE DATABASE`/`CREATE USER`/`GRANT` SQL — the gcloud admin commands above are the real mechanism used to provision this instance.

### A-4. Populate Secret Manager

Create and populate each required secret. Repeat the template for every secret in the list:

```bash
# Create the secret (once per secret name)
gcloud secrets create <NAME> \
  --replication-policy=automatic \
  --project="${PROJECT_ID}"

# Add the first version. Paste the value at the prompt: it is not shown and does not enter the shell history.
printf 'Value (hidden): '; IFS= read -rs PW; echo; [ -n "$PW" ] && printf %s "$PW" | gcloud secrets versions add <NAME> --data-file=-; unset PW
```

Keep that last command on one line: `read` would take the next pasted line as the value.

Required secrets. All eleven must exist with a version before the first deploy, because the deploy references every one of them; for a feature you do not want, see the opt-out notes below the table.

| Secret name | Value |
|-------------|-------|
| `DATABASE_JDBC_URL` | Full JDBC URL with Cloud SQL Auth Proxy unix-socket path, e.g. `jdbc:postgresql:///<database>?cloudSqlInstance=${SQL_INSTANCE_CONN}&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=<generated-password>` |
| `ALLOWED_ORIGIN` | Frontend custom domain (e.g. `https://<your-frontend-domain>`) |
| `MANAGER_USERNAME` | Manager login username |
| `MANAGER_PASSWORD` | Manager login password (plaintext; hashed with bcrypt at startup — do not add a `{noop}` prefix or pre-hash it) |
| `VIEWER_USERNAME` | Read-only viewer login username (the secret must exist even without a viewer; see "Enable viewer access" below) |
| `VIEWER_PASSWORD` | Read-only viewer login password (plaintext; hashed with bcrypt at startup — do not add a `{noop}` prefix or pre-hash it; the secret must exist even without a viewer) |
| `R2_ACCOUNT_ID` | Cloudflare R2 account ID (see `docs/CLOUDFLARE-R2-SETUP.md`) |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key |
| `R2_BUCKET_NAME` | Cloudflare R2 bucket name |
| `R2_PUBLIC_URL` | Cloudflare R2 public base URL |

> **Note on the template above:** the prompt takes the value exactly as pasted and expands nothing,
> so `$` and `!` in a passphrase such as `MANAGER_PASSWORD` are safe. For the same reason
> `${SQL_INSTANCE_CONN}` is not filled in: for `DATABASE_JDBC_URL`, put the resolved value in by hand
> before pasting, or run the command of C-1 Step 3 in the shell where A-3 set `DB_PW`.

> **Without R2:** create all five `R2_*` secrets anyway and give each a single space as its value (type
> one space at the prompt). The backend treats a blank value as unset and writes photos to the
> container's own disk, but the frontend cannot show them on Cloud Run, so player photos do not work
> without R2. Do not use a non-blank placeholder: with five of them R2 is on and photo uploads fail
> or the backend does not start, and a mix of blank and non-blank values stops the backend from
> starting.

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
printf 'Value (hidden): '; IFS= read -rs PW; echo; [ -n "$PW" ] && printf %s "$PW" | gcloud secrets versions add VIEWER_PASSWORD --data-file=-; unset PW
```

If you do not want a viewer account (opt-out), you must still create the secrets — supply placeholder values (e.g. a random string). The app creates the viewer account whenever both `VIEWER_USERNAME` and `VIEWER_PASSWORD` are non-blank, so with placeholders the account exists, but nobody can log in to it as long as the password is a long random string that you share with no one.

> **Version pin:** The deploy script reads `DATABASE_JDBC_URL` pinned to version `:1` (`DATABASE_JDBC_URL=DATABASE_JDBC_URL:1`). If you need to rotate the database password (see Part C-1), the new secret version number must be updated in `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`.

### A-5. Configure Docker for Artifact Registry

Run this once before the first image push. It configures Docker to authenticate against the Artifact Registry host:

```bash
gcloud auth configure-docker "${REGION}-docker.pkg.dev"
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
  --region="${REGION}" \
  --project="${PROJECT_ID}"

# Frontend
gcloud beta run domain-mappings create \
  --service=futbold-frontend \
  --domain=<your-domain> \
  --region="${REGION}" \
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

> These two `export`s are needed **only for the local script** — it bakes the `VITE_*` values at Docker build time and cannot read GitHub repository secrets. The CI workflow (A-8 / B-1) reads the same values from repository secrets, so when you deploy via CI you export nothing.

The script also requires `PROJECT_ID`, `RUNTIME_SA`, `SQL_INSTANCE_CONN`, `BACKEND_URL`, and
`FRONTEND_URL` — already exported from A-1 if you're continuing that same shell session. In a
fresh session, either re-run A-1's export block or use `local/deploy.env` (documented in B-1),
which the script loads automatically.

**Cross-path origin gate (OPS-17).** Both this local script and the CI workflow (A-8) now run
`scripts/ci-verify-backend-origin.sh` immediately before the frontend Docker image is built — it
compares the configured origin (`BACKEND_URL` here / `secrets.VITE_API_URL` in CI) against what
`gcloud` reports as the backend service's real origin, and aborts the deploy before any frontend
image is built if they don't match. The two names are deliberately **not** unified into one:
nothing compares them to each other directly (the local path cannot read a GitHub repository
secret and CI cannot read `local/deploy.env`), but each path independently checks its own value
against `gcloud`, so the two stay *transitively* consistent. There is deliberately no flag to skip
this check.

Running the local script now additionally requires:
- The `gcloud beta` component (see A-6's note above; `gcloud components install beta --quiet`).
- An identity carrying `run.domainmappings.list` — `roles/run.developer` does **not** include it,
  `roles/run.viewer` does. `scripts/bootstrap-gcp.sh` grants this when provisioning a new
  environment.

**Fresh-project bootstrap note.** On a project where the backend Cloud Run service does not yet
exist, the gate's service lookup fails and the script aborts here — the backend service itself
isn't created until later in this same script. This is a one-time, documented gap, not a bypass:
create the backend service once directly (re-run just this script's backend build/push/deploy
steps, or run `gcloud run deploy futbold-backend` with the same flags the script uses), then run
`bash scripts/deploy-cloudrun.sh` normally from then on — the gate passes on every later run once
the service (and, after A-6's domain mapping is created, the custom domain) resolves. **Do not
repoint `BACKEND_URL` at the new service's `run.app` URL as a workaround** — A-6 maps
`api.<your-domain>` to `futbold-backend` before this gate ever runs, so keeping `BACKEND_URL` at
the custom domain is what makes the gate match; repointing it at the `run.app` URL would instead
bake that URL into the frontend bundle in place of the intended custom domain.

The script builds and pushes Docker images for both the backend and frontend, then deploys both Cloud Run services with the canonical flags (service account, Cloud SQL instance connection, `--set-secrets`, `--port=80` for the frontend, `--cpu-boost` for the backend).

The two services are deployed with **different scaling settings**: the backend runs always-warm at
`--min-instances=1`, the frontend stays at `--min-instances=0` (scale-to-zero). The backend was
moved to always-warm on 2026-07-11 after a live cost measurement — it eliminates the 5–15s JVM cold
start for a measured ~$0/mo over the window (~$2–3/mo steady-state). The frontend gains little from
warming, since static nginx cold starts are sub-second. Both deploy files carry these settings in
sync, so a `workflow_dispatch` run cannot silently revert the backend to scale-to-zero. This is
enforced, not just documented: `scripts/__tests__/ci-wiring.test.sh`'s `[RUN-06]` block asserts the
backend and frontend `--min-instances` values agree between `scripts/deploy-cloudrun.sh` and this
workflow, and it runs in the `test-scripts` job that gates both deploys — a consistency check rather
than a shared config source, so a bash/YAML config file's own drift risk is never introduced (Phase
86 D-07). For the full cost analysis and rationale, see [docs/CLOUD-RUN-COST.md](./CLOUD-RUN-COST.md).

After the first deploy, subsequent deploys can use the `ci-cloudrun.yml` GitHub Actions workflow (`workflow_dispatch`). The workflow authenticates via Workload Identity Federation (no long-lived service account keys stored in GitHub), builds and pushes images, and deploys both services. Before that workflow can run, configure the repository Variables and Secrets it reads (next step). Run the first deploy with `scripts/deploy-cloudrun.sh`, not the workflow: the workflow's `Mask Cloud Run service hosts` step describes both services, so it fails until they exist.

### A-8. Configure GitHub Actions repository Variables & Secrets

`ci-cloudrun.yml`'s `deploy` job resolves its **entire GCP identity** from repository Secrets and
Variables — identity and branding values in Secrets, shape values in Variables — covering
everything the workflow deploys with. Since Phase 150 the four `VITE_*` branding values are
**secrets**, not variables: run logs print repository variables in clear, and those
logs are public once the repository is, while secrets print as `***`. Set all of these once
(replace the example values below).
The job's first step is a preflight that **fails before building or pushing anything** and lists
every empty name in one run if any of the following is unset — that failure is intentional and
means one of these was missed or misnamed, not a bug in the workflow.

**Secrets** — hold identity and branding values:

| Secret | Holds |
|--------|-------|
| `GCP_PROJECT_ID` | GCP project id |
| `GCP_PROJECT_NUMBER` | GCP project **number**, used in the Workload Identity Federation provider path |
| `GCP_RUNTIME_SA` | Full runtime service account address (`futbold-runtime@<project-id>.iam.gserviceaccount.com`) |
| `GCP_DEPLOYER_SA` | Full deployer service account address (`futbold-deployer@<project-id>.iam.gserviceaccount.com`) |
| `GCP_SQL_INSTANCE_CONN` | Cloud SQL instance connection name, `<project-id>:<region>:<instance>` |
| `VITE_API_URL` | Backend origin baked into the frontend bundle at build time |
| `VITE_TEAM_NAME` | Frontend team name build arg |
| `VITE_TEAM_LOGO_URL` | Frontend team logo URL build arg |
| `VITE_CARD_TEMPLATE_URL` | Trading-card background image build arg (optional — leave unset for the maroon fallback) |

**Variables** — hold shape values:

| Variable | Holds |
|----------|-------|
| `GCP_REGION` | Deploy region |
| `GCP_BACKEND_SERVICE` | Backend Cloud Run service name |
| `GCP_FRONTEND_SERVICE` | Frontend Cloud Run service name |
| `GCP_AR_REPO_NAME` | Artifact Registry repository **name only** — e.g. `futbold`, **not** the full registry path. The full path embeds the project id, which is a secret; the workflow derives the path from this name plus `GCP_REGION` and `GCP_PROJECT_ID` at use time. This is the single most likely value to get wrong — do not paste a full `<region>-docker.pkg.dev/<project>/<repo>` path here |

These four stay variables, so run logs print them in clear. That exposes nothing: each value already
appears in this repository's docs and scripts, none identifies the project on its own, and the two log
values that combine them with the project id are hidden (the registry path prints with the project id
masked, and the `Mask Cloud Run service hosts` step masks every `run.app` host whole).

**Prerequisite — the GitHub CLI, authenticated.** `gcloud auth login` in A-1 does not cover this;
`gh` is a separate tool with its own credentials. Writing repository secrets and variables also
requires **admin** on the repository — read access is not enough, and a token without it fails on
the first `gh secret set` with a 403 rather than at login.

```bash
# Install (macOS). Other platforms: https://github.com/cli/cli#installation
brew install gh

# Authenticate — choose HTTPS and accept the default scopes when prompted.
gh auth login

# Verify before continuing: expect "Logged in to github.com" and a token
# whose scopes include 'repo'.
gh auth status
```

If you cannot install or authenticate `gh`, skip this block entirely and use the **browser** route
documented below — it sets exactly the same names and needs no local tooling.

**Via the `gh` CLI** (run from the repo root, in the same shell where you set the A-1 preamble —
these commands read the values you exported there, so there is nothing to retype and no way for a
restated literal to drift out of sync with it):

```bash
# Requires the A-1 preamble to be exported in this shell, and an authenticated gh.
# The if/else checks both and sets nothing when either is missing, whether the block is pasted
# into an interactive shell or run as a script (no top-level return/exit to close the terminal).
if [ -n "${PROJECT_ID:-}" ] && [ -n "${REGION:-}" ] && [ -n "${SQL_INSTANCE_CONN:-}" ] \
   && [ -n "${RUNTIME_SA:-}" ] && [ -n "${DEPLOYER_SA:-}" ] && [ -n "${BACKEND_URL:-}" ] \
   && gh auth status >/dev/null; then
  gh secret set GCP_PROJECT_ID --body "${PROJECT_ID}"
  gh secret set GCP_PROJECT_NUMBER --body "$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')"
  gh secret set GCP_RUNTIME_SA --body "${RUNTIME_SA}"
  gh secret set GCP_DEPLOYER_SA --body "${DEPLOYER_SA}"
  gh secret set GCP_SQL_INSTANCE_CONN --body "${SQL_INSTANCE_CONN}"

  gh variable set GCP_REGION --body "${REGION}"
  gh variable set GCP_BACKEND_SERVICE --body "futbold-backend"
  gh variable set GCP_FRONTEND_SERVICE --body "futbold-frontend"
  gh variable set GCP_AR_REPO_NAME --body "futbold"
  # same origin as BACKEND_URL from A-1 — see note below
  gh secret set VITE_API_URL --body "${BACKEND_URL}"
else
  echo "Run the A-1 preamble in this shell and 'gh auth login' first; nothing was set."
fi
```

> **⚠ Existing deployment: stop here.** Everything above this line is safe to re-run: it rewrites
> each name with the value derived from the A-1 preamble. The branding values below **already exist** on any repository that
> has deployed before — `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` and `VITE_CARD_TEMPLATE_URL` predate
> this phase and hold your real values. Running the block below on an existing deployment
> **overwrites them with the placeholders shown**, and the next deploy ships a frontend branded
> with them. There is no error and no warning — the deploy succeeds and the wrong name appears in
> the browser.
>
> Check what is already set before running anything below: `gh secret list` **and**
> `gh variable list`. A repository deployed before Phase 150 holds the four `VITE_*` values as
> **variables** instead, so they are absent from the secret list: migrate them with the loop below,
> not with the placeholders.

**Migrating a repository that still holds the four `VITE_*` values as variables** (deployed before
Phase 150). The loop copies each value from the variable into a secret of the same name, then
deletes the variable. No value is echoed, and a variable that is absent is skipped. Run it before
the first deploy on the new workflow, because the deploy job's preflight fails on an empty secret:

```bash
# A list or read error stops the migration instead of reading as "absent".
if have="$(gh variable list --json name --jq '.[].name')"; then
  for n in VITE_API_URL VITE_TEAM_NAME VITE_TEAM_LOGO_URL VITE_CARD_TEMPLATE_URL; do
    printf '%s\n' "$have" | grep -qx "$n" || continue
    v="$(gh variable get "$n")" || { echo "could not read $n; stopping"; break; }
    [ -n "$v" ] || continue
    gh secret set "$n" --body "$v" && gh variable delete "$n"
  done
else
  echo "could not list variables; nothing migrated"
fi
# expect the four VITE_ names beside the five GCP_ names
gh secret list
```

**Fresh setup only** — run this block only when neither `gh secret list` nor `gh variable list`
shows these names. Substitute
your own values; the strings below are placeholders, not defaults:

```bash
gh secret set VITE_TEAM_NAME --body "My Team Name"
gh secret set VITE_TEAM_LOGO_URL --body "https://example.com/logo.png"
# optional
gh secret set VITE_CARD_TEMPLATE_URL --body "https://example.com/card-bg.png"
```

> **`VITE_API_URL` and `BACKEND_URL` are the same origin under two names.** The local deploy script
> derives `VITE_API_URL` from `BACKEND_URL` automatically; CI has no `BACKEND_URL`, so it requires
> `VITE_API_URL` directly. Setting it from `${BACKEND_URL}` above keeps them in step. If you later
> change the backend hostname, you must update **both** — `BACKEND_URL` in `local/deploy.env` and
> the `VITE_API_URL` repository secret. CI now verifies `VITE_API_URL` against the backend
> service's resolved origin — after authenticating to GCP and before any image build — and
> **aborts the deploy** on a mismatch or when the origin cannot be resolved at all
> (`scripts/ci-verify-backend-origin.sh`). A stale `VITE_API_URL` therefore fails the deploy
> instead of shipping a frontend pointed at the wrong API origin. Because the gate resolves the
> origin from the backend's custom domain mapping (falling back to the service's `run.app` URL),
> creating that mapping (A-6) is now effectively a prerequisite for a CI deploy to pass.

**Discover a value instead of transcribing it, wherever one is queryable** — an operator who
derives a value from `gcloud` will not transcribe it wrongly:

```bash
# Project number
gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)'

# Cloud SQL instance connection name
gcloud sql instances describe futbold-db --project="${PROJECT_ID}" --format='value(connectionName)'

# Runtime and deployer service account addresses
gcloud iam service-accounts list --project="${PROJECT_ID}" --format='value(email)'
```

**Via the browser:** GitHub → repo **Settings** → **Secrets and variables** → **Actions**. Add the
five identity names (`GCP_PROJECT_ID`, `GCP_PROJECT_NUMBER`, `GCP_RUNTIME_SA`, `GCP_DEPLOYER_SA`,
`GCP_SQL_INSTANCE_CONN`) and the four branding names (`VITE_API_URL`, `VITE_TEAM_NAME`,
`VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL`) under the **Secrets** tab; add the four shape names
(`GCP_REGION`, `GCP_BACKEND_SERVICE`, `GCP_FRONTEND_SERVICE`, `GCP_AR_REPO_NAME`) under the
**Variables** tab.

> Verify with `gh secret list` and `gh variable list`. `gh secret list` shows names only: secret
> values are never readable back once set, by design. `gh variable list` also prints each value,
> which is why the branding values are secrets.

---

## Part B — Ongoing Operations

### B-1. Deploying a new version

**Option 1 — GitHub Actions (the default for routine redeploys):**

Go to GitHub → Actions → "Cloud Run CI/CD" → Run workflow. The `workflow_dispatch` run builds and pushes both images and deploys both services with the same flags as the local script — sourcing `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL` / `VITE_CARD_TEMPLATE_URL` from the repository **Secrets** set in A-8. **No local setup or exports needed.** This is the normal way to ship a new version.

**Option 2 — Local script (deploy from your machine, without CI):**

Use this only when you want to deploy without GitHub Actions (e.g. the first bootstrap deploy, or CI is unavailable). The `export`s are required because the script can't read repository secrets:

```bash
export VITE_TEAM_NAME="My Team Name"
export VITE_TEAM_LOGO_URL="https://example.com/logo.png"
bash scripts/deploy-cloudrun.sh
```

`scripts/deploy-cloudrun.sh` also requires `PROJECT_ID`, `RUNTIME_SA`, `SQL_INSTANCE_CONN`,
`BACKEND_URL`, and `FRONTEND_URL` — already exported if you're continuing your A-1 session.

**`local/deploy.env` — persist those values across sessions (optional, recommended for repeat
local deploys):**

Re-exporting five identity values every time you open a new shell gets old fast. Instead, create
`local/deploy.env` once:

```bash
# local/deploy.env — never committed; the local/ directory is already gitignored.
PROJECT_ID=<your-gcp-project-id>
REGION=us-central1
SQL_INSTANCE_CONN="${PROJECT_ID}:${REGION}:futbold-db"
RUNTIME_SA="futbold-runtime@${PROJECT_ID}.iam.gserviceaccount.com"
BACKEND_URL=https://api.<your-domain>
FRONTEND_URL=https://<your-domain>
VITE_TEAM_NAME="My Team Name"
VITE_TEAM_LOGO_URL="https://example.com/logo.png"
```

`scripts/deploy-cloudrun.sh` sources this file automatically when it exists — no flag, no export
needed for a plain run. **Anything already exported in your shell takes precedence over the
file** — a stale `local/deploy.env` can never silently override a value you deliberately set for
the current session. The script also **echoes the fully resolved deploy target** (project id,
region, both service names, Cloud SQL instance) before it builds or pushes anything, so a stale
file shows up in the output instead of silently deploying somewhere unintended — this echo is
what makes trusting a config file safe (D-04). See CLAUDE.md's "Shell env BEATS `.env.local`"
warning for the related frontend-tooling footgun — an exported shell variable can silently
outlive the session that set it — so if a deploy ever resolves to an unexpected target, check
`env | grep -E 'PROJECT_ID|RUNTIME_SA|SQL_INSTANCE_CONN'` in your current shell before suspecting
the file.

Both paths run the identical `gcloud run deploy` flags (including `--set-secrets=…:latest`), so either one picks up newly-added secret versions.

### B-2. Viewing logs

```bash
# Backend service logs
gcloud run services logs read futbold-backend \
  --limit 100 \
  --region "${REGION}" \
  --project "${PROJECT_ID}"

# Frontend service logs
gcloud run services logs read futbold-frontend \
  --limit 100 \
  --region "${REGION}" \
  --project "${PROJECT_ID}"
```

### B-3. Checking service status

```bash
gcloud run services list \
  --region="${REGION}" \
  --project="${PROJECT_ID}"
```

---

## Part C — Rotation Procedures

### C-1. Rotate Cloud SQL user password (futbold DB user)

The Cloud SQL `futbold` user password is used inside the `DATABASE_JDBC_URL` secret. Rotation requires three steps: generate a new password, apply it at Cloud SQL, and push the new JDBC URL to Secret Manager.

**Step 1: Generate a new password:**

```bash
# URL-safe form, see the note in A-3. The password stays in this shell variable for Steps 2 and 3.
DB_PW=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
# copy this into your password manager now
echo "$DB_PW"
```

**Step 2: Apply the new password to the Cloud SQL user:**

```bash
gcloud sql users set-password futbold \
  --instance=futbold-db \
  --password="$DB_PW" \
  --project="${PROJECT_ID}"
```

**Step 3: Push an updated `DATABASE_JDBC_URL` secret version:**

In the same shell, add the JDBC URL with the new password as a new Secret Manager version. The form from Step 1 needs no URL-encoding. The command adds nothing when `DB_PW` is empty, and clears it only once the version is added. In a new shell, set it again first with `IFS= read -rs DB_PW` and paste the password from your password manager:

```bash
[ -n "$DB_PW" ] && echo -n "jdbc:postgresql:///<database>?cloudSqlInstance=${SQL_INSTANCE_CONN}&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=${DB_PW}" \
  | gcloud secrets versions add DATABASE_JDBC_URL --data-file=- && unset DB_PW
```

**Step 4: Update the version pin in BOTH deploy files, then redeploy:**

`DATABASE_JDBC_URL` is pinned to version `:1` (`DATABASE_JDBC_URL=DATABASE_JDBC_URL:1`) in **both** `scripts/deploy-cloudrun.sh` AND `.github/workflows/ci-cloudrun.yml`. After adding a new version, bump the pin from `:1` to the new version number in **both** files — a stale pin in the file you don't update will silently re-break auth the next time that path deploys. (This pin is the one case where you must edit a file before redeploying; `MANAGER_PASSWORD` etc. use `:latest` and need no edit.)

Then redeploy. The default is the **GitHub Actions** workflow (Actions → "Cloud Run CI/CD" → Run workflow), which now carries the bumped pin from `ci-cloudrun.yml`. To deploy from your machine instead, run `bash scripts/deploy-cloudrun.sh` (with the `VITE_*` exports and identity values from B-1, e.g. `local/deploy.env`).

### C-2. Rotate manager/admin password

The manager password is a **human-chosen strong passphrase** — not an `openssl rand` hex string. It is typed by a human at the application login screen, so a random binary string is impractical. The operator chooses a strong passphrase and records it in their password manager. **The actual secret value is NEVER written into this repo or any documentation.**

**Step 1: Push the new password to Secret Manager:**

```bash
printf 'Value (hidden): '; IFS= read -rs PW; echo; [ -n "$PW" ] && printf %s "$PW" | gcloud secrets versions add MANAGER_PASSWORD --data-file=-; unset PW
```

Paste the new passphrase at the prompt; it is not shown and does not enter the shell history. The viewer password rotates the same way through `VIEWER_PASSWORD`, and everyone who uses that login has to be told.

Both deploy paths read `MANAGER_PASSWORD:latest`, so the new version is picked up by the next deploy automatically — no file edits and no pin bump needed (unlike the Cloud SQL rotation in C-1).

**Step 2: Redeploy to roll a fresh revision** (any normal redeploy works — it just needs to create a new revision so the running instance re-reads `:latest`):

- **Default — GitHub Actions:** GitHub → Actions → "Cloud Run CI/CD" → Run workflow. No local setup or exports needed (it uses the repository Secrets and Variables from A-8). This is the simplest way to apply the rotation.
- **Alternative — local script** (deploy from your machine, without CI):

  ```bash
  export VITE_TEAM_NAME="My Team Name"
  export VITE_TEAM_LOGO_URL="https://example.com/logo.png"
  bash scripts/deploy-cloudrun.sh
  ```

  Also requires `PROJECT_ID`, `RUNTIME_SA`, `SQL_INSTANCE_CONN`, `BACKEND_URL`, `FRONTEND_URL` — see B-1's `local/deploy.env`.

A fresh Cloud Run revision is created that reads `MANAGER_PASSWORD:latest`. Re-running the deploy script (or the GitHub Actions workflow) is the canonical rotation pickup path — no separate `run services update` command is needed.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `command not found: gcloud` | gcloud SDK not on PATH | Add the SDK `bin/` to `$PATH`, e.g. `export PATH="$HOME/google-cloud-sdk/bin:$PATH"`, or reinstall via https://cloud.google.com/sdk/docs/install |
| Cloud SQL instance creation fails — "edition not supported" or "tier requires ENTERPRISE" | `db-f1-micro` on Postgres 16 requires `--edition=ENTERPRISE` (GCP enforcement since late 2024) | `bootstrap-gcp.sh` already includes `--edition=ENTERPRISE`, but a re-run stops at step 4 (the service accounts already exist), so create the instance manually: `gcloud sql instances create futbold-db --database-version=POSTGRES_16 --tier=db-f1-micro --edition=ENTERPRISE --region=us-central1 --backup-start-time=10:00 --project="${PROJECT_ID}"` |
| `gcloud sql instances describe futbold-db` shows `enabled: false` under `backupConfiguration` | The instance was created before bootstrap carried the backup flag, or by hand. `gcloud sql instances create` with no backup flag sends no backup configuration, so backups stay off, even though its `--help` says they are on by default | Optionally take a logical copy first with `scripts/db-export-cloudsql.sh` (see `docs/DB-MIGRATION.md`). Then run `gcloud sql instances patch futbold-db --backup-start-time=10:00 --project="${PROJECT_ID}"` and re-run the A-2 describe check |
| `gcloud beta` not installed | gcloud beta component not present | Run `gcloud components install beta --quiet` |
| `docker push` fails with unauthorized | Docker not configured for Artifact Registry | Run `gcloud auth configure-docker us-central1-docker.pkg.dev` (step A-5) |
| `docker push` fails with HTTP 500 or "daemon not running" | Docker Desktop not running | Start Docker Desktop and wait for it to be ready, then retry |
| Cloud Run frontend returns 503 / health check fails | `--port=80` missing from frontend deploy | The deploy script already sets `--port=80` for the frontend. Verify it is present in any manual `gcloud run deploy` call — Cloud Run defaults to 8080 and nginx listens on 80 |
| **Backend** first request after idle takes 5–15 seconds | JVM cold start — **not expected**: the backend has run always-warm at `--min-instances=1` since 2026-07-11, so a cold start means the live revision is at `min-instances=0`. Historically a deploy could silently reset it | Check the live setting: `gcloud run services describe futbold-backend --region="${REGION}" --project="${PROJECT_ID}" --format='value(spec.template.metadata.annotations["autoscaling.knative.dev/minScale"])'` — expect `1`. If it reads `0`, redeploy (both deploy files carry `--min-instances=1`, so a normal deploy restores it). See [docs/CLOUD-RUN-COST.md](./CLOUD-RUN-COST.md) §8 |
| **Frontend** first request after idle is briefly slow | Expected — the frontend stays at `--min-instances=0` (scale-to-zero) | No action. Static nginx cold starts are sub-second; warming it costs ~$43/mo steady-state for no latency benefit ([docs/CLOUD-RUN-COST.md](./CLOUD-RUN-COST.md) §6) |
