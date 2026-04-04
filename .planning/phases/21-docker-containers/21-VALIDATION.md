---
phase: 21
slug: docker-containers
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-04
---

# Phase 21 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (frontend) + JUnit 5 / Spring Boot Test (backend) |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npm test` |
| **Full suite command** | `cd backend && mvn test` + `cd frontend && npm test` |
| **Estimated runtime** | ~30 seconds (unit tests); 5–10 minutes (docker builds) |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npm test`
- **After every plan wave:** Run `cd backend && mvn test` + `cd frontend && npm test`
- **Before `/gsd:verify-work`:** Full `docker compose up` end-to-end login flow must pass
- **Max feedback latency:** ~5 seconds (unit tests)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| CORS config | 01 | 1 | CONT-01 | Smoke | `cd frontend && npm test` (regression guard) | ✅ | ⬜ pending |
| API config.ts | 01 | 1 | CONT-01/02 | Unit | `cd frontend && npm test` | ❌ W0 | ⬜ pending |
| Backend Dockerfile | 01 | 1 | CONT-01 | Smoke | `docker build -t futbold-backend ./backend` | ❌ W0 | ⬜ pending |
| Frontend Dockerfile | 02 | 2 | CONT-02 | Smoke | `docker build --build-arg VITE_API_URL=http://localhost:8080 -t futbold-frontend ./frontend` | ❌ W0 | ⬜ pending |
| docker-compose | 03 | 3 | CONT-03 | E2E | `docker compose up -d` + manual login | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `frontend/src/api/config.ts` — new file (API base URL constant); no test needed but existing tests serve as regression guard
- [ ] `backend/src/main/java/com/futbold/config/CorsConfig.java` — new CORS configuration; covered by existing integration tests
- [ ] `backend/Dockerfile` — new file; verified by `docker build` smoke test
- [ ] `frontend/Dockerfile` — new file; verified by `docker build` smoke test
- [ ] `frontend/nginx.conf` — new file; verified by checking container serves index.html for unknown route

*All phase verification is via docker build + docker compose smoke tests. No new unit test files required.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Backend image builds + starts | CONT-01 | Docker build produces image; no unit test for Dockerfile correctness | `docker build -t futbold-backend ./backend && docker run --rm -e SPRING_DATASOURCE_URL=... -p 8080:8080 futbold-backend` then `curl http://localhost:8080/api/auth/me` returns 401 (not connection refused) |
| Frontend image builds + serves React | CONT-02 | Docker build + nginx serving; verified by container output | `docker build --build-arg VITE_API_URL=http://localhost:8080 -t futbold-frontend ./frontend && docker run --rm -p 80:80 futbold-frontend` then `curl http://localhost/some-route` returns 200 with index.html |
| Full stack: manager can log in | CONT-03 | E2E requires running containers + browser | `docker compose up -d`, open `http://localhost`, log in as admin — session cookie issued, protected routes accessible |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s (unit tests)
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
