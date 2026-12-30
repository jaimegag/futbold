---
phase: 154-login-hardening
plan: 01
subsystem: auth
tags: [spring-security, login-throttle, session-fixation, tomcat, junit]

requires: []
provides:
  - "LoginThrottle: in-memory limit of 5 failed logins per client address (IPv6 by /64) for 15 minutes, answering 429"
  - "New session id on a login that arrives with a session"
  - "AuthControllerLoginTest: HTTP-level login tests on real Tomcat and SecurityConfig, no database"
affects: [154-02 LoginPage 429 message, 156 live X-Forwarded-For check]

actuals:
  tokens: 3823
  tasks: 2
  commits: 4
plan_head_before: 385c7eb7b9a4ef6c8d83fa3fca644e0093e10749
plan_head_after: ce36ceeed2d60c07e8259f5a473a8fa4bc855058

tech-stack:
  added: []
  patterns:
    - "Nested @Configuration plus RANDOM_PORT and a test clock to exercise the real security chain without Docker"

key-files:
  created:
    - backend/src/main/java/com/futbold/auth/LoginThrottle.java
    - backend/src/test/java/com/futbold/auth/AuthControllerLoginTest.java
    - backend/src/test/java/com/futbold/auth/LoginThrottleTest.java
  modified:
    - backend/src/main/java/com/futbold/auth/AuthController.java
    - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
    - CLAUDE.md

key-decisions:
  - "The throttle keys on getRemoteAddr() alone (IPv6 by /64), counts the attempt before the password check, and only a manager login clears the count"
  - "Login uses changeSessionId() on an existing session; SecurityConfig is unchanged, so maximumSessions(1) stays unenforced"

requirements-completed: [SEC-07, SEC-08]

coverage:
  - id: D1
    description: "The 6th attempt from one address is refused for 15 minutes; other addresses still log in; only a manager login clears the count"
    requirement: "SEC-07"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/auth/AuthControllerLoginTest.java"
        status: pass
    human_judgment: false
  - id: D2
    description: "A login with an existing session gets a new session id and the old id answers 401"
    requirement: "SEC-08"
    verification:
      - kind: integration
        ref: "AuthControllerLoginTest#loginWithAnExistingSessionIssuesANewSessionId"
        status: pass
    human_judgment: false
  - id: D3
    description: "Unfinished attempts count towards the limit; one IPv6 /64 is one key"
    requirement: "SEC-07"
    verification:
      - kind: unit
        ref: "backend/src/test/java/com/futbold/auth/LoginThrottleTest.java"
        status: pass
    human_judgment: false
  - id: D4
    description: "CLAUDE.md Authentication section has one bullet about LoginThrottle"
    verification:
      - kind: other
        ref: "grep -c 'LoginThrottle' CLAUDE.md"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-12-27
status: complete
---

# Phase 154 Plan 01: Login Throttle and New Session Id Summary

**Login answers 429 to an address for 15 minutes after 5 failures and renews the session id**

## Status

Complete. The executor stopped before Task 2's `CLAUDE.md` bullet; the interactive session added it.

## Performance

- **Duration:** about 4 min
- **Started:** 2026-12-27T13:49:05Z
- **Completed:** 2026-12-27T13:52:34Z (code and tests)
- **Tasks:** 2 of 2
- **Files modified:** 6

## Accomplishments

- `LoginThrottle` is wired into `AuthController.login`: the attempt is counted before the password check, and a refused attempt gets 429 with no password check.
- A login that arrives with a session gets a new session id.
- Seven new tests; `ViewerAuthorizationTest` imports `LoginThrottle`.

## Task Commits

1. **Task 1, red tests** - `bb4db0be` (test)
2. **Task 1, wiring** - `4b4fa7c5` (feat)
3. **Task 2, unit cases** - `0aeb4e87` (test)
4. **Task 2, CLAUDE.md bullet** - `ce36ceee` (docs)

## Red output

Before the wiring (`./mvnw -B test -Dtest='AuthControllerLoginTest'`): `Tests run: 5, Failures: 4, Errors: 0, Skipped: 0`, `BUILD FAILURE`.

```
AuthControllerLoginTest.sixthAttemptIsRefusedWithTheCorrectPasswordWhileAnotherAddressLogsIn:63
expected: 429
 but was: 200
AuthControllerLoginTest.refusalEndsFifteenMinutesAfterTheFifthFailure:77
expected: 429
 but was: 200
AuthControllerLoginTest.viewerLoginDoesNotClearTheCount:90
expected: 429
 but was: 200
AuthControllerLoginTest.loginWithAnExistingSessionIssuesANewSessionId:110->lambda$loginWithAnExistingSessionIssuesANewSessionId$0:111 the second login set no JSESSIONID cookie
```

`check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`) for the 6th-attempt test. Semantic assessment: the target ran and failed on the planned status assertion.

With the `clear` call removed: `Tests run: 5, Failures: 1`.

```
AuthControllerLoginTest.managerLoginClearsTheCount:99->failLogins:119
expected: 401
 but was: 429
```

The call was put back (byte-identical) and the run went green before the commit.

The two `LoginThrottleTest` cases were also checked against a temporary mutation (no count in `tryAcquire`, no /64 reduction): `Tests run: 2, Failures: 2`, each `Expecting value to be false but was true`. The file was restored byte-identical.

## Final test counts

- `AuthControllerLoginTest`: 5 run, 0 failures, 0 errors, 0 skipped
- `LoginThrottleTest`: 2 run, 0 failures, 0 errors, 0 skipped
- `ViewerAuthorizationTest`: 19 run, 0 failures
- Full unit suite (`./mvnw -B test`): 224 run, 0 failures, 0 errors, 0 skipped, `BUILD SUCCESS`

## Requirements

SEC-07 and SEC-08 are **not** marked Complete in REQUIREMENTS.md: plan 154-02 also declares them and has not run.

## Deviations from Plan

1. **`CLAUDE.md` bullet applied by the interactive session.** The executor's rules do not let an agent's message authorize that edit; the plan the operator ran asks for it.
2. **Commit attribution** reads `Claude Sonnet 5.6`, the model that ran the plan; the dispatch notes asked for `Claude Opus 5.6`.
3. **Small additions:** the 6th-attempt test also asserts the 429 JSON body (D-11), and the two unit cases were red-checked, which the plan did not ask for.
4. **RED evidence record** was written and classified in the session scratchpad, not under `.gsd/tdd-evidence/`, to keep scratch files out of the repo.

5. **ROADMAP box ticked late:** `roadmap update-plan-progress` counts this SUMMARY file, so it shows 1/2 plans (and STATE.md `completed_plans: 1`) and ticked 154-01. The tick was removed by hand at the checkpoint and restored at completion.

**Total deviations:** 5; none changes the planned application behavior.

## Issues Encountered

None in the build or tests.

## Known Stubs

None.

## Not verified

- That Cloud Run puts the real client address last in `X-Forwarded-For` (Phase 156).
- `./mvnw -B verify` with the ITs runs in 154-02 Task 2 (D-17).

## Next Phase Readiness

154-02 can use the 429 status.

---
*Phase: 154-login-hardening*

## Self-Check: PASSED

The three new files, this SUMMARY and commits `bb4db0be`, `4b4fa7c5` and `0aeb4e87` exist. The `CLAUDE.md` bullet is commit `ce36ceee`.
