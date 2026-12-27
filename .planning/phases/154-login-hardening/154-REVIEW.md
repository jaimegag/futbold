---
phase: 154-login-hardening
reviewed: 2026-12-27T22:43:12Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - backend/src/main/java/com/futbold/auth/LoginThrottle.java
  - backend/src/main/java/com/futbold/auth/AuthController.java
  - backend/src/test/java/com/futbold/auth/AuthControllerLoginTest.java
  - backend/src/test/java/com/futbold/auth/LoginThrottleTest.java
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - frontend/src/features/auth/LoginPage.tsx
  - frontend/src/features/auth/LoginPage.test.tsx
  - CLAUDE.md
findings:
  critical: 0
  warning: 0
  info: 0
  total: 0
  necessity: 0
status: clean
---

# Phase 154: Code Review Report

**Reviewed:** 2026-12-27T22:43:12Z
**Depth:** standard
**Files Reviewed:** 8 (in `CLAUDE.md`, only the "Login throttle" bullet)
**Status:** clean

## Summary

No issues found. The code implements the locked decisions in `154-CONTEXT.md` that it covers.

## Narrative Findings (AI reviewer)

None.

### What was checked

- **Limit and window (D-05 to D-07):** the attempt is counted under the lock before `authenticate`. A
  refused attempt changes nothing. Each failure restarts the 15 minutes, and an entry ends exactly at its
  expiry.
- **Who clears the count (D-08):** a manager login removes the entry. A viewer login takes back only its own
  attempt and leaves the expiry alone, so alternating viewer logins with guesses gains nothing.
- **Parallel requests (D-10):** unfinished attempts count towards the limit. If an entry expires or is
  cleared while attempts are in flight, those attempts can drop out of the new count. Expiry gives a guesser
  no better average rate than 5 per 15 minutes, and a clear needs a manager login from the same address.
- **Address key (D-02, D-03):** the compiled `key` method was run on 12 inputs. IPv4 stays whole, IPv4-mapped
  IPv6 becomes the IPv4 address, IPv6 becomes its /64, and unparseable text is used as it is without an
  exception.
- **Session id (D-14, D-15):** `changeSessionId()` runs before the new login is stored, and `SecurityConfig`
  is unchanged, so `maximumSessions(1)` stays unenforced.
- **Refusal path (D-11, D-12):** the 429 goes through `GlobalExceptionHandler`. `authApi.login` turns it into
  an `ApiError` with its status, which is what `LoginPage` checks.
- **Bean wiring:** Spring uses `LoginThrottle`'s public no-argument constructor, and `--max-instances=1` is
  set in both deploy files.
- **Tests:** each D-16 behavior has a test that would fail without the fix. The shared test clock only moves
  forward and every test has its own address, so test order does not matter.
- **`CLAUDE.md` bullet:** matches the code.

### Not verified here

- The test suites were not rerun. The existing reports for the three backend auth classes show 26 tests with
  0 failures and 0 errors, and `154-02-SUMMARY.md` records both full gates as green.
- That Cloud Run puts the real client address last in `X-Forwarded-For`. Phase 156 owns that check. If it did
  not, clients could share one count or choose their own address.

---

_Reviewed: 2026-12-27T22:43:12Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
