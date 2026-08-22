---
status: complete
phase: 49-default-date-descending-table-sort
source: [49-VERIFICATION.md]
started: 2026-06-19
updated: 2026-06-19
---

## Current Test

[complete — all items approved by user 2026-06-19]

## Tests

### 1. /matches initial load
expected: Open /matches without clicking anything — the top data row is the most recently dated match, and the Date column header shows a ↓ indicator.
result: passed (user-approved 2026-06-19)

### 2. /tournaments initial load
expected: Open /tournaments without clicking anything — the top data row is the most recently dated tournament (by start date), and the Start Date column header shows a ↓ indicator.
result: passed (user-approved 2026-06-19)

### 3. Interactive sort toggle + inert display columns
expected: Click the Opponent header once (shows ↑), again (shows ↓); the cursor is a pointer over sortable headers. Click the Score header — no sort change and no pointer cursor (display columns are inert).
result: passed (user-approved 2026-06-19)

## Summary

total: 3
passed: 3
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
