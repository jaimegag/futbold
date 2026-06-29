---
status: partial
phase: 56-token-card-view-auth-fix
source: [56-VERIFICATION.md]
started: 2026-06-29T00:00:00Z
updated: 2026-06-29T00:00:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Token viewer card filters — no /login redirect
expected: Open a public card `/players/:id?token=<valid-token>` (incognito, no manager session), switch to Card view, and change the season and tournament filters. The dropdowns populate (served by `/api/player/{token}/seasons` + `/tournaments`) and the page does NOT redirect to `/login`. Full chain: token GET 200 → filters work; and a real token 401 under the card stays on the page (no bounce).
result: [pending]

### 2. Invalid-token URL shows the correct message
expected: Visit `/players/:id?token=garbage` (a malformed/unknown, non-expired token). The page shows "This player link is invalid. Ask your manager for a new one." — distinct from the expired-link message and from "Player not found." (This also confirms the previously-dead EXPIRED branch now works: an actually-expired token should show the expired message.)
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps
