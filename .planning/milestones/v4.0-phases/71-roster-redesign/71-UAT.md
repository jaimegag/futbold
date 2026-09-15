---
status: complete
phase: 71-roster-redesign
source: [71-01-SUMMARY.md, 71-02-SUMMARY.md, 71-03-SUMMARY.md]
started: 2026-07-22T03:26:43Z
updated: 2026-07-22T03:43:00Z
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
result: pass (was: issue — fixed; see Gaps)
reported: "the hover over the icons only triggers a change of color or border for the deactivate and delete buttons, edit and link provide no feedback. also, shouldn't we add a column name 'Actions'? (not sortable)"
severity: minor
resolution: "Fixed — Edit & Get-Link buttons now carry `text-muted-foreground hover:text-foreground` (uniform hover feedback with Deactivate/Delete); actions column header set to 'Actions' (already non-sortable, added explicit enableSorting:false). Committed."

### 6. Two Separate Position Columns with Badges
expected: "Preferred Positions" and "Actual Positions" are two distinct columns. Preferred shows PositionBadge chips (grouped colors); Actual shows distinct secondary chips. A player with no derived actual roles shows an empty Actual cell (no placeholder), not an error.
result: pass

### 7. Mobile Compact A Card-Stack Layout
expected: Narrowing the window below the md breakpoint switches the roster from a table to a stacked card layout — each card shows avatar + name + jersey + the four action icons in the top row, with "Pref"/"Actual" labeled position rows underneath. Inactive players are dimmed the same way.
result: pass

### 8. Table Rounded Corners (regression)
expected: The roster table container keeps its rounded corners (as it did before the redesign).
result: pass (was: issue — fixed; see Gaps)
reported: "I noticed something that changed that wasn't expected. The table corners have lost the rounded corners"
severity: cosmetic
resolution: "Fixed — added `overflow-hidden` to the `rounded-md border` wrapper in PlayerTable.tsx so the maroon header is clipped to the radius. Committed."

## Summary

total: 8
passed: 6
issues: 2 (both resolved)
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "The roster table container retains its rounded corners"
  status: resolved
  reason: "User reported: I noticed something that changed that wasn't expected. The table corners have lost the rounded corners"
  severity: cosmetic
  test: 8
  root_cause: "PlayerTable.tsx wraps the desktop table in `<div className=\"rounded-md border\">` with no `overflow-hidden`. The 71-02 maroon header (bg-[#8b1c1c] on the <thead> TableRow) is opaque and paints all the way to the physical top corners, which fall outside the border-radius because nothing clips them — so the top corners render square. Before the redesign the header had no background, so the missing clip was never visible."
  artifacts:
    - path: "frontend/src/features/roster/PlayerTable.tsx"
      issue: "line 59: `rounded-md border` wrapper lacks `overflow-hidden`, so the opaque maroon header bleeds past the rounded corners"
  missing:
    - "Add `overflow-hidden` to the `rounded-md border` wrapper div (line 59) so the maroon header is clipped to the radius"

- truth: "All four row-action icon buttons give consistent hover feedback, and the actions column has a (non-sortable) 'Actions' header"
  status: resolved
  reason: "User reported: the hover over the icons only triggers a change of color or border for the deactivate and delete buttons, edit and link provide no feedback. also, shouldn't we add a column name 'Actions'? (not sortable)"
  severity: minor
  test: 5
  root_cause: "All four action buttons use variant=\"ghost\", whose only default hover is `hover:bg-accent hover:text-accent-foreground` — a near-invisible light-slate background on the white data rows. Deactivate (`hover:text-destructive`) and Delete (`hover:text-destructive hover:bg-destructive/10`) additionally change color on hover, which reads as obvious feedback; Edit and Get-Link carry no extra hover class, so they rely solely on the subtle ghost bg change and appear to give no feedback. Separately, the actions column (columns.tsx:82) sets `header: ''`; it is already non-sortable (id-only column, getCanSort()=false), so adding a label renders as plain text."
  artifacts:
    - path: "frontend/src/features/roster/PlayerRowActions.tsx"
      issue: "Edit (lines 36-44) and Get-Link (lines 68-76) buttons have no explicit hover color, unlike Deactivate/Delete"
    - path: "frontend/src/features/roster/columns.tsx"
      issue: "line 82: actions column header is '' — no 'Actions' label"
  missing:
    - "Give Edit and Get-Link a visible, uniform hover treatment (e.g. `text-muted-foreground hover:text-foreground`) matching the other icons"
    - "Set the actions column `header` to 'Actions' (already non-sortable; optionally add `enableSorting: false` for explicitness)"
