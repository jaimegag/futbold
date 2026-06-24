---
phase: 51-cup-penalty-shootouts
reviewed: 2026-06-23T00:00:00Z
depth: standard
files_reviewed: 18
files_reviewed_list:
  - backend/src/main/java/com/futbold/match/Match.java
  - backend/src/main/java/com/futbold/match/MatchDto.java
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewDto.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
  - backend/src/main/java/com/futbold/tournament/ExternalMatch.java
  - backend/src/main/java/com/futbold/tournament/TournamentDto.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/main/resources/db/migration/V12__add_penalty_columns.sql
  - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  - frontend/src/api/playerView.ts
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/player-view/MatchHistoryTab.tsx
  - frontend/src/features/tournament/CupBracketSection.tsx
  - frontend/src/types/match.ts
  - frontend/src/types/tournament.ts
findings:
  critical: 1
  warning: 6
  info: 3
  total: 10
status: issues_found
---

# Phase 51: Code Review Report

**Reviewed:** 2026-06-23
**Depth:** standard
**Files Reviewed:** 18
**Status:** issues_found

## Summary

Phase 51 adds penalty-shootout score entry to tied cup knockout matches, penalty-aware
winner derivation, and bracket/match-history display. The core happy paths are correct:
`MatchService.updateScore` rejects equal penalties, `deriveResult` correctly resolves a
tied regulation by penalties, write paths inherit the MANAGER-only blanket rules in
`SecurityConfig`, and the new IT cases cover W-on-penalties, equal-penalties-400, and
no-penalty-W.

However, the validation is **incomplete**: nothing prevents persisting penalty scores on a
match whose regulation result is NOT tied. That produces contradictory, persisted data that
the UI then renders as a spurious "3 (5) – 1 (4)" score and which leaks to the public player
view. There is also a behavioral divergence between the two winner-derivation copies
(`MatchService.deriveResult` gates on `COMPLETED`, `PlayerViewService.computeResult` does
not), several "tie un-set" stale-penalty paths in both backend and bracket UI, and one
string-comparison validation bug in the bracket forms.

## Critical Issues

### CR-01: Penalty scores accepted (and persisted) when regulation is NOT tied

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:84-97`
**Issue:** `updateScore` only rejects the case where both penalty values are present and
*equal*. It never enforces the actual invariant: penalties may only be set when regulation is
tied (`goalsFor == goalsAgainst`). A client can submit `goalsFor=3, goalsAgainst=1,
penaltyFor=5, penaltyAgainst=4` and it is saved verbatim. The frontend `showPenalty` gate
(MatchDetailPage:111-114) hides the inputs in that case, but the gate is client-side only —
the API has no such guard, and the bracket/external-match write paths (TournamentService
`createExternalMatch`/`updateExternalMatch`) perform **no penalty validation at all**.

Consequences:
- `deriveResult` ignores penalties when `gf != ga`, so the derived result silently
  contradicts the stored penalty columns.
- Display layers unconditionally render penalties when non-null: MatchDetailPage:240-243,
  MatchTable:70-73, MatchHistoryTab:22-26, and CupBracketSection:95-97 all show
  `3 (5) – 1 (4)` — nonsensical output that also reaches the public player view
  (`PlayerViewService.getMatchHistory` now returns `penaltyFor`/`penaltyAgainst`).
- This is a data-integrity defect: invalid state is writable and durable.

**Fix:** Enforce the tie precondition server-side in `updateScore`, and mirror it in
`TournamentService` for external matches:
```java
boolean hasPenalties = req.penaltyFor() != null || req.penaltyAgainst() != null;
if (hasPenalties) {
    if (req.penaltyFor() == null || req.penaltyAgainst() == null) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Both penalty scores are required for a shootout.");
    }
    if (!req.goalsFor().equals(req.goalsAgainst())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Penalty scores are only valid when regulation is tied.");
    }
    if (req.penaltyFor().equals(req.penaltyAgainst())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Penalty scores must differ — a shootout always has a winner.");
    }
}
```
For external matches, add the equivalent `homeScore == awayScore` + non-equal-penalty +
both-present checks in `TournamentService.createExternalMatch` and `updateExternalMatch`.

## Warnings

### WR-01: `computeResult` (player view) does not gate on match status — penalty result leaks for non-completed matches

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:142-155`
**Issue:** `MatchService.deriveResult` returns `null` unless `status == COMPLETED`
(MatchService:252), but `PlayerViewService.computeResult` has no status check. So in the
public player view a SCHEDULED match that happens to have scores entered will render a W/D/L
(and now a penalty-derived W/L), whereas the manager match detail/table show nothing. This
inconsistency predates the penalty work but is now amplified: a half-entered penalty score on
a not-yet-completed cup match leaks a result publicly.
**Fix:** Add the same guard at the top of `computeResult`:
```java
if (match.getStatus() != MatchStatus.COMPLETED) return null;
```
(Requires importing `com.futbold.match.MatchStatus`.) If the divergence is intentional,
document why; otherwise align the two derivations — ideally extract one shared helper so they
cannot drift (see WR-02).

### WR-02: Winner-derivation logic duplicated across two services — guaranteed to drift

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:251-262` and `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:142-155`
**Issue:** The penalty-aware W/D/L derivation is copy-pasted into two services and already
differs (the status gate in WR-01). A third copy of the "who won" logic exists in the bracket
UI (CupBracketSection:55-65). Divergent copies of a correctness-critical rule are a recurring
bug source.
**Fix:** Extract a single static helper (e.g. `MatchResult.derive(Integer gf, Integer ga,
Integer pf, Integer pa)`) and call it from both services. The frontend should derive bracket
winners from the backend-provided `result` where possible rather than re-implementing.

### WR-03: Stale penalty columns survive when a tied score is edited to a non-tied score

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:84-97`
**Issue:** If a match was saved tied with penalties (2-2, pens 4-3) and is later corrected to
3-2, `updateScore` writes the new goals but leaves `penaltyFor=4, penaltyAgainst=3` untouched
(the request carries them as null only if the client clears them, and the frontend simply
stops sending them — it does not send explicit nulls when `showPenalty` flips false). The row
now has a non-tied regulation plus leftover penalties, which the display layers render as
`3 (4) – 2 (3)`. Same class of problem as CR-01 but reachable even with a well-behaved client.
**Fix:** Whenever the persisted regulation is non-tied, null out both penalty columns inside
`updateScore` regardless of request payload:
```java
if (!req.goalsFor().equals(req.goalsAgainst())) {
    match.setPenaltyFor(null);
    match.setPenaltyAgainst(null);
} else {
    match.setPenaltyFor(req.penaltyFor());
    match.setPenaltyAgainst(req.penaltyAgainst());
}
```

### WR-04: Bracket penalty validation compares strings, not numbers — passes "3" vs "03", "10" vs "10 "

**File:** `frontend/src/features/tournament/CupBracketSection.tsx:72-73, 141-142`
**Issue:** `penTied`/`addPenTied`/`editTied`/`penTied` compare the raw input strings:
`editHomePenalty === editAwayPenalty`. This is string equality, so `"3"` vs `"03"` is treated
as *not* equal (validation skipped — backend then rejects with 400 after CR-01 is fixed, or
silently stores equal-by-value penalties today), and `"5"` vs `"5 "` likewise. Conversely the
score-tie check `homeScore === awayScore` at line 56 compares numbers (good) but lines 72/141
compare strings. The mutation converts via `Number(...)` (line 38-39), so the value sent can
be numerically equal while the client-side guard thought it differed.
**Fix:** Normalize to numbers before comparing:
```ts
const penTied = editHomePenalty !== '' && editAwayPenalty !== ''
  && Number(editHomePenalty) === Number(editAwayPenalty);
```
Apply the same to `addPenTied`. (`editTied`/`addTied` on lines 72/141 use score strings too
and have the same latent issue.)

### WR-05: Bracket "add to new round" form has no penalty inputs but can create tied matches

**File:** `frontend/src/features/tournament/CupBracketSection.tsx:203-212, 280-284`
**Issue:** The top-level "Add additional match to new round" form (`addNewRoundMutation`)
collects only `newHomeScore`/`newAwayScore` and never sends `homePenalty`/`awayPenalty`. A
manager can therefore create a tied external knockout match (e.g. FINAL 1-1) with no way to
record the shootout winner, and the bracket then renders `1 : 1` with no winner highlighted —
inconsistent with the per-round `AddExternalMatchForm` which does support penalties. For a
FINAL/SEMI/etc. a draw is not a valid terminal state.
**Fix:** Either add the conditional penalty inputs to this form (mirroring
`AddExternalMatchForm` lines 171-177), or remove this redundant second form and route all
adds through `AddExternalMatchForm`.

### WR-06: `showPenalty` reveal can mark a match tied while inputs are blank, blocking save with a confusing error

**File:** `frontend/src/features/match/MatchDetailPage.tsx:111-114, 35-45`
**Issue:** `showPenalty` becomes true as soon as `goalsFor === goalsAgainst` (e.g. both 0 on a
fresh form, or both 2). The penalty inputs appear but are `undefined`. The zod refine
(lines 37-45) only fails when both are non-null and equal, so a submit with one penalty
filled and the other blank passes client validation and posts a half-filled shootout
(`penaltyFor=3, penaltyAgainst=undefined`). After CR-01's fix this becomes a 400; today it
persists `penaltyAgainst=null`. There is no "both required when shootout" rule on the client.
**Fix:** Add a refine requiring both-or-neither when regulation is tied:
```ts
.refine(d => (d.penaltyFor == null) === (d.penaltyAgainst == null),
  { message: 'Enter both penalty scores or neither.', path: ['penaltyAgainst'] })
```
and gate the Save button or clear penalties when `showPenalty` is false before submit.

## Info

### IN-01: `V12` migration adds nullable penalty columns with no CHECK constraint

**File:** `backend/src/main/resources/db/migration/V12__add_penalty_columns.sql:1-7`
**Issue:** The columns are plain nullable INTEGERs with no DB-level guard (e.g. a `CHECK
(penalty_for IS NULL OR penalty_for >= 0)` or a constraint tying penalties to a tied score).
Given the application-layer gaps in CR-01/WR-03, a DB-level CHECK would be a useful
defense-in-depth backstop against negative or contradictory penalty values entered via
import/SQL paths that bypass the service.
**Fix:** Consider `ADD CONSTRAINT chk_penalty_for_nonneg CHECK (penalty_for IS NULL OR
penalty_for >= 0)` (and the `against`/external equivalents). Note: a full "tie implies
penalties" CHECK is harder because it spans goals+penalties; at minimum add non-negative
checks.

### IN-02: Equal-penalty error message duplicated as a magic string in 2+ places

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:92` and `frontend/src/features/match/MatchDetailPage.tsx:44`
**Issue:** The literal "Penalty scores must differ — a shootout always has a winner." is
hardcoded in both the backend service and the frontend zod schema (and a shorter variant in
CupBracketSection:91 "Pen scores must differ"). Not a bug, but three copies of the same rule
text drift over time.
**Fix:** Acceptable to leave; if touched again, centralize the frontend copy in a shared
constant.

### IN-03: Penalty data exposed on public player-view match history

**File:** `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java:28-29` and `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:124-127`
**Issue:** `MatchEntry` now carries `penaltyFor`/`penaltyAgainst`, surfaced through the
token-authenticated public `/api/player/{token}/matches`. This is presumably intended (the
player card should show the shootout score), but combined with WR-01 (no status gate) it means
penalties on non-completed matches leak publicly. Flagging for product confirmation that
penalty exposure on the public view is desired. No fix required if intended; resolving WR-01
removes the not-completed leak.

---

_Reviewed: 2026-06-23_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
