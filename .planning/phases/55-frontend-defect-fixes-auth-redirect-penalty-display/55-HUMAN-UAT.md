---
status: partial
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
source: [55-VERIFICATION.md]
started: 2026-06-26T16:15:25Z
updated: 2026-06-26T16:15:25Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. End-to-end expired-session redirect
expected: Log in as manager, delete the JSESSIONID cookie in DevTools (or wait for expiry), then trigger any API call from a protected screen. The browser auto-navigates to `/login` without a manual refresh. Full chain: real expired cookie → backend 401 → QueryCache.onError → `window.location.replace('/login')`.
result: [pending]

### 2. Public token route exemption under a real 401
expected: Open a public player card at `/players/:id?token=<expired-token>` in an incognito window. When the stats/matches fetch returns 401 from the token interceptor, the player card shows its own expired-token UI and is NOT redirected to `/login`. Full chain: token interceptor 401 → `handleResponse` throws `ApiError` with token-path URL → exemption regex matches → redirect suppressed → page shows its own error.
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps
