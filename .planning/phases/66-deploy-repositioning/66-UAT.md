---
status: complete
phase: 66-deploy-repositioning
source: [66-01-SUMMARY.md]
started: 2026-07-15T00:00:00Z
updated: 2026-07-15T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Railway workflow is manual-only
expected: In GitHub → Actions, the Railway workflow shows as "Railway CI/CD" and can only be started manually via "Run workflow" (workflow_dispatch); pushing/merging to `main` no longer triggers a Railway deploy. Repo: `.github/workflows/ci-railway.yml` with `name: Railway CI/CD` + `on: workflow_dispatch` only; old `ci.yml` removed.
result: pass
note: "Not yet pushed to the git remote, so the GitHub Actions UI can't show it yet; verified directly against .github/workflows/ci-railway.yml (name: Railway CI/CD, on: workflow_dispatch only, no push trigger) — looks good. Actions behavior follows once main is pushed."

### 2. README leads with Cloud Run as primary
expected: Opening README.md — the top badge row shows the Google Cloud Run badge immediately before the Railway badge; under "## Deploy" an intro frames Cloud Run as the primary production deployment and Railway as a maintained secondary; the "Deploy to GCP Cloud Run" section appears before "Deploy to Railway". No deploy detail for either platform is lost.
result: pass

### 3. No stale workflow / auto-deploy references
expected: No doc (README, docs/*.md, backend/README.md, CLAUDE.md) still points at the old `.github/workflows/ci.yml` path or the bare `CI/CD` workflow name, and none claims Railway auto-deploys on push to `main` — every mention describes the manual `workflow_dispatch` / `Railway CI/CD` reality.
result: pass

## Summary

total: 3
passed: 3
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
