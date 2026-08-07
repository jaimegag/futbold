#!/usr/bin/env bash
set -euo pipefail

# ── Configuration resolution ─────────────────────────────────────────────────
# SCRIPT_DIR resolution (idiom from db-import-cloudsql.sh) so the optional
# config-file lookup below works from any working directory, not just the
# repo root.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

# Optional gitignored local config file (D-03). Silent when absent — a deploy
# with everything already exported in the shell works exactly as before.
DEPLOY_ENV_FILE="${REPO_ROOT}/local/deploy.env"

# Every variable this script resolves from config, required and defaulted
# alike. Used below to give the shell precedence over the config file (D-03):
# a plain `source` would let the file clobber a value the operator already
# exported, which is the opposite of the required behavior.
MANAGED_VARS=(
  PROJECT_ID RUNTIME_SA SQL_INSTANCE_CONN BACKEND_URL FRONTEND_URL
  VITE_TEAM_NAME VITE_TEAM_LOGO_URL
  REGION BACKEND_SERVICE FRONTEND_SERVICE AR_REPO_NAME VITE_API_URL VITE_CARD_TEMPLATE_URL
)

if [[ -f "${DEPLOY_ENV_FILE}" ]]; then
  # Capture each managed variable's pre-source (i.e. shell-exported) value.
  for _mv in "${MANAGED_VARS[@]}"; do
    printf -v "_PRESOURCE_${_mv}" '%s' "${!_mv:-}"
  done

  # shellcheck disable=SC1090
  source "${DEPLOY_ENV_FILE}"

  # Restore any managed variable that had a non-empty value before sourcing,
  # so a value already exported in the shell always wins over the file,
  # regardless of what assignment form the file used.
  for _mv in "${MANAGED_VARS[@]}"; do
    _holder="_PRESOURCE_${_mv}"
    if [[ -n "${!_holder}" ]]; then
      printf -v "${_mv}" '%s' "${!_holder}"
    fi
    unset "${_holder}"
  done
  unset _mv _holder
fi

# ── 1. Pre-flight: Required identity values (D-02) ──────────────────────────
# Nothing that identifies a GCP account may be silently wrong — hard-fail via
# the existing ${VAR:?...} pattern on every required identity value.
: "${PROJECT_ID:?must export PROJECT_ID before running this script (D-02)}"
: "${RUNTIME_SA:?must export RUNTIME_SA before running this script (D-02)}"
: "${SQL_INSTANCE_CONN:?must export SQL_INSTANCE_CONN before running this script (D-02)}"
: "${BACKEND_URL:?must export BACKEND_URL before running this script (D-02)}"
: "${FRONTEND_URL:?must export FRONTEND_URL before running this script (D-02)}"
# Caller must export VITE_TEAM_NAME and VITE_TEAM_LOGO_URL before running (D-06).
# These are public branding values baked at Docker build time — not in Secret Manager.
: "${VITE_TEAM_NAME:?must export VITE_TEAM_NAME before running this script (D-06)}"
: "${VITE_TEAM_LOGO_URL:?must export VITE_TEAM_LOGO_URL before running this script (D-06)}"

# ── 2. Defaulted shape values ────────────────────────────────────────────────
REGION="${REGION:-us-central1}"
BACKEND_SERVICE="${BACKEND_SERVICE:-futbold-backend}"
FRONTEND_SERVICE="${FRONTEND_SERVICE:-futbold-frontend}"
AR_REPO_NAME="${AR_REPO_NAME:-futbold}"
VITE_API_URL="${VITE_API_URL:-${BACKEND_URL}}"
VITE_CARD_TEMPLATE_URL="${VITE_CARD_TEMPLATE_URL:-}"

# ── 3. Derived values, never stored (D-06: derivation over duplication) ─────
REPO="${REGION}-docker.pkg.dev/${PROJECT_ID}/${AR_REPO_NAME}"

# ── 4. Resolved-target echo (D-04) ───────────────────────────────────────────
# Mitigates a stale local/deploy.env silently retargeting the deploy at an
# unintended GCP project — must print before any mutating gcloud/docker call.
echo "Resolved deploy target:"
echo "  Project ID          : ${PROJECT_ID}"
echo "  Region               : ${REGION}"
echo "  Backend service      : ${BACKEND_SERVICE}"
echo "  Frontend service     : ${FRONTEND_SERVICE}"
echo "  Cloud SQL instance   : ${SQL_INSTANCE_CONN}"
echo ""

gcloud config set project "${PROJECT_ID}"

# ── 5. Build + Push Backend Image ────────────────────────────────────────────
# Context is backend/ — Dockerfile uses relative COPY paths (PITFALL 26)
docker build --platform linux/amd64 -t "${REPO}/backend:latest" backend/

docker push "${REPO}/backend:latest"

# ── 6. Build + Push Frontend Image ───────────────────────────────────────────
# VITE_* vars baked at build time — cannot come from Secret Manager (PITFALL 10)
# build-args passed from caller's shell env (D-06); context is frontend/ (PITFALL 26)
docker build --platform linux/amd64 --build-arg VITE_API_URL="${VITE_API_URL}" --build-arg VITE_TEAM_NAME="${VITE_TEAM_NAME}" --build-arg VITE_TEAM_LOGO_URL="${VITE_TEAM_LOGO_URL}" --build-arg VITE_CARD_TEMPLATE_URL="${VITE_CARD_TEMPLATE_URL:-}" -t "${REPO}/frontend:latest" frontend/

docker push "${REPO}/frontend:latest"

# ── 7. Deploy Backend Cloud Run Service ──────────────────────────────────────
# Mandatory flags: service-account (PITFALL 3), set-cloudsql-instances (PITFALL 2),
# 512Mi RAM (PITFALL 8), full vCPU at startup so Flyway migrations don't time out (PITFALL 9).
# Limit to 1 replica for initial deploy: 5-pool x 1 = 5 conns, well within db-f1-micro 25-conn cap (PITFALL 5).
# Zero idle instances per D-01 decision.
# DATABASE_JDBC_URL pinned to :1 to prevent rotation-induced auth failures (PITFALL 11).
gcloud run deploy "${BACKEND_SERVICE}" \
  --image="${REPO}/backend:latest" \
  --region="${REGION}" \
  --platform=managed \
  --service-account="${RUNTIME_SA}" \
  --set-cloudsql-instances="${SQL_INSTANCE_CONN}" \
  --set-secrets="DATABASE_JDBC_URL=DATABASE_JDBC_URL:1,ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest,MANAGER_USERNAME=MANAGER_USERNAME:latest,MANAGER_PASSWORD=MANAGER_PASSWORD:latest,VIEWER_USERNAME=VIEWER_USERNAME:latest,VIEWER_PASSWORD=VIEWER_PASSWORD:latest,R2_ACCOUNT_ID=R2_ACCOUNT_ID:latest,R2_ACCESS_KEY_ID=R2_ACCESS_KEY_ID:latest,R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest,R2_BUCKET_NAME=R2_BUCKET_NAME:latest,R2_PUBLIC_URL=R2_PUBLIC_URL:latest" \
  --set-env-vars="SPRING_PROFILES_ACTIVE=prod" \
  --min-instances=1 \
  --max-instances=1 \
  --memory=512Mi \
  --cpu-boost \
  --allow-unauthenticated \
  --project="${PROJECT_ID}"

# ── 8. Deploy Frontend Cloud Run Service ─────────────────────────────────────
# Static file server — no SA, secrets, or Cloud SQL needed (frontend has no backend deps).
# --port=80: nginx listens on port 80 (static config); Cloud Run must route to 80 explicitly.
gcloud run deploy "${FRONTEND_SERVICE}" \
  --image="${REPO}/frontend:latest" \
  --region="${REGION}" \
  --platform=managed \
  --service-account="${RUNTIME_SA}" \
  --port=80 \
  --min-instances=0 \
  --max-instances=1 \
  --memory=128Mi \
  --allow-unauthenticated \
  --project="${PROJECT_ID}"

# ── 9. Print Service URLs ────────────────────────────────────────────────────
BACKEND_RUN_URL=$(gcloud run services describe "${BACKEND_SERVICE}" \
  --region="${REGION}" \
  --format='value(status.url)' \
  --project="${PROJECT_ID}")

FRONTEND_RUN_URL=$(gcloud run services describe "${FRONTEND_SERVICE}" \
  --region="${REGION}" \
  --format='value(status.url)' \
  --project="${PROJECT_ID}")

echo ""
echo "Deploy complete."
echo "  Backend  run.app URL : ${BACKEND_RUN_URL}"
echo "  Frontend run.app URL : ${FRONTEND_RUN_URL}"
echo "  Backend  custom URL  : ${BACKEND_URL}"
echo "  Frontend custom URL  : ${FRONTEND_URL}"
echo ""
echo "Next: verify Flyway ran:"
echo "  gcloud run services logs read ${BACKEND_SERVICE} --limit 100 --region ${REGION} --project ${PROJECT_ID}"
