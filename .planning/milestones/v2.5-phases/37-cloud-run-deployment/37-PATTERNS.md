# Phase 37: Cloud Run Deployment - Pattern Map

**Mapped:** 2026-05-22
**Files analyzed:** 3 (2 modified, 1 new)
**Analogs found:** 3 / 3

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/deploy-cloudrun.sh` | utility | batch (sequential docker + gcloud commands) | `scripts/bootstrap-gcp.sh` | exact (same role, same data flow, same project) |
| `frontend/nginx.conf.template` | config | request-response | `frontend/nginx.conf` | exact (renamed + one line changed) |
| `frontend/Dockerfile` | config | batch (multi-stage build) | `frontend/Dockerfile` itself | self (one CMD line updated) |

---

## Pattern Assignments

### `scripts/deploy-cloudrun.sh` (utility, batch)

**Analog:** `scripts/bootstrap-gcp.sh`

**Shebang + strict mode** (`scripts/bootstrap-gcp.sh` lines 1-2):
```bash
#!/usr/bin/env bash
set -euo pipefail
```

**Variable block at top** (`scripts/bootstrap-gcp.sh` lines 4-16):
```bash
# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
REPO_NAME="futbold"
SQL_INSTANCE="futbold-db"
SQL_DATABASE="futbold"
SQL_USER="futbold"
RUNTIME_SA="futbold-runtime"
DEPLOYER_SA="futbold-deployer"
WIF_POOL="github-pool"
WIF_PROVIDER="github-provider"
GITHUB_REPO="jaimegag/futbold"
```

For `deploy-cloudrun.sh`, the variable block must also include image path variables and service names derived from Phase 36 D-04 and Phase 37 D-02/D-03:
```bash
PROJECT_ID="example-project-000000"
REGION="us-central1"
REPO="us-central1-docker.pkg.dev/example-project-000000/futbold"
BACKEND_SERVICE="futbold-backend"
FRONTEND_SERVICE="futbold-frontend"
RUNTIME_SA="futbold-runtime@example-project-000000.iam.gserviceaccount.com"
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
BACKEND_URL="https://api.riverbendfc.futbold.example-project-000000.co"
FRONTEND_URL="https://riverbendfc.futbold.example-project-000000.co"
VITE_API_URL="https://api.riverbendfc.futbold.example-project-000000.co"
```

**Section header style** (`scripts/bootstrap-gcp.sh` lines 19, 29, 62, 84, 90, 100):
```bash
# ── 1. Enable APIs ──────────────────────────────────────────────────────────
# ── 2. Service Accounts + IAM Bindings ──────────────────────────────────────
# ── 3. Workload Identity Federation ─────────────────────────────────────────
# ── 4. Artifact Registry ────────────────────────────────────────────────────
# ── 5. Cloud SQL instance ────────────────────────────────────────────────────
# ── 6. (manual) Domain verification in Google Search Console ─────────────────
```

For `deploy-cloudrun.sh` the sections are:
```bash
# ── 1. Pre-flight: Verify Secrets Exist ──────────────────────────────────────
# ── 2. Build + Push Backend Image ────────────────────────────────────────────
# ── 3. Build + Push Frontend Image ───────────────────────────────────────────
# ── 4. Deploy Backend Cloud Run Service ──────────────────────────────────────
# ── 5. Deploy Frontend Cloud Run Service ─────────────────────────────────────
# ── 6. Print Service URLs ────────────────────────────────────────────────────
```

**docker build context pattern** (PITFALLS.md Pitfall 26 — correct context path):
```bash
# Correct: pass directory as build context (Dockerfile uses relative COPY paths)
docker build -t "${REPO}/backend:latest" backend/
docker build \
  --build-arg VITE_API_URL="${VITE_API_URL}" \
  --build-arg VITE_TEAM_NAME="${VITE_TEAM_NAME}" \
  --build-arg VITE_TEAM_LOGO_URL="${VITE_TEAM_LOGO_URL}" \
  -t "${REPO}/frontend:latest" frontend/
# NOT: docker build -f backend/Dockerfile -t IMAGE .
```

`VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` are not in Secret Manager — they are passed as script args or sourced from `.env.local` before calling the script (D-06). The script should expect them as environment variables already set in the caller's shell.

**gcloud run deploy — backend** (CONTEXT.md code_context + PITFALLS.md Pitfalls 2, 3, 5, 7, 8, 9):
```bash
gcloud run deploy "${BACKEND_SERVICE}" \
  --image="${REPO}/backend:latest" \
  --region="${REGION}" \
  --platform=managed \
  --service-account="${RUNTIME_SA}" \
  --set-cloudsql-instances="${SQL_INSTANCE_CONN}" \
  --set-secrets="DATABASE_JDBC_URL=DATABASE_JDBC_URL:1,ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest,MANAGER_USERNAME=MANAGER_USERNAME:latest,MANAGER_PASSWORD=MANAGER_PASSWORD:latest,R2_ACCOUNT_ID=R2_ACCOUNT_ID:latest,R2_ACCESS_KEY_ID=R2_ACCESS_KEY_ID:latest,R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest,R2_BUCKET_NAME=R2_BUCKET_NAME:latest,R2_PUBLIC_URL=R2_PUBLIC_URL:latest" \
  --set-env-vars="SPRING_PROFILES_ACTIVE=prod" \
  --min-instances=0 \
  --max-instances=3 \
  --memory=512Mi \
  --cpu-boost \
  --project="${PROJECT_ID}"
```

Notes on critical flags:
- `--set-cloudsql-instances` — MANDATORY (PITFALL 2); without it the `/cloudsql/` socket directory is never created
- `--service-account` — MANDATORY (PITFALL 3); must be the runtime SA with `cloudsql.client` role
- `DATABASE_JDBC_URL:1` — pin to version 1 (PITFALL 11); all others use `:latest`
- `--min-instances=0` — D-01 override of SC-4; do NOT use `--min-instances=1`
- `--max-instances=3` — keeps pool × instances (5 × 3 = 15) within Cloud SQL db-f1-micro 25-connection cap (PITFALL 5)
- `--memory=512Mi` — required for Spring Boot + JPA + HikariCP (PITFALL 8)
- `--cpu-boost` — allocates full CPU during container startup so Flyway V1-V11 don't time out (PITFALL 9)
- No `--port` needed for backend; Cloud Run default is 8080, backend Dockerfile already EXPOSEs 8080

**gcloud run deploy — frontend** (CONTEXT.md D-07, ARCHITECTURE.md Nginx section):
```bash
gcloud run deploy "${FRONTEND_SERVICE}" \
  --image="${REPO}/frontend:latest" \
  --region="${REGION}" \
  --platform=managed \
  --port=80 \
  --min-instances=0 \
  --memory=128Mi \
  --project="${PROJECT_ID}"
```

Notes:
- `--port=80` — Cloud Run routes external HTTPS to container port 80, matching nginx (PITFALL 18 alternative approach if envsubst pattern is NOT used)
- If D-07 envsubst approach IS used (which CONTEXT.md D-07 mandates), `--port` is NOT needed; Cloud Run sends `$PORT` (8080) and nginx.conf.template picks it up
- No `--service-account`, no `--set-secrets`, no `--set-cloudsql-instances` — frontend has no backend dependencies
- `--memory=128Mi` — Nginx is lightweight (PITFALL 8 guidance)

**Trailing echo / URL capture pattern** (`scripts/bootstrap-gcp.sh` lines 101-107):
```bash
echo ""
echo "Bootstrap complete. Manual step remaining:"
echo "  Verify domain ownership for example-project-000000.co in Google Search Console."
echo "  Start this NOW — DNS TXT propagation can take up to 48 hours."
echo "  See: https://search.google.com/search-console"
echo "  Add example-project-000000.co as a Domain property and use the registrar auto-verify flow."
```

For `deploy-cloudrun.sh`, the trailing section captures and prints the backend `*.run.app` URL (CONTEXT.md specifics):
```bash
BACKEND_RUN_URL=$(gcloud run services describe "${BACKEND_SERVICE}" \
  --region="${REGION}" \
  --format='value(status.url)' \
  --project="${PROJECT_ID}")

echo ""
echo "Deploy complete."
echo "  Backend run.app URL : ${BACKEND_RUN_URL}"
echo "  Frontend custom URL : ${FRONTEND_URL}"
echo "  Backend custom URL  : ${BACKEND_URL}"
echo ""
echo "Next: check Flyway output:"
echo "  gcloud run services logs read ${BACKEND_SERVICE} --limit 50 --region ${REGION}"
```

**Fail-loud rule** (`scripts/bootstrap-gcp.sh` line 2 + D-12 carry-forward):
- `set -euo pipefail` — script exits on any error; no `|| true` guards; no `--quiet` flag on gcloud commands
- Non-idempotent by design — if a resource exists, gcloud exits non-zero and operator inspects before re-running

---

### `frontend/nginx.conf.template` (config, request-response)

**Analog:** `frontend/nginx.conf` (the file being renamed and modified)

**Original file** (`frontend/nginx.conf` lines 1-11):
```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    gzip_static on;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**New file** (`frontend/nginx.conf.template` — one line changed per D-07):
```nginx
server {
    listen ${PORT};
    root /usr/share/nginx/html;
    index index.html;

    gzip_static on;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

The only change is `listen 80;` → `listen ${PORT};`. Everything else is identical. The `${PORT}` placeholder is processed by `envsubst` at container startup (see Dockerfile CMD below). Cloud Run injects `PORT=8080` by default.

**envsubst scope:** Use `envsubst '$PORT'` (single-quoted, explicit variable list) — not bare `envsubst`. Bare envsubst would try to substitute ALL `$variable` patterns including nginx's own `$uri`, `$uri/` — corrupting the config. The `'$PORT'` argument limits substitution to only that variable.

---

### `frontend/Dockerfile` (config, batch — self-analog)

**Analog:** `frontend/Dockerfile` itself (lines 1-17 — one CMD line added)

**Current full file** (`frontend/Dockerfile` lines 1-17):
```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=http://localhost:8080
ARG VITE_TEAM_NAME=""
ARG VITE_TEAM_LOGO_URL=""
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_TEAM_NAME=$VITE_TEAM_NAME
ENV VITE_TEAM_LOGO_URL=$VITE_TEAM_LOGO_URL
RUN npm run build

FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

**Changes required by D-07 (two lines, same runtime stage):**

1. Change `COPY nginx.conf ...` → `COPY nginx.conf.template /etc/nginx/conf.d/default.conf.template`
2. Add `CMD` line with envsubst + nginx startup

**Updated runtime stage** (replace lines 14-17):
```dockerfile
FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf.template /etc/nginx/conf.d/default.conf.template
EXPOSE 80
CMD ["/bin/sh", "-c", "envsubst '$PORT' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
```

**Do NOT add** `USER nonroot` — nginx master must run as root to write its PID file (PITFALLS.md Pitfall 20).

**Build stage is unchanged** — all three `ARG`/`ENV` lines for `VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` remain exactly as-is.

---

## Shared Patterns

### Secret Manager `--set-secrets` mapping format
**Source:** CONTEXT.md D-03, PITFALLS.md Pitfall 11
**Apply to:** `scripts/deploy-cloudrun.sh` backend deploy step only (frontend has no secrets)

The 9 SCREAMING_SNAKE_CASE secret names match env var names exactly (D-03). Pin `DATABASE_JDBC_URL` to `:1`; use `:latest` for all others:
```
DATABASE_JDBC_URL=DATABASE_JDBC_URL:1
ALLOWED_ORIGIN=ALLOWED_ORIGIN:latest
MANAGER_USERNAME=MANAGER_USERNAME:latest
MANAGER_PASSWORD=MANAGER_PASSWORD:latest
R2_ACCOUNT_ID=R2_ACCOUNT_ID:latest
R2_ACCESS_KEY_ID=R2_ACCESS_KEY_ID:latest
R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest
R2_BUCKET_NAME=R2_BUCKET_NAME:latest
R2_PUBLIC_URL=R2_PUBLIC_URL:latest
```

### Secret creation pattern (before first deploy)
**Source:** CONTEXT.md D-03/D-04, PITFALLS.md Pitfall 1
**Apply to:** `scripts/deploy-cloudrun.sh` Section 1 (create secrets)

Secrets are created with `gcloud secrets create` + `--data-file=-` from stdin (no secret values in the script):
```bash
# Operator must set these shell variables before running the script:
# DATABASE_JDBC_URL_VAL, ALLOWED_ORIGIN_VAL, MANAGER_USERNAME_VAL, ...
echo -n "${DATABASE_JDBC_URL_VAL}" | gcloud secrets create DATABASE_JDBC_URL \
  --data-file=- --project="${PROJECT_ID}"
```

The JDBC URL value must use triple-slash connector format (PITFALL 1):
```
jdbc:postgresql:///futbold?cloudSqlInstance=example-project-000000:us-central1:futbold-db&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=DBPASS
```

### docker build context rule
**Source:** PITFALLS.md Pitfall 26
**Apply to:** Both `docker build` calls in the deploy script

Always pass the service directory as the build context — NOT the repo root with `-f flag`:
```bash
docker build ... backend/    # correct
docker build ... frontend/   # correct
# NOT: docker build -f backend/Dockerfile ... .
```

### Script shebang + variable convention
**Source:** `scripts/bootstrap-gcp.sh` lines 1-16
**Apply to:** `scripts/deploy-cloudrun.sh`

Same conventions carry forward: `#!/usr/bin/env bash`, `set -euo pipefail`, all GCP resource values declared as uppercase variables at the top before any commands, `gcloud config set project` as first command.

---

## No Analog Found

All three files have analogs. No entries needed here.

---

## Metadata

**Analog search scope:** `scripts/`, `frontend/`, `backend/`, `.planning/phases/36-gcp-bootstrap/`
**Files scanned:** 6 (`scripts/bootstrap-gcp.sh`, `frontend/Dockerfile`, `frontend/nginx.conf`, `backend/Dockerfile`, `.planning/phases/36-gcp-bootstrap/36-PATTERNS.md`, `.planning/phases/36-gcp-bootstrap/36-01-PLAN.md`)
**Pattern extraction date:** 2026-05-22
