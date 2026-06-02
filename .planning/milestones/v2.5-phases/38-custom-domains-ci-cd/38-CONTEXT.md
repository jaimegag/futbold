# Phase 38: Custom Domains & CI/CD - Context

**Gathered:** 2026-05-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Make the Cloud Run deployment production-ready: map custom domains to both Cloud Run services with GCP-provisioned TLS, verify CORS works end-to-end (ALLOWED_ORIGIN is already set to the frontend custom domain in Secret Manager from Phase 37 — Phase 38 verifies it works), and create a `workflow_dispatch` GitHub Actions CI/CD workflow (`ci-cloudrun.yml`) that rebuilds and redeploys the full stack to Cloud Run on demand. Phase ends when both services are reachable at their custom domains in the browser and a manual redeploy can be triggered from GitHub Actions.

</domain>

<decisions>
## Implementation Decisions

### ci-cloudrun.yml — Test Strategy
- **D-01:** Skip tests in `ci-cloudrun.yml` — just build, push, and deploy. The existing `ci.yml` Railway workflow already runs the full test suite (test-backend + test-frontend) on every push to main. `ci-cloudrun.yml` is for manual redeployment, not CI validation. Adding tests would add ~4 min of overhead with no new safety benefit.

### ci-cloudrun.yml — Deploy Scope
- **D-02:** Always deploy both services (backend + frontend) together. No `workflow_dispatch` input parameter for selecting a target. Simpler workflow, no risk of service drift where backend and frontend are on different image versions. For this personal team tool, both services should always be in sync.

### Domain Mapping Delivery
- **D-03:** Domain mapping is delivered as **manual PLAN.md task steps only** — NOT added to `deploy-cloudrun.sh`. Rationale: the domain mapping process requires human interaction (run `gcloud run domain-mappings create`, read the DNS records returned by GCP, update them at the registrar, wait for DNS propagation, wait for TLS provisioning). A script cannot do the waiting. Adding `domain-mappings create` to the deploy script would also cause it to fail on re-runs (not idempotent).

### ALLOWED_ORIGIN Status
- **D-04:** `ALLOWED_ORIGIN` Secret Manager secret is already set to `https://riverbendfc.futbold.example-project-000000.co` (Phase 37 D-02). No secret update needed in Phase 38 — only end-to-end CORS verification via the custom domains.

### Frontend nginx Port — Railway vs Cloud Run
- **D-05:** nginx listens on **static port 80** (hardcoded in `nginx.conf`). No `$PORT` envsubst at container startup.
  - **Railway:** EXPOSE 80, no CMD override — nginx:alpine uses its default startup. Railway routes to EXPOSE port (80). This was the original working approach and must not use a custom CMD override.
  - **Cloud Run:** `gcloud run deploy --port=80` tells Cloud Run to route to port 80 and inject `PORT=80`. Cloud Run normally defaults to PORT=8080 but the flag overrides it. This flag is required in **both** `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`.
  - **Why not envsubst/dynamic PORT?** Phase 37 introduced a `CMD ["/bin/sh", "-c", "envsubst '$PORT' < ..."]` approach for Cloud Run. This broke Railway: a custom CMD causes different nginx:alpine entrypoint behavior, and Railway's PORT injection can mismatch the EXPOSE-based routing. The root cause is that Railway and Cloud Run disagree on what "PORT" means — Railway routes to EXPOSE and may inject a different PORT value; Cloud Run always injects PORT=8080 regardless of EXPOSE unless `--port` overrides it. Static port 80 with an explicit `--port=80` flag is the only approach that works unambiguously on both platforms.
  - **Do NOT add envsubst or dynamic PORT back** to the frontend Dockerfile — it silently breaks Railway even when Cloud Run tests pass.

### Domain Mapping Commands (executed 2026-05-31)
- **D-06:** `gcloud beta run domain-mappings` requires the **`beta`** track — `gcloud run domain-mappings` (without beta) fails with "unrecognized arguments: --region".
- **Railway vs Cloud Run domain setup:** Railway has an integrated `railway-verify` service that creates TXT ownership-verification records at your registrar automatically through their dashboard — once verified, Railway provisions CNAME routing without any manual DNS editing. Cloud Run has no such agent: domain ownership was verified separately via Google Search Console (Phase 36 D-10), and after `domain-mappings create` GCP simply returns CNAME values for you to add at your registrar manually. TLS provisioning on both platforms is automatic once DNS propagates.
- Commands run:
  ```
  gcloud beta run domain-mappings create \
    --service=futbold-backend \
    --domain=api.riverbendfc.futbold.example-project-000000.co \
    --region=us-central1 \
    --project=example-project-000000

  gcloud beta run domain-mappings create \
    --service=futbold-frontend \
    --domain=riverbendfc.futbold.example-project-000000.co \
    --region=us-central1 \
    --project=example-project-000000
  ```
- DNS records returned by GCP (publish at registrar):
  | Hostname | Type | Value |
  |----------|------|-------|
  | `api.riverbendfc.futbold` | CNAME | `ghs.googlehosted.com.` |
  | `riverbendfc.futbold` | CNAME | `ghs.googlehosted.com.` |
- Inspect status with:
  ```
  gcloud beta run domain-mappings describe --domain=api.riverbendfc.futbold.example-project-000000.co --region=us-central1 --project=example-project-000000
  gcloud beta run domain-mappings describe --domain=riverbendfc.futbold.example-project-000000.co --region=us-central1 --project=example-project-000000
  ```

### Infrastructure Carryovers (from Phase 36/37 — do NOT re-decide)
- min-instances=0 for both services (D-01 in Phase 37, user-locked)
- max-instances=1 for both services (user preference set in Phase 37)
- Region: us-central1 (required for Cloud Run domain mappings)
- Custom domains: frontend = `riverbendfc.futbold.example-project-000000.co`, backend = `api.riverbendfc.futbold.example-project-000000.co` (Phase 36 D-07/D-08)
- WIF already configured: `github-pool/github-provider → jaimegag/futbold` (Phase 36)
- Deployer SA: `futbold-deployer@example-project-000000.iam.gserviceaccount.com` (Phase 36 D-05)
- Artifact Registry path: `us-central1-docker.pkg.dev/example-project-000000/futbold/{backend,frontend}` (Phase 36 D-04)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` §GCR-05, §GCR-06 — Acceptance criteria for Phase 38 (custom domains + TLS, GitHub Actions workflow_dispatch)

### Prior Phase Context (carries forward — MUST read)
- `.planning/phases/36-gcp-bootstrap/36-CONTEXT.md` — Infrastructure decisions: region, service account names, WIF pool/provider, Artifact Registry paths, domain names, Cloud SQL instance conn name
- `.planning/phases/37-cloud-run-deployment/37-CONTEXT.md` — Deployment decisions: min-instances, max-instances, Secret Manager secret names, deploy script structure, ALLOWED_ORIGIN value already set to custom domain

### Existing CI/CD (do NOT modify)
- `.github/workflows/ci.yml` — Existing Railway CI/CD workflow. `ci-cloudrun.yml` must be independent — triggering one must not affect the other. Mirror its WIF auth job structure for the new workflow.

### Existing Deploy Script (reference pattern, do NOT modify in Phase 38)
- `scripts/deploy-cloudrun.sh` — The ci-cloudrun.yml GitHub Actions workflow should call equivalent `docker build`/`docker push`/`gcloud run deploy` commands mirroring this script's logic. The script itself stays unchanged.

### Research (useful for exact gcloud commands and pitfalls)
- `.planning/research/PITFALLS.md` — Critical failure modes. Domain mapping pitfalls: domain ownership must be verified before `domain-mappings create`, DNS records returned by GCP must be set at the registrar before TLS can provision.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/deploy-cloudrun.sh` — The 6-section deploy script is the reference for the build+push+deploy command sequences that `ci-cloudrun.yml` will replicate as GitHub Actions steps.
- `scripts/bootstrap-gcp.sh` — Reference for script style if any new helper script is written.
- `.github/workflows/ci.yml` — Reference for GitHub Actions job structure (checkout, setup-java/node, caching). The WIF auth block in `ci-cloudrun.yml` should follow the same pattern used for Railway auth.

### Established Patterns
- WIF auth for GitHub Actions: `google-github-actions/auth@v2` action with `workload_identity_provider` and `service_account` fields — already works for the `example-project-000000` GCP project.
- `gcloud run deploy` with all mandatory backend flags: `--service-account`, `--set-cloudsql-instances`, `--set-secrets`, `--memory=512Mi`, `--cpu-boost` (copy from deploy-cloudrun.sh).
- VITE_* vars must be passed as `--build-arg` at Docker build time (not from Secret Manager). Values: `VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` — stored as GitHub Actions secrets or hardcoded as non-sensitive env vars.

### Integration Points
- `ci-cloudrun.yml` is a new file at `.github/workflows/ci-cloudrun.yml` — independent of `ci.yml`
- Domain mapping does not touch any application code — purely GCP infrastructure steps
- After domain mapping + TLS, full E2E browser verification: load frontend at custom domain → log in → confirm app works (SC-2 from ROADMAP)

</code_context>

<specifics>
## Specific Ideas

- The `ci-cloudrun.yml` workflow trigger is `workflow_dispatch` only (no `push` trigger). It must not fire on pushes to main — that's `ci.yml`'s job.
- Domain mapping gcloud commands: `gcloud run domain-mappings create --service=futbold-backend --domain=api.riverbendfc.futbold.example-project-000000.co --region=us-central1 --project=example-project-000000` and equivalent for the frontend service. GCP returns DNS records (likely CNAME entries) that must be added at the registrar (Google Domains / Squarespace per Phase 36 D-09).
- TLS provisioning is automatic (GCP-managed) after DNS is set and propagates. No manual cert steps needed.
- `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` in the GitHub Actions workflow: these are non-sensitive branding values. They can be stored as GitHub Actions repository variables (not secrets) or hardcoded directly in the workflow — they're public team branding.

</specifics>

<deferred>
## Deferred Ideas

- `min-instances: 1` on backend (~$7-10/month) — still noted for after Phase 38 if cold starts become annoying post-launch
- Google Cloud Monitoring uptime alert — Future Requirements in REQUIREMENTS.md
- Structured JSON logging for Cloud Logging integration — Future Requirements in REQUIREMENTS.md
- Migrating player photos from Cloudflare R2 to Google Cloud Storage — explicitly out of scope for v2.5

### Reviewed Todos (not folded)
- `trading-card-conditional-queries.md`, `trading-card-isfetching-guard.md`, `trading-card-token-query-key.md` — All Phase 35 trading card bug fixes; fully resolved. Not relevant to Phase 38 Cloud Run infrastructure.

</deferred>

---

*Phase: 38-Custom Domains & CI/CD*
*Context gathered: 2026-05-29*
