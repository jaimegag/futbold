---
plan: 39-04
phase: 39-developer-documentation
status: complete
requirements_addressed:
  - DOC-07
  - DOC-08
---

# Plan 39-04 Summary: Backend README Created

## What Was Built

Created `backend/README.md` (new file) as the backend deployment and operations reference. Contains a unified env var table covering both Railway and GCP Cloud Run with a Platform column, R2 optional fallback documentation, and a script-first GCP Cloud Run runbook.

## Key Files

### Created
- `backend/README.md` — new file documenting all backend env vars and GCP Cloud Run setup procedure

## Final backend/README.md Structure

1. `# Backend` — intro linking to root README
2. `## Local Development` — short section with `mvn spring-boot:run` and reference to root README
3. `## Environment Variables` — unified table (Railway + GCR, Platform column) + R2 fallback note
4. `## GCP Cloud Run Setup`
   - `### One-Time Bootstrap` — `bash scripts/bootstrap-gcp.sh` + what the script does
   - `### Manual Post-Script Steps` — 5 steps: domain verification, Cloud SQL DB/user creation, Secret Manager population, domain mapping, first deploy
   - `### What CI/CD Handles Automatically` — `.github/workflows/ci-cloudrun.yml` automation summary

## Env Var Table Coverage

All vars from `application.yml` and `application-prod.yml` documented:

| Variable | Platform | Required |
|----------|----------|----------|
| `SPRING_PROFILES_ACTIVE` | Both | Yes |
| `DATABASE_JDBC_URL` | Both | Yes |
| `ALLOWED_ORIGIN` | Both | Yes |
| `MANAGER_USERNAME` | Both | Yes |
| `MANAGER_PASSWORD` | Both | Yes |
| `APP_TEAM_NAME` | Both | No |
| `APP_TEAM_LOGO_URL` | Both | No |
| `R2_ACCOUNT_ID` | Both | No |
| `R2_ACCESS_KEY_ID` | Both | No |
| `R2_SECRET_ACCESS_KEY` | Both | No |
| `R2_BUCKET_NAME` | Both | No |
| `R2_PUBLIC_URL` | Both | No |

R2 fallback: when R2_* vars are unset, backend falls back to local file storage at `uploads/photos`.

## Manual vs CI/CD Split

**Manual (post-bootstrap):** domain verification, Cloud SQL DB/user creation, Secret Manager secret population, domain mapping, first deploy via `scripts/deploy-cloudrun.sh`.

**CI/CD automated:** GCP authentication via Workload Identity Federation, Docker image build + push to Artifact Registry, Cloud Run service deployment with secrets and `--port=80` for frontend.

## Requirements Coverage

- **DOC-07** ✅ — Unified env var table with Platform column (Railway / GCR / Both), all vars from application.yml and application-prod.yml documented
- **DOC-08** ✅ — GCP Cloud Run Setup section: script-first (`bash scripts/bootstrap-gcp.sh`), manual post-script steps, CI/CD automation summary; R2 vars documented as optional with fallback

## Self-Check: PASSED

All acceptance criteria verified:
- `backend/README.md` exists (new file)
- `# Backend` as first heading
- `## Environment Variables`, `## GCP Cloud Run Setup`, `### One-Time Bootstrap`, `### Manual Post-Script Steps`, `### What CI/CD Handles Automatically` all present
- All 12 env vars in table (SPRING_PROFILES_ACTIVE, DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD, APP_TEAM_NAME, APP_TEAM_LOGO_URL, R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL)
- R2 vars marked Required: No with fallback note
- `bash scripts/bootstrap-gcp.sh`, `scripts/deploy-cloudrun.sh`, `ci-cloudrun.yml` all referenced
- `Workload Identity Federation` and `Secret Manager` mentioned
- `Google Search Console` mentioned (domain verification)
- Link to `../docs/CLOUDFLARE-R2-SETUP.md` present
- `mvn spring-boot:run` present, no `./mvnw`
- No `VITE_CARD_TEMPLATE_URL`
