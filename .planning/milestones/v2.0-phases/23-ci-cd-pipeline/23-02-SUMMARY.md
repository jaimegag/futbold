---
plan: 23-02
phase: 23-ci-cd-pipeline
status: complete
---

# Plan 23-02 Summary: Manual Railway + GitHub Setup

## What Was Built

End-to-end CI/CD pipeline verified in production. GitHub Actions workflow runs on every push to `main`, both test jobs pass in parallel, and the deploy job fires only after tests are green.

## Deviations from Plan

Several Railway UI changes required runbook updates during execution:

| Issue | Fix Applied |
|-------|-------------|
| "Deploy from GitHub repo" option replaced by "GitHub Repository" + GitHub App install flow | Runbook section 2 updated with actual steps |
| Postgres plugin defaults to v18; v16 required for stack compatibility | Runbook step 3.2 updated — change image tag before first init; wipe volume via `postgres-volume` node if already initialized |
| `jdbc:${{Postgres.DATABASE_URL}}` produces malformed JDBC URL | Switched to `jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}?user=${{Postgres.PGUSER}}&password=${{Postgres.PGPASSWORD}}` |
| Autodeploy disconnect location: "Settings → Deploy" not "Settings → Source" | Runbook updated |
| Backend auto-triggered failed build on repo connect (before env vars/Postgres configured) | Documented as expected; added troubleshooting row |
| `server.forward-headers-strategy` missing in prod profile | Added `native` strategy so Spring redirects use `https://` behind Railway reverse proxy |
| CI failures: lint errors, `CsvParserTest` reading from `uploads/` path | Fixed ESLint config + moved test fixture to `src/test/resources/csvimport/test-game.csv` |
| GHA Node.js 20 deprecation warnings | Added `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true` to workflow env |
| `VITE_TEAM_LOGO_URL` — local `/logo.jpeg` path not viable in production | Hosted logo on Cloudinary; used public URL as env var |

## Verification Results

- **GHA workflow**: all three jobs green (`test-backend`, `test-frontend`, `deploy`) on push to `main`
- **Railway deployments**: both `backend` and `frontend` services deployed successfully via `railway up` CLI (not Railway's native autodeploy)
- **Frontend**: app loads at custom domain
- **Backend**: `GET /api/auth/me` returns HTTP 401 JSON at `api.*` custom domain
- **Login**: manager login succeeds with configured credentials
- **Test-gating**: deploy job skipped when test job fails — a broken test prevents Railway deployment as required

## Key Files

- `.github/workflows/ci.yml` — CI/CD pipeline definition
- `docs/RAILWAY-SETUP.md` — updated runbook with all UI corrections documented
- `backend/src/main/resources/application-prod.yml` — `forward-headers-strategy: native` added
- `backend/src/test/resources/csvimport/test-game.csv` — test fixture moved from `uploads/`
