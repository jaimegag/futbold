---
status: diagnosed
phase: 50-viewer-role
source: [50-VERIFICATION.md]
started: 2026-06-22T00:00:00Z
updated: 2026-06-22T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Full viewer session walkthrough
expected: Logged in as the viewer account, every manager page (roster, tournaments, matches, match detail, stats, cards) shows the same data a manager sees, with NO add/edit/delete/deactivate/reactivate/squad/event/bracket/stats-edit controls anywhere, and a "Read-only" badge in the nav bar (desktop and mobile).
result: issue
reported: "On /players/{id} the Edit button shows for a viewer and opens the edit form; saving returns Forbidden (API blocks it) but the control is not hidden."
severity: major

### 2. /import route redirect
expected: Navigating directly to /import as a viewer redirects to /roster; the Import item is absent from the nav.
result: pass

### 3. Direct API writes as viewer
expected: With a real viewer JSESSIONID, POST/PUT/PATCH/DELETE under /api/** return 403; GET requests return 200. The public share-link POST /api/player/** still works.
result: pass

### 4. App starts without viewer creds (D-06)
expected: With VIEWER_USERNAME/VIEWER_PASSWORD unset the app starts normally; attempting to log in with viewer credentials returns 401 (no viewer account registered).
result: pass

## Summary

total: 4
passed: 3
issues: 1
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "A viewer sees no write controls on the standalone /players/:id player detail page"
  status: failed
  reason: "User reported: On /players/{id} the Edit button shows for a viewer and opens the edit form; saving returns Forbidden (API blocks it) but the control is not hidden. Root cause: PlayerDetailPage.tsx:24 sets isManager = !!user, so a viewer hits the manager layout and the Edit (line 139) and Get Link (line 147) buttons render unconditionally — not gated by useCanWrite. Get Link is also a write (token generation)."
  severity: major
  test: 1
  artifacts: [frontend/src/features/player-detail/PlayerDetailPage.tsx]
  missing: [useCanWrite gate on Edit and Get Link buttons in PlayerDetailPage manager layout]
