#!/usr/bin/env bash
set -euo pipefail

# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
REPO="us-central1-docker.pkg.dev/example-project-000000/futbold"
BACKEND_SERVICE="futbold-backend"
FRONTEND_SERVICE="futbold-frontend"
RUNTIME_SA="futbold-runtime@example-project-000000.iam.gserviceaccount.com"
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
BACKEND_URL="https://api.riverbendfc.futbold.example-project-000000.co"
FRONTEND_URL="https://riverbendfc.futbold.example-project-000000.co"
VITE_API_URL="https://api.riverbendfc.futbold.example-project-000000.co"

gcloud config set project "${PROJECT_ID}"

# ── 1. Pre-flight: Verify Secrets Exist ──────────────────────────────────────
# Caller must export VITE_TEAM_NAME and VITE_TEAM_LOGO_URL before running (D-06).
# These are public branding values baked at Docker build time — not in Secret Manager.
: "${VITE_TEAM_NAME:?must export VITE_TEAM_NAME before running this script (D-06)}"
: "${VITE_TEAM_LOGO_URL:?must export VITE_TEAM_LOGO_URL before running this script (D-06)}"

# ── 2. Build + Push Backend Image ────────────────────────────────────────────
# Context is backend/ — Dockerfile uses relative COPY paths (PITFALL 26)
docker build --platform linux/amd64 -t "${REPO}/backend:latest" backend/

docker push "${REPO}/backend:latest"

# ── 3. Build + Push Frontend Image ───────────────────────────────────────────
# VITE_* vars baked at build time — cannot come from Secret Manager (PITFALL 10)
# build-args passed from caller's shell env (D-06); context is frontend/ (PITFALL 26)
docker build --platform linux/amd64 --build-arg VITE_API_URL="${VITE_API_URL}" --build-arg VITE_TEAM_NAME="${VITE_TEAM_NAME}" --build-arg VITE_TEAM_LOGO_URL="${VITE_TEAM_LOGO_URL}" --build-arg VITE_CARD_TEMPLATE_URL="${VITE_CARD_TEMPLATE_URL:-}" -t "${REPO}/frontend:latest" frontend/

docker push "${REPO}/frontend:latest"

# ── 4. Deploy Backend Cloud Run Service ──────────────────────────────────────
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
  --min-instances=0 \
  --max-instances=1 \
  --memory=512Mi \
  --cpu-boost \
  --allow-unauthenticated \
  --project="${PROJECT_ID}"

# ── 5. Deploy Frontend Cloud Run Service ─────────────────────────────────────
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

# ── 6. Print Service URLs ────────────────────────────────────────────────────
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
