---
phase: 51-cup-penalty-shootouts
fixed_at: 2026-06-23T08:50:00Z
review_path: .planning/phases/51-cup-penalty-shootouts/51-REVIEW.md
iteration: 1
findings_in_scope: 7
fixed: 6
skipped: 1
status: partial
---

# Phase 51: Code Review Fix Report

**Fixed at:** 2026-06-23
**Source review:** `.planning/phases/51-cup-penalty-shootouts/51-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 7 (CR-01, WR-01 through WR-06)
- Fixed: 6
- Skipped: 1 (WR-02 — deferred by explicit scope instruction)

## Fixed Issues

### CR-01 + WR-03: Penalty tie precondition in MatchService (and stale-penalty clear)

**Files modified:** `backend/src/main/java/com/futbold/match/MatchService.java`, `backend/src/test/java/com/futbold/match/MatchControllerIT.java`
**Commit:** `83ef511`
**Applied fix:** Replaced the single equal-penalty check in `updateScore` with a full three-part guard: (1) if any penalty value is present, require both; (2) require regulation to be tied (`goalsFor == goalsAgainst`); (3) require penalty scores to differ. After validation, the branch that writes penalty columns now also clears them when regulation is non-tied (WR-03 combined here), so stale `penaltyFor`/`penaltyAgainst` columns are nulled out regardless of request payload when regulation becomes non-tied. Added three IT cases: penalties on non-tied regulation → 400, half-filled shootout → 400, stale-penalty clear when tied score is edited to non-tied.

### WR-01: Status gate in PlayerViewService.computeResult

**Files modified:** `backend/src/main/java/com/futbold/playerview/PlayerViewService.java`
**Commit:** `f2631cf`
**Applied fix:** Added `if (match.getStatus() != MatchStatus.COMPLETED) return null;` at the top of `computeResult`, mirroring the existing guard in `MatchService.deriveResult`. Added the required `import com.futbold.match.MatchStatus;` import.

### CR-01 + WR-03: Penalty tie precondition in TournamentService (external matches)

**Files modified:** `backend/src/main/java/com/futbold/tournament/TournamentService.java`, `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java`
**Commit:** `eca3880`
**Applied fix:** Extracted a private `validateExternalMatchPenalties` helper with the same three-part check (both-required, tied-regulation, must-differ). Called it from both `createExternalMatch` and `updateExternalMatch`. Both methods also now clear stale penalty columns when regulation is non-tied (WR-03 equivalent). Added 5 IT cases in `TournamentControllerIT` covering all validation paths and the stale-penalty clear scenario.

### WR-04: Bracket penalty validation uses numeric comparison

**Files modified:** `frontend/src/features/tournament/CupBracketSection.tsx`
**Commit:** `e7998d7` (combined with WR-05)
**Applied fix:** Changed `editTied`, `penTied`, `addTied`, and `addPenTied` from raw string equality (`===`) to `Number(x) === Number(y)`. This prevents "3" vs "03" or "5" vs "5 " from bypassing the equal-score/equal-penalty guard.

### WR-05: Penalty inputs added to "add to new round" form

**Files modified:** `frontend/src/features/tournament/CupBracketSection.tsx`
**Commit:** `e7998d7` (combined with WR-04)
**Applied fix:** Added `newHomePenalty`/`newAwayPenalty` state variables, a `newRoundTied` boolean (numeric comparison), and a `newRoundPenTied` guard to `CupBracketSection`. The "add additional match to new round" form now conditionally renders HP/AP inputs when scores are tied, shows a "Pen scores must differ" warning when equal, disables the Add button when `newRoundPenTied`, and passes penalty values in the `addNewRoundMutation` payload. Mirrors the behavior of `AddExternalMatchForm`.

### WR-06: Both-or-neither refine for penalty inputs in MatchDetailPage

**Files modified:** `frontend/src/features/match/MatchDetailPage.tsx`
**Commit:** `8976e7b`
**Applied fix:** Added a Zod `refine` before the existing equal-penalty check that requires `(penaltyFor == null) === (penaltyAgainst == null)`, with message "Enter both penalty scores or neither." targeting `penaltyAgainst`. Added a `penaltyAgainst` error display below the form alongside the existing `penaltyFor` error. This blocks a half-filled shootout at the client before it can reach the server (which now also rejects it with 400 after the CR-01 fix).

## Skipped Issues

### WR-02: Winner-derivation logic duplicated across services

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:251-262` and `backend/src/main/java/com/futbold/playerview/PlayerViewService.java:142-155`
**Reason:** Deferred by explicit scope instruction in the fix brief — "Do not refactor the duplicated derivation logic (WR-02) into a shared helper unless a fix requires touching it — that is a larger change; note it as deferred if so."
**Original issue:** W/D/L derivation is copy-pasted between two services and already differs (the WR-01 status gate gap, now fixed). A third copy exists in CupBracketSection. Extraction of a shared static helper (`MatchResult.derive(...)`) would prevent future drift.

---

_Fixed: 2026-06-23_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
