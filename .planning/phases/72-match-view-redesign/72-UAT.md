---
status: complete
phase: 72-match-view-redesign
source: [72-01-SUMMARY.md, 72-02-SUMMARY.md]
started: 2026-07-24T23:31:07Z
updated: 2026-07-24T23:52:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Scoreboard Header — Home Match
expected: On a completed HOME match, a centered scoreboard header shows the score centered with team names side-by-side, our team LEFT / opponent RIGHT, replacing the old "Result" section; maroon top stripe present.
result: pass

### 2. Orientation Flip — Away Match
expected: On an AWAY match, the orientation flips — opponent on the LEFT, our team on the RIGHT. The left–right score reads accordingly (our side still reflects our goals).
result: pass

### 3. W/L/D Result Badge
expected: A completed match with a score shows a Win/Draw/Loss badge just below the centered score (green Win / amber Draw / red Loss). The badge sits below the score without pushing the score out of vertical alignment with the team names.
result: pass

### 4. Scheduled / No-Score State
expected: A SCHEDULED match (or any match with no score yet) shows a single neutral "–" placeholder in the score position — never a fake "0 – 0" — and NO W/L/D badge.
result: pass

### 5. Read-Only Status Pill
expected: A low-prominence, muted status pill (e.g. "Scheduled" / "Completed") appears near the date/tournament metadata line, visible even as a non-manager viewer. It reads as quiet secondary metadata — not maroon, not green/red, quieter than the score.
result: pass

### 6. Manager Status Select — Reduced to Scheduled/Completed
expected: As a manager (logged in), the status dropdown offers only "Scheduled" and "Completed" — "Cancelled" is no longer an option. Updating status still works. (If a match was already Cancelled in the DB, it still displays without breaking.)
result: pass

### 7. Manager Score/Status Edit Still Works Inline
expected: The manager score form (Goals For/Against, penalties) and the status control still sit inline below the scoreboard and still function — saving a score updates the scoreboard; updating status works.
result: pass

### 8. No-Regress — Squad / Events / Stats + Penalties + Mobile
expected: Below the header, the Squad, Match Events, and per-player Stats sections all still render and work (squad-lock behavior unchanged). A completed match with penalties shows the penalty notation inline (e.g. "2 (3) : 2 (4)"). Narrowing the browser to a phone width keeps the scoreboard's three-column name/score/name shape (it shrinks, doesn't restack vertically).
result: pass

### 9. Long Team Names — Full Names, No Truncation (change request)
expected: Long team names in the scoreboard display in FULL — wrapping to a second line if needed — rather than being trimmed with an ellipsis "…". The score stays centered.
result: issue
reported: "Long team names are trimed with ... suffix. I don't want that. I want complete names, if we need two rows so be it"
severity: minor

### 10. Badge–Score Spacing Too Large (cosmetic)
expected: The vertical gap between the centered score and the W/L/D badge below it is tight/compact.
result: issue
reported: "the space between the badge and the score is too big, can we compact that?"
severity: cosmetic

### 11. Team Names Aligned Toward the Score (matches sketch)
expected: Each team name is aligned INWARD toward the centered score — the left name is right-aligned (hugging the score) and the right name is left-aligned — as in the approved sketch, rather than pushed to the outer edges of the card.
result: issue
reported: "team names should be aligned towards the score"
severity: cosmetic

### 12. Remove Redundant "vs {opponent}" Page Heading
expected: Now that the scoreboard shows both team names, the old "vs {opponent}" page title at the top-left is redundant and should be removed (keep the back-link, match date, and tournament badge).
result: issue
reported: "With the score including both names, there is no need to have the rival name top left of the page with the 'vs' prefix"
severity: major

## Summary

total: 12
passed: 8
issues: 4
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "Long team names in the scoreboard display in full (wrapping to a second line if needed), not truncated with an ellipsis"
  status: failed
  reason: "User reported: Long team names are trimed with ... suffix. I don't want that. I want complete names, if we need two rows so be it"
  severity: minor
  test: 9
  root_cause: ""     # Filled by diagnosis
  artifacts: []      # Filled by diagnosis
  missing: []        # Filled by diagnosis

- truth: "The vertical gap between the centered score and the W/L/D badge is tight/compact"
  status: failed
  reason: "User reported: the space between the badge and the score is too big, can we compact that?"
  severity: cosmetic
  test: 10
  root_cause: ""     # Filled by diagnosis
  artifacts: []      # Filled by diagnosis
  missing: []        # Filled by diagnosis

- truth: "Each scoreboard team name is aligned inward toward the centered score (left name right-aligned, right name left-aligned), matching the approved sketch"
  status: failed
  reason: "User reported: team names should be aligned towards the score"
  severity: cosmetic
  test: 11
  root_cause: ""     # Filled by diagnosis
  artifacts: []      # Filled by diagnosis
  missing: []        # Filled by diagnosis

- truth: "The redundant 'vs {opponent}' page heading is removed now that the scoreboard shows both team names (back-link, date, tournament badge kept)"
  status: failed
  reason: "User reported: With the score including both names, there is no need to have the rival name top left of the page with the 'vs' prefix"
  severity: major
  test: 12
  root_cause: ""     # Filled by diagnosis
  artifacts: []      # Filled by diagnosis
  missing: []        # Filled by diagnosis
