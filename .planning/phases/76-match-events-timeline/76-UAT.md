---
status: complete
phase: 76-match-events-timeline
source: [76-01-SUMMARY.md, 76-02-SUMMARY.md, 76-03-SUMMARY.md, 76-04-SUMMARY.md]
started: 2026-08-01T00:00:00Z
updated: 2026-08-02T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Timeline Replaces the Read-Only Table
expected: Open a match with several events at /matches/:id, scroll to "Match Events". The old read-only table is gone; a single-column timeline renders instead — minute rail on the left, one row per event, earliest minute first, inside a rounded card shell with a plain (non-maroon) heading.
result: pass

### 2. Event Glyphs Read Correctly
expected: Each timeline row carries a type glyph — goals show a hand-drawn football outline in maroon, yellow cards an amber card shape, red cards a red card shape, substitutions a slate left-right arrow pair. Each glyph is legible at its render size and unambiguous about the event type.
result: pass

### 3. Assist Sub-Line and One-Line Substitution
expected: A goal with an assist shows the scorer on the main line and the assister on a smaller muted line directly beneath it (never inline on the same line). A substitution renders as ONE entry showing both players with an arrow between them (Player On ← Player Off), not two separate rows.
result: pass

### 4. Own Goal / Opponent Goal Offset Entries
expected: An opponent goal (or own goal) renders indented ~24px and visibly dimmed relative to normal rows, labelled literally "Opponent goal" / "Own goal" — with NO player name shown on those rows. The minute stays aligned in its normal left column, only the icon+text block shifts right.
result: pass

### 5. Minute-Not-Recorded Divider
expected: If the match has any event saved without a minute, those events appear LAST, below a single "minute not recorded" divider line. If every event has a minute, no divider appears at all. (Skip if you have no such data and don't want to create it.)
result: pass

### 6. Zero-Events Empty State
expected: Open a match with no events recorded. The Match Events section still renders (heading + shell) and shows "No events recorded yet." — same copy and same code path for a manager and a token viewer alike.
result: pass

### 7. Edit Events Toggle (Manager)
expected: As a logged-in manager, an "Edit events" button sits right-aligned in the Match Events heading row. Clicking it swaps the timeline out for the editable grid — never both at once — and the button label changes to "Back to timeline". Clicking again returns to the timeline.
result: pass

### 8. Dirty-Discard Confirm Guard
expected: In edit mode, change a field (e.g. a minute or a player), then click "Back to timeline". A browser confirm appears naming what would be lost. Cancelling leaves you in the grid with your edit intact. Confirming returns you to the timeline and discards the edit. Entering edit mode never prompts.
result: pass

### 9. Read-Only Viewer Sees Timeline Only
expected: Log out and log back in as the read-only viewer account (`viewer` / `viewer` locally — ROLE_VIEWER), then open the same match at /matches/:id. You see the timeline with the same events a manager sees, and NO "Edit events" button and no editable grid anywhere on the page.
note: Original wording said "token link" — corrected during UAT; token links (/players/:id?token=) grant the player card view only, never match pages. The read-only match path is a ROLE_VIEWER login (useCanWrite.ts gates on role === 'MANAGER').
result: pass

### 10. Mobile Timeline at 375px
expected: At 375px width (phone or devtools), the timeline reads cleanly — no horizontal scrollbar on the page, nothing clipped, and a long guest player name in a substitution wraps onto a second line instead of being cut off with an ellipsis.
result: pass

### 11. Mobile Edit Grid Card Stack
expected: At 375px, tap "Edit events". Instead of a squeezed table, each event renders as its own stacked card (white, rounded, bordered) with full-width labelled Type / Player / Minute controls, the type-specific extra field (own-goal checkbox + assist for goals, "Off:" for substitutions, nothing for cards), and a Remove control. No control overflows the viewport; no horizontal scrolling.
result: pass

### 12. Sticky Action Bar and Save Still Works
expected: At 375px in edit mode with enough events to scroll, "Add event" and "Save events" stay pinned to the bottom of the screen and remain reachable while scrolling the list. Make a real edit, tap Save events, and the change persists (reload the page and the timeline reflects it).
result: pass

## Summary

total: 12
passed: 12
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
