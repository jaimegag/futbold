# Requirements: Futbold

**Defined:** 2026-10-04
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.8 Requirements

Milestone v5.8 Backups & Test Types. Paydown only, so it has no product, backend or schema change.

### Ops & Docs

- [x] **OPS-19**: Operator can rebuild the GCP project from `scripts/bootstrap-gcp.sh` and get a Cloud SQL instance with daily automated backups on: `--backup-start-time=10:00`, with the default 7 retained.
- [x] **DOC-24**: Operator can follow `docs/CLOUD-RUN-SETUP.md` and see that bootstrap turns backups on. It also gives how to verify them (`gcloud sql instances describe` shows `enabled: true`; after the first run, `gcloud sql backups list` lists a backup) and the manual `create` command in the troubleshooting table, which carries the same flag.

### Test type-checking

- [x] **TEST-24**: `tsc -b` (`npm run build` and CI's Type-check step) type-checks every frontend test file, through a `frontend/tsconfig.test.json` referenced from `frontend/tsconfig.json`, with no workflow edit. A deliberate type error in a test file makes `tsc -b` fail (red-check).
- [x] **TEST-25**: The latent type errors in the frontend test files are fixed, mostly by completing stale test data. The probe on 2026-10-02 found 27 errors in 8 files; the count is re-derived at execution. Afterwards `npm run lint`, `npm run test` and `npm run build` are all green.

### CI proof

- [x] **TEST-26**: One operator push and dispatch of the Cloud Run workflow runs `test-frontend` green on a real runner, with the run URL recorded. That run proves v5.7's `tsc -b` change and TEST-24's widened scope. A green run also deploys.

## Future Requirements

None deferred from this milestone.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Cloud SQL point-in-time recovery | May restart a Postgres instance, and adds log storage. A daily backup is proportionate for one manager entering match data |
| Backup and DR vaults or plans | Google's auto-enable notice (effective 2026-10-21) needs no action. An enabled but unused API costs nothing, and vaults are out of proportion for this app |
| A test or guard over `bootstrap-gcp.sh` | CLAUDE.md calibration rule 1: nothing about the flag can drop by accident except an edit to the script itself |
| Dispatching the Railway workflow | Operator chose one Cloud Run dispatch. Both workflows run the same `test-frontend` job |
| Live-instance backup remediation | Already done by the operator on 2026-10-04 (`enabled: true`); pre-patch export at `local/cloudsql-export-20261004.sql` |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| OPS-19 | Phase 114 | Complete |
| DOC-24 | Phase 114 | Complete |
| TEST-24 | Phase 115 | Complete |
| TEST-25 | Phase 115 | Complete |
| TEST-26 | Phase 115 | Complete |

**Coverage:**
- v5.8 requirements: 5 total
- Mapped to phases: 5
- Unmapped: 0

---
*Requirements defined: 2026-10-04*
*Last updated: 2026-10-04 after roadmap creation (5/5 requirements mapped to phases 114-115)*
