---
phase: 5
slug: player-views
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 + Spring Boot Test + Testcontainers 1.20.4 (backend) |
| **Config file** | `pom.xml` — testcontainers BOM; `@Testcontainers(disabledWithoutDocker=true)` on IT classes |
| **Quick run command** | `cd backend && mvn test -Dtest=PlayerViewInterceptorTest -q` |
| **Full suite command** | `cd backend && mvn verify -q` |
| **Estimated runtime** | ~10 seconds (unit), ~60 seconds (full with Docker) |

---

## Sampling Rate

- **After every task commit:** Run `cd backend && mvn test -Dtest=PlayerViewInterceptorTest -q`
- **After every plan wave:** Run `cd backend && mvn verify -q`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~10 seconds (unit only)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 05-xx-01 | token-backend | 0 | PLAY-01 | unit stub | `mvn test -Dtest=PlayerViewInterceptorTest -q` | ❌ W0 | ⬜ pending |
| 05-xx-02 | token-backend | 0 | PLAY-02 | unit stub | `mvn test -Dtest=PlayerViewInterceptorTest -q` | ❌ W0 | ⬜ pending |
| 05-xx-03 | token-backend | 0 | PLAY-03 | integration stub | `mvn test -Dtest=PlayerViewControllerIT -q` | ❌ W0 | ⬜ pending |
| 05-xx-04 | interceptor | 1 | PLAY-02 | unit | `mvn test -Dtest=PlayerViewInterceptorTest -q` | ❌ W0 | ⬜ pending |
| 05-xx-05 | interceptor | 1 | PLAY-02 | unit | `mvn test -Dtest=PlayerViewInterceptorTest -q` | ❌ W0 | ⬜ pending |
| 05-xx-06 | player-api | 1 | PLAY-01, PLAY-02, PLAY-03 | integration | `mvn test -Dtest=PlayerViewControllerIT -q` | ❌ W0 | ⬜ pending |
| 05-xx-07 | player-api | 1 | PLAY-02 | integration | `mvn test -Dtest=PlayerViewControllerIT -q` | ❌ W0 | ⬜ pending |
| 05-xx-08 | player-api | 1 | PLAY-03 | integration | `mvn test -Dtest=PlayerViewControllerIT -q` | ❌ W0 | ⬜ pending |
| 05-xx-09 | player-ui | 2 | PLAY-01, PLAY-02, PLAY-03 | manual | — see manual section — | n/a | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java` — unit tests for interceptor (valid token → 200, expired → 401 EXPIRED, unknown → 401)
- [ ] `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — integration tests for all endpoints (PLAY-01, PLAY-02, PLAY-03)

*No new test infrastructure needed — Testcontainers BOM and JUnit already configured in pom.xml.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Player UI renders correctly at /p/{token} | PLAY-01, PLAY-02, PLAY-03 | Frontend rendering and tab interaction | 1. Generate a token via roster row. 2. Navigate to /p/{token}. 3. Verify header shows team logo + name + player name. 4. Verify Stats tab shows aggregate + position breakdown. 5. Verify Match History tab shows only matches player appeared in with events. |
| "Get Link" dialog on roster row | PLAY-01 | UI interaction with clipboard | 1. Open manager roster page. 2. Click "Get Link" for a player with no token — verify Generate button. 3. Generate link — verify URL shown + copy button. 4. Regenerate — verify confirmation prompt and old link invalidation. |
| Expired link shows error message | PLAY-02 | Frontend error state display | Manually set expires_at to a past date in DB, navigate to link — verify "This link has expired" message. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
