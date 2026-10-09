#!/usr/bin/env bash
set -euo pipefail

# ── 1. Pre-flight: Required identity values (D-02) ───────────────────────────
# Nothing that identifies a GCP account, or gates who may deploy it, may be silently wrong —
# hard-fail via the existing ${VAR:?...} pattern, mirroring deploy-cloudrun.sh.
: "${PROJECT_ID:?must export PROJECT_ID before running this script (D-02)}"
: "${GITHUB_REPO:?must export GITHUB_REPO before running this script (D-02) — gates the Workload Identity Federation trust boundary}"
: "${APEX_DOMAIN:?must export APEX_DOMAIN before running this script (D-02)}"

# ── 2. Defaulted shape values ────────────────────────────────────────────────
# Renamed *_SA -> *_SA_NAME (T-79-15): this file composes each full service-account address
# at its call site from a short name + PROJECT_ID, unlike deploy-cloudrun.sh, which stores
# RUNTIME_SA as a full address. Once both scripts can read the same optional config file, a
# shared variable name meaning two different things would let a value written for one script
# silently corrupt the other — so these get distinct, self-describing names instead.
REGION="${REGION:-us-central1}"
REPO_NAME="${REPO_NAME:-futbold}"
SQL_INSTANCE="${SQL_INSTANCE:-futbold-db}"
SQL_DATABASE="${SQL_DATABASE:-futbold}"
SQL_USER="${SQL_USER:-futbold}"
RUNTIME_SA_NAME="${RUNTIME_SA_NAME:-futbold-runtime}"
DEPLOYER_SA_NAME="${DEPLOYER_SA_NAME:-futbold-deployer}"
WIF_POOL="${WIF_POOL:-github-pool}"
WIF_PROVIDER="${WIF_PROVIDER:-github-provider}"

gcloud config set project "${PROJECT_ID}"

# ── 3. Enable APIs ──────────────────────────────────────────────────────────
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  cloudresourcemanager.googleapis.com

# ── 4. Service Accounts + IAM Bindings ──────────────────────────────────────
gcloud iam service-accounts create "${RUNTIME_SA_NAME}" \
  --display-name="Futbold Cloud Run Runtime SA" \
  --project="${PROJECT_ID}"

gcloud iam service-accounts create "${DEPLOYER_SA_NAME}" \
  --display-name="Futbold GitHub Actions Deployer" \
  --project="${PROJECT_ID}"

# Runtime SA roles (project-level)
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Deployer SA roles (project-level)
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/run.developer"

# Read-only role carrying run.domainmappings.list, which roles/run.developer does NOT
# grant. Required by the deploy job's backend-origin gate
# (scripts/ci-verify-backend-origin.sh): it resolves the backend's custom domain via
# `gcloud beta run domain-mappings list` before any image build. Without this the gate
# fails closed on every deploy with PERMISSION_DENIED — observed live on run
# 31648752519 (2026-08-12), where roles/run.developer alone was insufficient.
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/run.viewer"

# Deployer SA self-impersonation (required for WIF token exchange)
gcloud iam service-accounts add-iam-policy-binding \
  "${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="serviceAccount:${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountTokenCreator"

# Deployer SA must be able to act as the runtime SA when using --service-account in gcloud run deploy
gcloud iam service-accounts add-iam-policy-binding \
  "${RUNTIME_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="serviceAccount:${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"

# ── 5. Workload Identity Federation ─────────────────────────────────────────
# Numeric project number required (not project ID string) — PITFALL 14
PROJECT_NUMBER=$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')

# On a brand-new project the WIF permissions lag behind project creation and the IAM API enable:
# Phase 119 plan 03 saw PERMISSION_DENIED on iam.workloadIdentityPools.create seconds after both.
# The list call needs the same role and has no side effect, so it is safe to repeat; the create is
# never retried. The bound makes a real denial fail loud instead of hanging.
IAM_READY_ATTEMPTS=30
IAM_READY_INTERVAL_SECONDS=10
for ((attempt = 1; attempt <= IAM_READY_ATTEMPTS; attempt++)); do
  if probe_err=$(gcloud iam workload-identity-pools list --location=global --project="${PROJECT_ID}" 2>&1 >/dev/null); then
    echo "Workload Identity Federation permissions are ready (attempt ${attempt} of ${IAM_READY_ATTEMPTS})."
    break
  fi
  if ((attempt == IAM_READY_ATTEMPTS)); then
    echo "ERROR: IAM permissions not ready after ${IAM_READY_ATTEMPTS} attempts (about $((IAM_READY_ATTEMPTS * IAM_READY_INTERVAL_SECONDS)) seconds)." >&2
    echo "${probe_err}" >&2
    exit 1
  fi
  echo "Waiting for IAM permissions on the new project to propagate (attempt ${attempt} of ${IAM_READY_ATTEMPTS})..."
  sleep "${IAM_READY_INTERVAL_SECONDS}"
done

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
  "${DEPLOYER_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${WIF_POOL}/attribute.repository/${GITHUB_REPO}" \
  --role="roles/iam.workloadIdentityUser"

# ── 6. Artifact Registry ────────────────────────────────────────────────────
gcloud artifacts repositories create "${REPO_NAME}" \
  --repository-format=docker \
  --location="${REGION}" \
  --project="${PROJECT_ID}"

# ── 7. Cloud SQL instance ────────────────────────────────────────────────────
# D-14: database and user are created via gcloud sql connect in Plan 02
# (no secrets or credentials written to this script)
# OPS-19: --backup-start-time turns on daily automated backups (UTC; Cloud SQL default of 7 retained).
# It is NOT redundant: `gcloud sql instances create --help` says backups are on by default, but a
# create with no backup flag sends no backup config, so the instance comes up with backups off.
gcloud sql instances create "${SQL_INSTANCE}" \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --edition=ENTERPRISE \
  --region="${REGION}" \
  --backup-start-time=10:00 \
  --project="${PROJECT_ID}"

# ── 8. (manual) Domain verification in Google Search Console ─────────────────
echo ""
echo "Bootstrap complete. Manual step remaining:"
echo "  Verify domain ownership for ${APEX_DOMAIN} in Google Search Console."
echo "  Start this NOW — DNS TXT propagation can take up to 48 hours."
echo "  See: https://search.google.com/search-console"
echo "  Add ${APEX_DOMAIN} as a Domain property and use the registrar auto-verify flow."
