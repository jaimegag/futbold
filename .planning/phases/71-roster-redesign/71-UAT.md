---
status: complete
phase: 71-roster-redesign
source: [71-01-SUMMARY.md, 71-02-SUMMARY.md, 71-03-SUMMARY.md]
started: 2026-07-22T03:26:43Z
updated: 2026-07-22T03:31:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Roster Page Header & Background
expected: On /players, the "Roster" title carries a 3px maroon (#8b1c1c) underline on a light slate page background; the "N active · M inactive" count text still shows.
result: pass

### 2. Maroon-Inverted Table Header (Desktop)
expected: The desktop table header row has a maroon (#8b1c1c) background with bold light-colored labels, including the two position column headers "Preferred Positions" and "Actual Positions".
result: pass

### 3. Roomier Neutral Data Rows + Inactive Dimming
expected: Data rows are roomier (more vertical padding) and stay neutral white — NO maroon tint on any row. Inactive players remain visually dimmed (opacity/muted) exactly as before.
result: pass

### 4. Larger Platinum-Ringed Avatars with Distinct Colors
expected: Player avatars are larger (~40px) with a platinum ring, and each player's fallback color is stable and distinct (seeded off player id, not row position) — sorting the table does not change a player's avatar color.
result: pass

### 5. Icon-Button Row Actions with Separated Delete
expected: Each row's actions are icon buttons (pencil=edit, power=activate/deactivate, link=get link, trash=delete). Delete is separated by a divider, sits last, and is styled red/destructive. Edit/deactivate/reactivate/get-link/delete all still work; delete still prompts a confirm.
result: issue
reported: "the hover over the icons only triggers a change of color or border for the deactivate and delete buttons, edit and link provide no feedback. also, shouldn't we add a column name 'Actions'? (not sortable)"
severity: minor

### 6. Two Separate Position Columns with Badges
expected: "Preferred Positions" and "Actual Positions" are two distinct columns. Preferred shows PositionBadge chips (grouped colors); Actual shows distinct secondary chips. A player with no derived actual roles shows an empty Actual cell (no placeholder), not an error.
result: pass

### 7. Mobile Compact A Card-Stack Layout
expected: Narrowing the window below the md breakpoint switches the roster from a table to a stacked card layout — each card shows avatar + name + jersey + the four action icons in the top row, with "Pref"/"Actual" labeled position rows underneath. Inactive players are dimmed the same way.
result: pass

### 8. Table Rounded Corners (regression)
expected: The roster table container keeps its rounded corners (as it did before the redesign).
result: issue
reported: "I noticed something that changed that wasn't expected. The table corners have lost the rounded corners"
severity: cosmetic

## Summary

total: 8
passed: 6
issues: 2
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "The roster table container retains its rounded corners"
  status: failed
  reason: "User reported: I noticed something that changed that wasn't expected. The table corners have lost the rounded corners"
  severity: cosmetic
  test: 8
  root_cause: ""     # Filled by diagnosis
  artifacts: []      # Filled by diagnosis
  missing: []        # Filled by diagnosis

- truth: "All four row-action icon buttons give consistent hover feedback, and the actions column has a (non-sortable) 'Actions' header"
  status: failed
  reason: "User reported: the hover over the icons only triggers a change of color or border for the deactivate and delete buttons, edit and link provide no feedback. also, shouldn't we add a column name 'Actions'? (not sortable)"
  severity: minor
  test: 5
  root_cause: ""     # Filled by diagnosis
  artifacts: []      # Filled by diagnosis
  missing: []        # Filled by diagnosis
