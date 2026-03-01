---
status: complete
phase: 01-foundation
source: [01-01-SUMMARY.md, 01-02-SUMMARY.md, 01-03-SUMMARY.md]
started: 2026-02-28T05:30:00Z
updated: 2026-03-01T00:00:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Roster page loads with players sorted by jersey number
expected: Navigate to http://localhost:5173 (with backend running on :8080). You should see a table listing all players, sorted by jersey number ascending (lowest number first). The page title / heading should indicate it's the Roster.
result: pass

### 2. Add a player
expected: Click the "Add Player" button. A dialog/modal opens with fields for name, jersey number, and positions. Fill in valid data and submit. The dialog closes and the new player appears in the table immediately — no page refresh needed.
result: pass

### 3. Position badge colors in form
expected: In the Add Player (or Edit) dialog, the position toggle buttons are color-coded by group: GK = yellow, defenders (CB/LB/RB) = blue, midfielders (CDM/CM/CAM) = green, forwards (LW/RW/ST) = red.
result: pass

### 4. Position badge selected state
expected: In the Add/Edit dialog, clicking a position badge toggles it on. A selected badge has a visible ring (border highlight) and full opacity so it's clearly distinguished from unselected badges.
result: pass

### 5. Player avatar — initials fallback
expected: A player who has no photo uploaded shows a colored circle with their initials. The color is consistent each time (deterministic — not random on re-render). Different players should get different colors.
result: issue
reported: "The colored circle has the initials. However I see colors repeating often: I added 6 players and only got 3 different colors."
severity: minor

### 6. Edit a player
expected: Click the edit action on any row. The dialog opens pre-filled with that player's existing data (name, jersey number, positions). Change something and save. The table reflects the update immediately — no page refresh.
result: pass

### 7. Duplicate jersey number blocked
expected: Try adding a new player (or editing) with a jersey number already in use by another player. The form shows an error (conflict message) and the duplicate is not saved.
result: pass

### 8. Deactivate a player
expected: Use the deactivate action on a player. The player is NOT removed from the table — they remain visible but styled differently (greyed out, reduced opacity). Active players look normal; deactivated players look faded.
result: pass

### 9. Photo upload
expected: Open Edit for a player. There should be a photo upload field. Upload an image file. After saving, the player's avatar in the table switches from the initials fallback to the uploaded photo.
result: pass

### 10. Re-activate a deactivated player
expected: After deactivating a player, there should be an option to re-activate them (e.g., a "Re-activate" action on deactivated rows). Clicking it restores the player to active status and the row returns to normal styling.
result: issue
reported: "I miss an option to re-activate (after deactivating a player from the roster)"
severity: major

### 11. Delete a player
expected: There should be a delete action on a player row that permanently removes them from the roster.
result: issue
reported: "I also miss an option to delete a player from the roster"
severity: major

### 12. Add Player form opens as clean slate
expected: Every time the "Add Player" dialog is opened, all fields are empty — no name, no jersey number, no positions selected. Values from a previously added player should never carry over.
result: issue
reported: "The 'Add player' form keeps the values from the last player added; it should be a clean slate (no jersey number or positions selected)"
severity: major

## Summary

total: 12
passed: 8
issues: 4
pending: 0
skipped: 0

## Gaps

- truth: "Deactivated players can be re-activated from the roster"
  status: failed
  reason: "User reported: I miss an option to re-activate (after deactivating a player from the roster)"
  severity: major
  test: 10
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""

- truth: "A player can be permanently deleted from the roster"
  status: failed
  reason: "User reported: I also miss an option to delete a player from the roster"
  severity: major
  test: 11
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""

- truth: "Different players get visually distinct avatar colors (palette large enough for 6+ players)"
  status: failed
  reason: "User reported: The colored circle has the initials. However I see colors repeating often: I added 6 players and only got 3 different colors."
  severity: minor
  test: 5
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""

- truth: "Add Player dialog opens with all fields empty every time"
  status: failed
  reason: "User reported: The 'Add player' form keeps the values from the last player added; it should be a clean slate (no jersey number or positions selected)"
  severity: major
  test: 12
  root_cause: ""
  artifacts: []
  missing: []
  debug_session: ""
