# Requirements: v2.9 Ops Docs & Local DB Migration

**Milestone goal:** Capture the warm-but-throttled Cloud Run cost option and add a Railway → local Postgres path to the DB migration runbook.

**Defined:** 2026-06-17

---

## v2.9 Requirements

### Cloud Run Cost (RUN)

- [x] **RUN-04**: A reader can find a documented **Scenario D** (`min-instances=1` + `--cpu-throttling`) in `docs/CLOUD-RUN-COST.md` — explains the billing mechanism (warm instance, CPU throttled between requests → no JVM cold start, idle billed at reduced rate vs always-allocated), gives a cost estimate, contrasts it with Scenarios A (scale-to-zero) and B (always-allocated), and includes a clearly-marked placeholder to record the measured live cost from a real experiment.
- [x] **RUN-05**: A reader can follow a **"temporary always-warm experiment"** appendix in `docs/CLOUD-RUN-COST.md` — GCP Console steps to enable `min-instances=1` (and the CPU-allocation toggle) on the backend service, how to read the cost in Billing, the caveat that a redeploy reverts the change, and how to revert.

### DB Migration (OPS)

- [x] **OPS-07**: A manager can import a Railway data export into a **local Postgres** database — reusing the existing `scripts/db-export.sh` output as-is, without the Cloud SQL proxy, targeting a local database URL, with the same safe TRUNCATE-and-reload behavior as the Cloud SQL path.
- [x] **OPS-08**: A manager can follow a **Railway → local Postgres** section in `docs/DB-MIGRATION.md` — prerequisites, the export step (shared with the Cloud SQL path), the local import command, and troubleshooting.

### Table Sorting (UX)

- [x] **UX-05**: The `/matches` table (`MatchTable.tsx`) defaults to sorting rows by match date **descending** (most recent first) on initial load.
- [x] **UX-06**: The `/tournaments` table (`TournamentTable.tsx`) defaults to sorting rows by start date **descending** (most recent first) on initial load.

---

## Future Requirements (deferred)

- Auto-fill the RUN-04 measured-cost placeholder from billing export — depends on the multi-day live experiment; can be a manual doc edit after the milestone ships.

---

## Out of Scope

- Changing `min-instances` / CPU-allocation flags in `scripts/deploy-cloudrun.sh` or `.github/workflows/ci-cloudrun.yml` — the scale-to-zero decision stands unless the experiment proves otherwise; this milestone is docs + local-import only.
- Local → Railway or Cloud SQL → local reverse migrations — not requested.
- Schema migration changes (Flyway) — local import assumes Flyway has already created the schema, matching the Cloud SQL path.

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| RUN-04 | Phase 47 | Complete |
| RUN-05 | Phase 47 | Complete |
| OPS-07 | Phase 48 | Complete |
| OPS-08 | Phase 48 | Complete |
| UX-05 | Phase 49 | Complete |
| UX-06 | Phase 49 | Complete |
