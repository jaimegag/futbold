---
status: partial
phase: 50-viewer-role
source: [50-VERIFICATION.md]
started: 2026-06-22T00:00:00Z
updated: 2026-06-22T00:00:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Full viewer session walkthrough
expected: Logged in as the viewer account, every manager page (roster, tournaments, matches, match detail, stats, cards) shows the same data a manager sees, with NO add/edit/delete/deactivate/reactivate/squad/event/bracket/stats-edit controls anywhere, and a "Read-only" badge in the nav bar (desktop and mobile).
result: [pending]

### 2. /import route redirect
expected: Navigating directly to /import as a viewer redirects to /roster; the Import item is absent from the nav.
result: [pending]

### 3. Direct API writes as viewer
expected: With a real viewer JSESSIONID, POST/PUT/PATCH/DELETE under /api/** return 403; GET requests return 200. The public share-link POST /api/player/** still works.
result: [pending]

### 4. App starts without viewer creds (D-06)
expected: With VIEWER_USERNAME/VIEWER_PASSWORD unset the app starts normally; attempting to log in with viewer credentials returns 401 (no viewer account registered).
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
