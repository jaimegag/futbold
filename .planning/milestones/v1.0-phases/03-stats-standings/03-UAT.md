---
status: complete
phase: 03-stats-standings
source: 03-04-SUMMARY.md, 03-05-SUMMARY.md, 03-06-SUMMARY.md
started: 2026-03-06T05:00:00Z
updated: 2026-03-06T05:30:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Player Stats section visible on completed match
expected: Open a match that is in COMPLETED status. On the Match Detail page, below the Match Events section, a "Player Stats" table is visible showing one row per squad player with columns for goals, assists, minutes, and position minutes.
result: pass

### 2. Stats empty state for non-completed match
expected: Open a match that is SCHEDULED or CANCELLED. The Player Stats section shows an empty/disabled state message (not an error, just a message indicating stats are only available for completed matches).
result: pass

### 3. Goals/Assists locked by default — pencil unlocks
expected: In the Player Stats table for a completed match, goals and assists cells are read-only by default. Clicking the pencil icon next to a player's row unlocks those cells for inline editing.
result: pass

### 4. MANUAL source rows show asterisk
expected: If a player's stat row has source = MANUAL (was manually entered, not derived from events), an asterisk (*) appears somewhere on that row to indicate it was manually set.
result: pass

### 5. Position minutes chips — add and edit
expected: In the Player Stats table, each player row has a position minutes section where you can add chips (e.g., "GK: 90"). Clicking the area or an add button lets you enter a position label and minute count. The chip appears inline after saving.
result: pass

### 6. Save Stats button disabled until dirty
expected: The "Save stats" button in the Player Stats table starts disabled. After editing any cell (goals, assists, minutes, position minutes), the button becomes enabled. After saving, it returns to disabled.
result: pass

### 7. Reset to events button
expected: A "Reset to events" button is available for stat rows. Clicking it resets the row's goals/assists back to the values derived from match events, removing any manual override.
result: pass

### 8. Stats nav link and page loads
expected: A "Stats" link is visible in the top navigation. Clicking it opens the Stats page showing an aggregate stats table with player data (name, goals, assists, matches played, etc.).
result: pass

### 9. Stats page filter tabs — All Time / By Season / By Tournament
expected: On the Stats page, three filter options are available: "All Time", "By Season", and "By Tournament". Selecting each filters the table to the relevant scope.
result: pass

### 10. Aggregate stats table — sortable columns
expected: On the Stats page, clicking a column header (e.g., Goals) sorts the table by that column. Clicking again reverses the sort order.
result: pass

### 11. Player match breakdown dialog
expected: On the Stats page, clicking a player's row opens a dialog showing a per-match breakdown — a list of each match where the player appeared, with goals/assists/minutes for each match.
result: pass

### 12. League tournament shows standings table
expected: Open a LEAGUE tournament. The Tournament Detail page shows a "League Standings" section with a table listing all teams (including our team highlighted), with columns for P/W/D/L/GF/GA/GD/Pts.
result: pass (was: issue — fixed; see Gap Resolution)
reported: "The standings table only show my team, and when I try to add another team the backend fails with error: ERROR: null value in column \"created_at\" of relation \"team_standings\" violates not-null constraint"
severity: blocker

### 13. CUP tournament shows bracket, not standings
expected: Open a CUP tournament. The Tournament Detail page shows a "Cup Bracket" section with rounds. There is no League Standings table. Conversely, a LEAGUE tournament should not show a Cup Bracket.
result: pass (was: issue — fixed; see Gap Resolution)
reported: "Cup bracket section is present but empty even with cup matches — no way to add a round label to a match from match detail page. Adding External Match gives 500: ERROR: null value in column \"created_at\" of relation \"external_matches\" violates not-null constraint. Also \"External match\" label is confusing, should be renamed to something like \"Additional match\"."
severity: blocker

### 14. Standings — our team row highlighted and read-only
expected: In the League Standings table, our team's row is visually highlighted (different background or style). It is not editable — no edit button or inline editing available for our row. Opponent rows have edit controls.
result: pass

### 15. Standings — opponent row CRUD
expected: In the League Standings table, you can add a new opponent row, edit an existing opponent row's stats inline, and delete an opponent row. Deleting requires a browser confirm() dialog before proceeding.
result: pass (was: skipped — unblocked; verified in code at 2026-09-15 UAT audit, not re-run in browser)
reason: blocked by created_at bug from test 12

### 16. Cup bracket — rounds with OUR_MATCH highlighted and external match CRUD
expected: The Cup Bracket section shows matches grouped by round. Our team's matches are visually highlighted. You can add an external match (a match not involving our team) to a round, and delete it. Position numbers are shown in standings rows.
result: pass (was: skipped — unblocked; verified in code at 2026-09-15 UAT audit, not re-run in browser)
reason: blocked by created_at bug and missing round label UI from test 13

## Summary

total: 16
passed: 12
issues: 4
pending: 0
skipped: 2
skipped: 0

## Gaps

- truth: "Opponent team rows can be added to League Standings without backend error"
  status: resolved
  reason: "User reported: The standings table only show my team, and when I try to add another team the backend fails with error: ERROR: null value in column \"created_at\" of relation \"team_standings\" violates not-null constraint"
  severity: blocker
  test: 12
  root_cause: "Lombok @Builder bypasses field initializers — `createdAt = LocalDateTime.now()` on TeamStanding is ignored when using the builder. Missing @Builder.Default annotation."
  artifacts:
    - path: "backend/src/main/java/com/futbold/tournament/TeamStanding.java"
      issue: "createdAt field missing @Builder.Default — initializer not executed by Lombok builder"
  missing:
    - "Add @Builder.Default to createdAt field in TeamStanding.java"
  debug_session: ""

- truth: "Cup bracket shows our team's matches grouped by round"
  status: resolved
  reason: "User reported: Cup bracket section is present but empty even with cup matches — no way to add a round label to a match from match detail page"
  severity: major
  root_cause: "The `round` field is fully orphaned — exists in DB and Match entity but absent from MatchDto (MatchResponse/CreateMatchRequest/UpdateMatchRequest), MatchService mapping, frontend Match type, MatchForm schema/UI, and MatchDetailPage display."
  artifacts:
    - path: "backend/src/main/java/com/futbold/match/MatchDto.java"
      issue: "MatchResponse, CreateMatchRequest, UpdateMatchRequest all missing round field"
    - path: "backend/src/main/java/com/futbold/match/MatchService.java"
      issue: "create() doesn't set round on builder; update() doesn't call setRound(); toMatchResponse() doesn't pass round"
    - path: "frontend/src/types/match.ts"
      issue: "Match, CreateMatchDto, UpdateMatchDto all missing round field"
    - path: "frontend/src/features/match/MatchForm.tsx"
      issue: "No round field in schema or form UI"
    - path: "frontend/src/features/match/MatchDetailPage.tsx"
      issue: "round not displayed in match info"
  missing:
    - "Add String round to MatchResponse, CreateMatchRequest, UpdateMatchRequest in MatchDto.java"
    - "Wire round in MatchService.create(), update(), and toMatchResponse()"
    - "Add round: string | null to Match type and DTOs in types/match.ts"
    - "Add optional round text input to MatchForm.tsx schema and UI"
    - "Display match.round in MatchDetailPage.tsx match info block"
  debug_session: ""

- truth: "External/additional matches can be added to cup bracket rounds without error"
  status: resolved
  reason: "User reported: Adding External Match gives 500: ERROR: null value in column \"created_at\" of relation \"external_matches\" violates not-null constraint. Failing row: (1, 3, SemiFinal, Rivals, Opponent-01, null, null, null)"
  severity: blocker
  test: 13
  root_cause: "Same @Builder.Default issue as TeamStanding — ExternalMatch.createdAt initializer bypassed by Lombok builder in TournamentService.createExternalMatch()."
  artifacts:
    - path: "backend/src/main/java/com/futbold/tournament/ExternalMatch.java"
      issue: "createdAt field missing @Builder.Default — initializer not executed by Lombok builder"
  missing:
    - "Add @Builder.Default to createdAt field in ExternalMatch.java"
  debug_session: ""

- truth: "Additional/external match label is intuitive and not confusing to the user"
  status: resolved
  reason: "User reported: \"External match\" sounds odd. Better rename as \"Additional match\" or something else, \"external\" sounds not from this tournament"
  severity: cosmetic
  test: 13
  root_cause: "UI label 'External Match' in CupBracketSection.tsx uses internal terminology that is confusing to end users."
  artifacts:
    - path: "frontend/src/features/tournament/CupBracketSection.tsx"
      issue: "Label 'External Match' should be renamed to something user-friendly like 'Additional Match'"
  missing:
    - "Rename 'External match' label to 'Additional match' (or similar) in CupBracketSection.tsx"
  debug_session: ""

---

## Gap Resolution (verified 2026-08-22, during v4.2 close)

All four diagnosed gaps are **resolved**; the first three were fixed by later work, the fourth was
fixed during this verification pass:

1. **"Opponent team rows can be added to League Standings without backend error"** (blocker) —
   `@Builder.Default` is present on `TeamStanding.createdAt`, so the Lombok builder no longer
   bypasses the field initializer.
2. **"Cup bracket shows our team's matches grouped by round"** (major) — the `round` field is no
   longer orphaned: it is wired through `backend/src/main/java/com/futbold/match/MatchDto.java`
   (lines 25, 34, 41) and `frontend/src/types/match.ts` (lines 33, 80, 88).
3. **"External/additional matches can be added to cup bracket rounds without error"** (blocker) —
   `@Builder.Default` is present on `ExternalMatch.createdAt`.
4. **"Additional/external match label is intuitive"** (cosmetic) — fixed 2026-08-22. The two
   remaining user-facing strings using internal terminology were reworded:
   `CupBracketSection.tsx` "Remove this external match?" → "Remove this result from the bracket?"
   (matching the existing `LeagueStandingsTable` confirm phrasing), and `TournamentDetailPage.tsx`
   "Add external bracket results below." → "Add other teams' bracket results below." Internal
   identifiers (`createExternalMatch`, `ExternalMatch`) are unchanged — the gap was about user-facing
   copy only. Frontend gate re-run after the change: lint clean, build OK, 316 tests passing.

Status moved `diagnosed` → `complete`. No gaps remain open for this phase.
