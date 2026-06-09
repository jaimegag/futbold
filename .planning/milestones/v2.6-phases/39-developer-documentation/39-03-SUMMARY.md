---
plan: 39-03
phase: 39-developer-documentation
status: complete
requirements_addressed:
  - DOC-05
  - DOC-06
---

# Plan 39-03 Summary: Frontend README Replaced

## What Was Built

Replaced the Vite boilerplate `frontend/README.md` with a focused developer reference covering production env vars for both Railway and GCP Cloud Run, plus local development commands.

## Key Files

### Modified
- `frontend/README.md` — full replacement of Vite template with env var tables and Development section

## Final frontend/README.md Structure

1. `# Frontend` — intro paragraph linking to root README
2. `## Environment Variables` — note that VITE_* vars are baked at Docker build time
   - `### Railway` — table: Variable | What it controls | Required | Where to set
   - `### GCP Cloud Run` — table: same columns, includes GitHub Actions `vars.*` pattern
3. `## Development` — npm install / dev / build commands with cross-link to root README

## Railway Table Contents

| Variable | What it controls | Required | Where to set |
|----------|-----------------|----------|--------------|
| `VITE_API_URL` | Backend base URL | Yes | Railway → frontend Variables → Build-time |
| `VITE_TEAM_NAME` | Display name (header, login, trading cards) | Yes | Railway → frontend Variables → Build-time |
| `VITE_TEAM_LOGO_URL` | Path to team logo (e.g. `/logo.jpeg`) | No | Railway → frontend Variables → Build-time |

## GCP Cloud Run Table Contents

| Variable | What it controls | Required | Where to set |
|----------|-----------------|----------|--------------|
| `VITE_API_URL` | Backend base URL | Yes | Hardcoded in `ci-cloudrun.yml` or exported before `scripts/deploy-cloudrun.sh` |
| `VITE_TEAM_NAME` | Display name | Yes | GitHub Actions repo Variable `vars.VITE_TEAM_NAME` |
| `VITE_TEAM_LOGO_URL` | Logo path | No | GitHub Actions repo Variable `vars.VITE_TEAM_LOGO_URL` |

## Requirements Coverage

- **DOC-05** ✅ — Railway env var table with all VITE_* vars, what each controls, where to set
- **DOC-06** ✅ — GCP Cloud Run env var table with `vars.*` GitHub Actions Variable pattern documented

## Self-Check: PASSED

All acceptance criteria verified:
- `# Frontend` as first heading
- `## Environment Variables`, `### Railway`, `### GCP Cloud Run`, `## Development` all present
- `VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` appear in both tables
- `npm install`, `npm run dev`, `npm run build` present
- `vars.VITE_TEAM_NAME` present (GitHub Actions Variable pattern)
- No `React Compiler`, no `@vitejs/plugin-react`, no `eslint-plugin-react-x`
- No `VITE_CARD_TEMPLATE_URL`
- No backend-only env var names in the table
- Link to `../README.md` present
