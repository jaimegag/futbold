# Requirements: Futbold v2.8

**Defined:** 2026-06-13
**Milestone:** v2.8 Filters & Cloud Ops Cleanup
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v2.8 Requirements

### Stats & Cards Filtering

- [x] **FILT-01**: Manager can select multiple tournaments in the Stats *By Tournament* filter; the stats table shows combined totals across all selected tournaments
- [x] **FILT-02**: Manager can select multiple seasons in the Stats *By Season* filter; the stats table shows combined totals across all selected seasons
- [x] **FILT-03**: Manager can select multiple tournaments/seasons in the Cards filter bar; every card reflects the combined-totals aggregate simultaneously
- [x] **FILT-04**: Manager can select multiple tournaments/seasons in an individual Player detail card; the card's stats reflect the combined-totals aggregate
- [x] **FILT-05**: When more than one option is selected, the UI shows a count indicator making it clear the numbers are an aggregate across N selections
- [x] **FILT-06**: Aggregated stats combine additively without double-counting (goals/assists/minutes sum; derived metrics like Min/Game and %Min recompute against combined totals rather than averaging)

### Cloud Run Cost & Config

- [x] **RUN-01**: A documented cost re-estimate compares monthly Cloud Run cost at `min-instances=0` vs `min-instances=1`, broken down by billing dimension (always-on CPU/memory vs request-based)
- [x] **RUN-02**: If the re-estimate is acceptable, `min-instances=1` is set for the backend service in `deploy-cloudrun.sh` and `ci-cloudrun.yml`, eliminating scale-to-0 cold starts
- [x] **RUN-03**: The cost estimate and the final min-instances decision are recorded in a doc for future reference

### Deployment Docs

- [x] **DOCS-01**: GCP Cloud Run setup lives in a standalone `docs/CLOUD-RUN-SETUP.md` parallel to `docs/RAILWAY-SETUP.md`; `backend/README.md` links to it instead of embedding the runbook
- [x] **DOCS-02**: The setup doc includes the initial gcloud auth/config commands: `gcloud auth login`, `gcloud auth application-default login`, `gcloud auth application-default set-quota-project example-project-000000`, `gcloud config set project example-project-000000`
- [x] **DOCS-03**: The doc includes the Cloud SQL password rotation procedure (`openssl rand -hex 24` + `gcloud sql users set-password`)
- [x] **DOCS-04**: The doc includes the `gcloud auth configure-docker us-central1-docker.pkg.dev` step required before running `deploy-cloudrun.sh`
- [x] **DOCS-05**: The `CREATE DATABASE futbold` instruction is verified against actual Cloud SQL behavior and corrected — documenting the right mechanism (manual `gcloud sql databases create` vs Flyway-managed) so fresh setup matches reality

### Ops Recordkeeping

- [x] **OPS-06**: The manual Cloud Run manager (admin) password rotation is captured as a documented runbook/phase step, with exact commands/console steps recorded so it's repeatable and not forgotten

## Future Requirements

- Multi-select filters extended to the public read-only player token view
- Frontend service min-instances tuning (nginx cold start is light, deferred unless cost analysis warrants)
- "Saved filter sets" — persist a manager's frequently-used multi-tournament selections

## Out of Scope

| Feature | Reason |
|---------|--------|
| Per-tournament side-by-side stat comparison view | Milestone scope is combined/aggregated totals, not comparison tables |
| Automated cost monitoring / billing alerts | One-time re-estimate suffices; alerting is separate infrastructure work |
| Migrating Railway setup docs | Railway docs are already standalone and adequate; only GCP docs are imbalanced |
| Self-service admin password reset UI | Single-manager app; manual rotation via gcloud/console is sufficient |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FILT-01 | Phase 44 | Complete |
| FILT-02 | Phase 44 | Complete |
| FILT-03 | Phase 44 | Complete |
| FILT-04 | Phase 44 | Complete |
| FILT-05 | Phase 44 | Complete |
| FILT-06 | Phase 44 | Complete |
| RUN-01 | Phase 45 | Complete |
| RUN-02 | Phase 45 | Complete |
| RUN-03 | Phase 45 | Complete |
| DOCS-01 | Phase 46 | Complete |
| DOCS-02 | Phase 46 | Complete |
| DOCS-03 | Phase 46 | Complete |
| DOCS-04 | Phase 46 | Complete |
| DOCS-05 | Phase 46 | Complete |
| OPS-06 | Phase 46 | Complete |
