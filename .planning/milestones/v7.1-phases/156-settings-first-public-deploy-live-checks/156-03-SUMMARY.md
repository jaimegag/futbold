---
phase: 156-settings-first-public-deploy-live-checks
plan: 03
subsystem: auth
tags: [live-check, cors, session-cookie, player-link, login-throttle, todos]
status: complete

requires:
  - phase: 156-02
    provides: "Phases 154 and 155 live from f5abb712, with audited public logs"
provides:
  - "The live player link, session cookie, CORS and login lock confirmed, one line each"
  - "Both post-flip todos closed with their results, and every live citation repointed"
affects: [156 phase close (three Active items move to Validated), v7.1 milestone audit]

actuals:
  tasks: 3
  commits: 1
plan_head_before: d2c5ef61d47d710989a38660a80463f618e36c00
plan_head_after: f502cdab7e3a41811e3c7b42c2193f7b23fba53c

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/todos/completed/2026-12-24-app-hardening-after-public-source.md
    - .planning/todos/completed/2026-12-24-audit-first-public-deploy-log-and-short-retention.md
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md
    - .planning/STATE.md
    - .planning/PROJECT.md

key-decisions:
  - "The unused new link of the test player stays valid for a year, because the app has no way to remove a link (D-13)"

requirements-completed: [SEC-10, SEC-11]
---

# Phase 156 Plan 03: Live Checks Summary

The live site does what the code says, on the revision deployed by 156-02. No defect was found.

## Results

```text
CORS own=allowed foreign=refused
ORIGINS all-frontend=yes
TOKENS unknown-and-malformed=same-401
NUMERIC two-numbers=same-404
COOKIE Secure=yes HttpOnly=yes SameSite=None
LINK first-before=200 first-after=401 second=200 refused-answers=identical
LOCK mac=401,401,401,401,401,429 phone=in mac-after=429
```

- **Checked by Claude, no login:** CORS (a preflight and a plain request gave the same two results), the
  configured origin list (one entry), and the refused tokens.
- **Read or done by the operator:** the three cookie settings, the two link copies on a player whose link was
  never shared, and the manager login on a phone with wifi off.
- **Lock:** the operator was warned about the wifi and said yes before the first wrong login. Requests three to
  six each carried a different forged `X-Forwarded-For`. The Mac was still refused after the phone got in.
- **Numeric observation:** a token made only of digits skips the token check. Two different numbers got the
  same 404 once the path and the timestamp in the body are left out.

The temporary copy of the first link was deleted and the clipboard emptied. No token, link, name, host or
cookie value was printed or recorded.

## Todos

`f502cdab` moved both to `completed/` with a Results section, repointed ROADMAP.md, REQUIREMENTS.md and
STATE.md, and closed the `bab25d2a` line in PROJECT.md. doc-links passed 7 of 7 in a clean checkout of it.

## Deviations from Plan

None.

## For the phase close

The three Active items in PROJECT.md on the live checks, the settings and the log audit still have to move to
Validated.

## Self-Check: PASSED
