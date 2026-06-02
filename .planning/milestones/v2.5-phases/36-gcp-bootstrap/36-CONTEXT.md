# Phase 36: GCP Bootstrap - Context

**Gathered:** 2026-05-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Provision all GCP infrastructure prerequisites so that a Cloud Run deployment can happen at any time — APIs enabled, IAM service accounts and roles configured, Workload Identity Federation wired to GitHub Actions, Artifact Registry repo ready to receive images, Cloud SQL Postgres 16 instance running with an empty database, and domain ownership verified. No application code changes in this phase except adding the `postgres-socket-factory` Maven dependency (needed by later phases — safe to add now).

</domain>

<decisions>
## Implementation Decisions

### GCP Project
- **D-01:** GCP project `example-project-000000` already exists. The plan starts with `gcloud config set project example-project-000000` — no project creation step needed.
- **D-02:** Region: `us-central1` (the only GCP region that supports Cloud Run domain mappings).
- **D-03:** Cloud SQL: instance name `futbold-db`, database name `futbold`, database user `futbold`, tier `db-f1-micro` (free tier, 25-connection cap; `max-pool-size: 5` × max 3 Cloud Run instances = 15 connections — within cap with headroom).
- **D-04:** Artifact Registry: repository name `futbold` in `us-central1`. Image paths: `us-central1-docker.pkg.dev/example-project-000000/futbold/backend` and `.../frontend`.
- **D-05:** Two service accounts:
  - `futbold-runtime@example-project-000000.iam.gserviceaccount.com` — used by Cloud Run services at runtime (Cloud SQL Client + Secret Manager Secret Accessor roles)
  - `futbold-deployer@example-project-000000.iam.gserviceaccount.com` — impersonated by GitHub Actions via WIF (Artifact Registry Writer + Cloud Run Developer roles)
- **D-06:** `min-instances: 0` for both Cloud Run services (scale to zero; cold starts accepted). This is a runtime config for Phase 37 — noted here so the plan doesn't configure `min-instances 1`.

### Custom Domains
- **D-07:** Frontend domain: `riverbendfc.futbold.example-project-000000.co`
- **D-08:** Backend domain: `api.riverbendfc.futbold.example-project-000000.co`
- **D-09:** DNS is managed via Google Domains / Squarespace. Google Search Console domain verification can use the registrar auto-verify flow — no manual TXT record entry needed. Start verification at the beginning of Phase 36 execution; propagation can take up to 48 hours.
- **D-10:** Domain ownership must be verified for `example-project-000000.co` (root domain) in Google Search Console before Cloud Run domain mappings can be created in Phase 38.

### Bootstrap Execution Vehicle
- **D-11:** Deliver as **both**: a shell script `scripts/bootstrap-gcp.sh` checked into the repo AND explicit task steps in PLAN.md for manual checkpoints (domain verification, confirmation that Cloud SQL is running, test image push/pull).
- **D-12:** Script behavior: fail loudly on conflict (non-idempotent). If a resource already exists, `gcloud` exits non-zero and the user inspects before continuing. No existence-check guards.
- **D-13:** Script sections (in order): enable APIs → create SAs + IAM bindings → configure WIF → create Artifact Registry repo → create Cloud SQL instance + database + user → (manual) verify domain in Google Search Console.

### Secret Manager
- **D-14:** Phase 36 enables the Secret Manager API only. All 9 secrets are created in Phase 37 (when actual values are known — DATABASE_JDBC_URL depends on the Cloud SQL instance connection name, ALLOWED_ORIGIN depends on the deployed frontend URL). This keeps Phase 36 focused on infrastructure provisioning.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` §GCR-01 — Full acceptance criteria for Phase 36 (APIs enabled, IAM, WIF, Artifact Registry, Cloud SQL, domain verification)

### Research (read before planning — contains exact gcloud commands and pitfalls)
- `.planning/research/SUMMARY.md` — Executive summary, stack additions, architecture integration points, and critical pitfalls (missing `--set-cloudsql-instances`, wrong JDBC URL format, WIF numeric project number requirement)
- `.planning/research/STACK.md` — Full GCP service choices and version decisions
- `.planning/research/ARCHITECTURE.md` — Component interaction diagram and JDBC URL format change
- `.planning/research/PITFALLS.md` — Detailed failure modes with prevention steps

### Existing CI/CD (do not modify in this phase)
- `.github/workflows/ci.yml` — Existing Railway CI/CD workflow; Phase 36 must not touch this file

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/pom.xml` — Add `postgres-socket-factory` dependency here. No other backend files change in Phase 36.
- `.github/workflows/ci.yml` — Reference this for the GitHub Actions job structure that `deploy-cloudrun.yml` (Phase 38) will mirror.

### Established Patterns
- Multi-stage Docker build already in place (`backend/Dockerfile`, `frontend/Dockerfile`) — no changes needed for Cloud Run compatibility.
- `application-prod.yml` reads all secrets from env vars and works unchanged on Cloud Run (same env var injection model as Railway).
- `server.forward-headers-strategy=native` already set — Cloud Run's reverse proxy is handled correctly without modification.

### Integration Points
- `backend/pom.xml` — sole file that changes in Phase 36 (postgres-socket-factory dependency addition).
- `scripts/bootstrap-gcp.sh` — new file to create; checked into repo root.
- Cloud SQL connection name format: `example-project-000000:us-central1:futbold-db` — used in JDBC URL and `--set-cloudsql-instances` flag in Phase 37.

</code_context>

<specifics>
## Specific Ideas

- Domain verification should be the **first manual step** in Phase 36 execution (before running the script) to maximize propagation time before Phase 38.
- The bootstrap script covers: enabling 7 GCP APIs, creating 2 SAs with IAM bindings, configuring WIF pool + provider, creating Artifact Registry repo, creating Cloud SQL instance + database + user.
- A test image push/pull to Artifact Registry is a Phase 36 success criterion — include an explicit task for this after the script runs.
- `futbold-deployer` SA needs `roles/iam.serviceAccountTokenCreator` on itself (for WIF impersonation) in addition to Artifact Registry Writer and Cloud Run Developer.

</specifics>

<deferred>
## Deferred Ideas

- `min-instances: 1` on backend (~$10/month) — acceptable tradeoff if cold starts become annoying; revisit after Cloud Run is running.
- Google Cloud Monitoring uptime alert — nice-to-have, not blocking (in REQUIREMENTS.md Future Requirements).
- Structured JSON logging for Cloud Logging integration — future requirement.
- Migrating player photos from Cloudflare R2 to Google Cloud Storage — deferred; R2 is cloud-agnostic and working.

### Reviewed Todos (not folded)
- `trading-card-token-query-key.md`, `trading-card-conditional-queries.md`, `trading-card-isfetching-guard.md` — all Phase 35 todos, already resolved. Not relevant to Phase 36.

</deferred>

---

*Phase: 36-GCP Bootstrap*
*Context gathered: 2026-05-18*
