---
phase: 37
plan: "03"
subsystem: infrastructure
tags: [gcp, cloud-run, secret-manager, flyway, cloud-sql, deploy]
dependency_graph:
  requires: [37-01, 37-02]
  provides: [cloud-run-backend, cloud-run-frontend, secret-manager-secrets, flyway-applied]
  affects: [38-custom-domains, 38-cicd]
tech_stack:
  added: []
  patterns: [cloud-run-deploy, secret-manager, cloud-sql-connector]
key_files:
  created: []
  modified: []
decisions:
  - D-max-instances-1: max-instances set to 1 for initial deploy (user preference); can be raised in Phase 38
  - D-platform-amd64: --platform linux/amd64 required for docker builds on Apple Silicon (ARM)
  - D-jdbc-newline: DATABASE_JDBC_URL had embedded newline from terminal line-wrap; fixed with tr -d '\n' before secret creation
metrics:
  duration: ~2 hours (includes troubleshooting)
  completed: "2026-05-27"
  tasks_completed: 5
  files_changed: 0
---

# Phase 37 Plan 03: Cloud Run Deployment Execution Summary

**One-liner:** 9 Secret Manager secrets created, both Cloud Run services deployed, Flyway V1–V11 applied to fresh Cloud SQL database, backend and frontend verified live.

---

## What Was Done

### Task 1: Operator exported secret values

Sourced existing values from `backend/.env` and `frontend/.env.local` using a `while IFS='=' read` loop (standard `source` failed due to unquoted values with spaces in zsh). R2_* and MANAGER_* variables not present in env files — exported manually. VITE_* branding vars sourced from `frontend/.env.local`.

**Deviations from plan:**
- `.env.local` referenced in plan does not exist at root — actual files are `.env` (root) and `frontend/.env.local`
- R2_* vars not in any env file — exported manually from Cloudflare dashboard
- MANAGER_* vars not in any env file — exported manually
- `${!v}` indirect expansion fails in zsh (history expansion conflict) — used `${(P)v}` instead
- `_VAL` suffix convention dropped for R2_* and MANAGER_* — exported with original names and used directly in gcloud commands

### Task 2: Created 9 Secret Manager secrets

All 9 secrets created in project `example-project-000000` via `printf '%s' "${VAR}" | gcloud secrets create NAME --data-file=-`.

**Deviation:** `DATABASE_JDBC_URL` secret had embedded newline from terminal line-wrap during `export DATABASE_JDBC_URL_VAL=...`. Fixed by stripping with `tr -d '\n'` before piping to Secret Manager. Secret deleted and recreated so version `:1` contains the clean value.

### Task 3: Ran scripts/deploy-cloudrun.sh

**Deviations resolved during execution:**
- **ARM architecture:** Apple Silicon Mac produces `linux/arm64` images by default; Cloud Run requires `linux/amd64`. Fixed by adding `--platform linux/amd64` to both `docker build` commands in deploy script.
- **Password auth failure:** First deploy attempt failed with `FATAL: password authentication failed for user "futbold"` — root cause was embedded newline in DATABASE_JDBC_URL secret (Task 2 deviation above). Fixed by recreating secret with clean value.
- **max-instances=20:** Cloud Run defaulted to 20 instead of the 1 set in script (from earlier failed deploy attempt). Fixed post-deploy with `gcloud run services update --max-instances=1` for both services.

**Deployed services:**
- Backend: `https://futbold-backend-000000000000.us-central1.run.app`
- Frontend: `https://futbold-frontend-000000000000.us-central1.run.app`

### Task 4: Verified backend health + Flyway

Flyway log excerpt:
```
Migrating schema "public" to version "1 - create schema"
...
Migrating schema "public" to version "11 - add guest player name columns"
Successfully applied 11 migrations to schema "public", now at version v11 (execution time 00:00.545s)
Started FutboldApplication in 18.979 seconds
```

- Backend `/api/auth/me` → HTTP 401 (Spring Security live) ✓
- Frontend `/` → HTTP 200 with `<div id="root"></div>` and bundled JS ✓

### Task 5: Operator confirmed D-08 all four points

- D-08a: Backend `/api/auth/me` returns 401 ✓
- D-08b: Flyway V1–V11 applied on fresh Cloud SQL database ✓
- D-08c: 9 secrets mounted into backend service ✓
- D-08d: Frontend SPA renders at *.run.app URL ✓
- D-01: min-instances=0 on both services (annotation confirmed via JSON) ✓
- max-instances=1 confirmed on both services ✓

---

## Service URLs

| Service | run.app URL | Custom URL (Phase 38) |
|---------|-------------|----------------------|
| Backend | https://futbold-backend-000000000000.us-central1.run.app | https://api.riverbendfc.futbold.example-project-000000.co |
| Frontend | https://futbold-frontend-000000000000.us-central1.run.app | https://riverbendfc.futbold.example-project-000000.co |

---

## Secret Manager Secrets (names only)

DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL

---

## Known Stubs

- Custom domain DNS not yet configured — Phase 38
- CORS currently set to custom domain (ALLOWED_ORIGIN); login via *.run.app URL will be blocked by CORS — expected, Phase 38 resolves this
- CI/CD deploy pipeline — Phase 38

---

## Threat Flags

None — no new threat surface beyond what was modelled in plan threat register.

---

## Self-Check: PASSED

- [x] 9 Secret Manager secrets exist in project example-project-000000
- [x] DATABASE_JDBC_URL version 1 contains triple-slash Cloud SQL Connector format
- [x] Both Cloud Run services Ready=True
- [x] Flyway V1–V11 applied — "Successfully applied 11 migrations"
- [x] Backend /api/auth/me → 401
- [x] Frontend / → 200 with React root div
- [x] min-instances=0 on both services (D-01)
- [x] max-instances=1 on both services
