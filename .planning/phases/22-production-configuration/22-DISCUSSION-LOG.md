# Phase 22: Production Configuration - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-04
**Phase:** 22-production-configuration
**Areas discussed:** DATABASE_URL format, CORS in dev after prod split, Prod profile activation

---

## DATABASE_URL format

| Option | Description | Selected |
|--------|-------------|----------|
| DATABASE_JDBC_URL | Use Railway's pre-formatted JDBC URL directly in application-prod.yml | ✓ |
| DATABASE_URL | Use standard DATABASE_URL and prefix `jdbc:` in YAML or via custom bean | |

**User's choice:** DATABASE_JDBC_URL
**Notes:** Zero conversion code needed — Railway provides it ready to use.

---

## CORS in dev after prod split

| Option | Description | Selected |
|--------|-------------|----------|
| Keep local hardcoded | application-local.yml sets `app.allowed-origin: http://localhost`; SecurityConfig reads @Value | ✓ |
| Env var in all profiles | Remove all hardcoded origins; dev must set APP_ALLOWED_ORIGIN manually | |

**User's choice:** Keep local hardcoded
**Notes:** Local dev stays zero-config — no env vars needed to run the app locally.

---

## Prod profile activation

| Option | Description | Selected |
|--------|-------------|----------|
| Dockerfile CMD | Bake `-Dspring.profiles.active=prod` into image CMD | |
| Railway env var | Set SPRING_PROFILES_ACTIVE=prod in Railway dashboard; image stays profile-agnostic | ✓ |

**User's choice:** Railway env var
**Notes:** User raised a valid concern — if the profile is baked into the Dockerfile, `docker-compose up` locally also runs as prod, requiring all prod env vars. Using a Railway env var keeps the image profile-agnostic and local docker-compose zero-config (defaults to `local` profile from application.yml).

---

## Claude's Discretion

- Structure of application-prod.yml
- Whether to strip default values from credentials in prod profile (no `${MANAGER_PASSWORD:admin}` fallback in prod)
- Backend Dockerfile CMD format (profile-agnostic)

## Deferred Ideas

None.
