---
phase: 36-gcp-bootstrap
plan: 01
subsystem: infra
tags: [gcp, cloud-run, cloud-sql, artifact-registry, wif, maven, postgres-socket-factory]

# Dependency graph
requires:
  - phase: 35-trading-card-fixes
    provides: stable application baseline before GCP migration
provides:
  - postgres-socket-factory Maven dependency on backend classpath (Cloud SQL connector)
  - scripts/bootstrap-gcp.sh: fail-loud GCP bootstrap script covering all 6 D-13 sections
  - Domain verification clock started for example-project-000000.co (Task 3 — pending human action)
affects: [36-gcp-bootstrap/36-02, 37-gcp-deploy, 38-gcp-domains]

# Tech tracking
tech-stack:
  added:
    - com.google.cloud.sql:postgres-socket-factory:1.25.1 (Cloud SQL JDBC connector)
  patterns:
    - Non-idempotent fail-loud GCP bootstrap script (set -euo pipefail, no || true guards)
    - WIF: numeric project number required for principalSet member (not project ID string)
    - WIF: attribute condition pins exact GitHub repo (attribute.repository == 'jaimegag/futbold')
    - Secrets deferred to Phase 37 — Phase 36 enables Secret Manager API only

key-files:
  created:
    - scripts/bootstrap-gcp.sh
  modified:
    - backend/pom.xml

key-decisions:
  - "postgres-socket-factory version 1.25.1 used (research-time value 1.21.0 was superseded; verified at Maven Central)"
  - "Cloud SQL database/user creation deferred to Plan 02 manual task (D-14 — no secrets in committed script)"
  - "WIF resolves numeric PROJECT_NUMBER via gcloud projects describe (PITFALL 14 — project ID string not accepted)"

patterns-established:
  - "Bootstrap scripts: fail-loud (set -euo pipefail), no existence guards, no idempotency wrappers"
  - "GCP bootstrap order: APIs -> SAs+IAM -> WIF -> Artifact Registry -> Cloud SQL -> manual steps"

requirements-completed: [GCR-01]

# Metrics
duration: 12min
completed: 2026-05-18
---

# Phase 36 Plan 01: GCP Bootstrap - Code Artifacts Summary

**postgres-socket-factory:1.25.1 added to pom.xml and fail-loud GCP bootstrap script covering 6 D-13 sections (APIs, IAM, WIF, Artifact Registry, Cloud SQL) checked in at scripts/bootstrap-gcp.sh**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-05-18T00:00:00Z
- **Completed:** 2026-05-18T00:12:00Z
- **Tasks:** 2 of 3 complete (Task 3 blocked: human-verify checkpoint)
- **Files modified:** 2

## Accomplishments
- Added `com.google.cloud.sql:postgres-socket-factory:1.25.1` as the last dependency in backend/pom.xml (after url-connection-client, before `</dependencies>`), with no `<scope>` tag; `mvn -q validate` exits 0
- Created `scripts/bootstrap-gcp.sh` (105 lines, executable, `bash -n` clean) with all 6 D-13 sections in order: enable 7 APIs, create SAs + project-level IAM bindings (including deployer SA self-impersonation for WIF), WIF pool+provider+principalSet binding, Artifact Registry docker repo, Cloud SQL instance (no DB/user), domain echo
- Version upgrade: research-time value was 1.21.0; Maven Central confirmed 1.25.1 as current latest stable — used that

## Task Commits

1. **Task 1: Add postgres-socket-factory dependency** - `fd618f5` (feat)
2. **Task 2: Author scripts/bootstrap-gcp.sh** - `413da71` (feat)
3. **Task 3: Domain verification checkpoint** - PENDING (blocking-human checkpoint — not automated)

## Files Created/Modified
- `backend/pom.xml` - postgres-socket-factory:1.25.1 dependency block added as last `<dependency>` entry
- `scripts/bootstrap-gcp.sh` - 105-line non-idempotent GCP bootstrap script; fail-loud; all 6 D-13 sections; locked resource names from CONTEXT.md

## Decisions Made
- Used `postgres-socket-factory:1.25.1` — verified current latest at Maven Central (research-time 1.21.0 superseded by 1.25.1, 1.25.0, 1.24.x, 1.23.x)
- WIF section uses `gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)'` to resolve numeric PROJECT_NUMBER (PITFALL 14: numeric required for principalSet, not project ID string)
- attribute condition written as `attribute.repository == '${GITHUB_REPO}'` (variable resolves to `jaimegag/futbold` at runtime — PITFALL 13)
- Cloud SQL section creates instance only; no database/user, no credentials (D-14; deferred to Plan 02)

## Deviations from Plan

**1. [Rule 1 - Deviation] postgres-socket-factory version updated from 1.21.0 to 1.25.1**
- **Found during:** Task 1 (version verification step)
- **Issue:** Research-time version 1.21.0 was superseded; Maven Central showed 1.25.1 as current latest stable
- **Fix:** Used 1.25.1 as instructed by the plan ("verify it is still current; use the latest stable, non-RC release")
- **Files modified:** backend/pom.xml
- **Verification:** mvn -q validate exits 0
- **Committed in:** fd618f5

## Issues Encountered
None beyond the planned version verification step.

## Threat Surface Scan

No new network endpoints, auth paths, or file access patterns introduced. The pom.xml change adds a first-party Google library (com.google.cloud.sql groupId, [LEGIT] per plan threat model T-36-SC). The bootstrap script contains no secrets, no passwords, no gcloud auth credentials — verified by acceptance criteria grep checks.

## Known Stubs
None — both artifacts are complete. scripts/bootstrap-gcp.sh intentionally excludes Cloud SQL database/user creation (D-14; deferred by design to Plan 02).

## Next Phase Readiness
- Task 3 is a **blocking human-verify checkpoint** (gate="blocking-human"): user must verify example-project-000000.co domain ownership in Google Search Console before the orchestrator can continue
- Once Task 3 is confirmed (verified or pending/propagating), Plan 36-02 can proceed (run the bootstrap script)
- ci.yml is unchanged (confirmed via git status)

---
*Phase: 36-gcp-bootstrap*
*Completed (partial): 2026-05-18*

## Self-Check

### Files
- `backend/pom.xml` contains postgres-socket-factory: CONFIRMED (grep verified)
- `scripts/bootstrap-gcp.sh` exists and is executable: CONFIRMED (test -x passed)

### Commits
- `fd618f5`: Task 1 pom.xml commit: CONFIRMED
- `413da71`: Task 2 bootstrap script commit: CONFIRMED
