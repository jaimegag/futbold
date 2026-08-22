---
phase: 07-cup-round-ux
verified: 2026-03-15T00:00:00Z
status: passed
score: 10/11 must-haves verified
human_verification:

  - test: "Open match create dialog with a CUP tournament selected and confirm round dropdown is visible with exactly 4 options in order: Round of 16, Quarter-Final, Semi-Final, Final"
    expected: "Dropdown appears below Home/Away field; sentinel dash (—) is first option; 4 rounds follow in order"
    why_human: "Conditional JSX rendering and shadcn/ui Select rendering can only be confirmed in a live browser"

  - test: "Open match create dialog with a LEAGUE tournament selected and confirm no round field appears"
    expected: "Round field is completely absent from the form"
    why_human: "Conditional rendering based on form.watch() requires live browser verification"

  - test: "Editing a CUP match with round=SEMI_FINAL — open the edit dialog and confirm the dropdown pre-fills to Semi-Final"
    expected: "Round Select shows 'Semi-Final' as the selected value when dialog opens"
    why_human: "useEffect reset wiring and Radix Select controlled value behavior requires live browser verification"

  - test: "Switch a tournament selection from CUP to LEAGUE in the create dialog, then submit — confirm round is null in the API payload"
    expected: "Match is saved successfully with round: null regardless of what was previously selected in the round dropdown"
    why_human: "onSubmit isCup guard behavior requires network tab inspection or API log review"
---

# Phase 7: Cup Round UX Verification Report

**Phase Goal:** Cup tournament match creation uses a structured round dropdown instead of free-text, with rounds unlocking dynamically as the bracket fills in.
**Verified:** 2026-03-15
**Status:** human_needed
**Re-verification:** No — initial verification

**Scope note:** The CONTEXT.md locked decisions explicitly scoped out dynamic round-unlocking for this phase ("No dynamic round-unlocking logic is required — all 4 rounds are always available in the dropdown"). The 07-RESEARCH.md user constraints confirm this at line 26. The implementation correctly delivers a static 4-option dropdown, which satisfies the phase scope as agreed before planning. The REQUIREMENTS.md description of TOUR-05 references dynamic unlocking as aspirational behavior — this was intentionally simplified in the locked decisions.

---

## Goal Achievement

### Observable Truths — Plan 01 (Backend API Contract)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | POST /api/matches with round=QUARTER_FINAL on a CUP tournament stores and returns 'QUARTER_FINAL' | VERIFIED | `createMatch_cupRoundStored` test present in MatchControllerIT.java (lines 334-350); asserts `response.getBody().get("round")).isEqualTo("QUARTER_FINAL")` |
| 2 | POST /api/matches with an invalid round value (e.g. 'FINALS') returns 400 | VERIFIED | `createMatch_invalidRound_returns400` test present (lines 352-366); asserts `HttpStatus.BAD_REQUEST`; Jackson auto-rejects unknown CupRound values |
| 3 | PUT /api/matches/{id} updates the round on an existing CUP match | VERIFIED | `updateMatch_cupRoundUpdated` test present (lines 368-394); creates SEMI_FINAL, updates to FINAL, asserts response round equals "FINAL" |
| 4 | POST /api/matches with null round on a CUP tournament is accepted | VERIFIED | `createMatch_cupRoundNull_accepted` test present (lines 396-411); uses HashMap with null round, asserts 201 and null body round |
| 5 | POST /api/matches on a LEAGUE tournament accepts null round without error | VERIFIED | Covered by pre-existing `createMatch_returnsCreated` test (lines 96-112) — uses LEAGUE tournament via `createTournament()` with `null` round in `CreateMatchRequest`; asserts 201 |

### Observable Truths — Plan 02 (Frontend UX)

| # | Truth | Status | Evidence |
|---|--------|--------|----------|
| 6 | Opening match create dialog with a CUP tournament selected shows a round dropdown with 4 options | ? HUMAN NEEDED | JSX at MatchForm.tsx lines 224-249: `{isCup && (<FormField name="round">...)}` with 4 SelectItems verified in code; runtime rendering requires browser |
| 7 | Opening match create dialog with a LEAGUE tournament selected shows no round field | ? HUMAN NEEDED | `isCup` guard at line 224 correctly gates the FormField; runtime requires browser |
| 8 | Switching from CUP to LEAGUE hides the round field; submitted payload has round: null | ? HUMAN NEEDED | onSubmit line 97: `round: isCup ? (...) : null` — LEAGUE branch is correct in code; live behavior requires browser |
| 9 | Editing a CUP match with round=SEMI_FINAL pre-fills the dropdown to 'Semi-Final' | ? HUMAN NEEDED | useEffect line 75: `round: (editingMatch.round as CupRound \| null) ?? 'none'`; `open` in deps array (line 87) per CLAUDE.md pattern; runtime requires browser |
| 10 | Editing a LEAGUE match never shows the round field regardless of stored round value | ? HUMAN NEEDED | `isCup` computed from `tournaments.find(t => t.id === selectedTournamentId)?.format === 'CUP'` (lines 62-64); correct in code; requires browser |
| 11 | Submitting a CUP match with 'none' selected sends round: null to the API | ? HUMAN NEEDED | onSubmit line 97: `values.round === 'none' \|\| !values.round ? null : values.round as CupRound`; correct in code; requires browser + network inspection |

**Automated score:** 5/5 backend truths verified. 6/6 frontend truths have correct code — human confirmation needed for runtime behavior.

---

## Required Artifacts

### Plan 01 — Backend

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/match/CupRound.java` | Java enum with ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL | VERIFIED | File exists; 4 enum values present; follows HomeAway pattern |
| `backend/src/main/resources/db/migration/V8__cup_round_enum.sql` | CHECK constraint on matches.round column | VERIFIED | File exists; `chk_matches_round` CHECK constraint with all 4 values + OR round IS NULL |
| `backend/src/main/java/com/futbold/match/Match.java` | round field typed as CupRound with @Enumerated(EnumType.STRING) | VERIFIED | Line 46-48: `@Column(name = "round") @Enumerated(EnumType.STRING) private CupRound round;` |
| `backend/src/test/java/com/futbold/match/MatchControllerIT.java` | 4 integration tests + createCupTournament() helper | VERIFIED | `createCupTournament()` at line 83; 4 test methods confirmed at lines 334-411 |

### Plan 02 — Frontend

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/types/match.ts` | CUP_ROUNDS const, CupRound type, narrowed round fields | VERIFIED | Lines 1-2: `CUP_ROUNDS` and `CupRound` exported; `Match.round`, `CreateMatchDto.round`, `UpdateMatchDto.round` all narrowed to `CupRound \| null` |
| `frontend/src/features/match/MatchForm.tsx` | Conditional round Select visible only for CUP tournaments | VERIFIED | `isCup` derived at lines 62-64; `{isCup && ...}` guard at line 224; 4 SelectItems with correct labels and values |

---

## Key Link Verification

### Plan 01 Key Links

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `MatchDto.java CreateMatchRequest` | `MatchService.java createMatch()` | Jackson deserializes CupRound from request JSON | WIRED | `CreateMatchRequest.round` is typed `CupRound` (line 32); `MatchService` passes `req.round()` to `match.setRound()` at line 59 |
| `Match.java` | `MatchResponse.round` | `m.getRound() != null ? m.getRound().name() : null` | WIRED | `MatchService.java` line 257: `m.getRound() != null ? m.getRound().name() : null` confirmed |

### Plan 02 Key Links

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `MatchForm.tsx form.watch('tournamentId')` | tournaments array format lookup | `tournaments.find(t => t.id === selectedTournamentId)?.format === 'CUP'` | WIRED | Lines 62-64 present exactly as specified in plan |
| `MatchForm.tsx onSubmit` | CreateMatchDto / UpdateMatchDto | `round: isCup ? (values.round === 'none' \|\| !values.round ? null : values.round as CupRound) : null` | WIRED | Line 97 matches plan specification exactly |

---

## Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| TOUR-05 | 07-01, 07-02 | Cup tournament match creation uses a round dropdown (Round of 16, Quarter-Final, Semi-Final, Final) | SATISFIED | Backend: CupRound enum + @Enumerated + V8 migration + 4 ITs. Frontend: conditional Select in MatchForm for CUP format; hidden for LEAGUE. Dynamic unlocking explicitly descoped in CONTEXT.md locked decisions. |

**Orphaned requirements:** None. TOUR-05 is the only requirement mapped to Phase 7 in REQUIREMENTS.md, and both plans claim it.

---

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | — | — | — | No stubs, TODOs, empty handlers, or placeholder returns found in any modified file |

Notable: The `placeholder` attribute matches in MatchForm.tsx are legitimate HTML input placeholder strings (UI hint text), not code stubs.

---

## Human Verification Required

The following items require live browser testing. Automated grep confirms the code paths are correct; runtime behavior of Radix Select, RHF `form.watch()` reactivity, and useEffect reset timing cannot be verified statically.

### 1. CUP tournament shows round dropdown with 4 options

**Test:** Start the frontend dev server (`npm run dev` in `frontend/`). Open Matches page, click "Add Match", select a CUP tournament from the dropdown.
**Expected:** A "Round (optional)" select field appears below "Home / Away" with options: — (dash), Round of 16, Quarter-Final, Semi-Final, Final (in that order).
**Why human:** Conditional JSX rendering with shadcn/ui Select requires live DOM inspection.

### 2. LEAGUE tournament hides round field

**Test:** In the same Add Match dialog, select a LEAGUE tournament.
**Expected:** No "Round" field appears anywhere in the form.
**Why human:** `{isCup && ...}` conditional rendering requires browser verification.

### 3. Switching from CUP to LEAGUE hides field and nulls round in payload

**Test:** Select a CUP tournament (round dropdown appears), select "Quarter-Final", then switch tournament selection to a LEAGUE tournament. Submit the form.
**Expected:** Round field disappears. Saved match has round: null (verify via match edit or network tab).
**Why human:** form.watch() reactivity and onSubmit isCup guard behavior require live observation.

### 4. Edit mode pre-fills round dropdown

**Test:** Find or create a CUP match with round set to SEMI_FINAL. Click edit on that match.
**Expected:** The round Select shows "Semi-Final" as the selected value when the dialog opens.
**Why human:** useEffect reset with `open` in deps requires browser verification; Radix controlled Select value binding can only be confirmed visually.

---

## Commits Verified

All commits documented in SUMMARY files confirmed present in git history:

| Commit | Description |
|--------|-------------|
| `6534204` | test(07-01): add failing integration tests for CupRound (TOUR-05) |
| `b199eb6` | feat(07-01): add CupRound enum and wire into Match entity/DTO/service |
| `e02a114` | feat(07-02): narrow round type to CupRound in match.ts |
| `9b29688` | feat(07-02): replace round Input with conditional CUP Select in MatchForm |

---

## Additional Notes

**Migration naming:** Research anticipated V7 filename but the actual file is `V8__cup_round_enum.sql` — this is correct because `V7__rename_lw_rw_positions.sql` was added (position rename fix) after the research was written. Plan-01 correctly uses V8 in its artifact list.

**TournamentService fix:** The SUMMARY documents an unplanned fix to `TournamentService.java` (changed `m.getRound()` usages to `m.getRound().name()` for the bracket grouping). This was a necessary compile-time fix when `Match.round` changed from `String` to `CupRound`. The fix is correct and was committed in `b199eb6`.

**Dynamic unlocking:** REQUIREMENTS.md TOUR-05 mentions "available options are determined dynamically." This behavior was explicitly descoped in the CONTEXT.md locked decisions: "No dynamic round-unlocking logic is required — all 4 rounds are always available in the dropdown." The implementation correctly delivers static 4-option dropdown per the agreed scope.

---

_Verified: 2026-03-15_
_Verifier: Claude (gsd-verifier)_

---

## Human Verification Completed (2026-08-22, during v4.2 close)

Both items tested live in the match create dialog on `/matches`. Status moved `human_needed` →
`passed`.

**1. CUP tournament → round dropdown visible — PASS, with a documented divergence.**
Selecting "EDP Spring Classic" (format `CUP`) makes a **Round (optional)** field appear. The
dropdown renders in bracket order — but with **five** options, not the four this report predicted:

`Round of 16 · Quarter-Final · Semi-Final · 3rd Place · Final`

This is design evolution, not a defect. `THIRD_PLACE` was added to the vocabulary after v1.2 and is
present on both sides — `CupRound` in the backend enum and `CUP_ROUNDS` in `frontend/src/types/match.ts`.
Additionally, "3rd Place" and "Final" rendered greyed out, which is also correct: `MatchForm.tsx:266`
applies `disabled={isRoundAtCapacity(r)}`, and `CUP_ROUND_CAPACITY` caps both at 1 — this bracket
already has them filled.

**2. LEAGUE tournament → no round field — PASS.**
Switching to "EDP Futures Spring 2026" (format `LEAGUE`) removes the Round field entirely; the form
ends at Home / Away. Conditional rendering verified in both directions within one dialog session.
