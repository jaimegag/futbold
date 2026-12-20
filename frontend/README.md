# Frontend

React 19 + Vite SPA, served by Nginx in production. This document covers production env vars (GCP Cloud Run, the live deploy target, and Railway, which is paused) and local development commands. For local dev configuration see the [root README](../README.md).

## Environment Variables

All `VITE_*` variables are **baked into the JS bundle at Docker build time** — they are passed as `--build-arg` to `frontend/Dockerfile`. Changing a value requires a rebuild and redeploy, not just a service restart.

### Railway

> **Paused:** Railway is not a live deploy target; Cloud Run (below) is. These values apply only after a restart, see [docs/RAILWAY-TEARDOWN.md](../docs/RAILWAY-TEARDOWN.md).

| Variable | What it controls | Required | Where to set |
|----------|-----------------|----------|--------------|
| `VITE_API_URL` | Backend base URL the frontend calls (e.g. `https://api.<your-domain>`) | Yes | Railway → frontend service → Variables → Build-time |
| `VITE_TEAM_NAME` | Display name shown in the app header, login page, and trading cards | Yes | Railway → frontend service → Variables → Build-time |
| `VITE_TEAM_LOGO_URL` | Path to the team logo served by the frontend container (e.g. `/logo.jpeg` — place the file at `frontend/public/`) | No | Railway → frontend service → Variables → Build-time |
| `VITE_CARD_TEMPLATE_URL` | Full URL of a background image for player trading cards. Unset = maroon radial gradient fallback. | No | Railway → frontend service → Variables → Build-time |

### GCP Cloud Run

| Variable | What it controls | Required | Where to set |
|----------|-----------------|----------|--------------|
| `VITE_API_URL` | Backend base URL (e.g. `https://api.<your-domain>`) | Yes | GitHub Actions repository secret `secrets.VITE_API_URL` (set in `docs/CLOUD-RUN-SETUP.md` A-8) — the `ci-cloudrun.yml` workflow passes it as a Docker build-arg; or exported in shell before running `scripts/deploy-cloudrun.sh` manually |
| `VITE_TEAM_NAME` | Display name shown in the app header, login page, and trading cards | Yes | GitHub Actions repository secret `secrets.VITE_TEAM_NAME` — the `ci-cloudrun.yml` workflow passes it as a Docker build-arg; or exported in shell when running `scripts/deploy-cloudrun.sh` |
| `VITE_TEAM_LOGO_URL` | Path to the team logo served by the frontend container | Yes (the CI preflight and `scripts/deploy-cloudrun.sh` both refuse to run without it) | GitHub Actions repository secret `secrets.VITE_TEAM_LOGO_URL` (same pattern as `VITE_TEAM_NAME`) |
| `VITE_CARD_TEMPLATE_URL` | Full URL of a background image for player trading cards. Unset = maroon radial gradient fallback. | No | GitHub Actions repository secret `secrets.VITE_CARD_TEMPLATE_URL` (same pattern as `VITE_TEAM_LOGO_URL`) |

`VITE_*` values are not in Secret Manager: they are public branding values baked in at Docker build time. They are GitHub repository secrets only so that run logs, public once the repository is, print them as `***`.

## Development

```bash
npm install        # install dependencies (once after clone, or when package.json changes)
npm run dev        # start the Vite dev server at http://localhost:5173 (reads frontend/.env.local, hot module reload)
npm run build      # produce a production build under frontend/dist/ (what the Docker image serves via Nginx)
```

For first-time local setup see the [root README → Configuration](../README.md#configuration).
