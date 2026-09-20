---
phase: 99-position-vocabulary-reorder
verified: 2026-09-19T00:00:00Z
status: human_needed
score: 4/4 must-haves verified (1 present, behavior-observed-but-flagged for human sign-off)
covered_files: [".planning/REQUIREMENTS.md", ".planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md", ".planning/phases/99-position-vocabulary-reorder/99-01-PLAN.md", ".planning/phases/99-position-vocabulary-reorder/99-01-SUMMARY.md", ".planning/phases/99-position-vocabulary-reorder/99-02-PLAN.md", ".planning/phases/99-position-vocabulary-reorder/99-02-SUMMARY.md", ".planning/phases/99-position-vocabulary-reorder/99-03-PLAN.md", ".planning/phases/99-position-vocabulary-reorder/99-03-SUMMARY.md", ".planning/phases/99-position-vocabulary-reorder/99-04-PLAN.md", ".planning/phases/99-position-vocabulary-reorder/99-04-SUMMARY.md", ".planning/phases/99-position-vocabulary-reorder/99-CONTEXT.md", "backend/src/main/java/com/futbold/player/PlayerDto.java", "backend/src/main/java/com/futbold/player/PlayerService.java", "backend/src/main/java/com/futbold/player/Position.java", "backend/src/test/java/com/futbold/player/PlayerControllerIT.java", "backend/src/test/java/com/futbold/player/PositionTest.java", "frontend/src/features/stats/PositionBreakdownTable.test.tsx", "frontend/src/features/stats/PositionBreakdownTable.tsx", "frontend/src/types/player.ts", "frontend/src/types/position.test.ts"]
covered_digest: "v1:sha256:954d0bd19647e15d3047ed1132baca3c624a6d3c3e06429fe04aacdeee87c55a"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items:
  - truth: "No preferred-position badge is clipped without an ellipsis at narrow (phone) width after the reorder (99-04 coverage item D5, a declared `verification: backstop` must-have)"
    test: "Load /roster in a real browser at a genuine phone viewport width (≤390px, not a constrained container inside a wider viewport) and inspect the Preferred Positions badges for clipping without an ellipsis."
    expected: "No badge is visually clipped without a visible ellipsis at true phone viewport widths."
    why_human: "jsdom cannot observe layout at all, and Chrome on the executing machine refused to size its viewport below 606px, so the 390px/320px numbers in 99-04-SUMMARY.md were obtained by constraining the card *container* inside a 606px viewport, not by an actual narrow browser viewport. The evidence (0 of 62 badges clipped at both constrained widths, 0 of 124 at 606px) is real and negative, but the executor itself flagged this substitution and declared it a deliberate hand-off to human sign-off rather than an equivalent proof."
---

# Phase 99: Position Vocabulary Reorder Verification Report

**Phase Goal:** The position vocabulary and the stats matrix both present positions in one
pitch-faithful order — defense to offense, left to right — so the picker, the matrix, the trading
card and the player-view badges all agree with what the pitch diagram shows.
**Verified:** 2026-09-19
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `POSITIONS` and the `Position` enum both read `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST`, byte-identical to each other and to both drift guards' `EXPECTED` lists | ✓ VERIFIED | Direct source read: `frontend/src/types/player.ts:5` and `backend/.../Position.java:8` both declare the exact 16-code sequence; `frontend/src/types/position.test.ts:6` and `backend/.../PositionTest.java:17-18` `EXPECTED` lists are textually identical to it and to each other |
| 2 | `COLUMN_RANK` ranks the same 16 codes in that same order, so the matrix and the picker cannot disagree | ✓ VERIFIED | `PositionBreakdownTable.tsx:49-51`: `columnRank(position)` returns `POSITIONS.indexOf(position as Position)` with a `-1 → 99` fallback; the hand-maintained `COLUMN_RANK` constant is absent from the file (`grep -c COLUMN_RANK` = 0); `PITCH` and its `Record<Position, …>` annotation are unmodified |
| 3 | The three named order-sensitive consumers (`PlayerTradingCard`'s `POSITIONS.indexOf` sort, `PlayerStatsTable`'s unused-position chips, and `PlayerViewService`'s enum-ordinal `.sorted()` badge order) are verified, not assumed, in a real browser | ✓ VERIFIED | Source confirms all three consume the vocabulary by reference with no code change needed (`PlayerTradingCard.tsx:249-250`, `PlayerStatsTable.tsx:332`, `PlayerViewService.java:90,140`). 99-04-SUMMARY.md records real Chrome-automation evidence for all five order-sensitive surfaces (matrix, trading card, stats-editor chips, player-form picker, roster/player-view parity) with verbatim observed sequences that discriminate against both the alphabetical and pre-phase orders. Judged credible: evidence is concrete (actual DOM readbacks, an API-array equality check, specific player IDs and route paths), not a bare "looks right" claim |
| 4 | D-96-07 is amended or superseded in writing, not silently contradicted | ✓ VERIFIED | `96-CONTEXT.md:78` carries `**SUPERSEDED by Phase 99 (D-99-01).**` appended after the original bullet; both of D-96-07's original sequences (`COLUMN_RANK` midfield band and the canonical vocabulary order) remain verbatim at lines 69-73; `PositionTest.java`'s javadoc (`:13`) now cites "D-99-01 ordering; supersedes D-96-07" instead of describing the list as D-96-07 ordering |
| 5 | (99-04 declared must-have, `verification: backstop`) No preferred-position badge is clipped without an ellipsis at narrow/phone width after the reorder | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 99-04-SUMMARY.md records 0/124 badges clipped at a 606px viewport and 0/62 at a container constrained to 390px/320px — real, negative evidence, but the executor's own `coverage` entry (D5) marks `human_judgment: true` because Chrome refused a true phone-width viewport on the executing machine, so the narrow-width numbers came from constraining a container inside a wider viewport rather than an actual narrow browser window. The plan explicitly designed this item to surface for human sign-off rather than auto-pass, and it is honored as such here |

**Score:** 4/4 ROADMAP success criteria verified; one additional plan-level must-have (99-04's held-out truncation backstop) is present with real but self-flagged-incomplete evidence and is routed to human verification rather than counted as failed or silently passed.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/types/player.ts` | `POSITIONS` in canonical order | ✓ VERIFIED | Line 5, exact 16-code sequence, `as const` preserved |
| `backend/.../player/Position.java` | Enum ordinal sequence mirrors `POSITIONS` | ✓ VERIFIED | Lines 7-9, same 16 codes/order |
| `frontend/src/types/position.test.ts` | `EXPECTED` drift guard | ✓ VERIFIED | Line 6, matches `POSITIONS` and the backend guard byte-for-byte |
| `backend/.../player/PositionTest.java` | `EXPECTED` drift guard + corrected javadoc | ✓ VERIFIED | Lines 12-18, javadoc cites D-99-01/96-CONTEXT.md |
| `.../96-position-vocabulary-import-translation/96-CONTEXT.md` | Written supersession of D-96-07 | ✓ VERIFIED | Line 78, append-only, original text intact |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | `columnRank()` derived from `POSITIONS` | ✓ VERIFIED | Lines 40-51, `COLUMN_RANK` constant removed, `PITCH` untouched |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | Test E re-fixtured on flipping pairs | ✓ VERIFIED | Lines 122-159, all three D-99-07 flip pairs (`CDM`/`LM`, `RM`/`LCM`, `ST`/`RW`) plus T-90-21 unmapped-code case |
| `backend/.../player/PlayerDto.java` | `PlayerResponse.positions` as ordered `List<String>` | ✓ VERIFIED | Line 14 `List<String> positions`; request DTOs (lines 31-46) remain `Set<String>` |
| `backend/.../player/PlayerService.java` | `toResponse()` sorts before mapping | ✓ VERIFIED | Lines 132-140, `.sorted()` precedes `.map(Position::name)`, collects to `List` |
| `backend/.../player/PlayerControllerIT.java` | Order-sensitive regression assertion | ✓ VERIFIED | Lines 132-144, `createPlayer_returnsPositionsInCanonicalOrder`, `containsExactly("GK","LB","CDM","ST")` — discriminates ordinal from alphabetical |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `position.test.ts` | `player.ts` | `EXPECTED` equals `POSITIONS` | ✓ WIRED | Assertion present and passing per gate results (456/456 tests) |
| `PositionTest.java` | `Position.java` | `EXPECTED` equals `Position.values()` names | ✓ WIRED | Assertion present and passing per gate results (76/76 backend tests) |
| `position.test.ts` EXPECTED | `PositionTest.java` EXPECTED | byte-for-byte identity | ✓ WIRED | Both lists textually identical (confirmed by direct diff of the two source excerpts) |
| `PositionBreakdownTable.tsx` | `frontend/src/types/player.ts` | `columnRank` derives via `POSITIONS.indexOf` | ✓ WIRED | Line 50, value import of `POSITIONS` (not type-only), build passes |
| `PlayerTradingCard.tsx` | `frontend/src/types/player.ts` | `POSITIONS.indexOf` badge sort | ✓ WIRED | Lines 249-250, unmodified by this phase, inherits new order by reference |
| `PlayerStatsTable.tsx` | `frontend/src/types/player.ts` | `POSITIONS.filter` chips | ✓ WIRED | Line 332, unmodified, inherits new order by reference |
| `PlayerViewService.java` | `Position.java` | `.sorted()` on `Set<Position>` | ✓ WIRED | Lines 90, 140, unmodified, inherits new ordinal order |
| `PlayerService.java` | `PlayerDto.java` | `toResponse` constructs ordered list | ✓ WIRED | Confirmed by source read and the passing IT |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| POS-08 | 99-01, 99-02, 99-03, 99-04 | Positions read in one pitch-faithful order across picker, matrix, trading card, match stats table and player-view badges, with both drift guards byte-identical | ✓ SATISFIED (pending one human sign-off item) | All four ROADMAP success criteria hold per Observable Truths above; the one outstanding item (narrow-viewport truncation backstop) is a plan-level must-have, not a ROADMAP success criterion, and is explicitly designed to require human confirmation |

No orphaned requirements: `.planning/REQUIREMENTS.md` maps only POS-08 to Phase 99, and all four plans declare `requirements: [POS-08]`.

REQUIREMENTS.md still lists POS-08 as `Pending` and ROADMAP.md's Phase 99 checkbox is still `[ ]` — expected at this point in the workflow (phase completion/`phase.complete` runs after verification), not a defect in the implementation itself, but noted so it isn't mistaken for evidence the phase was previously verified and rejected.

### Anti-Patterns Found

None. Scanned all nine source/test files touched by this phase (`grep -n -E "TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER"`) — zero matches. No stub returns, no hardcoded-empty consumers, no debt markers.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Both vocabulary guards pass | `cd backend && mvn -B test` / `cd frontend && npm run test` (already run at HEAD per gate results) | 76/76 backend, 456/456 frontend, both green | ✓ PASS |
| Test E discriminates the permutation | Inspected fixture data directly (`PositionBreakdownTable.test.tsx:122-159`) | All three D-99-07 flip pairs present with minutes values chosen to defeat a minutes-derived regression | ✓ PASS |
| `createPlayer_returnsPositionsInCanonicalOrder` discriminates ordinal vs. alphabetical | Inspected assertion (`PlayerControllerIT.java:138-143`) | Fixture `ST,GK,CDM,LB` → asserts `containsExactly("GK","LB","CDM","ST")`, which differs from the alphabetical result `CDM,GK,LB,ST` | ✓ PASS |
| Real-browser order-sensitive consumers | Reviewed 99-04-SUMMARY.md's recorded Chrome-automation evidence (not re-run by this verifier — a live dev server was not brought up) | Verbatim observed sequences match canonical order on all five surfaces, cross-checked against both alphabetical and pre-phase orders | ✓ PASS (evidence-based, not independently re-executed) |

Full workspace test suites were not re-run by this verifier — the gate results supplied (76/76 backend, 456/456 frontend, clean lint/build, clean working tree) are accepted as already-established per the task instructions.

### Human Verification Required

1. **Real phone-width truncation check for the roster Preferred Positions badges**
   **Test:** Open `/roster` in a real browser sized to an actual phone viewport (e.g. 390×844 or use device emulation that truly resizes the viewport, not just the container) and inspect every visible Preferred Positions badge — desktop table column and phone card stack — for clipping without a visible ellipsis, on a player carrying several preferred positions (e.g. the same 8-position `Silas Orwin` fixture 99-04 used).
   **Expected:** No badge is clipped without an ellipsis at a true narrow/phone viewport width.
   **Why human:** jsdom cannot observe rendered layout at all, and the executing machine's Chrome refused to shrink its viewport below 606px, so 99-04's 390px/320px measurements came from constraining the card *container* inside a wider viewport rather than a genuine narrow browser window. The evidence recorded (0 of 62 badges clipped at both constrained widths) is real and directionally reassuring, but it substitutes container-width narrowing for viewport narrowing, and CLAUDE.md records two prior shipped defects on this exact class of surface that both passed their unit tests for their entire lifetime. The plan itself (99-04, coverage item D5) explicitly flagged this as needing human sign-off rather than an automatic pass.

2. **(Operational, not a phase-goal defect) Backend datasource restore**
   **Test:** Confirm the local backend process is no longer running with the one-shot `SPRING_DATASOURCE_URL` override pointing at `futbold_demo`.
   **Expected:** The backend, once restarted, is bound to the real `futbold` dev database again.
   **Why human:** STATE.md (line 8) records that the backend was left running against `futbold_demo` on a specific PID after 99-04's verification session. This is an environment-state cleanup item, not a code defect, but it is easy to miss and could cause confusion in a later local session if left unaddressed.

### Gaps Summary

No gaps block the phase goal. All four ROADMAP success criteria are verified against the actual codebase: both vocabulary sources and both drift guards carry the identical canonical order; the matrix's `columnRank` is now structurally derived from `POSITIONS` rather than a hand-maintained duplicate; the three named order-sensitive consumers (plus two more the phase discovered and fixed — the roster/player-view parity defect, D-99-04) were verified with recorded, discriminating real-browser evidence; and D-96-07 carries a written, non-destructive supersession pointer.

The phase is withheld from a clean `passed` verdict solely because one of the plan's own declared must-haves (the narrow-width badge-truncation backstop, `verification: backstop`) was itself only partially achievable in the execution environment and was explicitly designed by the plan to route to human sign-off rather than auto-pass in that circumstance. This is not evidence of a defect — the recorded measurements are negative (no clipping observed) — but the measurement method (container-width narrowing standing in for viewport narrowing) falls short of the direct phone-viewport check the plan asked for, and this project's own history (CLAUDE.md) shows exactly this class of check has silently passed over real defects before.

---

_Verified: 2026-09-19_
_Verifier: Claude (gsd-verifier)_
