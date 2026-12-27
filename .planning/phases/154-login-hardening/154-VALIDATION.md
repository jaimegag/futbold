---
phase: "154"
slug: "login-hardening"
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-27"
---

# Phase 154 — Validation Strategy

> Rebuilt after execution from the two plans' `<automated>` verify blocks (State B). Results are from the phase's own runs on 2026-12-27; `backend/` and `frontend/` are unchanged since commit `ae99cb9f`, the tree both full gates ran on.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | JUnit 5 with AssertJ and Spring Boot Test (backend), Vitest with Testing Library (frontend) |
| **Config file** | `backend/pom.xml`, `frontend/vite.config.ts` |
| **Quick run command** | `cd backend && ./mvnw -B test -Dtest='AuthControllerLoginTest,LoginThrottleTest,ViewerAuthorizationTest'` and `npm --prefix frontend run test -- src/features/auth/LoginPage.test.tsx` |
| **Full suite command** | `cd backend && ./mvnw -B verify` (Docker required) and `cd frontend && npm run lint && npm run test && npm run build` |

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 154-01-01 | 01 | 1 | SEC-07 | T-154-01, T-154-05 | the 6th attempt is refused with the correct password while another address logs in; the lock ends 15 minutes after the 5th failure; only a manager login clears the count | HTTP on real Tomcat | `AuthControllerLoginTest` | ✅ | ✅ green (5/5 with the row below) |
| 154-01-01 | 01 | 1 | SEC-08 | T-154-03 | a login with an existing session gets a new id and the old id answers 401 | HTTP on real Tomcat | `AuthControllerLoginTest` | ✅ | ✅ green |
| 154-01-02 | 01 | 1 | SEC-07 | T-154-02 | unfinished attempts count; one IPv6 /64 is one key | unit | `LoginThrottleTest` | ✅ | ✅ green (2/2) |
| 154-01-02 | 01 | 1 | SEC-07 | — | CLAUDE.md records the throttle | docs | `grep -c 'LoginThrottle' CLAUDE.md` | ✅ | ✅ green (1) |
| 154-02-01 | 02 | 2 | SEC-07 | T-154-07 | a 429 shows the try-again text, a 401 the old text | component | `LoginPage.test.tsx` | ✅ | ✅ green (2/2) |
| 154-02-02 | 02 | 2 | SEC-07, SEC-08 | — | existing behavior holds | full gates | both full suite commands | ✅ | ✅ green (224 unit, 130 IT, 734 frontend; lint and build) |

Every new test was seen failing against unfixed or mutated code; the failure lines are quoted in the two SUMMARYs, except the `LoginThrottleTest` mutation, which 154-01-SUMMARY records by count.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Result |
|----------|-------------|------------|--------|
| The refused person sees the message in a real browser, and a backend restart clears the lock (154-02 Task 3) | SEC-07 | the operator confirms the page as a refused person sees it | dry run passed; the operator confirmed the message on 2026-12-27 |

The message itself is also pinned by `LoginPage.test.tsx`. That Cloud Run puts the real client address last in `X-Forwarded-For` can only be checked on the live site, and belongs to Phase 156.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify, or are the human checkpoint above
- [x] No watch-mode flags
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-27

## Validation Audit 2026-12-27

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
