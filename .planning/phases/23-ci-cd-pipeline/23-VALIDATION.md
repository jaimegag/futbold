---
phase: 23
slug: ci-cd-pipeline
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-05
---

# Phase 23 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework (backend)** | JUnit 5 + Testcontainers 1.21.0 + Spring Boot Test 3.4.3 |
| **Framework (frontend)** | Vitest 4.x |
| **Config file (backend)** | `backend/pom.xml` |
| **Config file (frontend)** | `frontend/vitest.config.ts` |
| **Quick run command (backend)** | `cd backend && mvn test -Dtest='!*IT'` |
| **Quick run command (frontend)** | `cd frontend && npm test` |
| **Full suite command (backend)** | `cd backend && mvn verify` |
| **Full suite command (frontend)** | `cd frontend && npm test && npm run lint && npx tsc --noEmit` |
| **Estimated runtime** | ~2–3 min (unit only), ~5–8 min (full with ITs) |

---

## Sampling Rate

- **After every task commit:** Run backend unit tests + `npm test`
- **After every plan wave:** Run `cd backend && mvn verify` + `cd frontend && npm test && npm run lint && npx tsc --noEmit`
- **Before `/gsd:verify-work`:** Full suite must be green locally + GHA workflow passing on main
- **Max feedback latency:** ~8 minutes (full suite)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 23-01-01 | 01 | 1 | PIPE-01 | smoke | `cd backend && mvn verify` | ✅ | ⬜ pending |
| 23-01-02 | 01 | 1 | PIPE-02 | smoke | `cd frontend && npm test && npm run lint && npx tsc --noEmit` | ✅ | ⬜ pending |
| 23-01-03 | 01 | 1 | PIPE-03 | manual | N/A — requires live GHA run | ❌ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `.github/workflows/ci.yml` — the GHA workflow file (primary deliverable; no stubs needed, just the file itself)
- [ ] `docs/RAILWAY-SETUP.md` — Railway dashboard runbook

*Existing test infrastructure (IT files, vitest.config.ts, pom.xml) covers all automated test requirements — no new test files needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Deploy triggers only after both test jobs pass | PIPE-03 | Requires live Railway project + GitHub push to main | 1. Push a commit to main. 2. Go to GitHub Actions → verify both `test-backend` and `test-frontend` pass. 3. Verify `deploy` job runs after. 4. Check Railway dashboard — new deployment triggered. 5. Break a test intentionally → verify `deploy` job is skipped. |
| App reachable at custom domains after deploy | PIPE-03 | Requires Railway DNS + live deploy | 1. After successful deploy, open `https://<frontend-domain>` → app loads. 2. Open `https://api.<domain>/api/auth/me` → returns JSON (401 is fine, 502 is not). |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 480s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
