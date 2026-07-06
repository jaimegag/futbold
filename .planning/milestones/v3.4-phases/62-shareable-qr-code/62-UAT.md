---
status: complete
phase: 62-shareable-qr-code
source: [62-01-SUMMARY.md, 62-02-SUMMARY.md]
started: 2026-07-05
updated: 2026-07-05
---

## Current Test

[testing complete]

## Tests

### 1. QR appears in the Get Link dialog
expected: In the Get Link dialog, once a token/link exists for the player, a black-on-white QR code renders below the URL + Copy row with a "Download QR" button under it.
result: pass

### 2. QR scan round-trip (physical device)
expected: Scanning the displayed QR with a phone camera opens the working token player view — the URL resolves to /players/:id?token=... and loads that player's stats with no error. (ROADMAP success criterion #2.)
result: pass

### 3. Download QR saves a scannable PNG
expected: Clicking "Download QR" downloads a file named {slug}-qr.png (e.g. jane-doe-qr.png). Opening it shows a crisp black-on-white QR that still scans (good for printing on a team sheet).
result: pass

### 4. QR only shows once a link exists
expected: Before a link is generated (no-token state) there is no QR and no Download QR button — only the "Generate Link" prompt. The QR appears only after a link exists, and disappears on the "regenerate?" confirmation step.
result: pass

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
