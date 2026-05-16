# Research Summary — v2.5 Cloud Run & Bug Fixes

**Project:** Futbold v2.5
**Researched:** 2026-05-16
**Sources:** STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md
**Confidence:** HIGH for architecture decisions and GCP service choices; MEDIUM for exact library versions (verify at bootstrap time)

---

## Executive Summary

The Cloud Run milestone adds an alternative production deployment path alongside Railway. The architectural impact is minimal — **one new Maven dependency, no new Spring profile, no Dockerf ile changes, and no application code changes beyond the pom.xml**. The complexity is concentrated in GCP bootstrap (IAM, WIF, Cloud SQL setup) and the GitHub Actions workflow. The existing `application-prod.yml` works on Cloud Run without modification because Cloud Run's environment mirrors Railway's (reverse proxy, cross-origin session, env var injection).

The highest-risk pitfalls are all operational: wrong JDBC URL format, missing `--set-cloudsql-instances` flag, forgetting to create the database before first deploy, and Spring Boot cold starts at `min-instances=0`. All are well-understood and preventable with explicit phase plan steps.

---

## Stack Additions

| Addition | Type | Why |
|----------|------|-----|
| `postgres-socket-factory` Maven dependency | Backend only | Cloud SQL Connector — IAM-authenticated TLS tunnel to Cloud SQL in-process |
| GCP APIs (7) | GCP project config | Cloud Run, Artifact Registry, Cloud SQL, Secret Manager, IAM, IAM Credentials, CRM |
| Artifact Registry (1 repo) | GCP infrastructure | Docker image storage; Container Registry is deprecated |
| Cloud SQL for Postgres 16 | GCP infrastructure | Production database; replaces Railway Postgres plugin |
| Google Secret Manager (9 secrets) | GCP infrastructure | All backend secrets; mounted as env vars via `--set-secrets` |
| Workload Identity Federation | GCP IAM | Keyless GitHub Actions → GCP auth; no stored service account keys |
| `deploy-cloudrun.yml` GitHub Actions workflow | CI/CD | `workflow_dispatch` Cloud Run deploy; independent of Railway `ci.yml` |

**What does NOT change:** `application-prod.yml`, Spring Security config, CORS config, session cookie settings, existing Dockerfiles, `nginx.conf`, `ci.yml`, `docker-compose.yml`, Cloudflare R2 storage.

---

## Feature Table Stakes

All 6 GCR requirements are table stakes — none is optional:

| Requirement | What It Delivers |
|-------------|-----------------|
| GCR-01: GCP Bootstrap | APIs enabled, service accounts, WIF, Artifact Registry, domain verification |
| GCR-02: Backend on Cloud Run | Spring Boot + Cloud SQL; secrets from Secret Manager; always-warm with `min-instances 1` |
| GCR-03: Frontend on Cloud Run | Nginx serving static React bundle; `--port 80` |
| GCR-04: Secrets in Secret Manager | All 9 backend secrets stored and injected; no plaintext credentials |
| GCR-05: Custom Domains | Both services on custom domains; auto-TLS via GCP |
| GCR-06: GitHub Actions workflow | `workflow_dispatch` build + push to Artifact Registry + deploy both services |

**Strongly recommended additions (include in phase plans):**
- `--min-instances 1` on backend — eliminates 15–20s Spring Boot cold starts (~$10/month)
- `--cpu-boost` on backend deploy — prevents Flyway from being throttled during startup
- `--memory 512Mi` on backend, `--memory 128Mi` on frontend
- `--max-instances 3` on backend — caps connections at 15 (safe for Cloud SQL db-g1-small)

---

## Architecture Integration Points

**New components introduced:**
- 1 Artifact Registry repo (`futbold`) with 2 image paths (`/backend`, `/frontend`)
- 1 Cloud SQL Postgres 16 instance + database + user
- 9 Secret Manager secrets
- 2 Cloud Run services (backend + frontend)
- 2 service accounts (runtime SA + deployer SA)
- 1 Workload Identity pool + provider
- 2 Cloud Run domain mappings (custom domains)

**Modified components:**
- `backend/pom.xml` — add `postgres-socket-factory` dependency
- `.github/workflows/` — add new `deploy-cloudrun.yml`
- `DATABASE_JDBC_URL` env var value — Cloud SQL Connector format (same variable name, different value)

**Key architectural facts:**
- JDBC URL changes from `jdbc:postgresql://HOST:5432/db` → `jdbc:postgresql:///db?cloudSqlInstance=...&socketFactory=...`
- `VITE_*` vars must be Docker build args (baked at build time) — cannot come from Secret Manager
- `ALLOWED_ORIGIN` bootstrap sequence: deploy backend first → get frontend URL → update secret → redeploy backend
- Flyway runs migrations on first deploy from a clean Cloud SQL database — `baseline-on-migrate: false` is correct
- `--port 80` on frontend `gcloud run deploy` eliminates any Nginx config change

---

## Watch Out For

**Critical — will block deployment:**
1. **Missing `--set-cloudsql-instances`** — Cloud SQL socket not created; connector fails silently
2. **Database not created before first deploy** — Flyway gets "database does not exist" error, looks like connection failure
3. **JDBC URL format** — Railway TCP format (`//host:5432/db`) does NOT work with Cloud SQL Connector
4. **WIF numeric project number** — provider path requires `projects/1234567890/...` not project ID string

**High — causes hard-to-diagnose failures:**
5. **`min-instances=0` on backend** — 15–20s cold start; appears broken on first daily use
6. **`VITE_*` from Secret Manager** — Vite bakes vars at build time; runtime injection doesn't reach the bundle
7. **`ALLOWED_ORIGIN` not updated** — all API calls return CORS 403 before custom domains are mapped
8. **Domain ownership not verified early** — blocks GCR-05; can take 48 hours to propagate

**Medium — preventable with correct commands:**
9. **CPU throttling during Flyway** — add `--cpu-boost` to backend deploy
10. **`id-token: write` missing** — WIF fails; add to every job that uses `google-github-actions/auth@v2`
11. **Wrong docker build context** — use `docker build backend/` not `-f backend/Dockerfile .`
12. **Cloud Run region without domain mapping** — use `us-central1`

---

## Roadmap Implications

**Suggested phase structure:**

| Phase | Focus | Key Deliverables |
|-------|-------|-----------------|
| Bug Fixes | BUG-03, BUG-04, BUG-05 | Fix PlayerTradingCard query key, conditional queries, isFetching |
| GCP Bootstrap | GCR-01 | Enable APIs; create SAs + WIF; Artifact Registry; Cloud SQL; Secret Manager; domain verification |
| Backend Deploy | GCR-02 + GCR-04 | Add `postgres-socket-factory`; create database; deploy backend to Cloud Run; verify Flyway + app starts |
| Frontend Deploy | GCR-03 | Deploy frontend to Cloud Run with `--port 80`; verify SPA loads + API calls work |
| Custom Domains + CI/CD | GCR-05 + GCR-06 | Map domains; update ALLOWED_ORIGIN; build `deploy-cloudrun.yml` workflow |

**Phase dependency order:** GCP Bootstrap → Backend Deploy → Frontend Deploy → Custom Domains + CI/CD. Bug Fixes are independent and can be done first.

---

## Verify at Bootstrap Time

Before writing any implementation code, confirm:
1. `postgres-socket-factory` latest version — [mvnrepository.com](https://mvnrepository.com/artifact/com.google.cloud.sql/postgres-socket-factory)
2. Cloud SQL `max_connections` after instance creation — `SHOW max_connections;`
3. WIF `attribute-mapping` attribute names — current `github-actions/auth` README
4. Domain mapping availability in chosen region — `gcloud run domain-mappings list --region=us-central1`
