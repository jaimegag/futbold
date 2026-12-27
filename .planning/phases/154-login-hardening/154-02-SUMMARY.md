---
phase: 154-login-hardening
plan: 02
subsystem: ui
tags: [react, react-query, vitest, login-throttle]

requires:
  - phase: 154-01
    provides: "Login answers 429 to a refused address"
provides:
  - "LoginPage shows 'Too many failed attempts. Try again in 15 minutes.' on a 429 and the old text on every other error"
  - "LoginPage.test.tsx, the login page's first tests"
affects: [156 live check of the refusal]

actuals:
  tokens: 722
  tasks: 3
  commits: 2
plan_head_before: 218f6307602348c59915c0852860cbd541e928ef
plan_head_after: ae99cb9f1829b021481b491bc4000ef2b4f7440d

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - frontend/src/features/auth/LoginPage.test.tsx
  modified:
    - frontend/src/features/auth/LoginPage.tsx

key-decisions:
  - "The page picks between two fixed strings by ApiError status 429 alone and never shows the server's text"

requirements-completed: [SEC-07, SEC-08]

coverage:
  - id: D1
    description: "A refused login (429) shows the try-again message and a 401 keeps the invalid credentials message"
    requirement: "SEC-07"
    verification:
      - kind: unit
        ref: "frontend/src/features/auth/LoginPage.test.tsx"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both phase gates pass on the final tree with no CI dispatch"
    verification:
      - kind: integration
        ref: "cd backend && ./mvnw -B verify"
        status: pass
      - kind: unit
        ref: "cd frontend && npm run lint && npm run test && npm run build"
        status: pass
    human_judgment: false
  - id: D3
    description: "In a real browser, 5 wrong passwords then the correct one show the new message, and a backend restart clears the lock"
    requirement: "SEC-07"
    verification:
      - kind: manual_procedural
        ref: "Task 3 browser check at http://localhost:5173/login (dry run and operator, 2026-12-27)"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-12-27
status: complete
---

# Phase 154 Plan 02: Login Refusal Message Summary

**The login page tells a refused person to try again in 15 minutes; both gates are green**

## Status

Complete. The executor ran Tasks 1 and 2; the interactive session ran Task 3 with the operator.

## Performance

- **Duration:** about 5 min to the checkpoint
- **Started:** 2026-12-27T13:54:56Z
- **Stopped at checkpoint:** 2026-12-27T13:59:29Z
- **Tasks:** 3 of 3
- **Files modified:** 2

## Accomplishments

- `LoginPage`'s `onError` shows the D-12 text for an `ApiError` with status 429, and "Invalid username or password." for everything else.
- `LoginPage.test.tsx` pins both messages.
- Both gates pass on the final tree. Nothing was pushed or dispatched.

## Task Commits

1. **Task 1, red test** - `c725c32d` (test)
2. **Task 1, message** - `ae99cb9f` (feat)
3. **Task 2, gates** - no commit; the gates changed no file
4. **Task 3, browser check** - no commit; it changed no file

## Red output

The 429 case on the unchanged page (`Tests` 2, 1 failed, the 401 case passed):

```
not ok 1 - src/features/auth/LoginPage.test.tsx > LoginPage refused login > says to try again in 15 minutes on a 429
Unable to find an element with the text: Too many failed attempts. Try again in 15 minutes.. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.
```

`check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`) on a JUnit report of the run.
Semantic assessment: the target ran and failed on the planned text assertion.

The 401 case with the status condition temporarily removed (`Tests  1 failed | 1 passed (2)`):

```
 FAIL  src/features/auth/LoginPage.test.tsx > LoginPage refused login > keeps the invalid credentials message on a 401
TestingLibraryElementError: Unable to find an element with the text: Invalid username or password.. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.
```

The condition was restored byte-identical and both cases passed before the feat commit.

## Gate results

| Gate | Result | Counts |
|------|--------|--------|
| `cd backend && ./mvnw -B verify` | exit 0, `BUILD SUCCESS` | 224 unit tests and 130 integration tests in 11 IT classes; 0 failures, 0 errors, 0 skipped |
| `cd frontend && npm run lint && npm run test && npm run build` | exit 0 | 734 tests in 54 files, all passed; built |

Neither gate was rerun. The build prints Vite's chunk size warning, which this plan does not touch.

## Browser check (Task 3)

- **Dry run (Chrome, http://localhost:5173/login):** 5 wrong passwords each answered 401 (the page read "Invalid username or password." after the 1st and the 5th), then the correct password answered 429, stayed on `/login` and showed "Too many failed attempts. Try again in 15 minutes."
- **Restart clears the lock:** yes. After a backend restart the correct password answered 200 and landed on `/roster`.
- **Sign-out in the dry run:** done with `POST /api/auth/logout` (200, then `/api/auth/me` 401). The browser tool's clicks had stopped reaching the page (no pointer event was logged), so the "Log out" menu item was not exercised.
- **User's answer:** the 5 wrong passwords and then the right one "triggered the new message", quoted exactly. Taken as approval.
- **Cleanup:** the backend, frontend and Postgres that this session started were stopped.

## Requirements

SEC-07 and SEC-08 are complete with this plan (154-01 carries the backend half).

## Deviations from Plan

1. **RED report format:** the classifier rejected two TAP captures as `invalid_record` (Testing Library's multi-line failure message breaks the TAP YAML), so the same test was rerun with Vitest's JUnit reporter. The test and code were unchanged between the runs.
2. **State tracking held back at the checkpoint**, then completed by the interactive session after the operator's answer.

**Total deviations:** 2; neither changes application behavior.

## Issues Encountered

None in the code, tests or gates.

## Known Stubs

None.

## Not verified

- That Cloud Run puts the real client address last in `X-Forwarded-For` (Phase 156).

## Next Phase Readiness

Phase 154's plans are done. Phase 156 carries the live check.

---
*Phase: 154-login-hardening*

## Self-Check: PASSED

Both source files, this SUMMARY and commits `c725c32d` and `ae99cb9f` exist.
