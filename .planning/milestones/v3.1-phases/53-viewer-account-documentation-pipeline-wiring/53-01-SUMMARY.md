---
phase: 53-viewer-account-documentation-pipeline-wiring
plan: "01"
subsystem: docs-and-pipeline
tags: [documentation, cloud-run, railway, viewer-account, deploy-pipeline]
dependency_graph:
  requires: []
  provides: [VDOC-01, VDOC-02, VDOC-03, VDOC-04, PIPE-01]
  affects: [docs/CLOUD-RUN-SETUP.md, docs/RAILWAY-SETUP.md, backend/README.md, README.md, docker-compose.yml, scripts/deploy-cloudrun.sh, .github/workflows/ci-cloudrun.yml]
tech_stack:
  added: []
  patterns: [opt-in env-var viewer account documentation, Cloud Run --set-secrets wiring]
key_files:
  created: []
  modified:
    - backend/README.md
    - docs/RAILWAY-SETUP.md
    - README.md
    - docker-compose.yml
    - docs/CLOUD-RUN-SETUP.md
    - scripts/deploy-cloudrun.sh
    - .github/workflows/ci-cloudrun.yml
decisions:
  - VIEWER_* vars documented as optional (Required=No) with per-surface opt-in/disable note across all 7 surfaces
  - VIEWER_USERNAME/VIEWER_PASSWORD wired into Cloud Run --set-secrets with :latest (not :1) in both deploy paths
  - docker-compose VIEWER_* lines kept commented-out so docker compose up never silently creates a viewer account
  - docs/CLOUD-RUN-SETUP.md carries literal gcloud secrets create commands plus absent-secret-fails-deploy caveat
metrics:
  duration_minutes: 15
  completed: "2026-06-25"
  tasks_completed: 2
  tasks_total: 2
  files_modified: 7
  files_created: 0
---

# Phase 53 Plan 01: Viewer Account Documentation & Pipeline Wiring Summary

**One-liner:** Documented opt-in VIEWER_USERNAME/VIEWER_PASSWORD across 7 surfaces (4 docs/local + 3 Cloud Run) and wired both secrets into the Cloud Run deploy pipeline with a required create-first prerequisite.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Document optional viewer vars on Railway + local surfaces | 1098243 | backend/README.md, docs/RAILWAY-SETUP.md, README.md, docker-compose.yml |
| 2 | Wire VIEWER_* into Cloud Run deploy pipeline + runbook prerequisite | 5db5e3a | scripts/deploy-cloudrun.sh, .github/workflows/ci-cloudrun.yml, docs/CLOUD-RUN-SETUP.md |

## What Was Built

Phase 50 shipped the optional read-only viewer role (`ROLE_VIEWER`) but no surface documented it, and the Cloud Run pipeline did not pass the secrets. This plan closes that gap:

**Task 1 — Railway + local surfaces (VDOC-01, VDOC-02, VDOC-04):**
- `backend/README.md`: Added `VIEWER_USERNAME` and `VIEWER_PASSWORD` rows to the env-var table immediately after `MANAGER_PASSWORD`, marked `Required = No` with the inline opt-in/disable note ("leave both unset to disable read-only access entirely — no viewer account is created") in both rows.
- `docs/RAILWAY-SETUP.md`: Added two Variable bullets after `MANAGER_PASSWORD` bullet in §4, including the opt-in note on the `VIEWER_USERNAME` bullet.
- `README.md`: Added one sentence after the manager-credentials sentence noting the optional viewer account can be enabled via `VIEWER_USERNAME`/`VIEWER_PASSWORD`.
- `docker-compose.yml`: Added commented-out `VIEWER_USERNAME: viewer` and `VIEWER_PASSWORD: viewer` lines with a one-line explanatory comment; lines stay commented so `docker compose up` never silently creates a viewer account.

**Task 2 — Cloud Run pipeline + runbook (PIPE-01, VDOC-03):**
- `scripts/deploy-cloudrun.sh`: Inserted `VIEWER_USERNAME=VIEWER_USERNAME:latest,VIEWER_PASSWORD=VIEWER_PASSWORD:latest` into the backend `--set-secrets` string adjacent to `MANAGER_*`, using `:latest` (not a pinned `:1`).
- `.github/workflows/ci-cloudrun.yml`: Identical insertion at the same position — both deploy paths are byte-for-byte in sync on the VIEWER_* additions.
- `docs/CLOUD-RUN-SETUP.md`: Added `VIEWER_USERNAME` and `VIEWER_PASSWORD` rows to the secrets table (marked optional/viewer), added a prerequisite subsection with the literal `gcloud secrets create VIEWER_USERNAME`/`VIEWER_PASSWORD` + `gcloud secrets versions add` commands, and stated the caveat that a `:latest` reference to an absent secret fails the deploy.

## Verification Results

All phase-level checks passed:

1. All 7 files contain `VIEWER_USERNAME`: `grep -l 'VIEWER_USERNAME' backend/README.md docs/RAILWAY-SETUP.md README.md docker-compose.yml docs/CLOUD-RUN-SETUP.md scripts/deploy-cloudrun.sh .github/workflows/ci-cloudrun.yml` — all 7 listed.
2. docker-compose VIEWER_* lines are commented: `grep -cE '^\s*#\s*VIEWER_(USERNAME|PASSWORD)' docker-compose.yml` = 2; `grep -vE '^\s*#' docker-compose.yml | grep -c 'VIEWER'` = 0.
3. Deploy files in sync: `VIEWER_PASSWORD=VIEWER_PASSWORD:latest` and `VIEWER_USERNAME=VIEWER_USERNAME:latest` appear identically in both deploy paths.
4. Runbook prerequisite present: `grep -q 'gcloud secrets create VIEWER_USERNAME' docs/CLOUD-RUN-SETUP.md` exits 0.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — this is a documentation-only plan; no data stubs applicable.

## Threat Flags

None — no new network endpoints, auth paths, or schema changes introduced. The plan's threat model T-53-01 (deploy failure if secrets absent) is mitigated by the documented prerequisite in `docs/CLOUD-RUN-SETUP.md`.

## Self-Check: PASSED

- backend/README.md exists and contains VIEWER_USERNAME/VIEWER_PASSWORD rows
- docs/RAILWAY-SETUP.md exists and contains VIEWER_USERNAME bullet
- README.md exists and contains VIEWER_USERNAME sentence
- docker-compose.yml VIEWER_* lines are commented-out (2 commented, 0 live)
- docs/CLOUD-RUN-SETUP.md contains secrets-table rows, gcloud create commands, and absent-secret caveat
- scripts/deploy-cloudrun.sh contains VIEWER_USERNAME=VIEWER_USERNAME:latest and VIEWER_PASSWORD=VIEWER_PASSWORD:latest
- .github/workflows/ci-cloudrun.yml contains identical --set-secrets VIEWER_* entries
- Commits 1098243 and 5db5e3a exist in git log
