# Phase 53: Viewer Account Documentation & Pipeline Wiring - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-24
**Phase:** 53-viewer-account-documentation-pipeline-wiring
**Areas discussed:** Pipeline prereq depth, docker-compose form, Secret version pin, Railway disable note

---

## Pipeline prereq depth (PIPE-01)

| Option | Description | Selected |
|--------|-------------|----------|
| Exact gcloud commands | CLOUD-RUN-SETUP.md gets a runbook step with literal `gcloud secrets create VIEWER_USERNAME/VIEWER_PASSWORD` + `versions add`, mirroring the existing pattern | ✓ |
| Prose note only | A "create these two secrets first or the deploy fails" note pointing at generic create-secret instructions | |

**User's choice:** Exact gcloud commands
**Notes:** Most portable/complete; matches the project's docs-completeness preference. The `:latest` reference fails the deploy if the secret is absent, so the prerequisite must be unambiguous.

---

## docker-compose form (VDOC-04)

| Option | Description | Selected |
|--------|-------------|----------|
| Commented-out lines | `# VIEWER_USERNAME:` / `# VIEWER_PASSWORD:` under backend env, off by default, with a one-line comment | ✓ |
| Live values | Active `VIEWER_USERNAME: viewer` / `VIEWER_PASSWORD: viewer` so local stack always has a viewer | |
| Omit from compose | Only mention in README.md | |

**User's choice:** Commented-out lines
**Notes:** Keeps the local default opt-in (no viewer account on a plain `docker compose up`) while making the vars discoverable.

---

## Secret version pin

| Option | Description | Selected |
|--------|-------------|----------|
| `:latest` like MANAGER_PASSWORD | Reference `VIEWER_*:latest` in --set-secrets; rotation needs no file edit | ✓ |
| Pinned `:1` like DATABASE_JDBC_URL | Pin explicit version; requires editing both deploy files on rotation | |

**User's choice:** `:latest` like MANAGER_PASSWORD
**Notes:** Consistent with the other credential secrets; do not add VIEWER_* to the version-pin caveat.

---

## Railway disable note (VDOC-02/03)

| Option | Description | Selected |
|--------|-------------|----------|
| One-line note per platform | Each surface carries a short "leave both unset to disable read-only access" note inline | ✓ |
| Single shared callout | One canonical explanation the others link to | |

**User's choice:** One-line note per platform
**Notes:** Inline note on backend README, Railway, and Cloud Run surfaces.

---

## Claude's Discretion

- Exact column wording and row placement in each table (var must read optional + carry the disable note).
- Whether the backend/README "Where to set" cell cross-links to the Cloud Run enable steps.

## Deferred Ideas

- Cloud Run cost-doc fixes (scenario reorder, "Startup CPU boost" UI correction) — Phase 54 (COST-01/02).
- DB-backed / multiple viewer accounts — out of scope per PROJECT.md.
