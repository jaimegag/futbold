---
status: partial
phase: 57-player-view-ux-penalty-notation
source: [57-VERIFICATION.md]
started: 2026-06-29T00:00:00Z
updated: 2026-06-29T00:00:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Card-first default appearance
expected: Opening a player detail page (manager session and token `?token=` link) lands on the Card view with no flash of the Stats view on first paint, under real API latency.
result: [pending]

### 2. Toggle visual clarity
expected: The shadcn TabsList renders as a segmented "Stats | Card" pill that clearly communicates which view is active; both text labels are readable. Clicking switches the main content.
result: [pending]

### 3. Match History inline expansion layout
expected: Clicking the separate "Match History" outline button expands the history section below the Card/Stats content WITHOUT hiding it; the chevron flips ChevronDown → ChevronUp; clicking again collapses it. Penalty scores show as `2 (4) : 2 (3)` and non-penalty as `2 : 3`.
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
