---
phase: 37-cloud-run-deployment
reviewed: 2026-05-27T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/nginx.conf.template
  - scripts/deploy-cloudrun.sh
findings:
  critical: 0
  warning: 3
  info: 1
  total: 4
status: issues_found
---

# Phase 37: Code Review Report

**Reviewed:** 2026-05-27
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Two files were reviewed: the nginx config template used by the frontend Cloud Run container, and the deploy script that builds and deploys both backend and frontend services to Cloud Run.

The implementation is largely sound. The critical design decisions are handled correctly: `envsubst '$PORT'` scopes substitution to only `$PORT` (protecting nginx's own `$uri` variables from corruption), the backend deploy includes all mandatory Cloud Run flags (service-account, set-cloudsql-instances, cpu-boost, 512Mi memory, 9 secrets with JDBC URL pinned to version `:1`), and `set -euo pipefail` is in place.

Three warnings were found. The most operationally significant is the missing `--max-instances` cap on the frontend Cloud Run service. The other two are a dead `gzip_static` directive (no pre-compressed assets are produced) and a stale `EXPOSE 80` in the Dockerfile that conflicts with the runtime port.

---

## Warnings

### WR-01: Frontend Cloud Run service has no `--max-instances` cap

**File:** `scripts/deploy-cloudrun.sh:61-68`

**Issue:** The backend deploy sets `--max-instances=1`. The frontend deploy omits `--max-instances` entirely, so Cloud Run uses its default of 1000. If traffic spikes (or a misconfiguration causes a loop), the frontend service can scale to hundreds of instances. While the frontend has no Cloud SQL dependency and cannot exhaust the 25-connection cap, unbounded scaling incurs unexpected billing and is inconsistent with the `--max-instances=1` posture established for the rest of the deployment. The 37-03-SUMMARY explicitly confirms `max-instances=1 confirmed on both services` as a verified deliverable — the script does not match that verification record.

**Fix:** Add `--max-instances=1` to the frontend deploy command (matching backend and the verified production state):

```bash
gcloud run deploy "${FRONTEND_SERVICE}" \
  --image="${REPO}/frontend:latest" \
  --region="${REGION}" \
  --platform=managed \
  --min-instances=0 \
  --max-instances=1 \
  --memory=128Mi \
  --allow-unauthenticated \
  --project="${PROJECT_ID}"
```

---

### WR-02: `gzip_static on` with no pre-compressed assets — directive is inert and misleading

**File:** `frontend/nginx.conf.template:6`

**Issue:** `gzip_static on` tells nginx to serve a pre-compressed `.gz` variant of a file when one exists alongside the original (e.g., `main.js` and `main.js.gz`). Vite does not produce `.gz` files by default, and no compression plugin (e.g., `vite-plugin-compression`) is present in `package.json`. This means `gzip_static` silently no-ops on every request — no compression is actually served. The directive is dead config that implies a performance behaviour that is not present. It may mislead future operators into believing responses are gzip-compressed when they are not (which could matter if caching or CDN config is adjusted based on that assumption).

**Fix (option A — remove the dead directive):**
```nginx
server {
    listen ${PORT};
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Fix (option B — enable actual compression by adding dynamic gzip):**
```nginx
server {
    listen ${PORT};
    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Option B gives real compression at the cost of per-request CPU. Option A is correct if no compression is wanted.

---

### WR-03: `EXPOSE 80` in Dockerfile is stale and conflicts with the actual runtime port

**File:** `frontend/Dockerfile:17`

**Issue:** The Dockerfile declares `EXPOSE 80`, but the nginx config template binds to `${PORT}`, which Cloud Run injects as `8080` at runtime. nginx therefore listens on `8080`, not `80`. While Cloud Run ignores `EXPOSE` and routes traffic based on the `PORT` environment variable (so production traffic is unaffected), the stale declaration creates two concrete risks:

1. A developer running the image locally with `docker run -p 80:80` will get a container that fails to receive requests (nginx is on `8080`, nothing is on `80`). They must use `docker run -e PORT=8080 -p 8080:8080` instead — but `EXPOSE 80` implies otherwise.
2. If `--port=80` is ever passed to `gcloud run deploy` in the future (as the 37-PATTERNS.md documented as the "alternative approach"), Cloud Run would route traffic to port `80` while nginx listens on `8080`, causing an immediate 502.

**Fix:** Update `EXPOSE` to match the Cloud Run default port, or add a `PORT` default so the declared and actual ports agree:

```dockerfile
# Option A: Update EXPOSE to match Cloud Run default
EXPOSE 8080

# Option B: Add a PORT default (also enables safe local docker run without -e PORT=...)
ENV PORT=8080
EXPOSE 8080
CMD ["/bin/sh", "-c", "envsubst '$PORT' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
```

Option B is preferred: it makes the Dockerfile self-documenting, ensures `EXPOSE` matches the actual listener, and prevents a crash when the container is run locally without `PORT` set.

---

## Info

### IN-01: `VITE_API_URL` is hardcoded in the deploy script but not validated like the other branding vars

**File:** `scripts/deploy-cloudrun.sh:14`

**Issue:** `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` are correctly validated with `:?` guards (lines 21-22) because they are considered caller-provided values. `VITE_API_URL` is hardcoded in the script itself (line 14) as `https://api.riverbendfc.futbold.example-project-000000.co` and passed as a `--build-arg`. This is consistent in the sense that the API URL is a fixed deployment artifact, not a per-team customization. However, if the backend URL ever changes (e.g., for a staging environment or URL migration), the hardcoded value in the script will silently bake the old URL into every frontend image built by that script. There is no validation guard, and the variable name `VITE_API_URL` at line 14 could be confused with a caller-provided export.

**Fix:** Either add a comment making the hardcoded nature explicit, or promote it to a validated caller-provided variable in line with the other two:

```bash
# VITE_API_URL is intentionally hardcoded here — it is the fixed prod backend URL for this deployment.
# To redeploy against a different backend, edit this line directly.
VITE_API_URL="https://api.riverbendfc.futbold.example-project-000000.co"
```

---

_Reviewed: 2026-05-27_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
