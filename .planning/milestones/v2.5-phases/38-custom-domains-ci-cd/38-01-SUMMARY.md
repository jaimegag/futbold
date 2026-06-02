---
plan: 38-01
phase: 38-custom-domains-ci-cd
status: complete
completed: 2026-06-01
---

# Plan 38-01: Custom Domain Mapping & End-to-End CORS Verification — Summary

## Objective
Map the two Cloud Run services to their custom domains (`riverbendfc.futbold.example-project-000000.co` and `api.riverbendfc.futbold.example-project-000000.co`) with GCP-managed TLS, publish DNS records at the registrar, and verify the full app is usable via the custom domains with zero CORS errors. Satisfies GCR-05.

## What Was Built

### Cloud Run Domain Mappings (GCP infrastructure — no source files modified)

Both domain mappings created with `gcloud beta run domain-mappings create` (Note: `beta` track required — D-06):

| Service | Domain | Status |
|---------|--------|--------|
| futbold-backend | `api.riverbendfc.futbold.example-project-000000.co` | Ready=True, CertificateProvisioned=True, DomainRoutable=True |
| futbold-frontend | `riverbendfc.futbold.example-project-000000.co` | Ready=True, CertificateProvisioned=True, DomainRoutable=True |

DNS records published at registrar (returned by GCP):

| Hostname | Type | Value |
|----------|------|-------|
| `api.riverbendfc.futbold` | CNAME | `ghs.googlehosted.com.` |
| `riverbendfc.futbold` | CNAME | `ghs.googlehosted.com.` |

Timestamps:
- Domain mappings created: 2026-05-31
- DomainRoutable True: backend 2026-06-01T02:01:24Z, frontend 2026-06-01T02:01:49Z
- CertificateProvisioned True: backend 2026-06-01T02:17:32Z, frontend 2026-06-01T02:16:58Z

### CORS Verification

ALLOWED_ORIGIN secret confirmed unchanged: `https://riverbendfc.futbold.example-project-000000.co`

CORS preflight result:
```
curl -sI -X OPTIONS \
  -H 'Origin: https://riverbendfc.futbold.example-project-000000.co' \
  -H 'Access-Control-Request-Method: POST' \
  https://api.riverbendfc.futbold.example-project-000000.co/api/auth/login

→ HTTP/2 200
   access-control-allow-origin: https://riverbendfc.futbold.example-project-000000.co
   access-control-allow-credentials: true
```

### Browser Verification

- Login at `https://riverbendfc.futbold.example-project-000000.co` succeeded
- Protected routes (e.g. /players) loaded data from `https://api.riverbendfc.futbold.example-project-000000.co`
- JSESSIONID cookie set with Secure + SameSite=None
- Zero CORS errors in DevTools Console
- Team logo loading from Cloudinary CDN

## Deviations from Plan

1. **`gcloud beta` required (D-06):** `gcloud run domain-mappings` without the `beta` track fails with "unrecognized arguments: --region". Must use `gcloud beta run domain-mappings create/describe/list`. Recorded as D-06 in CONTEXT.md.

2. **Team logo not loading after initial deployment:** `VITE_TEAM_LOGO_URL` GitHub Actions repository variable was set to `/logo.jpeg` (local dev value) instead of the Cloudinary URL used by Railway. The file exists in `frontend/public/` for local dev but is not committed to git, so CI builds never include it. Fixed by updating the variable to `https://res.cloudinary.com/dqcwi4c1p/image/upload/hulogo_ozi2ak` and re-running the `ci-cloudrun.yml` workflow. `.env.local` retains `/logo.jpeg` for local dev convenience.

3. **`/actuator/health` returns 404:** Spring Boot Actuator is not a dependency in `pom.xml`. The plan's acceptance criterion referencing this endpoint was aspirational. Backend health verified instead via: CORS preflight returning 200 and a successful login POST with valid JSESSIONID session cookie.

## ALLOWED_ORIGIN Secret
NOT modified in Phase 38 (per D-04). Value remains `https://riverbendfc.futbold.example-project-000000.co`, set in Phase 37.

## GCR-05 Satisfied
- Backend reachable at `https://api.riverbendfc.futbold.example-project-000000.co` with GCP-managed TLS ✓
- Frontend reachable at `https://riverbendfc.futbold.example-project-000000.co` with GCP-managed TLS ✓
- Full app usable via custom domains (login + protected routes + logo) ✓
- CORS verified end-to-end: `Access-Control-Allow-Origin` matches frontend origin ✓
- ALLOWED_ORIGIN secret unchanged ✓
