---
phase: 154-login-hardening
verified: 2026-12-27T22:50:53Z
status: passed
score: 15/15 must-haves verified
covered_files:
  - .planning/milestones/v7.1-phases/154-login-hardening/154-01-PLAN.md
  - .planning/milestones/v7.1-phases/154-login-hardening/154-01-SUMMARY.md
  - .planning/milestones/v7.1-phases/154-login-hardening/154-02-PLAN.md
  - .planning/milestones/v7.1-phases/154-login-hardening/154-02-SUMMARY.md
  - .planning/milestones/v7.1-phases/154-login-hardening/154-CONTEXT.md
  - backend/src/main/java/com/futbold/auth/AuthController.java
  - backend/src/main/java/com/futbold/auth/LoginThrottle.java
  - backend/src/main/java/com/futbold/config/GlobalExceptionHandler.java
  - backend/src/main/java/com/futbold/config/SecurityConfig.java
  - backend/src/test/java/com/futbold/auth/AuthControllerLoginTest.java
  - backend/src/test/java/com/futbold/auth/LoginThrottleTest.java
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - frontend/src/features/auth/LoginPage.test.tsx
  - frontend/src/features/auth/LoginPage.tsx
covered_digest: "v4:sha256:1f46c6320b30be03241eaa2db309bc07e9bed805f735f23e9b12cd15246f8bf9"
covered_files_note: "Paths repointed after the v7.1 archive move and re-fingerprinted; every covered file is byte-identical to 9b033190, the commit that wrote the previous digest."
behavior_unverified: 0
overrides_applied: 0
decision_coverage:
  honored: 17
  total: 17
  not_honored: []
---

# Phase 154: Login Hardening Verification Report

**Phase Goal:** Guessing a password by repeated attempts stops working, without giving a stranger a way to
lock the manager out, and a session id held before login is worth nothing after it.
**Verified:** 2026-12-27T22:50:53Z
**Status:** passed
**Re-verification:** No, initial verification

"Probe" below means a temporary test the verifier added to a scratch copy of the code, run over real HTTP
against the real `SecurityConfig`, then discarded. Probes are not in the repo and are not proposed as
additions.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1, D-05, D-11: failures 1 to 5 answer 401; the 6th attempt answers 429, even with the correct password, with no password check | VERIFIED | `sixthAttemptIsRefused...` passes, including the exact JSON body. `AuthController` lines 36-39 throw before `authenticate` on line 41 |
| 2 | SC2, D-01, D-02: another address still logs in; the key is `getRemoteAddr()` alone; no code reads `X-Forwarded-For` | VERIFIED | Same test (second address gets 200). Main code has one `getRemoteAddr()` call and no `X-Forwarded-For` read. Probe: 5 failures with 5 different usernames lock the address |
| 3 | SC3, D-06: the refusal ends by itself 15 minutes after the 5th failure, and a refused attempt does not extend it | VERIFIED | `refusalEndsFifteenMinutesAfterTheFifthFailure`: 429 at 14:59, 200 one second later |
| 4 | D-07: failures short of the limit are dropped 15 minutes after the latest one | VERIFIED | The same test has a 10-minute gap before the 5th failure. Probe: 4 failures, 15 minutes, then 5 more failures all answer 401 |
| 5 | D-08: a manager login clears the count; a viewer login takes back only its own attempt | VERIFIED | `managerLoginClearsTheCount` and `viewerLoginDoesNotClearTheCount` pass, and each fails when its rule is broken (see red checks) |
| 6 | D-10: attempts are counted atomically before the password check | VERIFIED | `attemptsWithNoResultYetCountTowardsTheLimit`. Probe: of 40 parallel wrong logins from one address, exactly 5 reached the password check |
| 7 | D-03: one IPv6 /64 is one key; IPv4 is used whole | VERIFIED | `oneIpv6Slash64IsOneKey`; `LoginThrottle.key` |
| 8 | D-09: one in-memory map, expired entries dropped on every attempt, no table, migration or dependency | VERIFIED | `tryAcquire` line 37. Probe: another address's expired entries are gone after one later attempt. No phase diff in `pom.xml`, `src/main/resources` or the frontend package files |
| 9 | SC4, D-14: a login with an existing session gets a different id, and the old id gives 401 | VERIFIED | `loginWithAnExistingSessionIssuesANewSessionId`; `changeSessionId()` on line 52 |
| 10 | SC5, D-15, D-17: manager and viewer login, `/me` and logout behave as before; `SecurityConfig` is unchanged; `./mvnw -B verify` is green with no CI dispatch | VERIFIED | Verify run: exit 0. Probe: viewer login, `/me`, logout, then 401. No diff in `config/`. The phase's commits are not on `origin/main`, so no workflow can have run them |
| 11 | SC6, D-12, D-17: a 429 shows the new text, a 401 the old one, and frontend lint, test and build are green | VERIFIED | `LoginPage.test.tsx` 2 of 2; the full frontend gate exits 0 |
| 12 | D-12: every other error keeps "Invalid username or password." | VERIFIED | `LoginPage.tsx` lines 45-48: only an `ApiError` with status 429 takes the new text. The 401 case is tested; other errors by code reading |
| 13 | D-13: one string in an error line that already exists | VERIFIED | The diff of `LoginPage.tsx` is one import and the `onError` body; no markup or style changed |
| 14 | D-16(e): both message tests were seen failing | VERIFIED | Repeated by the verifier: the 429 case fails on the pre-phase page, the 401 case fails with the status check removed |
| 15 | In a real browser, 5 wrong passwords and then the right one show the new message, and a restart clears the lock | VERIFIED | From records: the user reported the exact message; the restart was seen in the orchestrating session's dry run (154-02-SUMMARY). The counts exist only in a field of the bean, so a restart must clear them |

**Score:** 15/15 truths verified (0 present, behavior-unverified)

### Prohibitions

All four are judgment-tier and `unresolved` in the plans. The verifier judged each from code and from
behavior it observed. None is a silent pass, and none needs a human.

| # | Must not | Verdict | Based on |
|---|----------|---------|----------|
| 1 | Become a lock a stranger can put on the manager from elsewhere (D-01, D-04) | Holds | The map key comes only from the address; the username never reaches `LoginThrottle`, and there is no global counter. Probe: an attacker who writes a victim's address on the left of `X-Forwarded-For` locks only its own address, and the victim still logs in |
| 2 | Let a refused answer hint whether the password was right (D-11) | Holds | The refusal is thrown before `authenticate`. Probe: the right password, a wrong one and an unknown username get identical 429 bodies, and the right one gets no session cookie |
| 3 | Sign the same user out on another device (D-15) | Holds | `SecurityConfig` is unchanged and no session strategy or registry is wired. Probe: two manager sessions; a new login on one leaves the other at 200 |
| 4 | Tell a refused person anything useful for guessing (D-12) | Holds | The page picks between two fixed strings by status and never shows the server's text; the tests send a different server text to prove it. No countdown, tries left or `Retry-After` |

Limits accepted by decision, not gaps: people behind one shared address share one allowance (D-01), and
guessing spread over many addresses is not limited (D-04).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/auth/LoginThrottle.java` | Failed-login counter per address | VERIFIED | 87 lines, a `@Component`, injected and used |
| `backend/src/main/java/com/futbold/auth/AuthController.java` | Throttle around the check, new session id | VERIFIED | All four throttle methods are called |
| `backend/src/test/java/com/futbold/auth/AuthControllerLoginTest.java` | Five HTTP tests | VERIFIED | 5 run, real Tomcat |
| `backend/src/test/java/com/futbold/auth/LoginThrottleTest.java` | Two unit cases | VERIFIED | 2 run |
| `frontend/src/features/auth/LoginPage.tsx` | The 429 message | VERIFIED | Rendered in the existing root error line |
| `frontend/src/features/auth/LoginPage.test.tsx` | The 429 and 401 tests | VERIFIED | 2 run, with the real `useLogin` |
| `CLAUDE.md` | One bullet on the throttle | VERIFIED | One bullet, and it matches the code |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `AuthController` | `LoginThrottle` | constructor injection; `tryAcquire`, then `recordFailure`, `clear` or `release` | WIRED |
| `AuthControllerLoginTest` | `AuthController` | HTTP calls on a random port | WIRED |
| `ViewerAuthorizationTest` | `LoginThrottle` | `@Import` | WIRED |
| `LoginPage` | `api/client.ts` | `ApiError` with status 429 | WIRED |
| `LoginPage.test.tsx` | `LoginPage` | rendered with a rejected `authApi.login` | WIRED |

The browser calls the backend directly (`VITE_API_URL`; `frontend/nginx.conf` has no API proxy), so the
frontend server's address does not stand in for the visitor's.

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Status |
|----------|------|--------|--------|
| `LoginPage.tsx` | root error message | `ApiError.status`, set by `handleResponse` from the real HTTP status | FLOWING |

### Behavioral Spot-Checks

All run by the verifier on 2026-12-27.

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend gate | `./mvnw -B verify` in `backend/` | exit 0; 224 unit and 130 integration tests in 11 ITs; 0 failed, 0 skipped | PASS |
| Frontend gate | `npm run lint && npm run test && npm run build` in `frontend/` | exit 0; 734 tests in 54 files; built | PASS |
| Login page tests | `npm run test -- src/features/auth/LoginPage.test.tsx` | 2 passed | PASS |
| Verifier's probes | six temporary tests in a scratch copy | 6 passed | PASS |

Red checks, in scratch copies:

| Change | Result |
|--------|--------|
| Pre-phase `AuthController` | 4 of 5 login tests fail: three with 200 instead of 429, one with no new session cookie |
| Manager's `clear` removed | only `managerLoginClearsTheCount` fails |
| Viewer login clears instead of releasing | only `viewerLoginDoesNotClearTheCount` fails |
| Pre-phase `LoginPage` | the 429 case fails |
| Status check removed from `LoginPage` | the 401 case fails |

### Probe Execution

Not applicable: the phase declares no `probe-*.sh` script.

### Test Quality Audit

| Test File | Linked Req | Active | Skipped | Circular | Assertion Level | Verdict |
|-----------|------------|--------|---------|----------|-----------------|---------|
| `AuthControllerLoginTest` | SEC-07, SEC-08 | 5 | 0 | No | Behavioral | Sufficient |
| `LoginThrottleTest` | SEC-07 | 2 | 0 | No | Behavioral | Sufficient |
| `LoginPage.test.tsx` | SEC-07 | 2 | 0 | No | Value | Sufficient |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SEC-07 | 154-01, 154-02 | Refuse further attempts for a short period; one source does not lock the manager out from another; a test proves the Nth attempt is refused | SATISFIED | Truths 1 to 8, 11, 12, 15 |
| SEC-08 | 154-01, 154-02 | A login issues a new session id, proven by a regression test | SATISFIED | Truth 9 |

`REQUIREMENTS.md` maps only these two IDs to Phase 154, so none is orphaned. Both still read `Pending`
there, which is expected before the phase is completed.

### Decision Coverage

All trackable CONTEXT.md decisions are honored by shipped artifacts (17 of 17).

### Anti-Patterns Found

None. No debt markers, stubs or disabled tests in the files this phase changed.

### Human Verification Required

None. The one human check in the plans (154-02 Task 3) is already answered: the user reported that after 5
wrong passwords the right one "triggered the new message: Too many failed attempts. Try again in 15
minutes."

### Outside This Phase

Whether Cloud Run puts the real client address last in `X-Forwarded-For` is not proven here. The roadmap
assigns that live check to Phase 156. The local tests and probe show only how Tomcat resolves the header.

### Gaps Summary

No gaps.

---

_Verified: 2026-12-27T22:50:53Z_
_Verifier: Claude (gsd-verifier)_
