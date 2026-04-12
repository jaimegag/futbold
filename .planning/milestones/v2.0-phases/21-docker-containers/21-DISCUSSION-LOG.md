# Phase 21: Docker Containers - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-04
**Phase:** 21-docker-containers
**Areas discussed:** API routing in compose, docker-compose.yml evolution, VITE_API_URL strategy

---

## API Routing in Compose

| Option | Description | Selected |
|--------|-------------|----------|
| Separate ports | Backend on localhost:8080, frontend on localhost:80. Browser calls backend directly. Mirrors Railway production topology. | ✓ |
| Nginx reverse proxy | Single origin (localhost:80). Nginx forwards /api/* to backend. Simpler locally but diverges from production topology. | |

**User's choice:** Separate ports
**Notes:** Explicitly chose this to mirror Railway's separate-domain topology (browser → futbold.com + browser → api.futbold.com). CORS already configured; Phase 22 hardens it.

---

## docker-compose.yml Evolution

| Option | Description | Selected |
|--------|-------------|----------|
| Extend in-place | Add backend + frontend services to existing docker-compose.yml (postgres-only today). One file for the whole stack. | ✓ |
| Keep postgres-only + override | Keep docker-compose.yml as DB baseline; docker-compose.override.yml adds backend + frontend for full stack. | |

**User's choice:** Extend in-place
**Notes:** Natural evolution of the existing file which was always a CI/prod reference.

---

## VITE_API_URL Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Build-arg with localhost:8080 default | ARG VITE_API_URL=http://localhost:8080 in Dockerfile. Works out-of-the-box locally; Phase 22 overrides at build time for production. | ✓ |
| No default — always require the arg | ARG without default; docker-compose.yml passes it explicitly. Forces intentional config. | |

**User's choice:** Build-arg with `http://localhost:8080` default
**Notes:** Keeps Phase 21 simple. Phase 22 (CONF-03) will introduce the production value.

---

## Claude's Discretion

- Dockerfile placement (`backend/Dockerfile`, `frontend/Dockerfile`)
- Base images (temurin:21-jre-alpine for backend, nginx:alpine for frontend)
- Maven multi-stage build approach
- Nginx config for React Router (`try_files` directive)
- .dockerignore files

## Deferred Ideas

None.
