---
phase: 119-residuals-paydown
plan: 05
subsystem: infra
tags: [gcp, cloud-sql, bootstrap, backups, ops, gap-closure]
status: in-progress
requirements: [OPS-20]
---

# Phase 119 Plan 05: IAM-readiness wait and second throwaway run (OPS-20) Summary

**PARTIAL: Task 1 is done and committed. Tasks 2 and 3 are operator-gated checkpoints that have not yet run. This file is filled in by the continuation agents and is not a completed-plan marker.**

## Scope note

119-03's prohibition on editing `scripts/bootstrap-gcp.sh` governed 119-03's own run. This plan edits the script on purpose, as 119-VERIFICATION.md's gap list prescribes, and Tasks 2 and 3 then test the script exactly as Task 1 commits it.

## Script fix proof

Stub command result (the committed script, driven against a stub gcloud first on PATH, a no-op sleep, and `CLOUDSDK_CONFIG` pointing at an empty temporary directory; the stub-first-on-PATH assertion passed):

```
ok: rc=0 probes=3 | deny: rc=1 probes=30 creates-after-gate=0
```

Deny-direction tail (last three lines of the script's output with the probe always denied):

```
Waiting for IAM permissions on the new project to propagate (attempt 29 of 30)...
ERROR: IAM permissions not ready after 30 attempts (about 300 seconds).
ERROR: PERMISSION_DENIED (stub probe 30)
```

Red direction (the same stub command against `git show 3615cdb0d9da270577f89b79a434b57a0df8e78b:scripts/bootstrap-gcp.sh`, exit 1):

```
ok: rc=0 probes=0 | deny: rc=0 probes=0 creates-after-gate=3
```

Restored with `git checkout -- scripts/bootstrap-gcp.sh` and rerun green:

```
ok: rc=0 probes=3 | deny: rc=1 probes=30 creates-after-gate=0
```

`git status --porcelain -- scripts` was empty afterwards.

Scope check: the diff of `scripts/bootstrap-gcp.sh` from `3615cdb0` adds 20 lines and removes none, and `git diff --name-only 832ce3a7 -- scripts backend .github` lists only `scripts/bootstrap-gcp.sh`. `bash -n` passes.

identity-scrub: `Results: 45 passed, 0 failed`

Script under test: 34c7c56a

## Run sheet

| Input | Value |
|---|---|
| `PROJECT_ID` | `<throwaway-project-id>` (shape `futbold-ops20-<yymmdd>[-b|-c]`, differs from `<original-project-id>`, `gcloud projects describe` failed before the run) |
| region | `us-central1` (bootstrap default, not overridden) |
| billing account | `<billing-account-id>` (the operator's only open billing account) |
| `GITHUB_REPO` | `<owner>/futbold-ops20-throwaway` (`gh repo view` reported the repo does not exist) |
| `APEX_DOMAIN` | `ops20-throwaway.example` (RFC 2606 reserved TLD; bootstrap only echoes it) |
| optional overrides | `REGION`, `REPO_NAME`, `SQL_INSTANCE`, `SQL_DATABASE`, `SQL_USER`, `RUNTIME_SA_NAME`, `DEPLOYER_SA_NAME`, `WIF_POOL`, `WIF_PROVIDER`, `CLOUDSDK_CORE_PROJECT` all unset; no `CLOUDSDK_*` variable is set in the shell |

State files live in gitignored `local/ops20/` and are deleted at the end of Task 3.

## Operator decisions

Operator decision (gate 1): create

The operator typed `create` in the interactive session after being shown the exact throwaway id, the region `us-central1` and the billing account's display name and id (chat only, never in a repository file). Every mutating gcloud call below named the literal id read from `local/ops20/project-id`. The id was re-checked against `^futbold-ops20-[0-9]{6}(-[a-z])?$`, confirmed different from `<original-project-id>`, and `gcloud projects describe` on it still failed immediately before the create.

## Project create and billing link (verbatim, redacted)

`gcloud projects create <throwaway-project-id> --name="futbold ops20 throwaway"` finished (`.done.`). Then `gcloud projects describe <throwaway-project-id> --format='value(lifecycleState,createTime,projectNumber)'`:

```
ACTIVE	2026-10-09T11:42:08.354Z	<throwaway-project-number>
```

`gcloud billing projects link <throwaway-project-id> --billing-account=<billing-account-id>`:

```
billingAccountName: billingAccounts/<billing-account-id>
billingEnabled: true
name: projects/<throwaway-project-id>/billingInfo
projectId: <throwaway-project-id>
```

`gcloud billing projects describe <throwaway-project-id> --format='value(billingEnabled)'`:

```
True
```

Substitutions applied: throwaway id to `<throwaway-project-id>`, project number to `<throwaway-project-number>`, billing account to `<billing-account-id>`.

## Bootstrap run (verbatim, redacted)

Run from the repo root as `bash scripts/bootstrap-gcp.sh` with `CLOUDSDK_CORE_PROJECT`, `REGION`, `REPO_NAME`, `SQL_INSTANCE`, `SQL_DATABASE`, `SQL_USER`, `RUNTIME_SA_NAME`, `DEPLOYER_SA_NAME`, `WIF_POOL` and `WIF_PROVIDER` removed with `env -u`, and only `CLOUDSDK_CORE_DISABLE_PROMPTS=1`, `PROJECT_ID`, `GITHUB_REPO` (`<owner>/futbold-ops20-throwaway`) and `APEX_DOMAIN=ops20-throwaway.example` set. Before the run `git diff --quiet 34c7c56a -- scripts/bootstrap-gcp.sh` held (the script was exactly Task 1's commit), and it still held after. Exit code: 0.

Last 40 lines of the log:

```
  role: roles/iam.serviceAccountTokenCreator
etag: BwZdZtnPVq0=
version: 1
Updated IAM policy for serviceAccount [futbold-runtime@<throwaway-project-id>.iam.gserviceaccount.com].
bindings:
- members:
  - serviceAccount:futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/iam.serviceAccountUser
etag: BwZdZtnvPKg=
version: 1
Waiting for IAM permissions on the new project to propagate (attempt 1 of 30)...
Waiting for IAM permissions on the new project to propagate (attempt 2 of 30)...
Workload Identity Federation permissions are ready (attempt 3 of 30).
Created workload identity pool [github-pool].
Created workload identity pool provider [github-provider].
Updated IAM policy for serviceAccount [futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com].
bindings:
- members:
  - serviceAccount:futbold-deployer@<throwaway-project-id>.iam.gserviceaccount.com
  role: roles/iam.serviceAccountTokenCreator
- members:
  - principalSet://iam.googleapis.com/projects/<throwaway-project-number>/locations/global/workloadIdentityPools/github-pool/attribute.repository/<owner>/futbold-ops20-throwaway
  role: roles/iam.workloadIdentityUser
etag: BwZdZtt_hp0=
version: 1
Create request issued for: [futbold]
Waiting for operation [projects/<throwaway-project-id>/locations/us-central1/operations/486227c4-330b-4704-97a9-b3537414efcf] to complete...
.................................................................done.
Created repository [futbold].
Creating Cloud SQL instance for POSTGRES_16...
.................................done.
Created [https://sqladmin.googleapis.com/sql/v1beta4/projects/<throwaway-project-id>/instances/futbold-db].
NAME        DATABASE_VERSION  LOCATION       TIER         PRIMARY_ADDRESS  PRIVATE_ADDRESS  STATUS
futbold-db  POSTGRES_16       us-central1-a  db-f1-micro  <instance-ip>    -                RUNNABLE

Bootstrap complete. Manual step remaining:
  Verify domain ownership for ops20-throwaway.example in Google Search Console.
  Start this NOW — DNS TXT propagation can take up to 48 hours.
  See: https://search.google.com/search-console
  Add ops20-throwaway.example as a Domain property and use the registrar auto-verify flow.
```

Substitutions applied: throwaway id to `<throwaway-project-id>`, project number to `<throwaway-project-number>`, GitHub owner to `<owner>`, the instance's public address to `<instance-ip>`.

Bootstrap result: completed

Phase 114's `behavior_unverified` item (backups on from the moment the instance exists) is answered by the evidence below: the backup flag rides in the same `sql instances create` call, and the describe taken right after bootstrap shows it enabled.

## IAM readiness wait

Readiness lines from the bootstrap log (`grep -n -E '^(Waiting for IAM permissions|Workload Identity Federation permissions are ready|ERROR: IAM permissions not ready)'`, no ids occur in them):

```
162:Waiting for IAM permissions on the new project to propagate (attempt 1 of 30)...
163:Waiting for IAM permissions on the new project to propagate (attempt 2 of 30)...
164:Workload Identity Federation permissions are ready (attempt 3 of 30).
```

IAM readiness wait: ready at attempt 3 of 30

This confirms the inferred cause from 119-03: the first two read probes were denied, the third was allowed, and the pool create that followed succeeded. The fix is evidenced on a real project, not only against the stub.

The script under test is the commit named in `## Script fix proof`; the working tree's `scripts/bootstrap-gcp.sh` was unchanged since that commit throughout this run.

## Backup evidence (verbatim)

`gcloud sql instances describe futbold-db --project=<throwaway-project-id> --format="yaml(settings.backupConfiguration)"`, taken right after bootstrap exited 0:

```
settings:
  backupConfiguration:
    backupRetentionSettings:
      retainedBackups: 7
      retentionUnit: COUNT
    backupTier: STANDARD
    enabled: true
    kind: sql#backupConfiguration
    startTime: 10:00
    transactionLogRetentionDays: 7
    transactionalLogStorageState: TRANSACTIONAL_LOG_STORAGE_STATE_UNSPECIFIED
```

`gcloud sql instances describe futbold-db --project=<throwaway-project-id> --format='value(state)'`:

```
RUNNABLE
```

Substitution applied: throwaway id to `<throwaway-project-id>` in the command line only; the output carries no ids.

Rendering note: this gcloud prints `startTime: 10:00` unquoted, where `docs/CLOUD-RUN-SETUP.md` line 98 and the plan's automated grep show `startTime: '10:00'` quoted. It is the same value (the 10:00 UTC backup window) under a different YAML rendering by this gcloud version, so the plan's literal-quote grep is stricter than the output it describes. The output is quoted unaltered above.
<!-- gsd:write-continue -->
