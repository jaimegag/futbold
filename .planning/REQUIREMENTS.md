# Requirements: Futbold

**Defined:** 2026-04-02
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v2.0 Requirements

### Containers

- [x] **CONT-01**: Backend can be built and run as a Docker container (multi-stage Dockerfile: Maven build → minimal JRE image)
- [x] **CONT-02**: Frontend can be built and served as a Docker container (multi-stage Dockerfile: Node build → Nginx static serving)
- [x] **CONT-03**: Both services can be run together locally via docker-compose for end-to-end verification

### Configuration

- [x] **CONF-01**: Backend production Spring profile reads all sensitive config from environment variables (`DATABASE_URL`, `MANAGER_USERNAME`, `MANAGER_PASSWORD`, `ALLOWED_ORIGIN`)
- [x] **CONF-02**: Backend CORS is restricted to the `ALLOWED_ORIGIN` env var in production (not wildcard)
- [ ] **CONF-03**: Frontend resolves backend API base URL from `VITE_API_URL` env var at build time

### CI/CD Pipeline

- [x] **PIPE-01**: GitHub Actions runs backend tests (unit + Testcontainers integration) on push to main
- [x] **PIPE-02**: GitHub Actions runs frontend type-check (`tsc --noEmit`), lint, and Vitest on push to main
- [x] **PIPE-03**: Railway deploy triggers automatically after all tests pass on main push

### Testing

- [ ] **TEST-01**: `disabledWithoutDocker=true` removed from Testcontainers tests — integration tests run when Docker is available

## Future Requirements

*(none identified)*

## Out of Scope

| Feature | Reason |
|---------|--------|
| Kubernetes / Helm charts | Railway abstracts orchestration; over-engineered for single-team app |
| Multi-environment staging pipeline | Single production environment is sufficient for this scale |
| Blue-green or canary deploys | Railway's rolling deploy is adequate |
| Monitoring / alerting (Datadog, Sentry) | Valuable but separate concern — defer to future milestone |
| CDN for static assets | Railway's static serving is sufficient at this scale |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CONT-01 | Phase 21 | Complete |
| CONT-02 | Phase 21 | Complete |
| CONT-03 | Phase 21 | Complete |
| CONF-01 | Phase 22 | Complete |
| CONF-02 | Phase 22 | Complete |
| CONF-03 | Phase 22 | Pending |
| TEST-01 | Phase 22 | Pending |
| PIPE-01 | Phase 23 | Complete |
| PIPE-02 | Phase 23 | Complete |
| PIPE-03 | Phase 23 | Complete |

**Coverage:**
- v2.0 requirements: 10 total
- Mapped to phases: 10 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-02*
*Last updated: 2026-04-06 — PIPE-03 marked complete after phase 23 verification*
