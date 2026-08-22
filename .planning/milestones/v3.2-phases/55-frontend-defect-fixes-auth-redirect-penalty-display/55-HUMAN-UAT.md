---
status: complete
phase: 55-frontend-defect-fixes-auth-redirect-penalty-display
source: [55-VERIFICATION.md]
started: 2026-06-26T16:15:25Z
updated: 2026-06-27T00:00:00Z
---

## Current Test

[all tests passed]

## Tests

### 1. End-to-end expired-session redirect
expected: Log in as manager, delete the JSESSIONID cookie in DevTools (or wait for expiry), then trigger any API call from a protected screen. The browser auto-navigates to `/login` without a manual refresh. Full chain: real expired cookie → backend 401 → QueryCache.onError → `window.location.replace('/login')`.
result: pass

### 2. Public token route exemption under a real 401
expected: Open a public player card at `/players/:id?token=<expired-token>` in an incognito window. When the stats/matches fetch returns 401 from the token interceptor, the player card shows its own expired-token UI and is NOT redirected to `/login`. Full chain: token interceptor 401 → `handleResponse` throws `ApiError` with token-path URL → exemption regex matches → redirect suppressed → page shows its own error.
result: pass — tampered token returned 401 INVALID_TOKEN; player view stayed put (no /login redirect) and showed its own error. Note (cosmetic, pre-existing, out of scope): PlayerDetailPage shows "Player not found." for INVALID_TOKEN (only EXPIRED gets a tailored message); slightly misleading copy for a tampered link.

## Summary

total: 2
passed: 2
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
