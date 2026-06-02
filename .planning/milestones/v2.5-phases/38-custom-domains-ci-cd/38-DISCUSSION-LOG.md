# Phase 38: Custom Domains & CI/CD - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-29
**Phase:** 38-custom-domains-ci-cd
**Areas discussed:** Tests in ci-cloudrun.yml, Deploy target flexibility, Domain mapping delivery

---

## Tests in ci-cloudrun.yml

| Option | Description | Selected |
|--------|-------------|----------|
| Skip tests (Recommended) | Just build, push, deploy — 3 steps, fast. The existing ci.yml already runs full tests on every push to main, so any code reaching main is already validated. This workflow is for manual redeployment, not CI validation. | ✓ |
| Include tests | Add test-backend + test-frontend jobs gating the deploy job, same as ci.yml. Ensures the manual deploy always ships green code, even if triggered on a commit that didn't go through ci.yml. | |

**User's choice:** Skip tests (Recommended)
**Notes:** No additional clarification needed. The existing ci.yml handles test validation; ci-cloudrun.yml is purely a redeploy mechanism.

---

## Deploy target flexibility

| Option | Description | Selected |
|--------|-------------|----------|
| Always deploy both (Recommended) | Simpler workflow — one trigger rebuilds and deploys both backend and frontend. Avoids service drift where one service is on a different image version. For a personal team tool, you'll almost always want both in sync. | ✓ |
| Selective: backend / frontend / both | Add a workflow input (e.g. choice: backend, frontend, both) so you can redeploy just the service that changed. Useful when iterating quickly on one service without rebuilding the other. | |

**User's choice:** Always deploy both (Recommended)
**Notes:** Simpler is better for a personal tool. No drift risk when both services always deploy together.

---

## Domain mapping delivery

| Option | Description | Selected |
|--------|-------------|----------|
| Manual PLAN.md steps only (Recommended) | Domain mapping is inherently interactive — you run gcloud run domain-mappings create, get DNS records back from GCP, update them at your registrar (Google Domains / Squarespace), then wait for propagation and TLS provisioning. A script can't do the waiting. Better as explicit numbered task steps in PLAN.md. | ✓ |
| Add to deploy-cloudrun.sh | Append the gcloud run domain-mappings create calls to the existing deploy script. DNS update and TLS wait still require human action but at least the gcloud command is scripted. Risk: re-running the script after domains are mapped will fail (domain-mappings create is not idempotent). | |

**User's choice:** Manual PLAN.md steps only (Recommended)
**Notes:** Idempotency concern (script fails on re-run) plus the inherently human-paced nature of DNS+TLS both argue against scripting. PLAN.md task steps give better manual checkpoints.

---

## Claude's Discretion

None — all areas were decided by the user.

## Deferred Ideas

- `min-instances: 1` on backend — noted for after Phase 38 if cold starts become annoying
- Google Cloud Monitoring uptime alert — Future Requirements in REQUIREMENTS.md
- Structured JSON logging for Cloud Logging integration — Future Requirements
- Migrating player photos from R2 to GCS — out of scope for v2.5
