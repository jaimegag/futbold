# Phase 38: Custom Domains & CI/CD - Pattern Map

**Mapped:** 2026-05-29
**Files analyzed:** 1 new file to create
**Analogs found:** 1 / 1

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `.github/workflows/ci-cloudrun.yml` | config (CI/CD workflow) | event-driven (workflow_dispatch) | `.github/workflows/ci.yml` | role-match (same role, different trigger and deploy target) |

> Domain mapping is delivered as manual PLAN.md task steps only (D-03) — no new script file is created.

---

## Pattern Assignments

### `.github/workflows/ci-cloudrun.yml` (CI/CD workflow, workflow_dispatch)

**Analog:** `.github/workflows/ci.yml`

**Trigger pattern** (ci.yml lines 3-6) — INVERT this: `ci-cloudrun.yml` must use `workflow_dispatch` ONLY. Omit `push:` trigger entirely so it never fires on pushes to main.

```yaml
# ci.yml uses both — ci-cloudrun.yml must use ONLY workflow_dispatch:
on:
  workflow_dispatch:
```

**Checkout + working-directory pattern** (ci.yml lines 14-16, 27-32):
```yaml
steps:
  - uses: actions/checkout@v5
```
Note: `ci-cloudrun.yml` runs docker build from the repo root (not per-service working-directory), so do NOT set `defaults.run.working-directory`. Commands reference `backend/` and `frontend/` as subdirectory paths directly (matching deploy-cloudrun.sh PITFALL 26 note).

**WIF auth pattern** — No WIF auth block exists yet in `ci.yml` (it uses Railway token). The new workflow needs WIF. Use `google-github-actions/auth@v2` with the values established in Phase 36:

```yaml
- name: Authenticate to GCP
  uses: google-github-actions/auth@v2
  with:
    workload_identity_provider: 'projects/${{ secrets.GCP_PROJECT_NUMBER }}/locations/global/workloadIdentityPools/github-pool/providers/github-provider'
    service_account: 'futbold-deployer@example-project-000000.iam.gserviceaccount.com'

- name: Set up Cloud SDK
  uses: google-github-actions/setup-gcloud@v2

- name: Configure Docker for Artifact Registry
  run: gcloud auth configure-docker us-central1-docker.pkg.dev --quiet
```

Values:
- WIF pool/provider: `github-pool` / `github-provider` (Phase 36)
- Deployer SA: `futbold-deployer@example-project-000000.iam.gserviceaccount.com` (Phase 36 D-05)
- Artifact Registry region prefix: `us-central1-docker.pkg.dev` (Phase 36 D-04)
- `GCP_PROJECT_NUMBER` must be stored as a GitHub Actions secret (numeric, not project ID string — Phase 36 bootstrap-gcp.sh line 64 shows how it is obtained)

**Build + push pattern — Backend** (deploy-cloudrun.sh lines 26-28):
```yaml
- name: Build backend image
  run: |
    docker build --platform linux/amd64 \
      -t us-central1-docker.pkg.dev/example-project-000000/futbold/backend:latest \
      backend/

- name: Push backend image
  run: docker push us-central1-docker.pkg.dev/example-project-000000/futbold/backend:latest
```

**Build + push pattern — Frontend** (deploy-cloudrun.sh lines 33-35):
```yaml
- name: Build frontend image
  run: |
    docker build --platform linux/amd64 \
      --build-arg VITE_API_URL="https://api.riverbendfc.futbold.example-project-000000.co" \
      --build-arg VITE_TEAM_NAME="${{ vars.VITE_TEAM_NAME }}" \
      --build-arg VITE_TEAM_LOGO_URL="${{ vars.VITE_TEAM_LOGO_URL }}" \
      -t us-central1-docker.pkg.dev/example-project-000000/futbold/frontend:latest \
      frontend/

- name: Push frontend image
  run: docker push us-central1-docker.pkg.dev/example-project-000000/futbold/frontend:latest
```

Note on `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL`: these are non-sensitive branding values. Store as GitHub Actions repository **variables** (`vars.*`), not secrets — they are public team branding (CONTEXT.md Specifics). `VITE_API_URL` is static and can be hardcoded directly in the workflow.

**Deploy backend pattern** (deploy-cloudrun.sh lines 43-56) — replicate all mandatory flags verbatim:
```yaml
- name: Deploy backend to Cloud Run
  run: |
    gcloud run deploy futbold-backend \
      --image=us-central1-docker.pkg.dev/example-project-000000/futbold/backend:latest \
      --region=us-central1 \
      --platform=managed \
      --service-account=futbold-runtime@example-project-000000.iam.gserviceaccount.com \
      --set-cloudsql-instances=example-project-000000:us-central1:futbold-db \
      --set-secrets="DATABASE_JDBC_URL=DATABASE_JDBC_URL:1,ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest,MANAGER_USERNAME=MANAGER_USERNAME:latest,MANAGER_PASSWORD=MANAGER_PASSWORD:latest,R2_ACCOUNT_ID=R2_ACCOUNT_ID:latest,R2_ACCESS_KEY_ID=R2_ACCESS_KEY_ID:latest,R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest,R2_BUCKET_NAME=R2_BUCKET_NAME:latest,R2_PUBLIC_URL=R2_PUBLIC_URL:latest" \
      --set-env-vars=SPRING_PROFILES_ACTIVE=prod \
      --min-instances=0 \
      --max-instances=1 \
      --memory=512Mi \
      --cpu-boost \
      --allow-unauthenticated \
      --project=example-project-000000
```

**Deploy frontend pattern** (deploy-cloudrun.sh lines 62-69) — no SA, secrets, or Cloud SQL:
```yaml
- name: Deploy frontend to Cloud Run
  run: |
    gcloud run deploy futbold-frontend \
      --image=us-central1-docker.pkg.dev/example-project-000000/futbold/frontend:latest \
      --region=us-central1 \
      --platform=managed \
      --min-instances=0 \
      --max-instances=1 \
      --memory=128Mi \
      --allow-unauthenticated \
      --project=example-project-000000
```

**Job structure pattern** (ci.yml lines 8-68) — `ci-cloudrun.yml` collapses to a single `deploy` job (no test jobs). D-01 decision: skip tests entirely. D-02 decision: always deploy both services together in one job, no `workflow_dispatch` inputs:

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v5
      # ... WIF auth, docker configure, build backend, push backend,
      #     build frontend, push frontend, deploy backend, deploy frontend
```

**Environment declaration** (ci.yml line 52): Use `environment: production` — matches the existing Railway deploy job pattern. This enforces any environment protection rules already configured in the GitHub repo.

---

## Shared Patterns

### Script variable style
**Source:** `scripts/deploy-cloudrun.sh` lines 4-16, `scripts/bootstrap-gcp.sh` lines 4-17

All GCP identifiers (project, region, service names, repo path) are declared as variables at the top. The GitHub Actions workflow should either inline these or express them as `env:` block at the job level — do not scatter raw string literals across steps.

### Mandatory `--platform linux/amd64` on docker build
**Source:** `scripts/deploy-cloudrun.sh` lines 26, 33

Always pass `--platform linux/amd64` on `docker build` — Cloud Run runs on linux/amd64. Omitting this flag causes silent failures when building on Apple Silicon dev machines (not relevant in GitHub Actions ubuntu runners, but the flag is harmless and must be kept for consistency with the script).

### Secret Manager version pinning for DATABASE_JDBC_URL
**Source:** `scripts/deploy-cloudrun.sh` line 49 (`DATABASE_JDBC_URL:1`)

`DATABASE_JDBC_URL` is always pinned to version `:1` in `--set-secrets`. All other secrets use `:latest`. This prevents rotation-induced auth failures (deploy-cloudrun.sh comment, PITFALL 11).

### `--cpu-boost` on backend only
**Source:** `scripts/deploy-cloudrun.sh` line 54 (backend), line 65 (frontend — absent)

`--cpu-boost` is backend-only. Flyway migrations run on startup and require full vCPU to avoid timeout. Frontend is a static nginx server — no startup work requiring CPU boost.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| (none) | — | — | All files have analogs |

> Domain mapping gcloud commands have no script analog in this repo (D-03 — manual steps only). The PLAN.md should derive the exact commands from CONTEXT.md Specifics and PITFALLS.md rather than from any codebase file.

---

## Metadata

**Analog search scope:** `.github/workflows/`, `scripts/`
**Files scanned:** 3 (`ci.yml`, `deploy-cloudrun.sh`, `bootstrap-gcp.sh`)
**Pattern extraction date:** 2026-05-29
