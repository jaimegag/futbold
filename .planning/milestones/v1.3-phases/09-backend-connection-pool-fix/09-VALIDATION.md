---
phase: 9
slug: backend-connection-pool-fix
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-21
---

# Phase 9 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Maven / Spring Boot integration tests (Testcontainers, disabledWithoutDocker=true) |
| **Config file** | `backend/src/test/` |
| **Quick run command** | `cd backend && mvn test -pl . -Dtest=*ConfigTest* -q` |
| **Full suite command** | `cd backend && mvn test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `cd backend && mvn test -pl . -Dtest=*ConfigTest* -q`
- **After every plan wave:** Run `cd backend && mvn test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 9-01-01 | 01 | 1 | BACK-01 | manual | App startup — check logs for absence of "Thread starvation" warning | N/A | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements. This is a pure YAML config change — no test stubs needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| No "Thread starvation or clock leap detected" warning in startup logs | BACK-01 | HikariCP HouseKeeper timing cannot be reproduced in unit tests; observable only at runtime | Start app with `mvn spring-boot:run -Dspring-boot.run.profiles=local`, inspect logs for absence of `HikariPool-1 - Thread starvation` |
| HikariCP settings visible in startup banner | BACK-01 | Config values emitted to logs on startup with DEBUG | Set `logging.level.com.zaxxer.hikari=DEBUG` temporarily; verify `maximum-pool-size=5`, `max-lifetime=600000` in output |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
