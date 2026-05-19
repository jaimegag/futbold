# Phase 36: GCP Bootstrap - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-18
**Phase:** 36-GCP Bootstrap
**Areas discussed:** GCP project foundation, Custom domains, Bootstrap execution vehicle, Secret Manager scope

---

## GCP Project Foundation

| Option | Description | Selected |
|--------|-------------|----------|
| Already exists | Plan starts with gcloud config set project — no project creation | ✓ |
| Create a new one | Plan includes gcloud projects create + billing account linking | |

**User's choice:** Project `example-project-000000` already exists.

| Option | Description | Selected |
|--------|-------------|----------|
| futbold | Simple ID matching app name | |
| futbold-app | Distinguishes project from name | |
| example-project-000000 (free text) | User's actual project ID | ✓ |

**User's choice:** Project ID is `example-project-000000`.

| Option | Description | Selected |
|--------|-------------|----------|
| futbold-db / futbold / futbold | Instance, DB, user all use futbold namespace | ✓ |
| Let me specify | Custom names | |

**User's choice:** Default naming — instance `futbold-db`, DB `futbold`, user `futbold`.

| Option | Description | Selected |
|--------|-------------|----------|
| Two SAs — runtime + deployer | futbold-runtime (Cloud Run) + futbold-deployer (GitHub Actions WIF) | ✓ |
| One SA for everything | Single futbold-sa with all four roles | |

**Notes:** User asked why two SAs are needed. Explained the security separation (runtime SA can't deploy, deployer SA can't read secrets). User opted for the standard two-SA pattern.

**User's choice:** Two SAs — `futbold-runtime` + `futbold-deployer`.

| Option | Description | Selected |
|--------|-------------|----------|
| futbold / futbold-runtime + futbold-deployer | Standard naming | ✓ |
| Let me specify | Custom names | |

**User's choice:** Default naming for Artifact Registry repo and SAs.

---

## Custom Domains

| Option | Description | Selected |
|--------|-------------|----------|
| Same domains as Railway | Reuse existing Railway custom domains | |
| Different domains | Separate domains for Cloud Run deployment | ✓ |

**User's choice:** Different domains — Cloud Run runs on separate subdomains.

**Free-text response:** Frontend: `riverbendfc.futbold.example-project-000000.co`, Backend: `api.riverbendfc.futbold.example-project-000000.co`

| Option | Description | Selected |
|--------|-------------|----------|
| Google Domains / Squarespace DNS | Auto-verify via registrar link | ✓ |
| Cloudflare | Manual TXT record | |
| Another registrar | Manual TXT record | |

**User's choice:** Google Domains / Squarespace — auto-verification flow available.

---

## Bootstrap Execution Vehicle

| Option | Description | Selected |
|--------|-------------|----------|
| Shell script in repo | scripts/bootstrap-gcp.sh checked in | |
| Step-by-step in plan doc | gcloud commands as numbered tasks | |
| Both | Script + explicit PLAN.md checkpoints for manual steps | ✓ |

**User's choice:** Both — shell script for bulk of provisioning, explicit plan tasks for manual checkpoints.

| Option | Description | Selected |
|--------|-------------|----------|
| Fail loudly on conflict | gcloud exits non-zero; user inspects | ✓ |
| Skip existing resources | Idempotent existence-check guards | |

**User's choice:** Fail loudly — simple and safe, no accidental overwrites.

---

## Secret Manager Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Phase 36 — create all 9 with placeholders | Bootstrap script creates secrets; Phase 37 updates unknowns | |
| Phase 37 — just enable API in Phase 36 | Phase 36 enables API only; Phase 37 creates all 9 secrets | ✓ |

**User's choice:** Enable API only in Phase 36. All 9 secrets created in Phase 37.

---

## Claude's Discretion

- Script section ordering (enable APIs → SAs → WIF → Artifact Registry → Cloud SQL → domain verification checkpoint)
- Decision to note `futbold-deployer` needs `roles/iam.serviceAccountTokenCreator` on itself for WIF impersonation
- Domain verification recommended as first manual step to maximize propagation time

## Deferred Ideas

- `min-instances: 1` on backend — revisit after Cloud Run running if cold starts are annoying
- Google Cloud Monitoring uptime alert — future requirement
- Structured JSON logging for Cloud Logging
- Photo migration from R2 to GCS
