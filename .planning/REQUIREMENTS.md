# Requirements: v2.5 Cloud Run & Bug Fixes

**Milestone:** v2.5
**Created:** 2026-05-16
**Status:** Complete

---

## v1 Requirements

### Bug Fixes

- [x] **BUG-03**: Trading card query key includes token prop — manager and public token routes never share cached stats
- [x] **BUG-04**: Seasons/tournaments queries skip network calls when PlayerTradingCard is in controlled (grid) mode
- [x] **BUG-05**: Card stats re-fetch shows loading indicator via `isFetching` — no stale data silently displayed on tab switch

### Cloud Run Deployment

- [x] **GCR-01**: GCP project bootstrapped — Cloud Run, Artifact Registry, Cloud SQL, Secret Manager APIs enabled; runtime + deployer service accounts created with correct IAM roles; Workload Identity Federation configured for GitHub Actions; domain ownership verified in Google Search Console
- [x] **GCR-02**: Spring Boot backend deployed to Cloud Run with Cloud SQL Postgres 16 via Cloud SQL JDBC connector (`postgres-socket-factory`); all secrets injected from Secret Manager; service starts clean (Flyway V1–V11 migrations run on fresh database, app serves requests)
- [x] **GCR-03**: React/Nginx frontend deployed to Cloud Run; SPA loads and API calls succeed against Cloud Run backend service
- [x] **GCR-04**: All 9 production secrets stored in Google Secret Manager and mounted into Cloud Run services via `--set-secrets` — no plaintext credentials in service config or GitHub Actions secrets
- [x] **GCR-05**: Custom domains mapped to Cloud Run backend and frontend services — topology mirrors Railway setup; auto-TLS provisioned by GCP; `ALLOWED_ORIGIN` updated to custom domain
- [x] **GCR-06**: GitHub Actions `workflow_dispatch` workflow builds both containers, pushes to Artifact Registry, and deploys to Cloud Run — authenticated via Workload Identity Federation; independent of existing `ci.yml` Railway workflow

---

## Future Requirements

- Migrate player photos from Cloudflare R2 to Google Cloud Storage (deferred — R2 is cloud-agnostic and working; no migration needed for Cloud Run)
- Google Cloud Monitoring uptime alert — nice-to-have, not blocking
- Structured JSON logging for Cloud Logging integration

---

## Out of Scope

- Cloud Build — GitHub Actions already handles CI/CD; two systems adds maintenance overhead
- VPC peering for Cloud SQL — Cloud SQL JDBC connector (public IP + IAM TLS) is sufficient; VPC adds complexity for no benefit at this scale
- Cloud CDN / Global Load Balancer — overkill for a single-manager app with built-in Cloud Run HTTPS
- GraalVM native image — solves cold starts but build complexity is high; `min-instances 1` is the right tradeoff
- Multi-region Cloud Run deployment — single region is sufficient
- Firebase Hosting for frontend — splits auth domains; more complexity with no benefit over a second Cloud Run service
- Cloud Armor WAF — not needed for a private single-team app with session auth

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| BUG-03 | Phase 35 | Complete |
| BUG-04 | Phase 35 | Complete |
| BUG-05 | Phase 35 | Complete |
| GCR-01 | Phase 36 | Complete |
| GCR-02 | Phase 37 | Complete |
| GCR-03 | Phase 37 | Complete |
| GCR-04 | Phase 37 | Complete |
| GCR-05 | Phase 38 | Complete |
| GCR-06 | Phase 38 | Complete |
