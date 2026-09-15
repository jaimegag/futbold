---
status: complete
phase: 46-gcp-docs-ops-recordkeeping
source: [46-01-SUMMARY.md]
started: 2026-06-17T00:00:00Z
updated: 2026-06-17T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. README reduced to a pointer
expected: backend/README.md "## GCP Cloud Run Setup" is a one-line link to docs/CLOUD-RUN-SETUP.md; no embedded runbook remains.
result: pass (resolved)
reported: "The project name should be a placeholder. 'example-project-000000' is the one I used in the current deployment, but it could be a different one."
severity: minor
resolution: |
  Fixed in docs/CLOUD-RUN-SETUP.md — project id parameterized as a set-once
  `export PROJECT_ID=<your-gcp-project-id>` variable used throughout the gcloud
  commands; `<your-project-id>` placeholder in the JDBC connection strings; domain
  example genericized. Added a "Project portability" note that the committed
  scripts (bootstrap-gcp.sh, deploy-cloudrun.sh) and ci-cloudrun.yml still hardcode
  `example-project-000000`/`000000000000`, so a reuser must edit those too. backend/README.md
  carries no project id (pointer only). (README-pointer extraction itself was already in place.)

### 2. Runbook order makes a fresh setup followable
expected: |
  docs/CLOUD-RUN-SETUP.md opens with gcloud auth/config in the right order
  (gcloud auth login → gcloud auth application-default login →
  application-default set-quota-project → gcloud config set project),
  then bootstrap, then manual steps, then first deploy. Following top-to-bottom
  would work without recalling undocumented steps.
result: pass

### 3. DB/user creation matches what you actually did (DOCS-05)
expected: |
  The doc creates the database and user via `gcloud sql databases create futbold`
  and `gcloud sql users create futbold --password=...` (explicit password, no
  interactive-prompt claim). The old psql `gcloud sql connect` + `CREATE DATABASE futbold`
  flow is gone. This matches the real mechanism used (per 36-02-SUMMARY.md).
result: pass
note: |
  User clarified the gcloud sql commands were run by the agent during Phase 36
  (not by the user from memory) — which is precisely why 36-02-SUMMARY.md was used
  as the ground-truth source to correct this doc. Confirms the documented-plan
  approach was correct.

### 4. configure-docker step present before deploy (DOCS-04)
expected: |
  The doc includes `gcloud auth configure-docker us-central1-docker.pkg.dev`
  before the first `deploy-cloudrun.sh` run, so the initial image push won't fail
  with an auth error.
result: pass

### 5. Cloud SQL password rotation is correct (DOCS-03)
expected: |
  The doc's Cloud SQL password rotation uses `openssl rand -base64 32` +
  `gcloud sql users set-password`, then pushes a new DATABASE_JDBC_URL secret
  version and reminds you to bump the `:1` pin in BOTH deploy-cloudrun.sh and
  ci-cloudrun.yml before redeploying.
result: pass

### 6. Manager password rotation is repeatable (OPS-06)
expected: |
  The doc's manager/admin rotation says: choose a strong human passphrase (NOT
  openssl rand — it's typed at the login screen), record it in your password
  manager (never in the repo), add a new MANAGER_PASSWORD secret version, then
  re-run deploy-cloudrun.sh (or the CI workflow) to roll a fresh revision. No
  `gcloud run services update` shortcut.
result: pass

### 7. Cross-link present, no secrets leaked
expected: |
  The doc cross-links docs/CLOUD-RUN-COST.md (cost/min-instances rationale) and
  contains NO real secret values, passwords, or connection strings — only command
  templates and placeholders (the public project id `example-project-000000` is fine).
result: pass

### 8. GitHub Actions repo variables/secrets documented (CI deploy path)
expected: |
  The runbook tells the operator to set the GitHub repository Variables and Secrets
  that ci-cloudrun.yml consumes BEFORE running the "Cloud Run CI/CD" workflow — via
  `gh variable set` / `gh secret set` (and the browser equivalent under
  Settings → Secrets and variables → Actions).
result: pass (resolved)
reported: "To run the GCloud ci-cloudrun.yml github workflow I need to set a few github variables. In practice I did this via 'gh variable set' commands. I can't find this in the docs or a similar set of instructions to do this in the browser."
severity: major
resolution: |
  Added section "A-8. Configure GitHub Actions repository Variables & Secrets" to
  docs/CLOUD-RUN-SETUP.md (before Part B / the CI deploy path). Covers a table of
  the four names + `gh variable set` for VITE_TEAM_NAME / VITE_TEAM_LOGO_URL /
  VITE_CARD_TEMPLATE_URL (optional) and `gh secret set GCP_PROJECT_NUMBER`, plus the
  browser path (Settings → Secrets and variables → Actions → Variables/Secrets) and
  a `gh variable list` / `gh secret list` verify step. Confirmed names against
  .github/workflows/ci-cloudrun.yml.

## Summary

total: 8
passed: 6
issues: 2
resolved: 2
pending: 0
skipped: 0

All 8 checkpoints reviewed. 6 passed on first look; 2 issues found during UAT
(project-id placeholder, missing GitHub Actions Variables/Secrets step) were fixed
directly in docs/CLOUD-RUN-SETUP.md and re-verified. No open gaps remain.

## Gaps

- truth: "The GCP setup runbook (and README) use a placeholder for the GCP project id so a fresh-setup reader substitutes their own, rather than copying the literal `example-project-000000`."
  status: resolved
  reason: "User reported: The project name should be a placeholder. 'example-project-000000' is the one I used in the current deployment, but it could be a different one."
  severity: minor
  test: 1
  scope_note: "RESOLVED SCOPE (user decision): doc-only fix. In docs/CLOUD-RUN-SETUP.md, replace literal `example-project-000000` with a placeholder (a set-once `PROJECT_ID=...` variable / `<your-project-id>`), and add a note that the committed scripts (bootstrap-gcp.sh, deploy-cloudrun.sh) and .github/workflows/ci-cloudrun.yml STILL hardcode `example-project-000000` and project number 000000000000, so a reuser must edit those too. Do NOT parameterize the scripts in this phase."
  artifacts: []
  missing: []

- truth: "The runbook documents setting the GitHub Actions repo Variables/Secrets required by ci-cloudrun.yml (vars: VITE_TEAM_NAME, VITE_TEAM_LOGO_URL, VITE_CARD_TEMPLATE_URL; secret: GCP_PROJECT_NUMBER) before running the CI deploy workflow, via gh CLI and the browser."
  status: resolved
  reason: "User reported the gh-variable/secret setup step is missing from the docs; they had to run `gh variable set` from memory."
  severity: major
  test: 8
  fix_note: "Add a 'Configure GitHub Actions repo Variables & Secrets' subsection to docs/CLOUD-RUN-SETUP.md before the CI-deploy path (B-1). Cover: `gh variable set VITE_TEAM_NAME --body ...`, VITE_TEAM_LOGO_URL, VITE_CARD_TEMPLATE_URL (optional), and `gh secret set GCP_PROJECT_NUMBER --body <your-project-number>`; plus the browser path (Settings → Secrets and variables → Actions → Variables / Secrets). Tie GCP_PROJECT_NUMBER to the same project-id placeholder note from the first gap."
  artifacts: [.github/workflows/ci-cloudrun.yml]
  missing: [docs/CLOUD-RUN-SETUP.md: GitHub Actions repo Variables/Secrets setup step]
