---
status: partial
phase: 49-default-date-descending-table-sort
source: [49-VERIFICATION.md]
started: 2026-06-19
updated: 2026-06-19
---

## Current Test

[awaiting human testing]

## Tests

### 1. /matches initial load
expected: Open /matches without clicking anything — the top data row is the most recently dated match, and the Date column header shows a ↓ indicator.
result: [pending]

### 2. /tournaments initial load
expected: Open /tournaments without clicking anything — the top data row is the most recently dated tournament (by start date), and the Start Date column header shows a ↓ indicator.
result: [pending]

### 3. Interactive sort toggle + inert display columns
expected: Click the Opponent header once (shows ↑), again (shows ↓); the cursor is a pointer over sortable headers. Click the Score header — no sort change and no pointer cursor (display columns are inert).
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
