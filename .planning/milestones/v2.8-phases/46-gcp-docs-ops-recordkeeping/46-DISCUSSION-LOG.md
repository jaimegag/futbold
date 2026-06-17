# Phase 46: GCP Docs & Ops Recordkeeping - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-16
**Phase:** 46-gcp-docs-ops-recordkeeping
**Areas discussed:** Admin pwd rotation, CREATE DATABASE fix, README disposition, Doc structure/links

---

## Admin pwd rotation (OPS-06)

### Pickup mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| New version + redeploy | Add Secret Manager version, re-run deploy-cloudrun.sh to roll a revision reading :latest | ✓ |
| New version + force revision | gcloud run services update --update-secrets without full redeploy | |
| You decide | Defer to research | |

**User's choice:** New version + redeploy (existing documented path; no second code path).

### Password choice/recording

| Option | Description | Selected |
|--------|-------------|----------|
| Human-chosen, note where stored | Strong passphrase (not openssl rand), record in password manager, never in repo | ✓ |
| openssl rand like DB pwd | openssl rand -hex 24 | |
| You decide | — | |

**User's choice:** Human-chosen passphrase — manager password is typed at the app login screen, so a random string is impractical. Record in password manager; never commit the value.

---

## CREATE DATABASE fix (DOCS-05)

| Option | Description | Selected |
|--------|-------------|----------|
| gcloud sql admin commands | gcloud sql databases create + users create | (effectively ✓ — see note) |
| Keep psql CREATE DATABASE | Verified/corrected psql flow | |
| You decide | Research confirms | |

**User's choice (free-text):** "The DBs were never created with manual psql CREATE commands. They were created via gcloud sql commands in 36-02-SUMMARY.md. We should document what we did then. Then manually I run the gcloud sql users set-password command."

**Notes:** Confirmed against `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md` (decision D-14-confirmed): instance/database/user created via gcloud sql, `--edition=ENTERPRISE`, `openssl rand -base64 32` password. The current README psql flow is wrong and must be replaced. No live re-verification needed — the summary is ground truth. Cloud SQL pwd rotation via `gcloud sql users set-password` (run manually).

---

## README disposition (DOCS-01)

| Option | Description | Selected |
|--------|-------------|----------|
| One-line pointer link | Replace GCP section body with single link to docs/CLOUD-RUN-SETUP.md | ✓ |
| Short summary + link | 2–3 sentence overview + link | |
| You decide | — | |

**User's choice:** One-line pointer link — matches the existing brief Railway pointer; zero duplication.

---

## Doc structure/links (DOCS-02, DOCS-04)

### Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror RAILWAY-SETUP numbered runbook | Follow sibling doc's numbered-section style | |
| Reorganize freely | Group by one-time bootstrap / ongoing ops / rotations | ✓ |
| You decide | — | |

**User's choice:** Reorganize freely — group logically for GCP; complete standalone still required.

### Cross-link CLOUD-RUN-COST.md

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, link it | Reference CLOUD-RUN-COST.md for min-instances=0 cost rationale | ✓ |
| No, keep separate | Leave unlinked | |

**User's choice:** Yes — link it from the deploy/config section.

---

## Claude's Discretion

- Exact section headings/ordering within the three logical groups.
- Whether to add a Troubleshooting section (using the 36-02-SUMMARY.md gotchas).
- Exact wording of the README one-line pointer.

## Deferred Ideas

None — discussion stayed within phase scope (last phase of v2.8).
