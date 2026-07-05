---
status: partial
phase: 61-card-image-export
source:
  - 61-01-SUMMARY.md
  - 61-02-SUMMARY.md
  - 61-03-SUMMARY.md
  - 61-04-SUMMARY.md
started: 2026-07-05T02:56:22Z
updated: 2026-07-05T02:56:22Z
---

## Current Test

[testing complete]

## Tests

### 1. Manager card export (desktop)
expected: Below the card, a "Save card" (download-icon) button downloads {slug}-card.png; the image is card-only (photo, name, jersey #, badges, current stats), no nav/filter/button chrome, frosted panel = flat strip, no canvas taint and no blank regions.
result: pass

### 2. Token-viewer card export (desktop)
expected: Opening the same player via the token URL /players/:id?token=… (logged out) shows the identical export control (D-01 shared component); clicking it downloads the same card-only PNG with no taint. Desktop path is download-only, so no token URL is exposed.
result: pass

### 3. Edge states — disabled vs enabled (D-05)
expected: With an empty/incomplete filter selection (— placeholders), the export button is disabled. With a filter that yields "No stats for this selection", the button is ENABLED and exports a valid zero-stats card.
result: pass

### 4. Mobile Web Share sheet (files-only)
expected: On a supported mobile browser (iOS Safari / Android Chrome) against the deployed prod app, the control reads "Share card" with a share icon; tapping it opens the native share sheet with the card image attached and NO URL or text in the payload (D-06). Requires a prod HTTPS deploy + prod-origin R2 CORS.
result: blocked
blocked_by: release-build
reason: "User: blocked — requires a prod HTTPS deploy + prod-origin R2 CORS; cannot be tested locally. Deferred to post-deploy (also tracked in STATE.md Deferred Items)."

## Summary

total: 4
passed: 3
issues: 0
pending: 0
skipped: 0
blocked: 1

## Gaps

[none yet]
