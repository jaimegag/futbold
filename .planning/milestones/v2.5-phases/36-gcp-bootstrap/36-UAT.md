---
status: complete
phase: 36-gcp-bootstrap
source: [36-01-SUMMARY.md, 36-02-SUMMARY.md]
started: 2026-05-21T00:00:00Z
updated: 2026-05-21T00:10:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. postgres-socket-factory in pom.xml
expected: Open backend/pom.xml and search for "postgres-socket-factory". You should find the dependency block with groupId com.google.cloud.sql, artifactId postgres-socket-factory, and version 1.25.1 — with no <scope> tag. Running `mvn -q validate` from the backend/ directory exits 0 (no errors).
result: pass

### 2. bootstrap-gcp.sh exists and is correct
expected: scripts/bootstrap-gcp.sh exists in the repo root, is executable (`ls -l scripts/bootstrap-gcp.sh` shows `-rwxr-xr-x`), passes `bash -n scripts/bootstrap-gcp.sh` (no syntax errors), and contains `--edition=ENTERPRISE` in the Cloud SQL creation command.
result: pass

### 3. GCP APIs enabled
expected: Running `gcloud services list --enabled --project=example-project-000000 --format='value(config.name)'` shows all 7 required APIs: run.googleapis.com, artifactregistry.googleapis.com, sqladmin.googleapis.com, secretmanager.googleapis.com, iam.googleapis.com, iamcredentials.googleapis.com, cloudresourcemanager.googleapis.com.
result: pass

### 4. Service accounts and IAM bindings
expected: Running `gcloud iam service-accounts list --project=example-project-000000 --format='value(email)'` shows both futbold-deployer@example-project-000000.iam.gserviceaccount.com and futbold-runtime@example-project-000000.iam.gserviceaccount.com present.
result: pass

### 5. Workload Identity Federation active
expected: The WIF pool `github-pool` is ACTIVE and the provider `github-provider` is ACTIVE with attribute condition `attribute.repository == 'jaimegag/futbold'` and issuer `https://token.actions.githubusercontent.com`. Verified via gcloud iam workload-identity-pools describe.
result: pass

### 6. Artifact Registry repository
expected: Running `gcloud artifacts repositories describe futbold --location=us-central1 --project=example-project-000000 --format='value(format)'` returns DOCKER (format is correct for container image storage).
result: pass

### 7. Cloud SQL instance RUNNABLE with DB and user
expected: Running `gcloud sql instances describe futbold-db --project=example-project-000000 --format='value(state)'` returns RUNNABLE. The futbold database and futbold user exist on the instance (created in Plan 02). The Cloud SQL user password has been recorded out-of-band for Phase 37 Secret Manager population.
result: pass

### 8. Domain verification checkpoint
expected: example-project-000000.co domain ownership has been verified in Google Search Console (this was a manual Task 3 in Plan 01). You can confirm by checking Google Search Console — example-project-000000.co appears as a verified property.
result: pass

## Summary

total: 8
passed: 8
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
