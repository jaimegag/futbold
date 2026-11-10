---
phase: 13-cup-round-capacity
verified: 2026-03-25T05:00:00Z
status: passed
score: 8/8 must-haves verified
re_verification:
  previous_status: passed
  previous_score: 7/7
  gaps_closed:
    - "Saving a cup match with round=3rd Place succeeds without a database constraint violation"
    - "The Add additional match to new round form shows a Select dropdown with CUP_ROUNDS options, not a free-text Input"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "3rd Place option appears in match form round dropdown for a CUP tournament"
    expected: "Dropdown shows: Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final — in that order"
    why_human: "Radix Select rendering order and label display cannot be asserted programmatically"
  - test: "Add match button disappears when Final has 1 match, reappears after deletion"
    expected: "Button absent when round.matches.length >= CUP_ROUND_CAPACITY; present otherwise"
    why_human: "Runtime bracket state and conditional render requires browser interaction"
  - test: "At-capacity rounds appear visually greyed out and cannot be clicked in both dropdowns (MatchForm and bracket new-round form)"
    expected: "Radix SelectItem with disabled=true renders non-interactive and visually distinct in both locations"
    why_human: "Visual disabled state and click-prevention require browser interaction; 13-04 Select implementation needs retest"
  - test: "Editing a match already assigned to a full round still allows saving to the same round"
    expected: "That round is NOT greyed out when editing; form submits successfully"
    why_human: "Edit-mode adjustment requires live data — a bracket where the round is at capacity with the current match being one of them"
  - test: "New-round Select dropdown submits correctly after 13-04 fix"
    expected: "Selecting a round via the new Select, entering home/away teams, clicking Add saves the match and it appears in the bracket"
    why_human: "End-to-end Select submit flow not retested after 13-04 was applied; requires browser verification"
---

# Phase 13: Cup Round Capacity Verification Report

**Phase Goal:** Add THIRD_PLACE as a valid cup round, enforce per-round match capacity, and fix the DB constraint — so bracket view and match form handle all 5 round types correctly. Also replace free-text round input in bracket new-round form with a capacity-aware Select dropdown.
**Verified:** 2026-03-25T05:00:00Z
**Status:** PASSED
**Re-verification:** Yes — full re-verification after plans 13-01 through 13-04

---

## Re-verification Context

The previous VERIFICATION.md (2026-03-25T00:00:00Z, score 7/7) was written after plan 13-03 closed the DB constraint gap but BEFORE plan 13-04 was executed. Human UAT (13-HUMAN-UAT.md) ran after that verification and found a new gap: the "Add additional match to new round" form at the bottom of CupBracketSection used a free-text `<Input>` for round name instead of a `<Select>` dropdown with CUP_ROUNDS options. This defeated capacity enforcement for the new-round path entirely.

Plan 13-04 closed that gap (commits 6423fb4, 01c8a64, 1711322). This re-verification adds truth 8 to the verified set and confirms no regressions in truths 1–7.

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | 3rd Place appears as a selectable option in the cup round dropdown in MatchForm | VERIFIED | CUP_ROUNDS.map with SelectItem at MatchForm.tsx:261–265; THIRD_PLACE at index 3 in CUP_ROUNDS |
| 2 | 3rd Place appears between Semi-Final and Final in the bracket display | VERIFIED | CupBracketSection.tsx:109–115 — sortedRounds sorted by ROUND_ORDER.indexOf; CUP_ROUNDS ordering guarantees SEMI_FINAL, THIRD_PLACE, FINAL |
| 3 | Backend accepts THIRD_PLACE as a valid CupRound enum value | VERIFIED | CupRound.java:4 — `ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL` |
| 4 | The per-round "+ Add additional match" button is hidden when that bracket round has reached its maximum match count | VERIFIED | CupBracketSection.tsx:124–125, 138–140 — isAtCapacity computed from round.matches.length vs CUP_ROUND_CAPACITY; AddExternalMatchForm wrapped in `{!isAtCapacity && (...)}` |
| 5 | In the MatchForm round dropdown, rounds at capacity are greyed out and cannot be selected | VERIFIED | MatchForm.tsx:79–86 — isRoundAtCapacity with edit-mode adjustment; `disabled={isRoundAtCapacity(r)}` on each SelectItem at line 262 |
| 6 | The global "+ Add additional match" button at the bottom of the bracket is always visible and functional | VERIFIED | CupBracketSection.tsx:172 — button controlled by showNewRound state, outside the sortedRounds.map() capacity check block |
| 7 | Saving a cup match with round=THIRD_PLACE succeeds without a DB constraint violation | VERIFIED | V10__add_third_place_to_round_constraint.sql: drops chk_matches_round and recreates with all 5 values; commit bff8d03 |
| 8 | The "Add additional match to new round" form shows a Select dropdown with CUP_ROUNDS options, not a free-text Input | VERIFIED | CupBracketSection.tsx:149–163 — Select with value={newRound \|\| undefined} onValueChange={setNewRound}; CUP_ROUNDS.map with CUP_ROUND_LABELS display and disabled={atCapacity}; roundMatchCounts Map drives capacity; commit 01c8a64 |

**Score:** 8/8 truths verified

---

### Required Artifacts

| Artifact | Provides | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/match/CupRound.java` | THIRD_PLACE enum value | VERIFIED | Line 4: exact sequence ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL |
| `frontend/src/types/match.ts` | CUP_ROUNDS with THIRD_PLACE; CUP_ROUND_CAPACITY; CUP_ROUND_LABELS | VERIFIED | Lines 1–18: all three constants exported; THIRD_PLACE at index 3, capacity 1, label '3rd Place' |
| `frontend/src/features/match/MatchForm.tsx` | CUP_ROUNDS.map SelectItems; bracket useQuery; isRoundAtCapacity with edit-mode adjustment | VERIFIED | Lines 20, 66–86, 261–265: all imports, query, helper, and disabled prop substantive |
| `frontend/src/features/tournament/CupBracketSection.tsx` | Per-round isAtCapacity hiding AddExternalMatchForm; sorted rounds; capacity-aware Select in new-round form | VERIFIED | Lines 7–9: Select + match type imports; 106–107: roundMatchCounts Map; 123–143: per-round capacity check; 149–163: new-round Select with CUP_ROUNDS.map and disabled items |
| `backend/src/main/resources/db/migration/V10__add_third_place_to_round_constraint.sql` | DB CHECK constraint updated to allow THIRD_PLACE | VERIFIED | 2 SQL statements: DROP then ADD with all 5 values including THIRD_PLACE; commit bff8d03 |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `frontend/src/types/match.ts` | `backend CupRound.java` | CUP_ROUNDS array matches backend enum values | VERIFIED | Both contain ROUND_OF_16, QUARTER_FINAL, SEMI_FINAL, THIRD_PLACE, FINAL in that order |
| `frontend/src/features/match/MatchForm.tsx` | `frontend/src/types/match.ts` | CUP_ROUNDS, CUP_ROUND_LABELS, CUP_ROUND_CAPACITY import | VERIFIED | MatchForm.tsx:20; Zod schema line 29: z.enum(['none', ...CUP_ROUNDS]) |
| `frontend/src/features/tournament/CupBracketSection.tsx` | `frontend/src/types/match.ts` | CUP_ROUNDS, CUP_ROUND_CAPACITY, CUP_ROUND_LABELS all imported and used | VERIFIED | Line 9: all three imported; used at 107 (counts), 124 (isAtCapacity), 156 (atCapacity), 159 (CUP_ROUND_LABELS display) |
| `frontend/src/features/match/MatchForm.tsx` | `frontend/src/api/tournaments.ts` | getBracket query for round match counts | VERIFIED | MatchForm.tsx:66–70: useQuery calling tournamentsApi.getBracket with enabled guard; result consumed at 73–76 |
| `frontend/src/features/tournament/CupBracketSection.tsx` | `@/components/ui/select` | Select, SelectContent, SelectItem, SelectTrigger, SelectValue | VERIFIED | Line 7: all 5 Radix Select components imported; used at 149–163 in new-round form |
| `V10__add_third_place_to_round_constraint.sql` | `matches.round` column | CHECK constraint chk_matches_round | VERIFIED | Migration drops and recreates constraint with THIRD_PLACE; applied commit bff8d03 |

---

### Requirements Coverage

| Requirement | Source Plan(s) | Description | Status | Evidence |
|-------------|----------------|-------------|--------|----------|
| CUP-02 | 13-01-PLAN.md, 13-03-PLAN.md | Manager can set a cup match round to "3rd Place" | SATISFIED | THIRD_PLACE in CupRound.java; CUP_ROUNDS index 3; rendered via CUP_ROUND_LABELS in MatchForm; V10 DB constraint includes THIRD_PLACE |
| CUP-03 | 13-02-PLAN.md | "+ Add additional match" button hidden when bracket round at max capacity | SATISFIED | CupBracketSection.tsx:138 `{!isAtCapacity && <AddExternalMatchForm ... />}` — not rendered when at capacity |
| CUP-04 | 13-02-PLAN.md, 13-04-PLAN.md | Round dropdown disables at-capacity rounds when creating or editing; also in bracket new-round Select | SATISFIED | MatchForm.tsx:262 disabled={isRoundAtCapacity(r)} with edit-mode adjustment; CupBracketSection.tsx:158 disabled={atCapacity} in new-round Select |

All three requirements are checked off in REQUIREMENTS.md (lines 17–19). No orphaned requirements — all phase 13 IDs (CUP-02, CUP-03, CUP-04) are claimed across plans 13-01 through 13-04.

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | — | — | — | No TODO/FIXME, no empty returns, no stub handlers found in modified files |

TypeScript compilation: clean (0 errors, confirmed by `npx tsc --noEmit`).

---

### Human Verification Required

#### 1. 3rd Place visible in match form round dropdown

**Test:** Open the Add Match or Edit Match form for a CUP tournament. Observe the Round dropdown.
**Expected:** Five options in order — Round of 16, Quarter-Final, Semi-Final, 3rd Place, Final
**Why human:** Radix Select rendering order and label text display cannot be asserted without a browser
**Prior UAT result:** PASSED (13-HUMAN-UAT.md test 1)

#### 2. Add match button disappears at capacity

**Test:** In a CUP bracket where a round (e.g. Final) already has 1 match, observe whether the per-round "+ Add additional match" button is visible.
**Expected:** Button is absent (not rendered) when round.matches.length >= capacity
**Why human:** Requires live bracket data and browser rendering to confirm absence
**Prior UAT result:** PASSED (13-HUMAN-UAT.md test 2)

#### 3. At-capacity rounds greyed out in both dropdowns

**Test:** With at least one bracket round at capacity, check (a) Add Match form round dropdown and (b) the new-round Select in the bracket's global add form.
**Expected:** At-capacity rounds appear greyed out and are unclickable in both locations
**Why human:** Radix disabled visual state and click-prevention require browser interaction; the new-round Select (13-04 fix) needs a browser retest specifically
**Prior UAT result:** ISSUE found (text-box), FIXED by 13-04, browser retest needed

#### 4. Edit mode preserves current round selectability

**Test:** Edit a match already assigned to a full round (e.g. Final has 1 match, and it IS this match). Open the Round dropdown.
**Expected:** Final is NOT greyed out — the current match's round is not counted against capacity
**Why human:** Requires specific data state and browser interaction to confirm the edit-mode adjustment in isRoundAtCapacity fires correctly
**Prior UAT result:** PASSED (13-HUMAN-UAT.md test 4)

#### 5. New-round Select submits correctly

**Test:** Click "+ Add additional match" at the bottom of a CUP bracket. Use the Select dropdown to pick an available round. Enter home and away team names. Click Add.
**Expected:** Match is saved and appears in the bracket under the selected round section
**Why human:** End-to-end Select submit flow (newRound value flows through addNewRoundMutation) was not explicitly retested after 13-04 replaced the Input; requires browser confirmation
**Prior UAT result:** Not retested after 13-04

---

### Gaps Summary

None. All 8 observable truths are verified at all three levels (exists, substantive, wired). TypeScript compiles cleanly. Two gap closures verified:

- **13-03 gap** (V10 migration): DB CHECK constraint includes THIRD_PLACE; saving a 3rd Place match no longer throws DataIntegrityViolationException
- **13-04 gap** (Select dropdown): The "Add additional match to new round" form in CupBracketSection.tsx uses a Radix Select with all 5 CUP_ROUNDS options and at-capacity disabling, replacing the free-text Input that defeated capacity enforcement

No regressions found in truths 1–7. The 5 human verification items require browser testing — items 1, 2, and 4 previously passed UAT; items 3 and 5 need a retest specifically against the 13-04 Select implementation.

---

_Verified: 2026-03-25T05:00:00Z_
_Verifier: Claude (gsd-verifier)_
