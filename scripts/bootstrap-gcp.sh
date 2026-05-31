#!/usr/bin/env bash
set -euo pipefail

# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
REPO_NAME="futbold"
SQL_INSTANCE="futbold-db"
SQL_DATABASE="futbold"
SQL_USER="futbold"
RUNTIME_SA="futbold-runtime"
DEPLOYER_SA="futbold-deployer"
WIF_POOL="github-pool"
WIF_PROVIDER="github-provider"
GITHUB_REPO="jaimegag/futbold"

gcloud config set project "${PROJECT_ID}"

# ── 1. Enable APIs ──────────────────────────────────────────────────────────
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  cloudresourcemanager.googleapis.com

# ── 2. Service Accounts + IAM Bindings ──────────────────────────────────────
gcloud iam service-accounts create "${RUNTIME_SA}" \
  --display-name="Futbold Cloud Run Runtime SA" \
  --project="${PROJECT_ID}"

gcloud iam service-accounts create "${DEPLOYER_SA}" \
  --display-name="Futbold GitHub Actions Deployer" \
  --project="${PROJECT_ID}"

# Runtime SA roles (project-level)
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Deployer SA roles (project-level)
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/run.developer"

# Deployer SA self-impersonation (required for WIF token exchange)
gcloud iam service-accounts add-iam-policy-binding \
  "${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountTokenCreator"

# Deployer SA must be able to act as the runtime SA when using --service-account in gcloud run deploy
gcloud iam service-accounts add-iam-policy-binding \
  "${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

# ── 3. Workload Identity Federation ─────────────────────────────────────────
# Numeric project number required (not project ID string) — PITFALL 14
PROJECT_NUMBER=$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')

gcloud iam workload-identity-pools create "${WIF_POOL}" \
  --location=global \
  --project="${PROJECT_ID}"

gcloud iam workload-identity-pools providers create-oidc "${WIF_PROVIDER}" \
  --location=global \
  --workload-identity-pool="${WIF_POOL}" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition="attribute.repository == '${GITHUB_REPO}'" \
  --project="${PROJECT_ID}"

# Bind deployer SA to WIF pool (principalSet uses numeric project number)
gcloud iam service-accounts add-iam-policy-binding \
  "${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${WIF_POOL}/attribute.repository/${GITHUB_REPO}" \
  --role="roles/iam.workloadIdentityUser"

# ── 4. Artifact Registry ────────────────────────────────────────────────────
gcloud artifacts repositories create "${REPO_NAME}" \
  --repository-format=docker \
  --location="${REGION}" \
  --project="${PROJECT_ID}"

# ── 5. Cloud SQL instance ────────────────────────────────────────────────────
# D-14: database and user are created via gcloud sql connect in Plan 02
# (no secrets or credentials written to this script)
gcloud sql instances create "${SQL_INSTANCE}" \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --edition=ENTERPRISE \
  --region="${REGION}" \
  --project="${PROJECT_ID}"

# ── 6. (manual) Domain verification in Google Search Console ─────────────────
echo ""
echo "Bootstrap complete. Manual step remaining:"
echo "  Verify domain ownership for example-project-000000.co in Google Search Console."
echo "  Start this NOW — DNS TXT propagation can take up to 48 hours."
echo "  See: https://search.google.com/search-console"
echo "  Add example-project-000000.co as a Domain property and use the registrar auto-verify flow."
