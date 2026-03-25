---
phase: 13-cup-round-capacity
verified: 2026-03-25T00:00:00Z
status: passed
score: 7/7 must-haves verified
re_verification:
  previous_status: passed
  previous_score: 6/6
  gaps_closed:
    - "Saving a cup match with round=3rd Place succeeds without a database constraint violation"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "3rd Place option appears in match form round dropdown for a CUP tournament"
    expected: "Dropdown shows: Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final — in that order"
    why_human: "Radix Select rendering order and label display cannot be asserted programmatically"
  - test: "Add match button disappears when Final has 1 match, reappears after deletion"
    expected: "Button absent when round.matches.length >= CUP_ROUND_CAPACITY; present otherwise"
    why_human: "Runtime bracket state and conditional render requires browser interaction"
  - test: "At-capacity rounds appear visually greyed out and cannot be clicked in the dropdown"
    expected: "Radix SelectItem with disabled=true renders non-interactive and visually distinct"
    why_human: "Visual disabled state and click-prevention require browser interaction"
  - test: "Editing a match already assigned to a full round still allows saving to the same round"
    expected: "That round is NOT greyed out when editing; form submits successfully"
    why_human: "Edit-mode adjustment requires live data — a bracket where the round is at capacity with the current match being one of them"
---

# Phase 13: Cup Round Capacity Verification Report

**Phase Goal:** Add THIRD_PLACE as a valid cup round, enforce per-round match capacity, and fix the DB constraint — so bracket view and match form handle all 5 round types correctly.
**Verified:** 2026-03-25
**Status:** PASSED
**Re-verification:** Yes — after UAT-discovered gap closure (plan 13-03)

---

## Re-verification Context

The initial automated verification (2026-03-24) returned `passed`, but UAT immediately surfaced a blocker: saving a cup match with `round=THIRD_PLACE` threw a `DataIntegrityViolationException` because the V8 Flyway migration had added `chk_matches_round` with only 4 values (ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, FINAL). THIRD_PLACE was never included.

Plan 13-03 was created and executed to close this gap. This re-verification confirms:
1. The gap is closed (V10 migration present and correct)
2. All previously-verified truths still hold (no regressions)

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | 3rd Place appears as a selectable option in the cup round dropdown in MatchForm | VERIFIED | `CUP_ROUNDS.map(r => <SelectItem ... disabled={isRoundAtCapacity(r)}>` at MatchForm.tsx:261–265; `CUP_ROUNDS` includes `THIRD_PLACE` at index 3 |
| 2 | 3rd Place appears between Semi-Final and Final in the bracket display | VERIFIED | CupBracketSection.tsx:104–110 — `sortedRounds` sorted by `ROUND_ORDER.indexOf`; `CUP_ROUNDS = [..., 'SEMI_FINAL', 'THIRD_PLACE', 'FINAL']` guarantees correct display order |
| 3 | Backend accepts THIRD_PLACE as a valid CupRound enum value | VERIFIED | `CupRound.java:4` — `ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL` |
| 4 | The "+ Add additional match" button is hidden when a bracket round section has reached its maximum match count | VERIFIED | CupBracketSection.tsx:119–135 — `isAtCapacity = capacity != null && round.matches.length >= capacity`; `AddExternalMatchForm` wrapped in `{!isAtCapacity && (...)}` |
| 5 | In the match form, rounds at capacity are greyed out and cannot be selected | VERIFIED | MatchForm.tsx:79–86 — `isRoundAtCapacity` computes count vs capacity with edit-mode adjustment; `disabled={isRoundAtCapacity(r)}` on each SelectItem |
| 6 | The global "+ Add additional match" button at the bottom of the bracket is always visible and functional | VERIFIED | CupBracketSection.tsx — global button controlled by `showNewRound` state, outside the `sortedRounds.map()` capacity check block |
| 7 | Saving a cup match with round=THIRD_PLACE succeeds without a DB constraint violation (gap closure) | VERIFIED | V10__add_third_place_to_round_constraint.sql exists; drops old constraint and recreates with all 5 values including THIRD_PLACE; applied in commit a45bc5b |

**Score:** 7/7 truths verified

---

### Required Artifacts

| Artifact | Provides | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/match/CupRound.java` | THIRD_PLACE enum value | VERIFIED | Line 4: `ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL` |
| `frontend/src/types/match.ts` | CUP_ROUNDS array with THIRD_PLACE; CUP_ROUND_CAPACITY; CUP_ROUND_LABELS | VERIFIED | Lines 1–18: all three constants exported; THIRD_PLACE at index 3, capacity 1, label '3rd Place' |
| `frontend/src/features/match/MatchForm.tsx` | 3rd Place SelectItem via CUP_ROUNDS.map(); bracket query; disabled rounds with edit-mode adjustment | VERIFIED | Lines 20, 66–86, 261–265: imports, useQuery, isRoundAtCapacity with edit-mode adjustment, and disabled prop all present and substantive |
| `frontend/src/features/tournament/CupBracketSection.tsx` | Per-round capacity check hiding AddExternalMatchForm; sorted bracket display | VERIFIED | Lines 8, 104–135: CUP_ROUND_CAPACITY imported, isAtCapacity computed, conditional render in place |
| `backend/src/main/resources/db/migration/V10__add_third_place_to_round_constraint.sql` | DB CHECK constraint updated to allow THIRD_PLACE | VERIFIED | 2 statements: DROP chk_matches_round then ADD with all 5 values including THIRD_PLACE; commit a45bc5b |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `frontend/src/types/match.ts` | `backend CupRound.java` | CUP_ROUNDS array matches backend enum values | VERIFIED | Both contain identical sequence: `ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL` |
| `frontend/src/features/match/MatchForm.tsx` | `frontend/src/types/match.ts` | CUP_ROUNDS import for Zod schema and dropdown | VERIFIED | MatchForm.tsx:20 imports `CUP_ROUNDS, CUP_ROUND_LABELS, CUP_ROUND_CAPACITY`; Zod schema at line 29: `z.enum(['none', ...CUP_ROUNDS])` |
| `frontend/src/features/tournament/CupBracketSection.tsx` | `frontend/src/types/match.ts` | CUP_ROUND_CAPACITY import for capacity comparison | VERIFIED | CupBracketSection.tsx:8 imports `CUP_ROUNDS, CUP_ROUND_CAPACITY, type CupRound`; used at lines 104 and 119 |
| `frontend/src/features/match/MatchForm.tsx` | `frontend/src/api/tournaments.ts` | getBracket query for round match counts | VERIFIED | MatchForm.tsx:66–70: `useQuery` calling `tournamentsApi.getBracket(selectedTournamentId!)` with `enabled: isCup && selectedTournamentId != null`; result consumed at lines 73–76 |
| `V10__add_third_place_to_round_constraint.sql` | `matches.round` column | CHECK constraint chk_matches_round | VERIFIED | Migration drops old constraint and recreates with THIRD_PLACE in the allowed values list; applied in commit a45bc5b |

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CUP-02 | 13-01-PLAN.md, 13-03-PLAN.md | Manager can set a cup match round to "3rd Place" | SATISFIED | THIRD_PLACE in CupRound.java; CUP_ROUNDS at index 3 in match.ts; rendered as '3rd Place' via CUP_ROUND_LABELS in MatchForm dropdown; V10 migration allows THIRD_PLACE in DB constraint |
| CUP-03 | 13-02-PLAN.md | "+ Add additional match" button hidden when bracket round at max capacity | SATISFIED | CupBracketSection.tsx:133 `{!isAtCapacity && <AddExternalMatchForm ... />}` — NOT rendered when at capacity |
| CUP-04 | 13-02-PLAN.md | Round dropdown disables at-capacity rounds when creating or editing | SATISFIED | MatchForm.tsx:262 `disabled={isRoundAtCapacity(r)}` on each SelectItem; edit-mode adjustment at line 84 preserves selectability for current match's round |

All three requirements are checked off in REQUIREMENTS.md (lines 17–19).

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | — | — | — | No TODO/FIXME, no empty returns, no stub handlers found in modified files |

---

### Human Verification Required

#### 1. 3rd Place visible in match form round dropdown

**Test:** Open the Add Match or Edit Match form for a CUP tournament. Observe the Round dropdown.
**Expected:** Five options in order — Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final
**Why human:** Radix Select rendering order and label text display cannot be asserted without a browser

#### 2. Add match button disappears at capacity

**Test:** In a CUP bracket where a round (e.g. Final) already has 1 match, observe whether the "+ Add additional match" button is visible within that round section.
**Expected:** Button is absent (not just disabled — not rendered) when round.matches.length >= capacity
**Why human:** Requires live bracket data and browser rendering to confirm absence

#### 3. At-capacity rounds visually greyed out and unclickable

**Test:** Open Add Match form for a CUP tournament where at least one round is at capacity. Open the Round dropdown.
**Expected:** Full round appears visually distinct (greyed out) and clicking it does nothing
**Why human:** Radix UI disabled appearance and click-prevention require browser interaction

#### 4. Edit mode preserves current round selectability

**Test:** Edit a match already assigned to a full round (e.g. Final has 1 match, and it IS this match). Open the Round dropdown.
**Expected:** Final is NOT greyed out — the current match does not count against its own round's capacity
**Why human:** Requires a specific data state (round at capacity with current match as one of the occupants) to confirm the edit-mode adjustment fires correctly

---

### Gaps Summary

None. The UAT-discovered gap (missing THIRD_PLACE in `chk_matches_round`) was closed by plan 13-03, which added `V10__add_third_place_to_round_constraint.sql`. All 7 observable truths are verified at all three levels (exists, substantive, wired). No regressions found in previously-passing truths. The only remaining items are the 4 human verification tests above, which require browser interaction.

---

_Verified: 2026-03-25_
_Verifier: Claude (gsd-verifier)_
