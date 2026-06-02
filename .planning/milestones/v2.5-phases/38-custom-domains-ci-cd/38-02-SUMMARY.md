---
plan: 38-02
phase: 38-custom-domains-ci-cd
status: complete
completed: 2026-05-31
---

# Plan 38-02: GitHub Actions Cloud Run CI/CD Workflow — Summary

## Objective
Create `.github/workflows/ci-cloudrun.yml` — a `workflow_dispatch` pipeline that builds both Docker images, pushes to Artifact Registry, and deploys both Cloud Run services using WIF authentication. Satisfies GCR-06.

## What Was Built

### New file: `.github/workflows/ci-cloudrun.yml`
Single `deploy` job on `ubuntu-latest`, `environment: production`, job-level `id-token: write` permission. Triggers on `workflow_dispatch` only (never `push`). Steps: checkout → GCP WIF auth → gcloud setup → docker configure → build/push backend → build/push frontend → deploy backend → deploy frontend.

Key properties:
- WIF via `google-github-actions/auth@v2` + `futbold-deployer@example-project-000000.iam.gserviceaccount.com`
- Backend: `--cpu-boost`, `--memory=512Mi`, 9 secrets, `DATABASE_JDBC_URL:1` pin, Cloud SQL connection
- Frontend: `--memory=128Mi`, `--service-account=futbold-runtime@...` (added to match deployer SA permissions), no secrets/SQL
- VITE build args: `VITE_API_URL` (hardcoded), `VITE_TEAM_NAME`/`VITE_TEAM_LOGO_URL` from repository variables

### Updated: `scripts/deploy-cloudrun.sh`
Added `--service-account="${RUNTIME_SA}"` to the frontend deploy for consistency with the workflow.

## Deviations from Plan
1. **`--build-arg` quoting**: Values needed double-quotes (`"${{ vars.VITE_TEAM_NAME }}"`) to handle spaces in "Riverbend FC" — without quotes the shell split the value and dropped `frontend/` as the build context.
2. **`futbold-deployer` missing `serviceAccountUser` on `futbold-runtime`**: The bootstrap script never granted this binding. Added via `gcloud iam service-accounts add-iam-policy-binding`.
3. **Frontend needed `--service-account`**: The deployer SA only has `actAs` on `futbold-runtime`, not on the default Compute Engine SA that Cloud Run would use when `--service-account` is omitted. Added to both workflow and `deploy-cloudrun.sh`.

## One-Time Setup Applied
- `GCP_PROJECT_NUMBER` repository secret: `000000000000`
- `VITE_TEAM_NAME` repository variable: `Riverbend FC`
- `VITE_TEAM_LOGO_URL` repository variable: `/logo.jpeg`
- IAM binding: `futbold-deployer` → `roles/iam.serviceAccountUser` on `futbold-runtime`

## Successful Workflow Run
- Run ID: `26702326691`
- URL: https://github.com/jaimegag/futbold/actions/runs/26702326691
- Trigger: `workflow_dispatch` (confirmed — no `push` events in run history)
- Duration: ~3 minutes
- Result: `completed success` — all steps green

## Post-Run Verification
- Backend image: `us-central1-docker.pkg.dev/example-project-000000/futbold/backend:latest` ✅
- Frontend image: `us-central1-docker.pkg.dev/example-project-000000/futbold/frontend:latest` ✅
- `ci-cloudrun.yml` run history events: `["workflow_dispatch"]` only ✅
- `ci.yml` latest event: `push` (independent, unchanged) ✅
- `ci.yml` file: unchanged ✅

## Self-Check: PASSED
All acceptance criteria satisfied. GCR-06 met.
