---
phase: 51-cup-penalty-shootouts
verified: 2026-06-23T09:00:00Z
status: passed
human_uat_confirmed: 2026-06-23
score: 12/12 must-haves verified
overrides_applied: 0
note: All 5 human-verification items confirmed via /gsd-verify-work re-test (51-UAT.md, 5/5 pass) after gap-closure fixes (51-05/51-06). Security verified (51-SECURITY.md, threats_open 0).
human_verification:
  - test: "Open a tied cup knockout match, enter equal regulation scores, verify penalty inputs appear live on the score form"
    expected: "Pen For / Pen Against inputs reveal as soon as both goal inputs show the same integer; inputs are absent for league matches or non-tied scores"
    why_human: "Live DOM reveal conditioned on watch() values — cannot verify JSX conditional rendering via grep"
  - test: "On a tied cup match score form, enter equal penalty values and attempt Save"
    expected: "Save is not submitted; Zod refine shows 'Penalty scores must differ — a shootout always has a winner.' error message; both-or-neither error 'Enter both penalty scores or neither.' fires when only one field is filled"
    why_human: "Client-side form validation behavior — requires browser interaction"
  - test: "Save a completed tied cup match with valid penalties (e.g. 2-2, pens 4-3) and inspect the detail page score display"
    expected: "Score renders as '2 (4) – 2 (3)' with a Win badge; MatchTable row shows '2 (4) : 2 (3)'; player match history shows 'W 2 (4)–2 (3)'"
    why_human: "Parenthetical score rendering on three surfaces — requires live data and visual inspection"
  - test: "Open the cup bracket for a tournament; edit an external match score to a tie; verify HP/AP penalty inputs appear; enter equal penalties and attempt Save"
    expected: "Penalty inputs reveal live on tied score; Save is disabled and 'Pen scores must differ' warning appears when penalties are equal; valid unequal penalties save and bracket shows winner bolded with '2 (4) : 2 (3)'"
    why_human: "Bracket inline-edit UX and winner-highlight visual — requires browser interaction against real bracket data"
  - test: "Open the 'Add additional match to new round' form in the bracket; set tied scores; verify HP/AP inputs appear and equal-penalty guard fires"
    expected: "Same live-reveal and equal-penalty guard as the per-round Add form; Add button disabled when penalties equal"
    why_human: "New-round form UX — requires browser interaction"
---

# Phase 51: Cup Penalty Shootouts Verification Report

**Phase Goal:** Managers can record penalty shootout scores on tied cup knockout matches, and the winner is derived from the shootout result and shown throughout the app.
**Verified:** 2026-06-23
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | V12 migration adds penalty_for/penalty_against to matches and home_penalty/away_penalty to external_matches | VERIFIED | `V12__add_penalty_columns.sql` lines 1-7: two ALTER TABLE statements, correct column names, nullable with no DEFAULT |
| 2 | Saving equal penalty values on a tied match is rejected server-side with 400 | VERIFIED | `MatchService.updateScore` lines 99-102: `req.penaltyFor().equals(req.penaltyAgainst())` → 400; `MatchControllerIT.updateScore_equalPenalties_returns400` passes (22/22 green) |
| 3 | Penalties are only accepted when regulation is tied AND both values are present AND they differ (CR-01 fix) | VERIFIED | `MatchService.updateScore` lines 89-103: three-part guard (both-required, tied-regulation, must-differ); `TournamentService.validateExternalMatchPenalties` lines 352-368: identical three-part guard; ITs: `updateScore_penaltiesOnNonTiedRegulation_returns400`, `updateScore_halfFilledPenalties_returns400`, `createExternalMatch_penaltiesOnNonTiedRegulation_returns400` all pass |
| 4 | Stale penalty columns are cleared when a tied score is edited to non-tied (WR-03 fix) | VERIFIED | `MatchService.updateScore` lines 104-111: clear branch when `!goalsFor.equals(goalsAgainst)`; `TournamentService.updateExternalMatch` lines 324-330: same clear branch; `updateScore_stalePenaltiesCleared_whenRegulationBecomesNonTied` and `updateExternalMatch_stalePenaltiesCleared_whenRegulationBecomesNonTied` ITs pass |
| 5 | A tied COMPLETED match with penaltyFor > penaltyAgainst derives result 'W' | VERIFIED | `MatchService.deriveResult` lines 272-276: `getPenaltyFor() > getPenaltyAgainst()` returns "W"; `updateScore_penaltyShootout_tiedRegulation_derivesWin` IT passes with result=="W", penaltyFor==4 |
| 6 | A tied match with equal-or-unset penalties still derives result 'D' | VERIFIED | `MatchService.deriveResult` line 277: falls through to return "D" when penalties null or equal; tested implicitly via existing non-tied IT |
| 7 | PlayerViewService.computeResult is penalty-aware AND gated on COMPLETED status (WR-01 fix) | VERIFIED | `PlayerViewService.computeResult` lines 143-157: `if (match.getStatus() != MatchStatus.COMPLETED) return null;` at line 144; penalty branch at lines 152-154 mirrors MatchService logic |
| 8 | MatchResponse and player-view MatchEntry carry penaltyFor/penaltyAgainst | VERIFIED | `MatchDto.MatchResponse` lines 22-23: `Integer penaltyFor, Integer penaltyAgainst`; `PlayerViewDto.MatchEntry` lines 27-28: same fields; `toMatchResponse` at lines 291-293 passes both values; `getMatchHistory` at lines 126-127 passes both values |
| 9 | BracketMatchResponse carries homePenalty/awayPenalty for OUR_MATCH and EXTERNAL rows | VERIFIED | `TournamentDto.BracketMatchResponse` line 63: `Integer homePenalty, Integer awayPenalty`; OUR_MATCH mapping lines 238-239: `isHome ? m.getPenaltyFor() : m.getPenaltyAgainst()` and symmetric; EXTERNAL mapping line 250: `em.getHomePenalty(), em.getAwayPenalty()` |
| 10 | Frontend types carry penalty fields (Match, UpdateScoreDto, MatchEntry, BracketMatch, external request types) | VERIFIED | `types/match.ts` lines 31-32: `penaltyFor: number \| null`, `penaltyAgainst: number \| null` on Match; lines 81-82: optional on UpdateScoreDto; `api/playerView.ts` lines 74-75: `penaltyFor/penaltyAgainst` on MatchEntry; `types/tournament.ts` lines 74-75: `homePenalty/awayPenalty` on BracketMatch; lines 95-96 and 104-105: optional on both external request types |
| 11 | Bracket winner-highlight falls back to penalty tiebreak when regulation is tied | VERIFIED | `CupBracketSection.tsx` lines 56-64: `regTied`, `hasPenalties`, `homeWins` includes `(regTied && hasPenalties && match.homePenalty! > match.awayPenalty!)` |
| 12 | Viewer external-match write is rejected 403 | VERIFIED | `ViewerAuthorizationTest`: `viewerPostExternalMatch_returns403` and `viewerPutExternalMatch_returns403` — both pass (12/12 green) |

**Score:** 12/12 truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../db/migration/V12__add_penalty_columns.sql` | Penalty columns on matches + external_matches | VERIFIED | 7 lines: two ALTER TABLE statements, four nullable INTEGER columns |
| `backend/.../match/MatchService.java` | Penalty-aware deriveResult + updateScore validation | VERIFIED | `deriveResult` lines 267-278: penalty branch; `updateScore` lines 88-113: full three-part guard + stale-clear |
| `backend/.../playerview/PlayerViewService.java` | Penalty-aware computeResult | VERIFIED | Lines 143-157: status gate + penalty branch; `getMatchHistory` lines 126-127: passes penalty fields |
| `backend/.../tournament/TournamentService.java` | Penalty validation in external match create/update | VERIFIED | `validateExternalMatchPenalties` lines 352-368; called from both `createExternalMatch` and `updateExternalMatch`; stale-clear in both |
| `backend/.../tournament/TournamentDto.java` | Penalty fields on bracket + external-match DTOs | VERIFIED | `BracketMatchResponse` line 63; `CreateExternalMatchRequest` line 74; `UpdateExternalMatchRequest` line 81 |
| `frontend/src/features/match/MatchDetailPage.tsx` | Live-on-tie penalty inputs + penalty-aware score display | VERIFIED | `showPenalty` derivation lines 113-117; inputs lines 284-309; refines lines 37-47; score display lines 242-246 |
| `frontend/src/features/match/MatchTable.tsx` | Penalty notation in score column | VERIFIED | Lines 70-73: `penSuffix` appended when both non-null |
| `frontend/src/features/player-view/MatchHistoryTab.tsx` | Penalty notation in match history | VERIFIED | Lines 22-25: conditional penalty format |
| `frontend/src/features/tournament/CupBracketSection.tsx` | Penalty inputs in bracket inline edit + add forms + winner highlight | VERIFIED | Inline edit: lines 27-28, 47-51, 72-73, 85-91; AddExternalMatchForm: lines 137-178; new-round form: lines 191-196, 291-298; winner logic: lines 56-64 |
| `frontend/src/types/match.ts` | penaltyFor/penaltyAgainst on Match + UpdateScoreDto | VERIFIED | Lines 31-32, 81-82 |
| `frontend/src/types/tournament.ts` | Penalty fields on BracketMatch + external-match request types | VERIFIED | Lines 74-75, 95-96, 104-105 |
| `backend/.../match/MatchControllerIT.java` | Integration tests for penalty derivation + validation | VERIFIED | 6 new penalty test methods; 22/22 total pass |
| `backend/.../tournament/TournamentControllerIT.java` | Integration tests for external-match penalty validation | VERIFIED | 5 new penalty test methods; 12/12 total pass |
| `backend/.../auth/ViewerAuthorizationTest.java` | Viewer-403 authz test for external-match writes | VERIFIED | 2 new tests (`viewerPostExternalMatch_returns403`, `viewerPutExternalMatch_returns403`); 12/12 total pass |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `MatchService.updateScore` | `Match.penaltyFor / penaltyAgainst` | setter + three-part guard | VERIFIED | Lines 88-113: validates then sets penalty columns |
| `MatchService.deriveResult` | result letter W/L on penalty tiebreak | penalty branch when gf == ga | VERIFIED | Lines 272-276: `getPenaltyFor() > getPenaltyAgainst()` → "W" |
| `TournamentService.getBracket OUR_MATCH mapping` | `BracketMatchResponse homePenalty/awayPenalty` | isOurTeamHome conditional on penaltyFor/penaltyAgainst | VERIFIED | Lines 238-239: `isHome ? m.getPenaltyFor() : m.getPenaltyAgainst()` |
| `TournamentService.updateExternalMatch` | `ExternalMatch home_penalty/away_penalty` | setter from request | VERIFIED | Lines 324-329: conditional set with stale-clear |
| `MatchDetailPage score form` | `useUpdateScore mutation dto` | penaltyFor/penaltyAgainst passed on submit | VERIFIED | Lines 138-140: `penaltyFor: values.penaltyFor, penaltyAgainst: values.penaltyAgainst` |
| `CupBracketSection homeWins/awayWins` | homePenalty/awayPenalty when regulation tied | penalty tiebreak branch | VERIFIED | Lines 58-64: `regTied && hasPenalties && match.homePenalty! > match.awayPenalty!` |
| `AddExternalMatchForm / inline edit` | createExternalMatch / updateExternalMatch penalty fields | homePenalty/awayPenalty in request body | VERIFIED | Inline edit: lines 38-39; AddExternalMatchForm: lines 150-152; new-round: lines 215-216 |

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| CUP-01 | 51-01, 51-03 | Manager can record penalty-shootout score on tied cup knockout match; not offered for league/group-stage | SATISFIED | Server: three-part validation + `round != null` used as knockout signal; Client: `isCupKnockout = match?.round != null` gates showPenalty |
| CUP-02 | 51-01 | When regulation is tied, match winner derived from penalty score | SATISFIED | `MatchService.deriveResult` + `PlayerViewService.computeResult` both implement penalty tiebreak; IT proves W result |
| CUP-03 | 51-02, 51-04 | Cup bracket shows shootout result and advances/marks penalty winner | SATISFIED | `BracketMatchResponse` carries homePenalty/awayPenalty; `CupBracketSection` winner-highlight uses penalty tiebreak; penalty notation rendered in bracket score spans |
| CUP-04 | 51-01, 51-03, 51-04 | Match views and lists display penalty score alongside regulation score for shootout-decided matches | SATISFIED | MatchDetailPage lines 242-246; MatchTable lines 70-74; MatchHistoryTab lines 22-25; bracket score spans lines 95-97 |

---

### Anti-Patterns Found

No TBD/FIXME/XXX/HACK debt markers found in any phase-modified files. All `placeholder` matches were HTML input placeholder attributes, not stub indicators.

The unit test in `CupBracketSection.test.ts` tests a stale local helper that does not include the penalty tiebreak logic (it mirrors the pre-phase logic). This is a WARNING — the test passes but does not cover the penalty-aware `homeWins` / `awayWins` derivation added in this phase. It is not a blocker because the actual component logic is correct in the source, the test simply fails to cover the new branch.

| File | Issue | Severity | Impact |
|------|-------|----------|--------|
| `frontend/src/features/tournament/CupBracketSection.test.ts` | `getMatchStyling` helper in test mirrors pre-phase regulation-only logic; does not test `regTied && hasPenalties` penalty tiebreak path | WARNING | Test gap only — component code is correct; penalty winner path untested in unit suite |

---

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend lint | `npm run lint` | No errors | PASS |
| Frontend unit tests (35 tests, 9 suites) | `npm run test` | 35 passed | PASS |
| Frontend build / type-check | `npm run build` | Built in 1.89s, no type errors | PASS |
| MatchControllerIT (22 tests, incl. 6 penalty tests) | `mvn -B test -Dtest=MatchControllerIT` | 22 passed | PASS |
| TournamentControllerIT (12 tests, incl. 5 penalty tests) | `mvn -B test -Dtest=TournamentControllerIT` | 12 passed | PASS |
| ViewerAuthorizationTest (12 tests, incl. 2 external-match 403 tests) | `mvn -B test -Dtest=ViewerAuthorizationTest` | 12 passed | PASS |

---

### Human Verification Required

### 1. Penalty input live reveal on MatchDetailPage

**Test:** Open a tied cup knockout match detail page. Set both goal inputs to the same value (e.g. both to 2). Verify Pen For / Pen Against inputs appear. Then change one goal to a different value. Verify penalty inputs disappear. Also open a league match and confirm penalty inputs never appear regardless of score.
**Expected:** Inputs reveal when `match.round != null AND goalsFor === goalsAgainst (integers)`; hidden otherwise
**Why human:** JSX conditional rendering driven by `watch()` — cannot verify dynamic DOM state via grep

### 2. Client-side Zod validation for penalty scores

**Test:** On a tied cup match score form with penalty inputs visible, (a) fill only one penalty field and click Save; (b) fill both with equal values and click Save.
**Expected:** (a) Shows "Enter both penalty scores or neither." error on penaltyAgainst; (b) Shows "Penalty scores must differ — a shootout always has a winner." error on penaltyFor. Neither submits to the API.
**Why human:** Zod refine behavior and error rendering — requires live form interaction

### 3. Penalty score notation on three surfaces

**Test:** Record a valid penalty result on a completed tied cup match (e.g. 2-2, pens 4-3). Then check: (a) match detail score display; (b) match list table score column; (c) player match history tab (if the player was in the squad).
**Expected:** (a) "2 (4) – 2 (3)" with Win badge; (b) "2 (4) : 2 (3)"; (c) "W 2 (4)–2 (3)"
**Why human:** End-to-end rendering across three surfaces requires live data and visual verification

### 4. Bracket winner highlight and penalty notation

**Test:** In a CUP tournament bracket, edit an external match to a tied score (e.g. 1:1) and save valid penalties (e.g. 5:4). Verify winner highlight and score notation. Then try to save equal penalties (5:5) via the inline edit form.
**Expected:** Home team bolded when homePenalty > awayPenalty; score shows "1 (5) : 1 (4)"; equal penalties show "Pen scores must differ" warning and Save is disabled.
**Why human:** Bracket UI behavior — requires browser interaction with visual verification of bold/muted styles

### 5. New-round form penalty inputs in bracket

**Test:** Click "+ Add additional match" in the bracket to open the new-round form. Enter equal scores (e.g. H:2, A:2) and verify HP/AP inputs appear. Enter equal penalties (3:3) and verify Add is disabled with warning.
**Expected:** Penalty inputs reveal live on tied score; equal-penalty guard disables Add; valid penalties pass.
**Why human:** New-round form added by WR-05 fix (907118d) — live form interaction required

---

### Gaps Summary

No blockers. All 12 must-have truths are verified in the codebase. The five post-review fix commits (9d4a565, 24ea806, 0a0f4d1, 907118d, 1f5105a) are present and confirmed in the source:

- CR-01: Penalty tie precondition enforced server-side in both `MatchService.updateScore` and `TournamentService.validateExternalMatchPenalties` — both reject penalties on non-tied regulation with 400.
- WR-01: `PlayerViewService.computeResult` now gates on `COMPLETED` status (line 144).
- WR-03: Stale penalty columns cleared when regulation changes from tied to non-tied in both services.
- WR-04: Bracket penalty comparison uses `Number(x) === Number(y)` throughout `CupBracketSection.tsx`.
- WR-05: New-round form has HP/AP inputs with live-on-tie reveal and equal-penalty guard.
- WR-06: `MatchDetailPage` has both-or-neither Zod refine.

The deferred WR-02 (shared derivation helper) is documented in REVIEW-FIX.md as explicitly out-of-scope and does not block goal achievement.

One test coverage WARNING: `CupBracketSection.test.ts` tests only the regulation-only winner logic and does not exercise the new penalty tiebreak path (`regTied && hasPenalties && ...`). This is a test gap, not a functional defect.

---

_Verified: 2026-06-23_
_Verifier: Claude (gsd-verifier)_
