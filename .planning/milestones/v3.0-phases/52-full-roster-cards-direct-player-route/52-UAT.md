---
status: complete
phase: 52-full-roster-cards-direct-player-route
source: [52-01-SUMMARY.md, 52-02-SUMMARY.md, 52-03-SUMMARY.md]
started: 2026-06-23
updated: 2026-06-23
---

## Current Test

[testing complete]

## Tests

### 1. Empty-state card cue (no stats for filter)
expected: On /cards with a filter selected, a player with zero appearances for that selection renders a card with dimmed GLS/AST/GP cells plus a muted "No stats for this selection" line below them.
result: pass

### 2. Real-zero vs empty-state distinction
expected: A player who DID appear in the selected filter but scored 0 (appearances > 0) shows real numeric zeros at full opacity with NO "No stats for this selection" line — visually distinct from the empty-state card in Test 1.
result: pass

### 3. Full active roster + deactivated excluded from grid
expected: /cards shows a card for every active roster player (including the zero-data ones from Test 1). Any deactivated player does NOT appear anywhere in the grid.
result: pass

### 4. Manager opens deactivated player by id
expected: Logged in as the manager, navigating to /players/:id for a DEACTIVATED player loads the card/detail fully — no 404, no redirect — and a "Deactivated" badge is shown near the player name/header.
result: pass

### 5. Token link for deactivated player (public view identical)
expected: Opening the external token link /players/:id?token=... for a deactivated player (public, not logged in) still resolves and renders the card identically to an active player — NO "Deactivated" badge or wording is shown to the link recipient.
result: pass

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
