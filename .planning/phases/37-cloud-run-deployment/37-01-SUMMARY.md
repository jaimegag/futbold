---
phase: 37-cloud-run-deployment
plan: "01"
subsystem: frontend
tags: [frontend, nginx, dockerfile, cloud-run, port, envsubst]
dependency_graph:
  requires: []
  provides: [frontend/nginx.conf.template, frontend/Dockerfile-envsubst-cmd]
  affects: [frontend/Dockerfile]
tech_stack:
  added: []
  patterns: [envsubst-port-template, nginx-dynamic-port]
key_files:
  created:
    - frontend/nginx.conf.template
  modified:
    - frontend/Dockerfile
  deleted:
    - frontend/nginx.conf
decisions:
  - D-07: envsubst '$PORT' template pattern chosen over --port 80 workaround; keeps Dockerfile portable for Cloud Run $PORT injection
  - Single-quoted '$PORT' allowlist in envsubst prevents clobbering nginx's own $uri/$request_uri/$host variables
  - No USER nonroot added — nginx master must run as root to write its PID file (Pitfall 20)
metrics:
  duration: "2m"
  completed: "2026-05-23T04:41:59Z"
  tasks_completed: 2
  tasks_total: 2
  files_modified: 2
  files_created: 1
  files_deleted: 1
---

# Phase 37 Plan 01: Frontend Nginx Port Template Summary

**One-liner:** Nginx SPA config converted from hardcoded `listen 80;` to Cloud Run-compatible `listen ${PORT};` via envsubst template with single-quoted allowlist protecting nginx's own `$uri` variables.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create frontend/nginx.conf.template (rename + one-line change) | 166af77 | frontend/nginx.conf.template (created), frontend/nginx.conf (deleted) |
| 2 | Update frontend/Dockerfile runtime stage (COPY template + envsubst CMD) | 6206679 | frontend/Dockerfile |

## What Was Built

**Task 1 — nginx.conf.template:**
- Created `frontend/nginx.conf.template` by renaming `frontend/nginx.conf` with one change: `listen 80;` → `listen ${PORT};`
- All other directives preserved byte-identical: `root`, `index`, `gzip_static on;`, `location / { try_files $uri $uri/ /index.html; }`
- `frontend/nginx.conf` deleted — template is now the canonical nginx config
- Git tracks this as a rename (88% similarity)

**Task 2 — Dockerfile CMD:**
- Changed `COPY nginx.conf /etc/nginx/conf.d/default.conf` → `COPY nginx.conf.template /etc/nginx/conf.d/default.conf.template`
- Added `CMD ["/bin/sh", "-c", "envsubst '$PORT' < /etc/nginx/conf.d/default.conf.template > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]`
- `EXPOSE 80` retained (documentation only; runtime listen port driven by Cloud Run's `$PORT` injection)
- Build stage (VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL ARG/ENV/RUN npm run build) unchanged

## Security Mitigations Applied (from Threat Model)

**T-37-01 (Tampering — envsubst expansion):** Mitigated via single-quoted `'$PORT'` allowlist in CMD. Only `PORT` is substituted; nginx's own `$uri`, `$uri/`, `$host`, `$request_uri` variables in `try_files` are untouched. Verified via `grep -F "envsubst '$PORT'"`.

**T-37-02 (DoS — wrong port probe):** Mitigated. `listen ${PORT};` in template guarantees nginx binds to the port Cloud Run probes (default 8080 via `$PORT`).

**T-37-03 (EoP — root process):** Accepted. No `USER nonroot` added per Pitfall 20; nginx master requires root for PID file. Container serves public static assets only.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None. Both files are complete configuration artifacts — no placeholder values, no deferred data wiring.

## Threat Flags

None. No new network endpoints, auth paths, file access patterns, or schema changes introduced. The nginx config template is a direct replacement of the existing config with one port substitution line.

## Self-Check: PASSED

- `frontend/nginx.conf.template` exists: YES
- `frontend/nginx.conf` deleted: YES
- `grep -F 'listen ${PORT};' frontend/nginx.conf.template`: FOUND
- `grep -F 'try_files $uri $uri/ /index.html;' frontend/nginx.conf.template`: FOUND
- `grep -F 'COPY nginx.conf.template ...' frontend/Dockerfile`: FOUND
- `grep -F "envsubst '\$PORT'" frontend/Dockerfile`: FOUND
- Commit 166af77 exists: YES
- Commit 6206679 exists: YES
- Working tree clean: YES (git status frontend/ empty)
