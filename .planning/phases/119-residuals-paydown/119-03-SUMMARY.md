---
phase: 119-residuals-paydown
plan: 03
subsystem: infra
tags: [gcp, cloud-sql, bootstrap, backups, ops]

requires:
  - phase: 114-cloud-sql-backups-in-bootstrap-setup-doc
    provides: --backup-start-time in scripts/bootstrap-gcp.sh
provides:
  - "A real fresh-project bootstrap run: steps 1-4 succeed, step 5 (WIF pool create) fails PERMISSION_DENIED from what the timing indicates is IAM propagation lag"
affects: [ops, bootstrap-gcp]

actuals:
  tokens: 0
  tasks: 3
  commits: 0

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/119-residuals-paydown/119-03-SUMMARY.md
  modified: []

key-decisions:
  - "Followed the plan's failure edge: the script was neither edited nor re-run, and the project was deleted at gate 2"
  - "OPS-20 stays Pending; the bootstrap fresh-project race needs its own fix plan"

patterns-established: []

requirements-completed: []

coverage:
  - id: D1
    description: "Fresh bootstrap brings Cloud SQL up with automated backups enabled (OPS-20)"
    requirement: OPS-20
    verification:
      - kind: manual_procedural
        ref: "bash scripts/bootstrap-gcp.sh on a fresh throwaway project, 2026-10-09 UTC"
        status: fail
    human_judgment: true
    rationale: "Bootstrap failed at step 5 before the Cloud SQL create, so the backup setting was never observed; OPS-20 not met"

duration: 27min
completed: 2026-10-08
status: gaps
---

# Phase 119 Plan 03: Throwaway GCP bootstrap (OPS-20) Summary

**A fresh-project run of `bootstrap-gcp.sh` as shipped failed at the Workload Identity pool create with PERMISSION_DENIED, most likely IAM propagation lag on a brand-new project. No Cloud SQL instance was created, so OPS-20 is not met. The throwaway project was deleted and the gcloud default restored.**

## Result

- **OPS-20: NOT MET.** ROADMAP SC1's backup describe could not be taken, because bootstrap stopped before the Cloud SQL create.
- Deletion (D-03), default restore (D-05) and redaction (D-06) are complete.
- **Finding for a follow-up plan:** bootstrap needs to wait for, or retry, IAM readiness before `gcloud iam workload-identity-pools create` on a freshly created project. A second as-shipped run on another fresh project would most likely hit the same race, so none was attempted.

## Run sheet

| Input | Value |
|---|---|
| `PROJECT_ID` | `<throwaway-project-id>` (shape `futbold-ops20-<yymmdd>[-b|-c]`, differs from `<original-project-id>`, did not exist before the run) |
| region | `us-central1` (bootstrap default, not overridden) |
| billing account | `<billing-account-id>` (the operator's open billing account) |
| `GITHUB_REPO` | `<owner>/futbold-ops20-throwaway` (a repo that does not exist) |
| `APEX_DOMAIN` | `ops20-throwaway.example` (RFC 2606 reserved TLD; bootstrap only echoes it) |
| optional overrides | `REGION`, `REPO_NAME`, `SQL_INSTANCE`, `SQL_DATABASE`, `SQL_USER`, `RUNTIME_SA_NAME`, `DEPLOYER_SA_NAME`, `WIF_POOL`, `WIF_PROVIDER`, `CLOUDSDK_CORE_PROJECT` all unset |

State files live in gitignored `local/ops20/` and are deleted at the end.

Operator decision (gate 1): create

## Project create and billing (verbatim, redacted)

`gcloud projects describe <throwaway-project-id> --format='value(lifecycleState,createTime,projectNumber)'`:

```
ACTIVE	2026-10-09T02:12:42.889Z	<throwaway-project-number>
```

`gcloud billing projects describe <throwaway-project-id> --format='value(billingEnabled)'`:

```
True
```

## Bootstrap run (verbatim, redacted)

Run as shipped with `env -u` for every optional override and `CLOUDSDK_CORE_PROJECT`, plus `CLOUDSDK_CORE_DISABLE_PROMPTS=1`, `PROJECT_ID=<throwaway-project-id>`, `GITHUB_REPO=<owner>/futbold-ops20-throwaway` and `APEX_DOMAIN=ops20-throwaway.example`.

Milestone lines of the log (`grep -n -E '^(Operation|Enabling|Created|Updated property|ERROR)'`):

```
4:Updated property [core/project].
5:Operation "operations/acf.p2-<throwaway-project-number>-a976f194-eccf-4720-ac52-f141e652cdc6" finished successfully.
6:Created service account [futbold-runtime].
7:Created service account [futbold-deployer].
162:ERROR: (gcloud.iam.workload-identity-pools.create) PERMISSION_DENIED: Permission 'iam.workloadIdentityPools.create' denied on resource '//iam.googleapis.com/projects/<throwaway-project-id>/locations/global' (or it may not exist). This command is authenticated as <operator-account> which is the active account specified by the [core/account] property.
```

Last 40 lines of the log:

```
  - user:<operator-account>
  role: roles/owner
- members:
  - serviceAccount:service-<throwaway-project-number>@gcp-sa-pubsub.iam.gserviceaccount.com
  role: roles/pubsub.serviceAgent
- members:
  - serviceAccount:futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/run.developer
- members:
  - serviceAccount:service-<throwaway-project-number>@serverless-robot-prod.iam.gserviceaccount.com
  role: roles/run.serviceAgent
- members:
  - serviceAccount:futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/run.viewer
- members:
  - serviceAccount:futbold-runtime@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/secretmanager.secretAccessor
etag: BwZdXuVB4zQ=
version: 1
Updated IAM policy for serviceAccount [futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com].
bindings:
- members:
  - serviceAccount:futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/iam.serviceAccountTokenCreator
etag: BwZdXuVfYbQ=
version: 1
Updated IAM policy for serviceAccount [futbold-runtime@<throwaway-project-id>.iam.gserviceaccount.com].
bindings:
- members:
  - serviceAccount:futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/iam.serviceAccountUser
etag: BwZdXuV-WxU=
version: 1
ERROR: (gcloud.iam.workload-identity-pools.create) PERMISSION_DENIED: Permission 'iam.workloadIdentityPools.create' denied on resource '//iam.googleapis.com/projects/<throwaway-project-id>/locations/global' (or it may not exist). This command is authenticated as <operator-account> which is the active account specified by the [core/account] property.
- '@type': type.googleapis.com/google.rpc.ErrorInfo
  domain: iam.googleapis.com
  metadata:
    permission: iam.workloadIdentityPools.create
    resource: projects/<throwaway-project-id>/locations/global
  reason: IAM_PERMISSION_DENIED
```

Exit code: 1

Substitutions applied in every block above: throwaway id → `<throwaway-project-id>`, project number → `<throwaway-project-number>`, billing account → `<billing-account-id>`, operator's Google account → `<operator-account>`, GitHub owner → `<owner>`.

Bootstrap result: failed at step 5 (Workload Identity Federation), `gcloud iam workload-identity-pools create`, PERMISSION_DENIED on `iam.workloadIdentityPools.create`

Steps 1-4 completed: APIs enabled, both service accounts created, all project and service-account IAM bindings applied. Step 5 failed at the pool create, so the WIF provider, Artifact Registry repo and Cloud SQL instance were never created. The account holds `roles/owner` on the project (visible in the bindings dump in the log).

Read-only follow-up probes, run a few minutes after the failure:
- `gcloud services list --enabled` includes `iam.googleapis.com` and `iamcredentials.googleapis.com`.
- `gcloud iam workload-identity-pools list --location=global` is still denied (`IAM_PERMISSION_DENIED` on `iam.workloadIdentityPools.list`).
- `gcloud sql instances list`: `Listed 0 items.`

Per the plan's failure edge, the script was not edited or re-run. **OPS-20 is not met by this run:** the backup describe could not be taken because no instance exists. Cross-reference: Phase 114's behavior_unverified item (backups on from the moment the instance exists) stays unverified.
- Re-probe at 02:14:26 UTC (project createTime 02:12:42 UTC, so under two minutes after create): `gcloud iam workload-identity-pools list --location=global` now returns `Listed 0 items.` The same read was denied moments earlier.

**Finding:** the denial was transient. It is consistent with IAM propagation lag on a brand-new project: bootstrap reaches the pool create seconds after `gcloud services enable iam.googleapis.com` and the project's creation, before the owner's WIF permissions are effective. A fresh project is exactly the case bootstrap exists for, so as shipped it is not reliable on its first run. The cause is inferred from the timing and the denied-then-allowed read; the propagation itself was not observed directly.

Operator decision (gate 2): delete

## Deletion proof (verbatim, redacted)

`gcloud projects delete <throwaway-project-id> --quiet`, then `gcloud projects describe <throwaway-project-id>`:

```
createTime: '2026-10-09T02:12:42.889Z'
lifecycleState: DELETE_REQUESTED
name: futbold ops20 throwaway
projectId: <throwaway-project-id>
projectNumber: '<throwaway-project-number>'
```

Substitutions applied: throwaway id → `<throwaway-project-id>`, project number → `<throwaway-project-number>`.

The default was restored to `<original-project-id>` with `gcloud config set project`, and the active configuration still matches the recorded one.

gcloud default project restored: MATCH

leak scan: clean

The scan was a fixed-string `grep -R -F` over `.planning/phases/119-residuals-paydown/` for the recorded throwaway id, project number, billing account, original project id and GitHub owner. No line matched.

## Backup evidence (verbatim)

Not captured: no Cloud SQL instance exists (`gcloud sql instances list`: `Listed 0 items.`). Bootstrap failed at step 5 before the instance create.

## Task Commits

No code commits: this plan changes no repository file except this SUMMARY. `git diff --quiet 832ce3a76c0af0e4e18becf1c872518cd2300254 -- scripts/bootstrap-gcp.sh` exits 0.

## Deviations from Plan

None. The plan's failure edge was followed exactly: the failing step is quoted verbatim, the script was not edited or re-run, Task 3 deleted the project and restored the default, and OPS-20 is reported as not met.

## Issues Encountered

- Bootstrap failed at `gcloud iam workload-identity-pools create` (PERMISSION_DENIED) on a project under two minutes old. A read-only list call was denied right after the failure and allowed at 02:14:26 UTC.
- Task 2's automated verify (expects `Bootstrap result: completed` and the backup keys) is red by design for this run.

## Next Phase Readiness

OPS-20 needs a gap plan. Add an IAM-readiness wait or retry before the WIF steps in `scripts/bootstrap-gcp.sh`, then repeat this throwaway run.
