---
phase: 46-gcp-docs-ops-recordkeeping
plan: "01"
subsystem: documentation
tags: [gcp, cloud-run, cloud-sql, runbook, ops, rotation]
dependency_graph:
  requires: []
  provides: [cloud-run-setup-runbook, manager-password-rotation-runbook, db-password-rotation-runbook]
  affects: [backend/README.md]
tech_stack:
  added: []
  patterns: [standalone-runbook-doc, readme-pointer-pattern]
key_files:
  created:
    - docs/CLOUD-RUN-SETUP.md
  modified:
    - backend/README.md
decisions:
  - D-01: Manager password is human-chosen passphrase recorded in password manager; never in repo
  - D-02: Rotation pickup via gcloud secrets versions add + re-run deploy script (no run services update path)
  - D-03: DB/user creation via gcloud sql admin commands, not psql CREATE DATABASE flow
  - D-06: backend/README.md GCP section body replaced by single one-line pointer to docs/CLOUD-RUN-SETUP.md
metrics:
  duration: ~3 minutes
  completed: "2026-06-16"
  tasks_completed: 2
  files_changed: 2
---

# Phase 46 Plan 01: GCP Cloud Run Setup Runbook Summary

**One-liner:** Extracted GCP runbook from backend/README into standalone docs/CLOUD-RUN-SETUP.md, correcting the stale psql DB-creation flow to the real gcloud sql admin commands and adding missing auth/config order, configure-docker step, and both password-rotation runbooks.

---

## What Was Done

### Task 1: Write docs/CLOUD-RUN-SETUP.md standalone runbook

Created `/docs/CLOUD-RUN-SETUP.md` (281 lines) as a complete standalone runbook organized into three logical groups per D-07:

**Part A — One-Time Bootstrap:**
- A-1: gcloud auth/config in the mandated order (D-08/DOCS-02): `auth login` → `application-default login` → `set-quota-project example-project-000000` → `config set project example-project-000000`
- A-2: Running `scripts/bootstrap-gcp.sh` with a table of what it provisions; surfaces `--edition=ENTERPRISE` requirement explicitly
- A-3: Cloud SQL database and user creation via `gcloud sql databases create` / `gcloud sql users create` + `openssl rand -base64 32` password generation (D-03/D-04/DOCS-05); no stale psql flow; no invented GRANT statements
- A-4: Secret Manager population template with all required secrets; notes the `DATABASE_JDBC_URL:1` version pin
- A-5: `gcloud auth configure-docker us-central1-docker.pkg.dev` before first image push (D-09/DOCS-04)
- A-6: Custom domain mapping with `gcloud beta run domain-mappings create`
- A-7: First deploy via `scripts/deploy-cloudrun.sh` with required `VITE_TEAM_NAME`/`VITE_TEAM_LOGO_URL` exports; cross-links `docs/CLOUD-RUN-COST.md` for scale-to-zero rationale (D-10)

**Part B — Ongoing Operations:** Log viewing and service status commands.

**Part C — Rotation Procedures:**
- C-1: Cloud SQL user password rotation — `openssl rand -base64 32` + `gcloud sql users set-password` + push new `DATABASE_JDBC_URL` version + update version pin + redeploy (D-05/DOCS-03)
- C-2: Manager/admin password rotation — human-chosen passphrase recorded in password manager only, never in repo; `gcloud secrets versions add MANAGER_PASSWORD` + redeploy to pick up `MANAGER_PASSWORD:latest` (D-01/D-02/OPS-06)

**Troubleshooting** section covers the real gotchas from Phase 36: gcloud not on PATH, `--edition=ENTERPRISE`, `gcloud beta` component installation, Docker Desktop not running, missing `--port=80` for frontend.

Commit: `f9c91c9`

### Task 2: Replace backend/README.md GCP section body with one-line pointer

Removed the full embedded runbook (63 lines covering One-Time Bootstrap, Manual Post-Script Steps with the stale psql `CREATE DATABASE`/`CREATE USER`/`GRANT` flow, and What CI/CD Handles Automatically). Replaced with a single pointer line mirroring the existing Railway Setup pointer style (D-06/DOCS-01):

```
See **[docs/CLOUD-RUN-SETUP.md](../docs/CLOUD-RUN-SETUP.md)** for the full GCP Cloud Run setup runbook. It covers initial gcloud auth/config, running the bootstrap script, Cloud SQL database and user creation, Secret Manager population, domain mapping, first deploy, and rotation procedures for both the database user password and the manager/admin password.
```

The `## GCP Cloud Run Setup` heading, Railway Setup pointer, Environment Variables table, and Local Development section are untouched.

Commit: `2855514`

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Acceptance criterion conflict — `gcloud run services update` string**
- **Found during:** Task 1 verification
- **Issue:** The acceptance criterion `! grep -q 'gcloud run services update'` requires the string to be absent entirely, but the initial draft mentioned it inline as "do NOT use" for clarity. The grep is a literal match regardless of context.
- **Fix:** Reworded the sentence to convey the prohibition without using the exact command string: "Re-running the deploy script... is the canonical rotation pickup path — no separate `run services update` command is needed."
- **Files modified:** `docs/CLOUD-RUN-SETUP.md`

None — plan executed with one inline self-correction caught during acceptance verification.

---

## Known Stubs

None — this is a pure documentation plan. No data-rendering code or UI components involved.

---

## Threat Flags

Threat scan of `docs/CLOUD-RUN-SETUP.md`:
- No real secret values, passwords, or connection strings appear in the document
- All command forms use placeholders (`<value>`, `<new-generated-password>`, `<your-domain>`)
- Public project id `example-project-000000` appears throughout — already present across the repo and scripts, acceptable per T-46-01 disposition
- Manager-rotation section explicitly instructs operator to keep passphrase in password manager only (T-46-02)
- No new network endpoints, auth paths, or schema changes introduced (pure documentation, T-46-03 accepted)

---

## Self-Check: PASSED

- [x] `docs/CLOUD-RUN-SETUP.md` exists (281 lines)
- [x] All Task 1 grep acceptance criteria pass (auth order, gcloud-sql DB creation, configure-docker, both rotations, cost cross-link, no stale psql, no run services update, no leaked secrets)
- [x] `backend/README.md` GCP section is a single pointer line; heading retained; Railway pointer and env-var table untouched
- [x] No script, source, or config files modified — only `docs/CLOUD-RUN-SETUP.md` (new) and `backend/README.md` (modified)
- [x] Commits exist: `f9c91c9` (Task 1), `2855514` (Task 2)
- [x] All 6 requirement IDs (DOCS-01..DOCS-05, OPS-06) realized
