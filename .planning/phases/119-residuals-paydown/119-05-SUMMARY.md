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

<!-- gsd:write-continue -->
