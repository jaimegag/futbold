# Phase 23: CI/CD Pipeline — Discussion Log

**Date:** 2026-04-05
**Phase:** 23 — CI/CD Pipeline

---

## Areas Discussed

All 4 gray areas selected, plus GitHub repo creation surfaced by user.

---

## GitHub Repository

**Q:** Public or private?
**Options:** Private / Public
**Selected:** Private
**Notes:** Standard for a personal team app; avoids exposing config file history.

---

## Railway Project Scope

**Q:** From scratch or already exists?
**Selected:** From scratch
**Notes:** No Railway project yet. Setup steps to be documented in a markdown runbook as part of this phase.

---

## Deploy Source

**Q:** Where will Railway services be deployed from?
**Options presented:**
- Railway builds from GitHub (using Dockerfiles)
- GHA builds Docker images, Railway deploys pre-built image

**Selected:** Railway builds from GitHub
**Notes:** User confirmed Railway builds using the existing Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile`). Same build process as local docker-compose.

---

## Railway Deploy Trigger

**Q:** How should deployment be gated behind passing tests?
**Options presented:**
- Railway CLI from GHA (disable Railway auto-deploy, trigger via token after tests pass)
- Railway waits for GHA checks (native integration)

**Selected:** Railway CLI from GHA
**Notes:** Railway's auto-deploy disabled. `RAILWAY_TOKEN` stored as GitHub secret. Deploy job uses `needs: [test-backend, test-frontend]` — failed tests prevent deploy.

---

## Job Structure

**Q:** Parallel backend + frontend jobs or sequential single job?
**Selected:** Parallel backend + frontend jobs, then deploy
**Notes:** Three jobs: `test-backend`, `test-frontend` (parallel), then `deploy` (needs both). Faster and clearer failure isolation.

---

## Testcontainers in CI

**Q:** Any constraints on Testcontainers pulling postgres:16?
**User clarification:** Why postgres:16 specifically?
**Answer:** Consistent with local dev (Homebrew postgresql@16) and existing IT configuration.
**Selected:** No constraints — let it pull. Stick to postgres:16.
**Notes:** GHA Ubuntu runners have Docker. No Docker Hub auth needed at this scale.

---

## User-Surfaced Context

- **No GitHub remote yet** — local git repo only. Phase 23 must include creating the GitHub remote and pushing.
