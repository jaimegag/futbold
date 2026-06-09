---
phase: 39-developer-documentation
reviewed: 2026-06-06T00:00:00Z
depth: quick
files_reviewed: 4
files_reviewed_list:
  - README.md
  - backend/README.md
  - frontend/.env.example
  - frontend/README.md
findings:
  critical: 1
  warning: 3
  info: 2
  total: 6
status: issues_found
---

# Phase 39: Code Review Report

**Reviewed:** 2026-06-06
**Depth:** quick
**Files Reviewed:** 4
**Status:** issues_found

## Summary

Four documentation files were reviewed: the root README, the backend README, the frontend `.env.example`, and the frontend README. All referenced image files and scripts (`docs/images/`, `scripts/bootstrap-gcp.sh`, `scripts/deploy-cloudrun.sh`, `docs/RAILWAY-SETUP.md`, `docs/CLOUDFLARE-R2-SETUP.md`) exist on disk — no broken file links. One security-relevant issue was found (default credentials exposed in public docs without adequate urgency), three factual/consistency problems were found, and two info-level omissions were noted.

## Critical Issues

### CR-01: Default `admin`/`admin` credentials documented without strong change warning

**File:** `README.md:116`
**Issue:** The First Login section states the default credentials are `admin` / `admin` and only softly suggests changing them ("To change them, set…"). These credentials are baked into the public repo and the app is internet-facing (Railway / Cloud Run with custom domains). A developer who spins up the app and forgets to rotate these credentials exposes the manager UI to trivial login by anyone who reads this README. The language should make credential rotation a hard prerequisite before exposing the app publicly, not an afterthought.
**Fix:** Change the note to an explicit warning block:
```markdown
> **Security:** The default credentials (`admin` / `admin`) are public. You MUST set
> `MANAGER_USERNAME` and `MANAGER_PASSWORD` before exposing this app to the internet.
> Do not deploy to Railway or Cloud Run without overriding these values.
```

## Warnings

### WR-01: `VITE_API_URL` is missing from `frontend/.env.example`

**File:** `frontend/.env.example:1-13`
**Issue:** `frontend/README.md` documents `VITE_API_URL` as a **required** variable for both Railway and GCP Cloud Run. The root `README.md` tells developers to `cp frontend/.env.example frontend/.env.local` as the first configuration step. Yet `.env.example` only contains `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` — `VITE_API_URL` is absent. A developer following Option B (Vite dev server) against a non-localhost backend will have no template entry to fill in and may not know the variable exists. The `docker-compose.yml` hardcodes `VITE_API_URL: http://localhost:8080` as a build arg, bypassing `.env.local` entirely for Option A — so the gap only bites Option B users, but it is a gap the template should cover.
**Fix:** Add a commented entry to `.env.example`:
```bash
# Backend API base URL — only needed when running `npm run dev` against a non-local backend.
# Leave empty for Option A (Docker Compose), which hardcodes http://localhost:8080.
# VITE_API_URL=http://localhost:8080
```

### WR-02: `GRANT ALL ON DATABASE` is insufficient for Postgres 15+ schema access

**File:** `README.md:95` and `backend/README.md:66`
**Issue:** Both docs instruct developers to run:
```sql
GRANT ALL ON DATABASE futbold TO futbold;
```
In PostgreSQL 15+, `GRANT ALL ON DATABASE` does **not** grant `CREATE` or `USAGE` on the `public` schema — that privilege was revoked from PUBLIC by default in Postgres 15 (see release notes). Flyway runs DDL against the `public` schema on first boot and will fail with `ERROR: permission denied for schema public` unless schema-level grants are also issued. The project targets Postgres 16 (Homebrew, Docker, Cloud SQL), making this a real setup failure for any fresh clone.
**Fix:** Add schema grants after the database grant in both files:
```sql
GRANT ALL ON DATABASE futbold TO futbold;
GRANT ALL ON SCHEMA public TO futbold;
ALTER DATABASE futbold OWNER TO futbold;  -- simplest alternative
```

### WR-03: Root README `Configuration` table omits `VITE_API_URL` but `frontend/README.md` marks it required

**File:** `README.md:56-59`
**Issue:** The Configuration section documents only `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` as the variables a developer needs to set in `frontend/.env.local`. The frontend README marks `VITE_API_URL` as **Required** for Railway and Cloud Run. While it is true that docker-compose injects `VITE_API_URL` directly as a build arg (bypassing `.env.local`), the root README's table is the entry-point reference a developer reads first — its silence on `VITE_API_URL` creates confusion about what is actually needed and inconsistency with `frontend/README.md`.
**Fix:** Add a row or a clarifying note:

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL. Not needed for docker-compose (hardcoded to `http://localhost:8080`). Required in `.env.local` when running `npm run dev` against a non-local backend, and required as a build variable for Railway/Cloud Run deploys. |

## Info

### IN-01: `backend/README.md` exposes project-specific GCP project ID `example-project-000000`

**File:** `backend/README.md:72`
**Issue:** The Secret Manager setup example hardcodes `--project=example-project-000000`:
```bash
gcloud secrets create <NAME> --replication-policy=automatic --project=example-project-000000
```
This leaks the specific GCP project ID used by the repo author. For a public repo, a generic placeholder is preferable. There is no credential risk (project IDs are not secrets), but it is misleading for other developers who will use a different project ID and may copy the command verbatim.
**Fix:** Replace with a placeholder:
```bash
gcloud secrets create <NAME> --replication-policy=automatic --project=<your-gcp-project-id>
```

### IN-02: `frontend/README.md` `Development` section omits `npm run lint` / `npm run test`

**File:** `frontend/README.md:29-33`
**Issue:** The Development section lists `npm install`, `npm run dev`, and `npm run build` but does not mention any lint or test commands. If these exist in `package.json` (standard for a Vite + React project), omitting them means contributors won't know to run them before submitting changes. This is a minor doc gap, not a correctness bug.
**Fix:** If lint/test scripts exist, add them to the Development section. If they don't exist yet, this finding is moot.

---

_Reviewed: 2026-06-06_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: quick_
