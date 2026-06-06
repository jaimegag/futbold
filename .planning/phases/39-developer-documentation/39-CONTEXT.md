# Phase 39: Developer Documentation - Context

**Gathered:** 2026-06-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Write three READMEs (root, backend, frontend) and rationalize the env files so a developer with no prior context can onboard to local dev and understand all production configuration by reading the READMEs alone. Includes updating docker-compose.yml to read env vars from the consolidated location.

</domain>

<decisions>
## Implementation Decisions

### Root README
- **D-01:** Extend the existing root README in-place — do not rewrite it from scratch. The current structure (Features, Architecture, Screenshots, Prerequisites, Run Locally, Deploy to Railway) is solid.
- **D-02:** Add a "Deploy to GCP Cloud Run" section that mirrors "Deploy to Railway" — brief description + link to `backend/README.md` for the full GCP setup runbook. Both deployment options appear side-by-side at the root level.
- **D-03:** Add a dedicated "Configuration" section before "Run Locally" that explains `frontend/.env.local` as the single config file and points to `frontend/.env.example` as the copy-and-fill-in template.
- **D-04:** Fix the existing bug in Option A (Docker path) — it incorrectly tells users to create `frontend/.env.local` when docker-compose reads from root `.env`. With env consolidation (D-05), this step becomes `cp frontend/.env.example frontend/.env.local`.

### Env File Consolidation
- **D-05:** Remove root `.env` and root `.env.example` entirely. `frontend/.env.local` becomes the single env file for all local dev paths (both Docker and Vite dev server).
- **D-06:** Update `docker-compose.yml` to use a top-level `env_file: ./frontend/.env.local` so the VITE_ build args are resolved from `frontend/.env.local` (modern Compose feature, no change to run commands).
- **D-07:** Create `frontend/.env.example` as the onboarding template with `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL`. Users run `cp frontend/.env.example frontend/.env.local` for both Docker and dev-server paths.
- **D-08:** Do NOT add `VITE_CARD_TEMPLATE_URL` to `frontend/.env.example` in this phase — that var will be added in Phase 41 when the feature is implemented.

### frontend/README.md
- **D-09:** Replace the Vite boilerplate entirely — the current content (ESLint config, React Compiler setup) is irrelevant to app developers.
- **D-10:** New `frontend/README.md` contents:
  1. Railway env var table (DOC-05): var name, what it controls, where to set in Railway dashboard
  2. GCP Cloud Run env var table (DOC-06): var name, what it controls, where to set in Cloud Run
  3. Brief "Development" section: `npm install`, `npm run dev`, `npm run build`

### backend/README.md
- **D-11:** Create `backend/README.md` — file does not exist yet.
- **D-12:** Contents:
  1. Backend env var table covering both Railway and GCP Cloud Run (DOC-07): each var, what it controls, which platform(s) it applies to, required vs optional
  2. R2 vars (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL) documented as **optional** — only needed for photo upload in production; falls back to local file storage
  3. GCP Cloud Run setup section (DOC-08): script-first approach — show `bash scripts/bootstrap-gcp.sh` and explain what it does (APIs, service accounts, Secret Manager secrets, Workload Identity Federation), then list the 3-4 manual post-script steps that CI/CD does not handle (domain verification, custom domain mapping, first deploy via `scripts/deploy-cloudrun.sh`)

### Claude's Discretion
- Exact wording, section ordering, and table formatting within each README — follow existing README conventions in the repo (Markdown headers, code blocks, tables).
- Whether `backend/README.md` includes a brief "Local Development" section for running the Spring Boot backend — reasonable to include for completeness, not explicitly discussed.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing Docs (update or reference)
- `README.md` — root README to be extended in-place
- `frontend/README.md` — to be replaced entirely
- `docs/RAILWAY-SETUP.md` — existing Railway runbook; root README already links to it; NOT being replaced or changed in this phase
- `docs/CLOUDFLARE-R2-SETUP.md` — R2 setup reference; backend/README env var table should note R2 vars

### Scripts (document in backend/README)
- `scripts/bootstrap-gcp.sh` — one-time GCP bootstrap (APIs, SAs, WIF, Secret Manager); backend/README must reference this with `bash scripts/bootstrap-gcp.sh`
- `scripts/deploy-cloudrun.sh` — manual Cloud Run deploy script; document as the manual deploy path

### Config Files (being rationalized)
- `.env` — REMOVE (root env file being eliminated)
- `.env.example` — REMOVE (root example being eliminated)
- `frontend/.env.local` — KEEP, becomes sole local env file
- `frontend/.env.example` — CREATE (onboarding template, `cp frontend/.env.example frontend/.env.local`)

### Infrastructure
- `docker-compose.yml` — UPDATE to add top-level `env_file: ./frontend/.env.local`
- `backend/src/main/resources/application.yml` — reference for all backend env var names and defaults

### Requirements
- `.planning/REQUIREMENTS.md` — DOC-01 through DOC-08 define success criteria for each README section

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/main/resources/application.yml`: source of truth for all backend env var names (`APP_TEAM_NAME`, `APP_TEAM_LOGO_URL`, `R2_*`, `MANAGER_USERNAME`, `MANAGER_PASSWORD`) and their defaults
- `backend/src/main/resources/application-local.yml`: local dev DB config — documents the Homebrew Postgres connection used for Option B
- `docker-compose.yml`: defines the Docker networking and how services connect — planner should read it before documenting the Docker setup path

### Established Patterns
- Root README "Deploy to Railway" → `docs/RAILWAY-SETUP.md` link pattern: replicate for Cloud Run → `backend/README.md`
- `.env.example` comment style: the root `.env.example` has clear inline comments — match this style in `frontend/.env.example`

### Integration Points
- `docker-compose.yml` build args for frontend (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`) read from env vars — changing to `env_file: ./frontend/.env.local` is the key change for D-06
- CI/CD files (`.github/workflows/ci.yml`, `.github/workflows/ci-cloudrun.yml`) are NOT being changed in this phase — backend/README should note what the GitHub Actions workflow handles automatically vs. what's manual

</code_context>

<specifics>
## Specific Ideas

- The user's framing: env vars are "only needed in the frontend side" for the VITE_ vars — the root `.env` was overkill for a docker-compose-only use case. The consolidation decision reflects this.
- The GCP doc should be "script-first" — the bootstrap script does the heavy lifting, the README explains what it did and what remains manual.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 39-Developer Documentation*
*Context gathered: 2026-06-05*
