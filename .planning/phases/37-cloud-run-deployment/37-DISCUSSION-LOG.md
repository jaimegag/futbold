# Phase 37: Cloud Run Deployment - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-05-21
**Phase:** 37-cloud-run-deployment
**Areas discussed:** min-instances conflict, First deploy sequencing, Deployment vehicle, Secret naming & sourcing, Nginx port (frontend)

---

## min-instances conflict

| Option | Description | Selected |
|--------|-------------|----------|
| SC-4 wins: min-instances 1 for backend | Backend always has 1 warm instance — no cold starts. ~$7-10/month. Frontend stays at 0. | |
| D-06 wins: min-instances 0 for both | Scale to zero. Cold starts ~5-10s for Spring Boot. $0 when idle. | ✓ |
| You decide | Claude picks based on project context | |

**User's choice:** D-06 wins — min-instances 0 for both services.
**Notes:** Phase 37 ROADMAP success criterion SC-4 explicitly says min-instances 1, but user overrides this. Personal team tool with occasional use — cold starts are acceptable. Phase 38 deferred note about upgrading to min-instances 1 if cold starts become annoying remains valid.

---

## First deploy sequencing

| Option | Description | Selected |
|--------|-------------|----------|
| Two-pass: backend first, then frontend | Deploy backend → get URL → build frontend → deploy frontend → update ALLOWED_ORIGIN → redeploy backend | |
| Placeholder ALLOWED_ORIGIN, one-pass | Set ALLOWED_ORIGIN='*' first, update after both deployed | |

**User's choice:** Neither — user correctly pointed out that custom domains (Phase 36 D-07/D-08) are already known, so no chicken-and-egg exists.
**Notes:** User observation: "custom domains are known in advance." VITE_API_URL = `https://api.riverbendfc.futbold.example-project-000000.co`, ALLOWED_ORIGIN = `https://riverbendfc.futbold.example-project-000000.co`. Phase 37 verification is backend-only (at `*.run.app` URL); full e2e deferred to Phase 38 when custom domains are mapped. Follow-up question revealed user also asked about Phase 37 verification scope — chose "verify backend only in Phase 37."

---

## Deployment vehicle

| Option | Description | Selected |
|--------|-------------|----------|
| Same as Phase 36: script + PLAN.md steps | `scripts/deploy-cloudrun.sh` + explicit PLAN.md task steps | ✓ |
| PLAN.md task steps only | No deploy script; all gcloud commands in PLAN.md only | |

**User's choice:** Same as Phase 36 — shell script + explicit PLAN.md task steps.
**Notes:** Consistent with `scripts/bootstrap-gcp.sh` pattern from Phase 36. Script covers image build/push + gcloud run deploy for both services. PLAN.md adds manual checkpoints (capture backend URL, verify Flyway logs).

---

## Secret naming & sourcing

**Question 1: Secret names**

| Option | Description | Selected |
|--------|-------------|----------|
| Match env var names (SCREAMING_SNAKE_CASE) | DATABASE_JDBC_URL, ALLOWED_ORIGIN, etc. Direct mapping in --set-secrets. | ✓ |
| GCP kebab-case | database-jdbc-url, allowed-origin, etc. Requires explicit translation in deploy command. | |

**User's choice:** SCREAMING_SNAKE_CASE matching env var names.

**Question 2: Source for Railway values**

| Option | Description | Selected |
|--------|-------------|----------|
| Copy from .env.local | .env.local has prod values for all Railway secrets | ✓ |
| Read from Railway dashboard | Pull values from Railway env panel during deploy | |

**User's choice:** Copy from `.env.local`.
**Notes:** `.env.local` contains the 7 existing Railway production values. The 2 GCP-specific secrets (DATABASE_JDBC_URL in connector format, ALLOWED_ORIGIN) are new and need to be computed. User clarification during discussion: `.env.local` and root `.env` both have only team branding (VITE_TEAM_NAME, VITE_TEAM_LOGO_URL) — sensitive values are in the secret file that's not shown here.

---

## Nginx port (frontend)

**Question 1: Approach**

| Option | Description | Selected |
|--------|-------------|----------|
| Pass --port 80 to gcloud run deploy | Tell Cloud Run to route to port 80. nginx.conf unchanged. | |
| Update nginx.conf to use $PORT via envsubst | Replace 'listen 80' with 'listen ${PORT}' and handle in Dockerfile CMD. | ✓ |

**User's choice:** Update nginx.conf → nginx.conf.template with $PORT via envsubst.

**Question 2: Implementation**

| Option | Description | Selected |
|--------|-------------|----------|
| nginx.conf.template + envsubst in Dockerfile CMD | Rename nginx.conf → nginx.conf.template. CMD: envsubst '$PORT' < template > default.conf && nginx. | ✓ |
| Custom entrypoint.sh script | Separate shell script for envsubst + exec nginx. | |

**User's choice:** nginx.conf.template + envsubst in Dockerfile CMD.
**Notes:** Standard Cloud Run nginx pattern. Dockerfile CMD: `envsubst '$PORT' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'`.

---

## Claude's Discretion

None — all areas had explicit user decisions.

## Deferred Ideas

- `min-instances: 1` for backend if cold starts become annoying post-launch.
- Full frontend → backend e2e testing via custom domains — Phase 38.
- Custom domain mappings for both services — Phase 38.
- `workflow_dispatch` GitHub Actions CI/CD for Cloud Run — Phase 38.
