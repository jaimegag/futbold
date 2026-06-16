# Phase 46: GCP Docs & Ops Recordkeeping - Context

**Gathered:** 2026-06-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Extract the GCP Cloud Run setup runbook out of `backend/README.md` into a new standalone `docs/CLOUD-RUN-SETUP.md`, backfill the `gcloud` commands a fresh setup needs (auth/config order, `configure-docker`, Cloud SQL password rotation), correct the `CREATE DATABASE` instruction to match what was actually done, and record the Cloud Run **manager/admin** password rotation runbook. Pure documentation work — no application code, no infra changes.

**In scope:** `docs/CLOUD-RUN-SETUP.md` (new), a one-line pointer edit to `backend/README.md`, the two rotation runbooks (Cloud SQL DB user via DOCS-03, manager password via OPS-06).
**Out of scope:** changing any gcloud/infra behavior, modifying `bootstrap-gcp.sh` or the deploy scripts, the cost analysis (Phase 45 / `CLOUD-RUN-COST.md`).
</domain>

<decisions>
## Implementation Decisions

### Manager/Admin Password Rotation (OPS-06)
- **D-01:** The new manager password is a **human-chosen strong passphrase**, NOT an `openssl rand` hex/base64 string — it is typed by a human at the app login screen, so a random string is impractical. The runbook instructs the operator to choose a strong passphrase and record it in their password manager. The actual secret value is NEVER written into the repo or docs.
- **D-02:** Pickup mechanism: add a new Secret Manager version (`gcloud secrets versions add MANAGER_PASSWORD --data-file=-`), then **re-run `scripts/deploy-cloudrun.sh`** (or the `ci-cloudrun.yml` workflow) to roll a fresh revision that reads `MANAGER_PASSWORD:latest`. Use the existing, already-documented deploy path — do NOT introduce a separate `gcloud run services update --update-secrets` path. (The backend deploy already pins `MANAGER_PASSWORD=MANAGER_PASSWORD:latest`.)

### CREATE DATABASE Mechanism (DOCS-05)
- **D-03:** The current `backend/README.md` psql flow (`gcloud sql connect` → `CREATE DATABASE futbold` / `CREATE USER futbold` / `GRANT`) is **WRONG / not what was done** and must be replaced. The database and user were created via **gcloud sql admin commands** (per `36-02-SUMMARY.md`, decision `D-14-confirmed`). Document the real mechanism:
  - `gcloud sql databases create futbold --instance=futbold-db --project=example-project-000000`
  - `gcloud sql users create futbold --instance=futbold-db --project=example-project-000000` (password generated with `openssl rand -base64 32`)
  - Cloud SQL **instance** itself was created with `--edition=ENTERPRISE` (GCP requirement for new `db-f1-micro` Postgres 16) — this is already in `bootstrap-gcp.sh`, surface it in the doc.
- **D-04:** **No live re-verification of Cloud SQL is required** — `36-02-SUMMARY.md` is the recorded ground truth of what was actually run. Planner/researcher should confirm whether any explicit `GRANT`/ownership step is needed beyond `gcloud sql users create`; if the summary shows none was run and the app works, document it that way (do not invent grants).
- **D-05:** Cloud SQL user password rotation (DOCS-03) = `gcloud sql users set-password futbold --instance=futbold-db --password=...` (paired with `openssl rand -base64 32` to generate). The operator runs this manually. After rotation, the new password must also be pushed to the `DATABASE_JDBC_URL` secret (note the existing `:1` version pin in the deploy script).

### README Disposition (DOCS-01)
- **D-06:** Replace the entire body of `backend/README.md`'s `## GCP Cloud Run Setup` section with a **single one-line pointer**: e.g. "See [docs/CLOUD-RUN-SETUP.md](../docs/CLOUD-RUN-SETUP.md) for the full GCP Cloud Run setup runbook." Zero duplication. Mirror the existing brief `## Railway Setup` pointer style.

### Doc Structure & Cross-links (DOCS-02, DOCS-04)
- **D-07:** `docs/CLOUD-RUN-SETUP.md` is a **complete standalone runbook**, but **reorganized freely** (NOT forced into RAILWAY-SETUP.md's exact numbering). Group by logical phase: (a) one-time bootstrap, (b) ongoing ops, (c) rotation procedures. It must still cover the full fresh-setup sequence end-to-end.
- **D-08:** Include the initial gcloud auth/config commands in correct order (DOCS-02): `gcloud auth login` → `gcloud auth application-default login` → `gcloud auth application-default set-quota-project example-project-000000` → `gcloud config set project example-project-000000`. These are currently undocumented anywhere — they belong at the very start of the runbook.
- **D-09:** Include the `gcloud auth configure-docker us-central1-docker.pkg.dev` step (DOCS-04) before the first `deploy-cloudrun.sh` run.
- **D-10:** Cross-link `docs/CLOUD-RUN-COST.md` (Phase 45) from the deploy/config section for the `min-instances=0` cost rationale — closes the loop Phase 45 anticipated.

### Claude's Discretion
- Exact section headings/ordering within the three logical groups (D-07).
- Whether to include a short Troubleshooting section (RAILWAY-SETUP.md has one) — optional, add if it adds value (e.g. the `--edition=ENTERPRISE`, `gcloud beta` component, gcloud-not-on-PATH gotchas recorded in `36-02-SUMMARY.md` Deviations).
- Exact wording of the README one-line pointer (D-06).
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Ground truth — what was actually done (MOST IMPORTANT for DOCS-05)
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md` — records that the Cloud SQL instance, database `futbold`, and user `futbold` were created via **gcloud sql commands** (not psql), with `--edition=ENTERPRISE` and `openssl rand -base64 32` password. Decision `D-14-confirmed`. Also documents real gotchas (gcloud-not-on-PATH, `gcloud beta` install) in its Deviations section. The new doc's DB-creation section must match THIS, not the current README.

### Content being extracted / corrected
- `backend/README.md` §"GCP Cloud Run Setup" (lines ~40–105) — the current runbook (One-Time Bootstrap, Manual Post-Script Steps incl. the INCORRECT psql CREATE DATABASE flow, What CI/CD Handles Automatically). This is the source to extract + correct; its GCP section body is replaced by a one-line pointer (D-06).

### Structural analog & sibling docs
- `docs/RAILWAY-SETUP.md` — loose structural analog (numbered runbook + Troubleshooting); parallelism is nice-to-have, not required (D-07).
- `docs/CLOUD-RUN-COST.md` — Phase 45 cost decision doc; cross-link from the setup doc (D-10).

### Scripts referenced by the runbook (do NOT modify — document only)
- `scripts/bootstrap-gcp.sh` — APIs, service accounts, IAM, WIF, Artifact Registry, Cloud SQL instance (`--edition=ENTERPRISE`).
- `scripts/deploy-cloudrun.sh` — deploy path used for password-rotation pickup (D-02); pins `MANAGER_PASSWORD:latest` and `DATABASE_JDBC_URL:1`.
- `.github/workflows/ci-cloudrun.yml` — `workflow_dispatch` CI deploy (WIF auth, build/push, deploy).

### Requirements
- `.planning/REQUIREMENTS.md` — DOCS-01..DOCS-05, OPS-06.
- `.planning/ROADMAP.md` §Phase 46 — goal + 6 success criteria.

### Project guardrails
- `CLAUDE.md` §Authentication (manager password via `MANAGER_PASSWORD` env/secret, `{noop}`/delegating encoder), §Deployment Frontend Port, §Database (db-f1-micro).
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `docs/RAILWAY-SETUP.md` and `docs/CLOUD-RUN-COST.md` already establish the `docs/*.md` runbook convention; the new doc sits alongside them and `backend/README.md` links out (as it already does for Railway).
- `36-02-SUMMARY.md` contains the verified gcloud command transcripts (instance create, verification greps) — reuse the exact command forms.

### Established Patterns
- Fixed identifiers throughout: project `example-project-000000`, region `us-central1`, instance `futbold-db`, DB/user `futbold`, Artifact Registry repo `futbold`, Docker host `us-central1-docker.pkg.dev`.
- Secrets pattern: `gcloud secrets create <NAME> --replication-policy=automatic` + `gcloud secrets versions add <NAME> --data-file=-`; deploy reads `:latest` (except `DATABASE_JDBC_URL:1`).

### Integration Points
- The doc is the single source of truth for fresh setup; `backend/README.md` and (optionally) `CLOUD-RUN-COST.md` link into it. Keep the README pointer and the doc filename consistent.
</code_context>

<specifics>
## Specific Ideas

- The DB-creation correction (D-03) is the substantive accuracy fix — anchor it to `36-02-SUMMARY.md`, do not reproduce the psql flow.
- The manager-password rotation must make clear the value is human-typed (passphrase, password manager), distinct from the openssl-generated DB/secret passwords.
- No real secret values, the `example-project-000000`-specific passwords, or connection strings should ever appear in the committed doc (only command templates and the public project id which already appears throughout the repo).
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (This is the last phase of v2.8.)
</deferred>

---

*Phase: 46-gcp-docs-ops-recordkeeping*
*Context gathered: 2026-06-16*
