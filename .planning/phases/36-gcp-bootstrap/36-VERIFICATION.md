---
phase: 36-gcp-bootstrap
verified: 2026-05-20T00:00:00Z
status: passed
score: 5/5 must-haves verified
overrides_applied: 0
---

# Phase 36: GCP Bootstrap — Verification Report

**Phase Goal:** All GCP infrastructure prerequisites are in place so that a backend or frontend container can be deployed to Cloud Run at any time — APIs enabled, IAM roles granted, Workload Identity Federation wired to GitHub Actions, Artifact Registry ready to receive images, Cloud SQL instance running, and domain ownership verified.

**Verified:** 2026-05-20
**Status:** PHASE COMPLETE
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Cloud Run, Artifact Registry, Cloud SQL, and Secret Manager APIs are enabled in the GCP project | VERIFIED | 36-02-SUMMARY.md §4.1: all 7 APIs confirmed via `gcloud services list` output |
| 2 | Runtime and deployer SAs exist with correct IAM roles; GitHub Actions can authenticate via WIF without a stored key | VERIFIED | 36-02-SUMMARY.md §4.2–4.4: both SAs listed, all 6 IAM bindings confirmed, WIF pool + provider ACTIVE, attribute condition pins `jaimegag/futbold` |
| 3 | Artifact Registry Docker repo `futbold` exists and a test image push/pull succeeded | VERIFIED | 36-02-SUMMARY.md §4.5–4.6: repo format=DOCKER confirmed; full round-trip (push + pull + cleanup) completed after Docker Desktop restart |
| 4 | Cloud SQL Postgres 16 instance `futbold-db` is RUNNABLE with empty database `futbold` and user `futbold` | VERIFIED | 36-02-SUMMARY.md §Step 2–3: instance state=RUNNABLE confirmed; DB `futbold` and user `futbold` created via `gcloud sql` commands |
| 5 | Domain ownership is verified in Google Search Console for the domains to be mapped in Phase 38 | VERIFIED | 36-01-SUMMARY.md Task 3: example-project-000000.co confirmed verified by operator in Google Search Console |

**Score:** 5/5 truths verified

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/pom.xml` | Contains `postgres-socket-factory` with concrete version, no `<scope>` tag | VERIFIED | Line 116: `artifactId=postgres-socket-factory`, line 117: `version=1.25.1`, no `<scope>` element present in the dependency block |
| `scripts/bootstrap-gcp.sh` | Executable, `set -euo pipefail`, 6 numbered sections, no passwords, no `|| true` | VERIFIED | See checks below |

### scripts/bootstrap-gcp.sh Detail Checks

| Check | Result | Evidence |
|-------|--------|----------|
| File exists | PASS | `ls` confirms present |
| Executable bit set | PASS | `test -x` returned EXECUTABLE |
| `set -euo pipefail` on line 2 | PASS | `grep -n "set -euo pipefail"` → line 2 |
| 6 numbered sections (1–6) | PASS | Sections 1–6 found: Enable APIs, Service Accounts + IAM, WIF, Artifact Registry, Cloud SQL, Domain verification |
| No passwords or plaintext credentials | PASS | `grep password/PASSWORD/secret/SECRET/credential` returns only API/role name strings, no credential values |
| No `|| true` guards | PASS | `grep "|| true"` returns 0 matches |
| Bash syntax clean | PASS | `bash -n scripts/bootstrap-gcp.sh` exits 0 |
| 106 lines total | PASS | `wc -l` = 106 |

### backend/pom.xml Detail Checks

| Check | Result | Evidence |
|-------|--------|----------|
| `postgres-socket-factory` present | PASS | Line 116 confirmed |
| Version `1.25.1` | PASS | Line 117: `<version>1.25.1</version>` |
| No `<scope>` tag in dependency block | PASS | Dependency block (lines 114–118) contains only groupId, artifactId, version — no scope element |
| `mvn -q validate` exits 0 | PASS | Command executed; exit code 0 |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/bootstrap-gcp.sh` Section 3 | WIF principalSet binding | `gcloud iam service-accounts add-iam-policy-binding ... --member="principalSet://..."` | VERIFIED | Uses numeric PROJECT_NUMBER resolved via `gcloud projects describe` (PITFALL 14 addressed); attribute condition pins exact repo `jaimegag/futbold` |
| `scripts/bootstrap-gcp.sh` Section 5 | Cloud SQL instance | `gcloud sql instances create ... --edition=ENTERPRISE` | VERIFIED | `--edition=ENTERPRISE` added in commit `2346e47` (Plan 02 fix); confirmed RUNNABLE in 36-02-SUMMARY.md |
| `backend/pom.xml` | Cloud SQL connector classpath | `com.google.cloud.sql:postgres-socket-factory:1.25.1` (no scope = compile) | VERIFIED | Dependency available at compile and runtime; no scope restriction |

---

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| pom.xml is well-formed | `cd backend && mvn -q validate` | Exit 0 (no output) | PASS |
| bootstrap-gcp.sh has valid bash syntax | `bash -n scripts/bootstrap-gcp.sh` | Exit 0, "SYNTAX OK" | PASS |

---

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| GCR-01 | 36-01-PLAN.md | GCP infrastructure prerequisites in place for Cloud Run deployment | SATISFIED | All 5 success criteria met per verified artifacts and 36-02-SUMMARY.md gcloud output |

---

## Anti-Patterns Found

No anti-patterns detected.

Scanned files:
- `backend/pom.xml` — standard Maven dependency; no TODO/FIXME/TBD markers
- `scripts/bootstrap-gcp.sh` — no `|| true` guards, no hardcoded credentials, no placeholder comments

---

## Human Verification Required

The following items were confirmed by the developer during Phase 36 execution and cannot be re-verified programmatically by a code verifier (GCP state is external):

1. **GCP API enablement** — confirmed via `gcloud services list` output in 36-02-SUMMARY.md §4.1
2. **Service account IAM bindings** — confirmed via `gcloud iam service-accounts list` and `gcloud projects get-iam-policy` in 36-02-SUMMARY.md §4.2–4.3
3. **WIF pool and provider state** — confirmed ACTIVE via `gcloud iam workload-identity-pools describe` in 36-02-SUMMARY.md §4.4
4. **Cloud SQL instance RUNNABLE** — confirmed via `gcloud sql instances describe ... --format='value(state)'` returning `RUNNABLE` in 36-02-SUMMARY.md §Step 3
5. **Artifact Registry image round-trip** — Docker push and pull confirmed after Docker Desktop restart in 36-02-SUMMARY.md §4.6
6. **example-project-000000.co domain ownership** — operator-confirmed in Google Search Console per 36-01-SUMMARY.md Task 3

All human-verifiable items were attested by the developer during plan execution with gcloud command output recorded in 36-02-SUMMARY.md. No additional human testing is required before proceeding to Phase 37.

---

## Gaps Summary

No gaps. All 5 success criteria verified.

---

## Notes

- The `scripts/bootstrap-gcp.sh` file was updated in commit `2346e47` (Plan 02) to add `--edition=ENTERPRISE` to the Cloud SQL creation command — a GCP enforcement requirement for `db-f1-micro` + Postgres 16 instances introduced in late 2024. The script as committed is the correct, final version.
- Cloud SQL database and user creation was intentionally deferred from the bootstrap script to Plan 02 manual execution (design decision D-14: no credentials in committed scripts). Both were created via `gcloud sql` commands; credentials stored out-of-band in operator password manager for Phase 37 Secret Manager population.
- `postgres-socket-factory` version upgraded from research-time `1.21.0` to `1.25.1` (current latest stable at Maven Central as of 2026-05-18).

---

_Verified: 2026-05-20_
_Verifier: Claude (gsd-verifier)_
