---
seed_id: SEED-001
slug: gcp-identity-history-scrub
title: Scrub real GCP identity values from git history if futbold ever leaves private
status: dormant
created: 2026-08-22
origin: v4.2 milestone audit — OPS-16 warning
audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
  status: dormant
---

# SEED-001 — GCP identity scrub, history-level

## Trigger

Fires when **either** happens:

- `jaimegag/futbold` is made **public**, or
- an **outside collaborator is granted read access** to the repository.

Until then this stays dormant. There is nothing to do.

## What is actually exposed

Real GCP identity values appear in ~40 tracked files — chiefly historical
`.planning/milestones/**` artifacts from milestones v2.5–v4.1 (phases 36, 37, 38, 42, 45, 46, 61,
67, 68, 77) plus v4.2's own planning docs, which legitimately narrate the before/after of the
Phase 79 de-hardcoding work.

The values are the GCP **project id** (`example-project-000000`), **project number** (`000000000000`), service
account addresses, the Cloud SQL instance name, and the Artifact Registry path.

**These are identifiers, not credentials.** No keys, tokens, or secrets are involved — the values
appear in console URLs and IAM bindings by design. Their value to an attacker is reconnaissance
only, which is why this is dormant rather than urgent.

The nine deployment-facing files Phase 79 scoped **are** clean: `docs/CLOUD-RUN-SETUP.md` and
`scripts/__tests__/identity-scrub.test.sh` carry only parameterized templates
(`futbold-runtime@${PROJECT_ID}`) and synthetic scrub fixtures. That scrub held; this seed is about
everything outside its scope.

## Why a file scrub is NOT the fix

This is the point worth preserving, because the obvious remediation is the wrong one.

Measured 2026-08-22:

- `git log -S'example-project-000000' --all` → **97 commits**
- `git log -S'000000000000' --all` → **23 commits**

Editing the ~40 working-tree files leaves every value recoverable with a single `git log -p`. Doing
only that would look like remediation without being remediation — effort spent, exposure unchanged.

**If the trigger fires, the fix is a history rewrite**: `git filter-repo` (or equivalent) across all
refs, force-push, and re-tag every release tag. That is disruptive — it rewrites every commit SHA,
breaks existing clones, and requires re-pointing any deploy pipeline pinned to a SHA. It is
justified by the trigger and not before.

## Also consider at trigger time

- Whether to rotate the service accounts rather than hide their addresses — cheaper than a history
  rewrite and arguably more effective, since an address is only useful against an account that
  still exists.

- Whether the project itself should be recreated under a fresh id, which moots the history entirely.

## Related

- `.planning/milestones/v4.2-MILESTONE-AUDIT.md` — the OPS-16 warning that produced this seed
- Phase 79 (`v4.2`) — the de-hardcoding work that cleaned the deployment-facing files
- `scripts/__tests__/identity-scrub.test.sh` — the gate that keeps the scoped files clean
- Phase 129 (v6.1) assessment, `129-SEED-001-ASSESSMENT.md`: value inventory, scrub options and the go/no-go
