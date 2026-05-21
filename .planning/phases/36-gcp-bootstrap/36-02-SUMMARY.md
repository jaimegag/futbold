---
phase: 36
plan: "02"
subsystem: infrastructure
tags: [gcp, cloud-sql, artifact-registry, wif, iam, bootstrap]
dependency_graph:
  requires: [36-01]
  provides: [cloud-sql-instance, cloud-sql-user, cloud-sql-database, all-gcp-resources-verified]
  affects: [37-secrets, 38-cloud-run-deploy]
tech_stack:
  added: []
  patterns: [cloud-sql-enterprise-edition, gcloud-resource-verification]
key_files:
  created:
    - scripts/bootstrap-gcp.sh (updated — --edition=ENTERPRISE added)
  modified: []
decisions:
  - D-03-update: db-f1-micro requires --edition=ENTERPRISE for new Postgres 16 instances in GCP (enforced since late 2024)
  - D-14-confirmed: database and user created via gcloud sql commands, not bootstrap script
metrics:
  duration: ~20 minutes (Cloud SQL instance creation dominated)
  completed: "2026-05-20"
  tasks_completed: 5
  files_changed: 1
---

# Phase 36 Plan 02: GCP Bootstrap Verification Summary

**One-liner:** Cloud SQL instance, database user, and database provisioned on GCP; all 7 infrastructure resources verified via gcloud; image round-trip test blocked by frozen Docker Desktop daemon.

---

## What Was Done

### Step 1: Fix bootstrap-gcp.sh

Updated `scripts/bootstrap-gcp.sh` to add `--edition=ENTERPRISE` to the Cloud SQL instance creation command. GCP now requires `ENTERPRISE` edition for all new `db-f1-micro` Postgres 16 instances.

Commit: `2346e47` — `fix(36-01): add --edition=ENTERPRISE to Cloud SQL instance creation (db-f1-micro GCP requirement)`

### Step 2: Cloud SQL Instance Created

```
gcloud sql instances create futbold-db \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --edition=ENTERPRISE \
  --region=us-central1 \
  --project=example-project-000000
```

Result: Instance created successfully (took ~7-8 minutes).

### Step 3: Cloud SQL Database and User

- Generated a 44-character random password via `openssl rand -base64 32`
- Created user `futbold` on instance `futbold-db`
- Created database `futbold` on instance `futbold-db`

**PASSWORD OMITTED — record the generated Cloud SQL `futbold` user password out-of-band (in your password manager or secure notes) for Phase 37 Secret Manager population.**

Verification:
```
gcloud sql instances describe futbold-db --project=example-project-000000 --format='value(state)'
RUNNABLE
```

---

## Step 4: Verification Results

### 4.1 APIs (all 7 confirmed)

```
$ gcloud services list --enabled --project=example-project-000000 --format='value(config.name)' | grep -E 'run|artifactregistry|sqladmin|secretmanager|iam|cloudresourcemanager'

artifactregistry.googleapis.com
cloudresourcemanager.googleapis.com
iam.googleapis.com
iamcredentials.googleapis.com
run.googleapis.com
secretmanager.googleapis.com
sqladmin.googleapis.com
```

All 7 required APIs enabled. CONFIRMED.

### 4.2 Service Accounts (both confirmed)

```
$ gcloud iam service-accounts list --project=example-project-000000 --format='value(email)'

futbold-deployer@example-project-000000.iam.gserviceaccount.com
futbold-runtime@example-project-000000.iam.gserviceaccount.com
000000000000-compute@developer.gserviceaccount.com
```

Both `futbold-deployer` and `futbold-runtime` present. CONFIRMED.

### 4.3 IAM Roles

Project-level bindings confirmed:
```
runtime SA: roles/cloudsql.client
runtime SA: roles/secretmanager.secretAccessor
deployer SA: roles/artifactregistry.writer
deployer SA: roles/run.developer
```

SA-level bindings for deployer (self-impersonation + WIF):
```
role=roles/iam.serviceAccountTokenCreator,
  members=['serviceAccount:futbold-deployer@example-project-000000.iam.gserviceaccount.com']

role=roles/iam.workloadIdentityUser,
  members=['principalSet://iam.googleapis.com/projects/000000000000/locations/global/workloadIdentityPools/github-pool/attribute.repository/jaimegag/futbold']
```

All 6 IAM bindings present. CONFIRMED.

### 4.4 Workload Identity Federation

WIF Pool:
```
$ gcloud iam workload-identity-pools describe github-pool --location=global --project=example-project-000000 --format='value(state,name)'

ACTIVE  projects/000000000000/locations/global/workloadIdentityPools/github-pool
```

WIF Provider:
```
$ gcloud iam workload-identity-pools providers describe github-provider --workload-identity-pool=github-pool --location=global --project=example-project-000000 --format='value(state,attributeCondition,oidc.issuerUri)'

ACTIVE  attribute.repository == 'jaimegag/futbold'  https://token.actions.githubusercontent.com
```

Pool ACTIVE, provider ACTIVE, attribute condition references `jaimegag/futbold`, issuer is GitHub Actions. CONFIRMED.

### 4.5 Artifact Registry

```
$ gcloud artifacts repositories describe futbold --location=us-central1 --project=example-project-000000 --format='value(format)'

Encryption: Google-managed key
Repository Size: 0.000MB
DOCKER
```

Format is DOCKER. CONFIRMED.

### 4.6 Image Round-Trip Test — BLOCKED

**Status:** Could not complete. Docker Desktop daemon is returning HTTP 500 for all API calls (including `/_ping`).

- Docker Desktop processes are running (since Apr 3)
- Socket `/var/run/docker.sock` connects
- All API requests return `500 Internal Server Error`
- Attempted `osascript quit + relaunch` — daemon remained unresponsive
- Docker client v29.3.1 on `desktop-linux` context

**Root cause:** Docker Desktop daemon in frozen/degraded state. Requires manual restart by the user.

**Impact on Phase 36:** Low. This test validates the Artifact Registry accepts pushes — all GCP-side resources are confirmed correct. The round-trip test can be run manually after restarting Docker Desktop with:

```bash
export PATH="/Users/jaime/workspace/gcp/google-cloud-sdk/bin:$PATH"
gcloud auth configure-docker us-central1-docker.pkg.dev --quiet
docker pull hello-world:latest
docker tag hello-world:latest us-central1-docker.pkg.dev/example-project-000000/futbold/backend:bootstrap-test
docker push us-central1-docker.pkg.dev/example-project-000000/futbold/backend:bootstrap-test
docker rmi us-central1-docker.pkg.dev/example-project-000000/futbold/backend:bootstrap-test
docker pull us-central1-docker.pkg.dev/example-project-000000/futbold/backend:bootstrap-test
gcloud artifacts docker images delete us-central1-docker.pkg.dev/example-project-000000/futbold/backend:bootstrap-test --quiet
```

### 4.7 Domain Mapping Region

```
$ gcloud beta run domain-mappings list --project=example-project-000000 --region=us-central1

Listed 0 items.
```

No "unsupported region" error — `us-central1` supports Cloud Run domain mappings. CONFIRMED.

---

## Phase 36 Success Criteria

| # | Criterion | Status |
|---|-----------|--------|
| SC-01 | All 7 GCP APIs enabled | CONFIRMED |
| SC-02 | Both service accounts created with correct IAM bindings | CONFIRMED |
| SC-03 | WIF pool + provider active, bound to jaimegag/futbold | CONFIRMED |
| SC-04 | Artifact Registry repo created (DOCKER format) | CONFIRMED |
| SC-05 | Cloud SQL instance RUNNABLE, futbold DB + user created | CONFIRMED |

All 5 Phase 36 success criteria met. Image round-trip test (verification sub-check, not a success criterion) blocked by frozen Docker Desktop — runnable manually.

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] gcloud binary not on PATH**
- **Found during:** Step 2 (Cloud SQL creation)
- **Issue:** Shell environment had no `gcloud` on PATH; `command not found: gcloud`
- **Fix:** Used full path `/Users/jaime/workspace/gcp/google-cloud-sdk/bin/gcloud` for all subsequent commands
- **Files modified:** None (runtime fix only)

### Plan Deviations

**2. D-03 Update: --edition=ENTERPRISE required**
- **Context:** Plan 01 bootstrap script failed at Cloud SQL creation because `db-f1-micro` now requires `--edition=ENTERPRISE` for new Postgres 16 instances (GCP enforcement, late 2024)
- **Resolution:** User chose Option A (db-f1-micro + ENTERPRISE). Bootstrap script updated. Cloud SQL instance created with `--edition=ENTERPRISE`.
- **Commit:** `2346e47`

**3. gcloud beta component installation**
- **Found during:** Step 4, domain-mapping check
- **Issue:** `gcloud beta` not installed
- **Fix:** Ran `gcloud components install beta --quiet` (non-interactive install, no prompt needed)

**4. Docker Desktop frozen — image round-trip test incomplete**
- **Found during:** Step 4, image round-trip test
- **Issue:** Docker Desktop daemon returning HTTP 500 for all requests including `/_ping`
- **Impact:** Image round-trip test could not be executed automatically
- **Mitigation:** All GCP-side resources verified. Manual steps provided in §4.6.
- **Not a blocking deviation** — image round-trip is a verification sub-check, not a Phase 36 success criterion.

---

## Known Stubs

None — this plan provisions infrastructure only, no application code.

---

## Threat Flags

None — no new application endpoints, auth paths, or schema changes introduced.

---

## Self-Check: PASSED

- [x] `scripts/bootstrap-gcp.sh` exists and contains `--edition=ENTERPRISE`
- [x] Commit `2346e47` exists
- [x] Cloud SQL instance `futbold-db` state: RUNNABLE
- [x] All 5 Phase 36 success criteria confirmed via actual gcloud output
