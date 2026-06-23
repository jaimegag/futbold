---
status: complete
phase: 51-cup-penalty-shootouts
source: [51-VERIFICATION.md, 51-01-SUMMARY.md, 51-02-SUMMARY.md, 51-03-SUMMARY.md, 51-04-SUMMARY.md]
started: 2026-06-23
updated: 2026-06-23
---

## Current Test

[testing complete]

## Tests

### 1. Penalty input live reveal (score form)
expected: On a cup knockout match, the Pen For / Pen Against inputs reveal as soon as both goal inputs show the same integer; inputs are absent for league matches or non-tied scores.
result: pass
note: Reveal works. User found a side issue — after saving, the tournament/bracket page did not update until a manual browser refresh (logged as gap below).

### 2. Client-side penalty validation (score form)
expected: Filling only one penalty field blocks save and shows "Enter both penalty scores or neither."; equal penalties block save and show "Penalty scores must differ — a shootout always has a winner." Neither submits to the API.
result: issue
reported: "Equal-penalty message works, but an EMPTY penalty field shows 'Invalid input: expected number, received NaN' instead of the friendly message. Also, once penalties are saved you cannot revert them — setting both to 0 is rejected (equal), and the NaN error blocks clearing the fields; changing the regulation score appeared not to update the recorded penalties."
severity: major

### 3. Penalty notation across three surfaces
expected: A shootout-decided match renders "2 (4) – 2 (3)" with a Win badge on the detail page; the MatchTable row shows "2 (4) : 2 (3)"; player match history shows "W 2 (4)–2 (3)".
result: issue
reported: "Detail page and history look right, but the match list table shows '1 : 1 (3) : (2)' — penalty numbers grouped at the end instead of intertwined per team."
severity: minor

### 4. Bracket inline edit — winner highlight + notation
expected: Penalty inputs reveal live on a tied bracket score; Save is disabled with a "Pen scores must differ" warning when penalties are equal; valid unequal penalties save and the bracket bolds the penalty winner (home bold when homePenalty > awayPenalty) and shows "1 (5) : 1 (4)".
result: issue
reported: "(external matches) Revealed penalty inputs show chopped/unreadable grey placeholder text. When only one penalty field is filled, the Save button isn't disabled — it's clickable with no effect and no color change (confusing). Also can still save a tie with no penalty info added."
severity: major

### 5. Bracket "add to new round" form — penalty inputs
expected: The "+ Add additional match to new round" form has the same live-on-tie reveal and equal-penalty guard; the Add button is disabled when penalties are equal; valid unequal penalties pass.
result: pass
note: Reveal + equal-penalty guard work when numbers are typed. The empty/half-filled and placeholder issues from Test 4 also affect this form — already covered by the Test 4 gaps (fix applies to all three bracket forms).

## Summary

total: 5
passed: 2
issues: 3
pending: 0
skipped: 0

## Gaps

- truth: "Saving a penalty/regulation score on the match detail page updates the tournament cup-bracket view without a manual browser refresh"
  status: failed
  reason: "User reported during Test 1: after saving, the tournament page did not reflect the change until a browser refresh."
  severity: minor
  test: 1
  artifacts:
    - frontend/src/features/match/useMatchMutations.ts (useUpdateScore onSuccess invalidates MATCHES_KEY + ['match', id] only)
    - frontend/src/features/tournament/CupBracketSection.tsx (bracket useQuery key is ['bracket', tournamentId])
  missing:
    - "useUpdateScore must also invalidate ['bracket', tournamentId] on success (mirror useUpdateMatch lines 30-36); pass tournamentId from MatchDetailPage (match.tournamentId) into the mutation."

- truth: "An empty penalty field shows the friendly both-or-neither validation message, not a raw type error"
  status: failed
  reason: "User reported during Test 2: an empty penalty field shows 'Invalid input: expected number, received NaN'."
  severity: minor
  test: 2
  artifacts:
    - frontend/src/features/match/MatchDetailPage.tsx (scoreSchema lines 35-36 use z.number().int().min(0).optional() with valueAsNumber; empty input => NaN, which is typeof number so it bypasses .optional() and z.number() rejects it as NaN)
  missing:
    - "Map empty penalty inputs to undefined before validation (NaN-strip preprocess on penaltyFor/penaltyAgainst), so .optional() + the both-or-neither refine handle empties gracefully. Keep z.number()+valueAsNumber per CLAUDE.md (do not switch to z.coerce)."

- truth: "A saved penalty shootout can be reverted/cleared from the match detail page"
  status: failed
  reason: "User reported during Test 2: once penalties are saved they can't be removed — 0-0 is rejected as equal, the NaN error blocks clearing both fields, and changing the regulation score appeared not to update the recorded penalties."
  severity: major
  test: 2
  artifacts:
    - backend/src/main/java/com/futbold/match/MatchService.java (updateScore lines 104-111 DO clear penalties when regulation is non-tied and when both fields are null — backend logic is correct)
    - frontend/src/features/match/MatchDetailPage.tsx (the NaN-on-empty bug prevents submitting cleared fields; when score becomes non-tied, hidden penalty fields may still hold values/NaN)
  missing:
    - "After the NaN-strip fix, clearing both penalty fields must submit null/null so the backend nulls the columns; when the score is edited to non-tied, the form must submit cleared penalties (or rely on backend clearing) AND the view must refresh (see bracket cache-invalidation gap). Verify the revert path end-to-end."

- truth: "The match list table shows penalty scores intertwined per team, e.g. '1 (3) : 1 (2)'"
  status: failed
  reason: "User reported during Test 3: the table renders '1 : 1 (3) : (2)' — penalties grouped at the end instead of in parens after each team's regulation score."
  severity: minor
  test: 3
  artifacts:
    - frontend/src/features/match/MatchTable.tsx (lines 69-74 build regScore '${goalsFor} : ${goalsAgainst}' then append penSuffix ' (${penaltyFor}) : (${penaltyAgainst})')
  missing:
    - "Render as '${goalsFor}${penaltyFor!=null?` (${penaltyFor})`:''} : ${goalsAgainst}${penaltyAgainst!=null?` (${penaltyAgainst})`:''}' to match the UI-SPEC D-06 intertwined notation used on the detail page."

- truth: "Bracket penalty inputs show readable, non-clipped placeholder text"
  status: failed
  reason: "User reported during Test 4: revealed penalty inputs show chopped/unreadable grey placeholder text."
  severity: cosmetic
  test: 4
  artifacts:
    - frontend/src/features/tournament/CupBracketSection.tsx (inline-edit inputs lines 87-88 and the add forms use placeholder 'HP'/'AP' on w-14 text-xs inputs — too narrow, text clips)
  missing:
    - "Widen the penalty inputs or use placeholders that fit at w-14/text-xs (or a small label) so 'HP'/'AP' are not clipped. Apply to inline edit, per-round add, and new-round add forms."

- truth: "In the bracket forms, Save/Add is visibly disabled when penalty entry is invalid (only one field filled), not silently clickable"
  status: failed
  reason: "User reported during Test 4: with only one penalty field filled, Save is not disabled — it's clickable, fires a request the backend rejects (400 'both required'), and nothing visibly changes."
  severity: major
  test: 4
  artifacts:
    - frontend/src/features/tournament/CupBracketSection.tsx (Save button line 108 disabled only on penTied; penTied requires BOTH fields filled+equal, so a half-filled pair leaves Save enabled; no backend error is surfaced)
  missing:
    - "Add a half-filled guard (one penalty field filled but not the other) to all three bracket forms; disable Save/Add and show a 'Enter both penalty scores or neither.' message, mirroring the MatchDetailPage both-or-neither refine. Optionally surface the backend 400 message on failure."

- truth: "Saving a tied bracket knockout match with no penalties is handled clearly (winner cannot be advanced)"
  status: failed
  reason: "User flagged during Test 4: a tied bracket match can be saved with no penalty info, leaving no winner. NOTE: this matches locked decision D-04 (tied + unset penalties stays a draw) — it is by design, captured here as a UX enhancement, not a spec violation."
  severity: minor
  test: 4
  artifacts:
    - .planning/phases/51-cup-penalty-shootouts/51-CONTEXT.md (D-04: equal or unset penalties on a tied match => no winner, still a draw)
  missing:
    - "OPTIONAL enhancement (confirm intent before building): on a tied knockout bracket match saved without penalties, show a non-blocking hint that no winner will advance. Do not block the save — D-04 permits it."
