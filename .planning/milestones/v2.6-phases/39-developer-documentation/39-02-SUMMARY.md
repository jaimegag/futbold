---
plan: 39-02
phase: 39-developer-documentation
status: complete
requirements_addressed:
  - DOC-01
  - DOC-02
  - DOC-03
  - DOC-04
---

# Plan 39-02 Summary: Root README Extended

## What Was Built

Extended `README.md` in-place with four targeted changes: new Configuration section, corrected Option A (env file setup + `--env-file` flag for docker compose), corrected Option B (Postgres DB creation steps + fixed broken `cp` command), and a new Deploy to GCP Cloud Run section.

## Key Files

### Modified
- `README.md` — extended with Configuration section, fixed Run Locally options, added GCP Cloud Run deploy section

## README.md Table of Contents (after changes)

1. Features
2. Architecture
3. Screenshots
4. Prerequisites
5. **Configuration** ← new
6. Run Locally
   - Option A — Docker Compose (fixed: `cp frontend/.env.example frontend/.env.local` + `--env-file` flag)
   - Option B — Dev mode (fixed: Postgres DB creation steps + corrected `cp .env.example .env.local`)
   - First Login
7. Deploy to Railway (unchanged)
8. **Deploy to GCP Cloud Run** ← new
9. Built with GSD (unchanged)

## Key Changes Applied

### Configuration section (new, before Run Locally)
- Explains `frontend/.env.local` as the single source of truth
- Shows `cp frontend/.env.example frontend/.env.local` command
- Documents `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` with descriptions
- Notes that both Option A and Option B use this same file

### Option A — Docker Compose (bug fixed)
- Step 2: replaced inline env var block with `cp frontend/.env.example frontend/.env.local`
- Step 3: updated to `docker compose --env-file frontend/.env.local up --build` (reflects Plan 01 decision — top-level `env_file` not supported in Compose v5)

### Option B — Dev mode (bug fixed + enhanced)
- Step 1: added `psql` commands to create the local DB and user matching `application-local.yml` (`futbold`/`futbold`/`futbold`)
- Step 3: replaced broken `cp .env.local.example .env.local` with `cp .env.example .env.local` (inside `frontend/`)

### Deploy to GCP Cloud Run section (new, after Deploy to Railway)
- One-paragraph description of the GCP Cloud Run deployment
- Bullet list of what the runbook covers
- Link to `backend/README.md` as the full runbook

## Requirements Coverage

- **DOC-01** ✅ — Option B now has complete Homebrew Postgres setup including DB/user creation
- **DOC-02** ✅ — New `## Deploy to GCP Cloud Run` section added, links to `backend/README.md`
- **DOC-03** ✅ — `## Configuration` section added before `## Run Locally`, documents `frontend/.env.example`
- **DOC-04** ✅ — Option A step 2 now uses `cp frontend/.env.example frontend/.env.local` (bug fixed)

## Self-Check: PASSED

All acceptance criteria verified:
- `## Configuration` exists before `## Run Locally`
- `cp frontend/.env.example frontend/.env.local` present
- `brew services start postgresql@16` present
- `mvn spring-boot:run` present, no `./mvnw`
- No `cp .env.local.example .env.local`
- `## Deploy to GCP Cloud Run` exists after `## Deploy to Railway`, before `## Built with GSD`
- `[backend/README.md](backend/README.md)` link present
- All pre-existing sections preserved
