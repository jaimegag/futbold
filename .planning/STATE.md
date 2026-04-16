---
gsd_state_version: 1.0
milestone: v2.2
milestone_name: UX & Prod Fixes
status: active
stopped_at: defining requirements
last_updated: "2026-04-15T00:00:00.000Z"
last_activity: 2026-04-15
progress:
  total_phases: 0
  completed_phases: 0
  total_plans: 0
  completed_plans: 0
  percent: 0
---

# Project State: Futbold

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-15)

**Core value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.
**Current focus:** v2.2 UX & Prod Fixes — defining requirements

---

## Current Position

Phase: Not started (defining requirements)
Plan: —
Status: Defining requirements
Last activity: 2026-04-15 — Milestone v2.2 started

---

## Open Blockers

(none)

---

## Accumulated Context

- App deployed to Railway: frontend at custom domain, backend at api.* domain, Postgres 16 plugin
- GitHub Actions CI/CD: 3-job workflow (test-backend ‖ test-frontend → deploy); Railway auto-deploy disabled
- 37 Testcontainers ITs pass; docker-java api.version=1.40 in docker-java.properties
- TestSecurityConfig @Profile("it") + SecurityConfig @Profile("!it") pattern for IT isolation
- Local dev DB via Homebrew postgresql@16; credentials match docker-compose.yml; also docker-compose.yml for CI/prod
- `app.allowed-origin` accepts comma-separated values for multi-origin CORS (local: localhost:5173,localhost)
- 11 Flyway migrations applied (V1–V11); next migration is V12
- Spring Security: session-based auth, JSESSIONID, 7-day timeout, BCrypt credentials from env vars
- Team identity via `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `frontend/.env.local`
- `application-prod.yml` reads DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD from env vars
- Photos currently stored on local container filesystem (ephemeral) — prod photos lost on redeploy; v2.2 migrates to blobstore
- Prod bugs: photo upload never shows (path/Nginx issue + ephemeral FS); Edit/Get Link greyed out in /players/{id} (session cookie behind Railway proxy)
