# Railway Setup Runbook

> **Paused (Phase 125, October 2026).** Railway is not a live deploy target: Cloud Run is the only
> one (`docs/CLOUD-RUN-SETUP.md`). `docs/RAILWAY-TEARDOWN.md` takes Railway to $0 and lists what to
> undo on a restart. The steps below are unchanged and are the restart path. On a restart, follow
> §2–§8 in order to rebuild the project, its Postgres, its domains, its token and the
> `RAILWAY_TOKEN` secret. Skip §1, since the repository already exists; §9 is an optional negative
> check. This is the same list as `docs/RAILWAY-TEARDOWN.md` step 5.

This runbook documents every manual step required to make the Railway CI/CD pipeline
(`.github/workflows/ci-railway.yml`, `name: Railway CI/CD`) deploy successfully. Follow in
order. All steps are manual — Claude cannot automate them because they require Railway
dashboard and GitHub UI access. The pipeline itself is also manual: it runs only on
`workflow_dispatch` (Actions → Railway CI/CD → Run workflow), never on push to `main`.

Status reference:
- `.github/workflows/ci-railway.yml` — the manual (`workflow_dispatch`) pipeline that consumes the `RAILWAY_TOKEN` secret created here

## 1. Create GitHub Repository

1. Go to https://github.com/new
2. Owner: your personal account (or org)
3. Repository name: `futbold`
4. Visibility: **Private**
5. Do NOT initialize with README/.gitignore/license (repo already has content locally)
6. Click **Create repository**
7. From the local repo root, add the remote and push:
   ```bash
   git remote add origin git@github.com:<owner>/futbold.git
   git push -u origin main
   ```

## 2. Create Railway Project

1. Go to https://railway.app/new
2. Click **GitHub Repository**
3. If no repositories appear, click **Configure GitHub App** → select your GitHub user → on the GitHub permissions page, choose **Only select repositories** → select `futbold` → click **Install & Authorize**. Railway will redirect back and `futbold` will now appear.
4. Select the `futbold` repository — Railway creates a project and an initial service
5. Railway will immediately attempt a build (which may fail — this is expected since env vars and Postgres aren't configured yet; ignore it and continue)
6. Name the project: `futbold-production`
7. Ensure the environment is named `production` (Railway's default; confirm under Project Settings → Environments)

## 3. Add Railway Postgres Plugin

1. In the project, click **+ New** → **Database** → **Add PostgreSQL**
2. **Change the image to v16** to match the rest of the stack (local dev, docker-compose, Testcontainers): Service → Settings → Image → change tag from `:18` to `:16` → `ghcr.io/railwayapp-templates/postgres-ssl:16`.
   - If Railway already initialized the data directory with v18 (symptom: service fails with `unrecognized configuration parameter "autovacuum_worker_slots"`), wipe the volume: click the **`postgres-volume`** node in the project grid → Settings → scroll down → **Wipe Volume**. The Postgres service will redeploy cleanly with v16.
3. Note the service name Railway assigned (usually `Postgres`). You'll reference it via Railway's variable interpolation in the next step — no need to copy any URL manually.

## 4. Configure the Backend Service

1. Railway auto-created a service named `futbold` (matching the repo name) in step 2. Rename it to exactly `backend`: Service → Settings → General → Service Name → change to `backend`
2. Settings → Source:
   - Connected Repo: `futbold`
   - Root Directory: `backend`
   - Builder: Dockerfile (Railway auto-detects `backend/Dockerfile`)
3. Settings → Variables — add exactly these variables (values are yours to supply; the names must match):
   - `DATABASE_JDBC_URL` — set the value to `jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}?user=${{Postgres.PGUSER}}&password=${{Postgres.PGPASSWORD}}` (Railway interpolates each variable from the Postgres service at runtime; this avoids URL parsing issues caused by prepending `jdbc:` to `DATABASE_URL` directly)
   - `ALLOWED_ORIGIN` — the custom frontend domain (e.g. `https://futbold.example.com`)
   - `MANAGER_USERNAME` — your chosen manager login username
   - `MANAGER_PASSWORD` — your chosen manager login password (plaintext; hashed with bcrypt at startup — do not add a `{noop}` prefix or pre-hash it)
   - `VIEWER_USERNAME` — optional read-only viewer login username (optional — leave both `VIEWER_USERNAME` and `VIEWER_PASSWORD` unset to disable read-only access entirely, no viewer account is created)
   - `VIEWER_PASSWORD` — optional read-only viewer login password (plaintext; hashed with bcrypt at startup — do not add a `{noop}` prefix or pre-hash it)
   - `SPRING_PROFILES_ACTIVE` — set to exactly `prod`
4. Settings → Networking → Public Networking → add custom domain `api.<yourdomain>`, port `8080`. Railway will display a **CNAME record** and a **TXT record** — add both to your registrar's DNS config. The TXT record is used by Railway to verify domain ownership; the CNAME points the subdomain to Railway's edge. SSL is provisioned automatically once DNS propagates.
5. Settings → Source → find the connected branch (e.g. `main`) → click **Disconnect** next to it. The service must no longer show a connected branch so Railway does NOT auto-deploy on push. GHA's `deploy` job (triggered manually via `workflow_dispatch`) will be the only trigger.

## 5. Configure the Frontend Service

1. Create a second service named exactly `frontend`: Project → **+ New** → **GitHub Repository** → select `futbold`
2. Settings → Source:
   - Connected Repo: `futbold`
   - Root Directory: `frontend`
   - Builder: Dockerfile (Railway auto-detects `frontend/Dockerfile`)
3. Settings → Variables — add exactly these build-time variables:
   - `VITE_API_URL` — the backend custom domain, e.g. `https://api.<yourdomain>`
   - `VITE_TEAM_NAME` — your team name (e.g. `Futbold FC`)
   - `VITE_TEAM_LOGO_URL` — the URL of your team logo
   - `VITE_CARD_TEMPLATE_URL` — (optional) full URL of a background image for player trading cards; leave unset to use the maroon radial gradient fallback
4. Settings → Networking → Public Networking → add your custom frontend domain (e.g. `futbold.example.com`), port `80` (nginx serves on port 80 per `frontend/Dockerfile`). Railway will display a **CNAME record** and a **TXT record** — add both to your registrar's DNS config. SSL is provisioned automatically once DNS propagates.
5. Settings → Source → find the connected branch → click **Disconnect** (same as backend — GHA's `deploy` job, triggered manually via `workflow_dispatch`, will be the only deploy trigger).

## 6. Create Railway Project Token (RAILWAY_TOKEN)

1. Railway Project → Settings → Tokens
2. Click **Create Token**
3. Environment: **production** (Pitfall 2: tokens are environment-scoped — must match the environment containing the `backend` and `frontend` services)
4. Name: `github-actions-deploy`
5. Copy the generated token **immediately** (Railway only shows it once)

## 7. Add RAILWAY_TOKEN as a GitHub Actions Secret

1. Go to your GitHub repo → Settings → Secrets and variables → Actions
2. Click **New repository secret**
3. Name: `RAILWAY_TOKEN` (must match exactly — `.github/workflows/ci-railway.yml` reads `${{ secrets.RAILWAY_TOKEN }}`)
4. Value: paste the token from step 6.5
5. Click **Add secret**

## 8. Trigger First Deploy

1. Go to **Actions → Railway CI/CD → Run workflow** (this is the only trigger — the workflow no longer runs on push)
2. Watch GitHub → Actions tab → the Railway CI/CD workflow runs
3. Verify the four gate jobs pass, then `deploy` runs:
   - `test-backend` ✓
   - `test-frontend` ✓ (parallel with the others)
   - `test-scripts` ✓
   - `security-scan` ✓ (trivy over the dependencies and both images, `scripts/security-scan.sh`)
   - `deploy` ✓ (runs only after all four are green)
4. Verify in Railway dashboard that new deployments appear for both `backend` and `frontend` services, initiated via CLI (not via GitHub webhook)
5. Open `https://<frontend-domain>` — the app should load
6. Open `https://api.<yourdomain>/api/auth/me` — expect `401 Unauthorized` JSON (proves backend is reachable and Spring Security is active)

## 9. Verify Test-Gating Works (negative check)

1. On a scratch branch, intentionally break a test (e.g., change an assertion in `PlayerControllerIT`)
2. Push the branch and open a PR into `main`; merge it (merging alone does not trigger anything — the workflow is manual)
3. Go to **Actions → Railway CI/CD → Run workflow** to dispatch a run against `main` with the break in place
4. Verify the `test-backend` job fails and the `deploy` job is **skipped** (not just failed — GitHub shows "skipped" when `needs` dependency fails)
5. Revert the broken commit

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Railway shows "Build failed" immediately after connecting GitHub repo | Railway auto-triggered a build before env vars/Postgres were configured | Expected — ignore it. Configure services (steps 4–5), then disconnect branch autodeploy (steps 4.5, 5.5). GHA will trigger the real first deploy. |
| `deploy` job errors `No service found` | Service name mismatch | Railway services must be named exactly `backend` and `frontend` (step 4.1, 5.1) |
| Railway deploys before GHA tests finish | Branch autodeploy still connected | Redo steps 4.5 and 5.5 — Source tab must show "Not connected to a branch" |
| `railway up` errors `Unauthorized` | Token scoped to wrong environment | Pitfall 2 — recreate token under `production` environment (step 6.3) |
| Testcontainers IT fails in GHA with Docker API error | `docker-java.properties` missing | Verify `backend/src/test/resources/docker-java.properties` exists with `api.version=1.40` (should already be committed) |
| Backend fails with `UnknownHostException: user:pass@host` | `jdbc:${{Postgres.DATABASE_URL}}` produces a malformed URL | Use individual variables instead: `jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}?user=${{Postgres.PGUSER}}&password=${{Postgres.PGPASSWORD}}` |
| Backend 502 on first request | `DATABASE_JDBC_URL` not set or wrong scheme | Step 4.3 — use the individual PGHOST/PGPORT/etc. variables as shown above |
| CORS errors in browser | `ALLOWED_ORIGIN` mismatch | Step 4.3 — must equal the frontend custom domain including `https://` |
