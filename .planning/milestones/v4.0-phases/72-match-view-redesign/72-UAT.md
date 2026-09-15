---
status: complete
phase: 72-match-view-redesign
source: [72-01-SUMMARY.md, 72-02-SUMMARY.md]
started: 2026-07-24T23:31:07Z
updated: 2026-07-25T00:14:00Z
---

## Current Test

[testing complete — 8/8 core passed, 4/4 fixes re-verified]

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
result: pass (was: issue — fixed; see Gaps)
reported: "Long team names are trimed with ... suffix. I don't want that. I want complete names, if we need two rows so be it"
severity: minor
resolution: "Fixed — removed the `truncate` class from both name spans (added `break-words`); long names now wrap to full. Committed."
reverified: pass

### 10. Badge–Score Spacing Too Large (cosmetic)
expected: The vertical gap between the centered score and the W/L/D badge below it is tight/compact.
result: pass (was: issue — fixed; see Gaps)
reported: "the space between the badge and the score is too big, can we compact that?"
severity: cosmetic
resolution: "Fixed — grid changed to column-only gap (gap-x-3 sm:gap-x-6, no row gap) and badge margin trimmed to mt-1.5; badge now sits tight under the score. Committed."
reverified: pass

### 11. Team Names Aligned Toward the Score (matches sketch)
expected: Each team name is aligned INWARD toward the centered score — the left name is right-aligned (hugging the score) and the right name is left-aligned — as in the approved sketch, rather than pushed to the outer edges of the card.
result: pass (was: issue — fixed; see Gaps)
reported: "team names should be aligned towards the score"
severity: cosmetic
resolution: "Fixed — left name now `text-right`, right name now `text-left`; both align inward toward the centered score (matches the approved sketch). Committed."
reverified: pass

### 12. Remove Redundant "vs {opponent}" Page Heading
expected: Now that the scoreboard shows both team names, the old "vs {opponent}" page title at the top-left is redundant and should be removed (keep the back-link, match date, and tournament badge).
result: pass (was: issue — fixed; see Gaps)
reported: "With the score including both names, there is no need to have the rival name top left of the page with the 'vs' prefix"
severity: major
resolution: "Fixed — removed the `<h1>vs {opponent}</h1>` from MatchDetailPage.tsx; back-link, date, status pill, and tournament badge retained. Committed."
reverified: pass

## Summary

total: 12
passed: 8
issues: 4 (all resolved)
pending: 0
skipped: 0
blocked: 0

## Gaps

- truth: "Long team names in the scoreboard display in full (wrapping to a second line if needed), not truncated with an ellipsis"
  status: resolved
  reason: "User reported: Long team names are trimed with ... suffix. I don't want that. I want complete names, if we need two rows so be it"
  severity: minor
  test: 9
  root_cause: "The team-name <span>s in MatchScoreboard.tsx carry the Tailwind `truncate` utility (overflow:hidden + text-overflow:ellipsis + white-space:nowrap), which clips long names to one line with an ellipsis."
  artifacts:
    - path: "frontend/src/features/match/MatchScoreboard.tsx"
      issue: "left-name span (~L73-79) and right-name span (~L85-91) both use `truncate`"
  missing:
    - "Remove `truncate` from both name spans so names wrap to multiple lines (keep the `title` attr for hover); score stays centered via the grid."

- truth: "The vertical gap between the centered score and the W/L/D badge is tight/compact"
  status: resolved
  reason: "User reported: the space between the badge and the score is too big, can we compact that?"
  severity: cosmetic
  test: 10
  root_cause: "The scoreboard grid uses a uniform `gap-3 sm:gap-6`, which also applies as the ROW gap between the score row and the implicit badge row (col-start-2). Combined with the badge's own `mt-2`, the badge sits ~24px + 8px below the score."
  artifacts:
    - path: "frontend/src/features/match/MatchScoreboard.tsx"
      issue: "grid at ~L72 uses uniform gap; badge wrapper at ~L94 adds mt-2"
  missing:
    - "Split the grid gaps to column-only (e.g. `gap-x-3 sm:gap-x-6` with a small/zero `gap-y`) and/or reduce the badge wrapper's top margin so the badge sits tight under the score."

- truth: "Each scoreboard team name is aligned inward toward the centered score (left name right-aligned, right name left-aligned), matching the approved sketch"
  status: resolved
  reason: "User reported: team names should be aligned towards the score"
  severity: cosmetic
  test: 11
  root_cause: "The left-name span has no horizontal alignment (defaults to left-align → hugs the card's left edge) and the right-name span uses `text-right` (hugs the right edge). This pushes names to the OUTER edges — the inverse of the approved sketch (.team.left{text-align:right}/.team.right{text-align:left})."
  artifacts:
    - path: "frontend/src/features/match/MatchScoreboard.tsx"
      issue: "left-name span lacks text-right; right-name span uses text-right"
  missing:
    - "Set the left-name span to `text-right` and the right-name span to `text-left` so both names align inward toward the centered score."

- truth: "The redundant 'vs {opponent}' page heading is removed now that the scoreboard shows both team names (back-link, date, tournament badge kept)"
  status: resolved
  reason: "User reported: With the score including both names, there is no need to have the rival name top left of the page with the 'vs' prefix"
  severity: major
  test: 12
  root_cause: "MatchDetailPage.tsx:203 still renders the pre-redesign `<h1>vs {match.opponent}</h1>`. The new MatchScoreboard already shows both team names, so this heading is now redundant."
  artifacts:
    - path: "frontend/src/features/match/MatchDetailPage.tsx"
      issue: "line 203: `<h1 className=\"text-2xl font-bold\">vs {match.opponent}</h1>`"
  missing:
    - "Remove the `vs {opponent}` <h1> (keep the back-link, the match date, the status pill, and the tournament badge). Verify the surrounding flex layout still looks right without the heading."
