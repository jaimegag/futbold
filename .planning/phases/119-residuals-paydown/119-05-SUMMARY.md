---
phase: 119-residuals-paydown
plan: 05
subsystem: infra
tags: [gcp, cloud-sql, bootstrap, backups, ops, gap-closure]
status: complete
requirements: [OPS-20]
dependency-graph:
  requires: [119-03]
  provides: [OPS-20 evidence, bootstrap IAM-readiness wait]
  affects: [scripts/bootstrap-gcp.sh]
tech-stack:
  added: []
  patterns: [bounded read-only readiness probe, never retry a create]
key-files:
  created: [.planning/phases/119-residuals-paydown/119-05-SUMMARY.md]
  modified: [scripts/bootstrap-gcp.sh]
key-decisions:
  - "Bootstrap waits for IAM readiness with a bounded read-only list probe (30 x 10s) and never retries a create call"
metrics:
  duration: "about 10h19m wall-clock, almost all of it waiting on the operator gates"
  completed: 2026-10-09
commits: 3
plan_head_before: e68e38606efe626556e8e980c4771b59ec52d81e
plan_head_after: 7d32b1ed278b54a2d914bb70980c77efc873d103
actuals:
  tokens: 4000
  tasks: 3
  commits: 3
---

# Phase 119 Plan 05: IAM-readiness wait and second throwaway run (OPS-20) Summary

**Bootstrap now waits, bounded, for a new project's WIF permissions before creating the pool, and a fresh throwaway project bootstrapped by that committed script showed Cloud SQL backups enabled (`enabled: true`, 10:00 UTC, 7 retained) before the project was deleted (DELETE_REQUESTED). OPS-20 is met.**

`commits: 3` and `plan_head_after` are measured at the moment this SUMMARY was written, so they cover the three task-level commits. The closing docs commit (this SUMMARY plus STATE/ROADMAP/REQUIREMENTS) follows.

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
## Operator decision at gate 2

Operator decision (gate 2): delete

The operator typed `delete` in the interactive session after being shown the exact throwaway id and what deletion does (a 30-day purge window, reversible only by `gcloud projects undelete` inside it). The id was read from `local/ops20/project-id`, never from the gcloud default, re-checked against `^futbold-ops20-[0-9]{6}(-[a-z])?$`, confirmed different from `<original-project-id>`, and `gcloud projects describe` still showed it ACTIVE immediately before the delete.

## Deletion proof (verbatim, redacted)

`gcloud projects delete <throwaway-project-id> --quiet`:

```
Deleted [https://cloudresourcemanager.googleapis.com/v1/projects/<throwaway-project-id>].

You can undo this operation for a limited period by running the command below.
    $ gcloud projects undelete <throwaway-project-id>

See https://cloud.google.com/resource-manager/docs/creating-managing-projects for information on shutting down projects.
```

`gcloud projects describe <throwaway-project-id>`, right after:

```
createTime: '2026-10-09T11:42:08.354Z'
lifecycleState: DELETE_REQUESTED
name: futbold ops20 throwaway
projectId: <throwaway-project-id>
projectNumber: '<throwaway-project-number>'
```

Substitutions applied: throwaway id to `<throwaway-project-id>`, project number to `<throwaway-project-number>`.

## Default restore and leak scan

`gcloud config set project` was run with the value recorded in `local/ops20/orig-project`. The resulting default and the active configuration name were then compared with `orig-project` and `orig-config`. The value itself is never written here.

gcloud default project restored: MATCH

A pattern file was built from the non-empty contents of the six recorded files (throwaway id, project number, billing account, original project, operator account, GitHub owner), and `grep -R -n -F -f` was run with it over `.planning/phases/119-residuals-paydown/`. It matched nothing, both before and after this section was written.

leak scan: clean

`local/ops20/` was then deleted.

## OPS-20 result

OPS-20 met: the backup describe on a freshly bootstrapped throwaway project (`enabled: true`, `startTime` 10:00, `retainedBackups: 7`) and the DELETE_REQUESTED describe are both quoted above, and the bootstrap run used the script exactly as Task 1 committed it.

## Deviations from Plan

### Auto-fixed Issues

None. The script was not edited after Task 1's commit, and no fix round was needed.

### Plan-text deviation (rendering, not behavior)

**1. [Documentation mismatch] gcloud renders `startTime: 10:00` unquoted**
- **Found during:** Task 2 evidence capture
- **Issue:** The plan's Task 2 verify greps for the literal `startTime: '10:00'`, and `docs/CLOUD-RUN-SETUP.md` line 98 shows it quoted. This gcloud version prints it unquoted. The value (the 10:00 UTC backup window) is identical.
- **Fix:** The output is quoted unaltered in `## Backup evidence (verbatim)`, with a rendering note. The literal-quote grep was not satisfied and was judged stricter than the output it describes. No script or doc edit was made, per the gap round's no-further-edit rule. If a future reader wants the doc to match this gcloud, that is a cheap prose fix for `docs/CLOUD-RUN-SETUP.md`.
- **Files modified:** none
- **Commit:** none

## Auth gates

None. The operator's existing gcloud login was used throughout.

## Known Stubs

None.

## Threat Flags

None. The only new surface is the bounded read-only probe in `scripts/bootstrap-gcp.sh`, covered by T-119-20.

## Self-Check: PASSED

- FOUND: `scripts/bootstrap-gcp.sh` (carries `IAM_READY_ATTEMPTS=30`)
- FOUND commits: `34c7c56a`, `394e57e2`, `7d32b1ed` (all ancestors of HEAD)
- FOUND: `lifecycleState: DELETE_REQUESTED`, `gcloud default project restored: MATCH`, `leak scan: clean` in this file
- `local/ops20/` no longer exists
