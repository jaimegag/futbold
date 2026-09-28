---
phase: 110-player-page-responsive-layout
verified: 2026-09-28T03:00:58Z
status: human_needed
score: 24/26 must-haves verified
covered_files:
  - .planning/phases/110-player-page-responsive-layout/110-01-PLAN.md
  - .planning/phases/110-player-page-responsive-layout/110-01-SUMMARY.md
  - .planning/phases/110-player-page-responsive-layout/110-02-PLAN.md
  - .planning/phases/110-player-page-responsive-layout/110-02-SUMMARY.md
  - .planning/phases/110-player-page-responsive-layout/110-03-PLAN.md
  - .planning/phases/110-player-page-responsive-layout/110-03-SUMMARY.md
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  - frontend/src/features/player-detail/PlayerPitchView.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
covered_digest: "v2:sha256:020fe7cc03bd9c96547e1a9941c2c8649610e3355f80a58be3d687721cceab68"
covered_files_note: "Per CLAUDE.md, REQUIREMENTS.md, ROADMAP.md and STATE.md are deliberately left out; requirement evidence is in the report body. 110-REVIEW-DISPOSITION.md is also left out because its three open info rows will be re-dispositioned after this report. Digest computed via verification.fingerprint at HEAD 352d0769."
behavior_unverified: 0
overrides_applied: 7
overrides:
  - must_have: "D-05 real-browser proof: a long tournament name wraps onto two or more lines with no ellipsis, ends inside the menu, and its checkbox sits level with the first line (checkbox top within 4px of the label top)"
    reason: "Developer checked it in a real browser at the 110-01 blocking checkpoint. The name wraps, with no ellipsis and no overflow. The checkbox sits vertically centred between the two lines, as the planner predicted from items-center in the shared MultiSelectDropdown. The developer accepted that as-is and chose Branch A, so the shared component was not changed. Verbatim reply is in 110-01-SUMMARY.md, 'Checkpoint Resolution'."
    accepted_by: "jaime (developer, 110-01 Task 1 checkpoint)"
    accepted_at: "2026-09-27T20:03:13Z"
  - must_have: "At 768px and wider the row is side by side with the same effective classes Phase 109 shipped: row width auto, Select w-40, dropdown wrapper flex-1 min-w-0 (VIEW-16, D-01, D-02)"
    reason: "Superseded by the WR-01 fix (commit 9f2774e9). The row's md:w-auto (a planner-discretion item, flagged in 110-01-PLAN.md's assumptions, not a locked decision) was dropped, so from md up the row keeps its 357px cap instead of shrinking to its content. D-01's intent, side by side from md up, still holds (md:flex-row is unchanged). Select md:w-40 and wrapper md:flex-1 md:min-w-0 are unchanged. Content-sized, the row let a single short selection leave the menu narrower than its own Select all / Clear bar, which is the crop class VIEW-16 targets."
    accepted_by: "jaime (developer), WR-01 disposition 'fixed' in 110-REVIEW-DISPOSITION.md (commit 581a77bf), the phase's one gap-closure round"
    accepted_at: "2026-09-27T20:41:24Z"
  - must_have: "Test F1 asserts the row carries flex-col, md:flex-row, w-full and md:w-auto"
    reason: "Same WR-01 fix (commit 9f2774e9). F1 now asserts that md:w-auto is ABSENT (IN-02, disposition 'fixed'). The orchestrator red-checked it: F1 failed on that assertion against the pre-fix source. The other F1 clauses (element ownership, flex-col, md:flex-row, w-full, max-w-[357px], trigger and wrapper classes) are unchanged."
    accepted_by: "jaime (developer), IN-02 disposition 'fixed' in 110-REVIEW-DISPOSITION.md (commit 581a77bf)"
    accepted_at: "2026-09-27T20:41:24Z"
  - must_have: "On /players/{id} with Pitch selected, at every viewport width including 640px and wider, the pitch takes the whole phone sizing branch ... PlayerPitchView turns this on by passing PositionPitchCard's new sizing prop as fluid (VIEW-17, D-06, D-07)"
    reason: "Only the mechanism clause is superseded. 110-03 (e192ed97) deleted the sizing prop, so PlayerPitchView no longer passes sizing=fluid. The outcome is stronger: PositionPitchCard now has exactly one cqw sizing, so the player page takes it at every width with no opt-in. C10 and C11 still pass with unchanged assertions."
    accepted_by: "jaime (operator decision at Phase 110 UAT test 4 / G-110-4; ROADMAP SC-4 and REQUIREMENTS VIEW-18 amended in commit 29eb2c96)"
    accepted_at: "2026-09-28T02:23:35Z"
  - must_have: "/stats' PitchView passes no sizing prop. PositionPitchCard's sizing defaults to viewport, where the branch is exactly the pre-phase viewport gate ... Test B-SC4 pins the desktop half at the /stats entry point (SC-4, D-06)"
    reason: "Reversed by the operator at UAT (VIEW-18, G-110-4). /stats must now keep its below-640px proportions at every width, so the viewport gate and desktop px formula were removed and B-SC4 was replaced by B-VIEW18. This is listed in 110-03-PLAN.md's <superseded> block."
    accepted_by: "jaime (operator decision at Phase 110 UAT test 4 / G-110-4; ROADMAP SC-4 and REQUIREMENTS VIEW-18 amended in commit 29eb2c96)"
    accepted_at: "2026-09-28T02:23:35Z"
  - must_have: "No new sizing constants. PHONE_PITCH_SIZING, phonePitchSizing, PHONE_MEDIA_QUERY, useIsPhoneViewport and PitchView are unchanged. The hook is still called unconditionally, and its result is overridden when sizing is fluid (D-06)"
    reason: "Only the PHONE_MEDIA_QUERY / useIsPhoneViewport half is superseded: both were deleted with the viewport gate (VIEW-18). The 'no new sizing constants' half still holds and was re-checked: PHONE_PITCH_SIZING, phonePitchSizing and PitchView are byte-identical to 29eb2c96."
    accepted_by: "jaime (operator decision at Phase 110 UAT test 4 / G-110-4; ROADMAP SC-4 and REQUIREMENTS VIEW-18 amended in commit 29eb2c96)"
    accepted_at: "2026-09-28T02:23:35Z"
  - must_have: "SC-4 real-browser proof at end-of-phase UAT. On /stats, Pitch, at 390 and 1024px, every dot's title, width, height and label and value font-sizes are identical between the phase HEAD and the phase-base PositionBreakdownTable.tsx"
    reason: "Old SC-4 ('/stats unchanged') was amended to VIEW-18 at UAT. It passed as UAT test 3 against the old criterion, and the proof it required is now intentionally false at 1024px. It is replaced by human item 1 below."
    accepted_by: "jaime (operator decision at Phase 110 UAT test 4 / G-110-4; ROADMAP SC-4 amended in commit 29eb2c96)"
    accepted_at: "2026-09-28T02:23:35Z"
re_verification:
  previous_status: human_needed
  previous_score: 16/19
  gaps_closed:
    - "G-110-4 (UAT test 4, VIEW-18): code closed by e192ed97. /stats pitch cards render cqw sizing at every viewport. Unit-proven and red-checked independently. Real-browser proof is still pending (human item 1)"
  resolved_since_previous:
    - "SC-2: passed at UAT test 1 (real browser), and 110-03 touched no filter-row file"
    - "Test-tier prohibition 'MUST NOT change the filter dropdown on /cards, /stats, /matches': the UAT test 1 human pass is its enforcement evidence, so it is no longer flagged"
    - "R1-IN-01 (idle matchMedia listener): dissolved. useIsPhoneViewport no longer exists anywhere in frontend/src"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "VIEW-18: the /stats pitch keeps its 639px proportions at 640px and wider. Follow 110-03-PLAN.md Task 2 human-check A: define q, L and C at 639px, store q() in localStorage key q110, then re-run all three at each wider width."
    expected: "WHERE: http://localhost:5173/stats, signed in as the manager, default filter, 'Actual Positions' section, Pitch toggle, % mode, Chrome DevTools Responsive at 639px, then 640px, 1024px and 1440px. At each wider width: localStorage.getItem('q110') === q() prints true. L() gives a minimum of 7.00 or more and a maximum under 14. C() prints []. Labels are bold and legible, with no drop to smaller fixed-px labels at 640. Expect the grid to go five-across at 1024 and 1440, making everything about 15% smaller in pixels than at 639 with the same proportions. Also expect no value printed on a dot at exactly half the row maximum, which the old desktop formula did print. Afterwards run localStorage.removeItem('q110'), and git status --porcelain -- frontend prints nothing."
    why_human: "jsdom cannot resolve cqw to pixels. B-VIEW18 and the rewritten STAT-17 test prove the component emits cqw at every viewport, not that cqw resolves against each card (container-type) or that labels stay legible and dots do not collide in the real grid."
  - test: "VIEW-17 re-check: the player-page pitch is unchanged by 110-03. Run 110-02-PLAN.md's ratio one-liner R at both widths and compare the two lists."
    expected: "WHERE: http://localhost:5173/players/{id}, signed in as the manager (pick a player with position minutes from http://localhost:5173/roster), Pitch tab, default filter, Chrome DevTools Responsive at 390px, then 1024px. The two lists are identical: same positions, same ratios to three decimals, same dots marked 'value'. This matches what passed at UAT test 2."
    why_human: "110-03 rewrote PositionPitchCard, which the player page renders. C1 to C11 pass with unchanged assertions and the formula is the same one the fluid branch used, but only a real browser resolves cqw against the 357px-capped pitch box."
  - test: "IN-03: the All Time tab's lone Select alignment from md up. It changed as a side effect of the WR-01 fix and was never browser-checked."
    expected: "WHERE: http://localhost:5173/players/{id}, signed in as the manager, Card tab, filter Select set to 'All Time', Chrome DevTools Responsive at 1024px (any width of 768px or more). The 160px Select now sits at the left edge of the 357px filter column, where before WR-01 it was centred over the card. Decide which look you want. Left-aligned is acceptable: record it in the IN-03 disposition row. If you want it centred, add md:justify-center to the filter row (PlayerDetailPage.tsx:196); the Season and Tournament tabs are unaffected because their dropdown's flex-1 slot absorbs the free space."
    why_human: "A visual design judgement on a user-reachable tab, and jsdom has no layout engine. F1 checks the All Time classes below md only."
---

# Phase 110: Player Page Responsive Layout Verification Report

**Phase Goal:** On `/players/{id}` (manager, session-viewer and token layouts), the Tournament filter dropdown is usable at narrow viewports, and the Pitch view's position bubbles scale with the pitch at wide viewports. This closes the two known layout rough edges on the player page. Gap G-110-4 extended the scope with VIEW-18: `/stats` pitch cards keep the same card-relative cqw sizing at every viewport.
**Verified:** 2026-09-28T03:00:58Z
**Status:** human_needed
**Re-verification:** Yes. This follows gap-closure plan 110-03 (commit `e192ed97`, VIEW-18 / G-110-4) and the code re-review (`243dd0d4`, 3 info items open). The previous pass was at 2026-09-27T20:43:03Z: human_needed, 16/19.

## What changed since the previous pass

- **UAT ran** (commit `29eb2c96`). Tests 1 (SC-2), 2 (SC-3) and 3 (old SC-4) passed. Test 4 raised G-110-4: the operator reversed "/stats unchanged", and ROADMAP SC-4 plus REQUIREMENTS VIEW-18 were amended in the same commit.
- **110-03 (`e192ed97`)** deleted `useIsPhoneViewport`, `PHONE_MEDIA_QUERY`, the `sizing` prop and the desktop px formula from `PositionPitchCard`. Every dot now comes from one `phonePitchSizing(entry.pct / denom)` call (PositionBreakdownTable.tsx:225). `PlayerPitchView.tsx` dropped `sizing="fluid"`.
- **Checked independently, not taken from the SUMMARY:**
  - **Scope.** `git diff --name-only 29eb2c96 HEAD -- frontend backend` lists exactly the 4 planned files. `PlayerDetailPage.*` and `multi-select-dropdown.tsx` are untouched.
  - **Gate removal.** A comment-filtered grep for `useIsPhoneViewport|PHONE_MEDIA_QUERY|matchMedia|useEffect|phoneSizing|'fluid'|'viewport'|}px` in PositionBreakdownTable.tsx has zero hits. `useIsPhoneViewport`/`PHONE_MEDIA_QUERY` appear nowhere in `frontend/src` except one stale test comment (re-review IN-01). No non-test `sizing=` call site exists.
  - **Constants.** The `PHONE_PITCH_SIZING`…`eslint-enable` region (23 lines) and `PitchView` (9 lines) are byte-identical to `29eb2c96` (empty `diff`).
  - **Player-page tests.** `git diff 29eb2c96 HEAD -- PlayerPitchView.test.tsx` is a single comment hunk inside C10. No assertion changed.
  - **Red-check, reproduced in a throwaway worktree.** The HEAD test file was run against the pre-plan `PositionBreakdownTable.tsx` from `29eb2c96`: `2 failed | 15 passed (17)`. The failures were `expected '47px' to contain 'cqw'` (rewritten STAT-17) and `expected '47px' to be '27cqw'` (B-VIEW18), exactly as the SUMMARY quotes. The worktree was removed afterwards.
  - **Targeted run at HEAD.** `vitest run` over PositionBreakdownTable, PlayerPitchView and PlayerDetailPage tests: **3 files / 50 tests passed**. The full gate (lint clean, 46 files / 567 tests, build OK) was run by the orchestrator after 110-03, and I did not re-run it.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC-1**: At 360px on `/players/{id}`, in all three layouts, the Tournament menu is not cropped, because the filter row stacks below md | ✓ VERIFIED | PlayerDetailPage.tsx is unchanged since the previous pass (row classes at :196). Real-browser checkpoint pass in 110-01-SUMMARY |
| 2 | **SC-2**: `/cards`, `/stats`, `/matches` filter rows unmodified, spot-checked in a real browser | ✓ VERIFIED | UAT test 1 `result: pass` (human, 360px and desktop). 110-03 touched no filter-row file (scope diff above), and `multi-select-dropdown.tsx` is byte-identical to 6e676b90 |
| 3 | **SC-3**: player-page bubbles and labels at 640px and wider are sized relative to the pitch, with their below-640 proportions | ? UNCERTAIN (human, backstop) | UAT test 2 passed before 110-03. 110-03 then rewrote the component the player page renders. It now takes the same formula unconditionally; C10 and C11 pass with unchanged assertions. The plan's backstop re-check (390 vs 1024) is pending: human item 2 |
| 4 | **SC-4 (amended, VIEW-18)**: on `/stats` Pitch at 640px and wider, each card keeps its below-640 proportions | ? UNCERTAIN (human, backstop) | Code and unit are VERIFIED (truths 20–24). Proportions in a real grid, label bounds and no collision are browser-only: human item 1 |
| 5 | **SC-5**: lint, test and build pass | ✓ VERIFIED | Orchestrator gate after 110-03: lint clean, 46 files / 567 tests, build OK. My targeted run: 50/50 |
| 6 | 110-01: below md the row stacks; from md up it is side by side with Select w-40 and wrapper flex-1 min-w-0 (row width auto) | PASSED (override) | WR-01 supersedes "row width auto". Everything else is unchanged |
| 7 | 110-01: one rule serves both dropdown slots; All Time's lone Select spans the column (below md) | ✓ VERIFIED | Unchanged. F1 passes. The md-up alignment side effect is human item 3 (IN-03) |
| 8 | 110-01: one `filterRow` edit is rendered by both return branches | ✓ VERIFIED | Unchanged |
| 9 | 110-01: F1 asserts md:w-auto | PASSED (override) | Inverted by IN-02 fix, red-checked |
| 10 | 110-01: D-05 checkbox level with the first line | PASSED (override) | Developer waived it at the checkpoint |
| 11 | 110-01: shared `MultiSelectDropdown` byte-identical | ✓ VERIFIED | `git diff --stat 6e676b90 HEAD -- …multi-select-dropdown.tsx` is empty |
| 12 | 110-01: empty list renders no dropdown | ✓ VERIFIED | Unchanged. F1 passes |
| 13 | 110-02: player page takes the phone branch at every width via `sizing="fluid"` | PASSED (override) | Outcome still holds with no opt-in. The mechanism was deleted by 110-03 |
| 14 | 110-02: `/stats` passes no sizing; the viewport default is the pre-phase gate (B-SC4) | PASSED (override) | Reversed by VIEW-18 |
| 15 | 110-02: no new constants; hook and media query unchanged and called unconditionally | PASSED (override) | Constants half re-verified (region diff empty). Hook half superseded (deleted) |
| 16 | 110-02: C11 gives identical dot and label styles on both sides of the 640px query | ✓ VERIFIED | Passes. It now holds by construction: nothing reads the viewport |
| 17 | Encoding edge (110-02 and 110-03 unit half): cqw resolves against the pitch box `[container-type:inline-size]` | ✓ VERIFIED | Class present at PositionBreakdownTable.tsx:215. B-VIEW18 and C10 assert it on the dot's parent. The browser `L()` bound is part of human item 1 |
| 18 | Empty and ordering edges: C3, C4, C8 and Test D unchanged and green; denominator clamped against NaN | ✓ VERIFIED | Tests pass. `denom` clamp at :200 |
| 19 | No UI-SPEC (D-08) | ✓ VERIFIED | No `*UI-SPEC*` in the phase dir |
| 20 | 110-03: `/stats` Pitch at every viewport sizes dots, labels and values in cqw from `phonePitchSizing` and prints by its `showValue` | ✓ VERIFIED | :225–230 is the only sizing path. `PitchView` (:314) renders `PositionPitchCard` with no viewport input |
| 21 | 110-03: `PositionPitchCard` has exactly one sizing. Gate, hook, listener, prop and px formula are removed; R1-IN-01 no longer exists | ✓ VERIFIED | Negative grep zero hits. `PositionPitchCardProps` has only `player`, `valueMode` and `showName` |
| 22 | 110-03: `PHONE_PITCH_SIZING`, `phonePitchSizing` and `PitchView` byte-identical; 98-03 floor tests green unchanged | ✓ VERIFIED | Region diffs empty. The floor tests are in the passing 17 |
| 23 | 110-03: B-VIEW18 (desktop default, CM 50 / ST 25 / GK 25) gives a 27cqw dot with equal height, the container-type class on the parent, cqw label and value, and no 25%. Red run quoted | ✓ VERIFIED | Test body read (asserts units and values, not class presence). Red run reproduced independently |
| 24 | 110-03 adjacency edge: rewritten STAT-17 test gets the same cqw width with the 640 query matching and not matching. Red run quoted | ✓ VERIFIED | Asserts `toBe(phoneWidth)` and no `px`. Red run reproduced |
| 25 | 110-03: player page unchanged. C1–C11 pass with no assertion changed; only C10's comment updated | ✓ VERIFIED | Comment-only diff. 11/11 pass |
| 26 | 110-02: old SC-4 backstop, `/stats` identical to phase base at 390 and 1024 | PASSED (override) | Superseded by amended SC-4. It passed as UAT test 3 against the old criterion |

**Score:** 24/26 truths verified: 17 VERIFIED plus 7 PASSED (override). The other 2 (SC-3 re-check, SC-4/VIEW-18) are real-browser-only backstops routed to human verification. None FAILED, and 0 are present-but-behavior-unverified.

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT change PHONE_PITCH_SIZING, phonePitchSizing or PitchView (110-03) | test | Enforced. The 98-03 floor tests pin the arithmetic, and my region diff against 29eb2c96 is empty |
| MUST NOT change the player page's pitch output (110-03) | test | Enforced at unit level: C1–C11 pass with unchanged assertions. The browser half is human item 2 |
| MUST NOT commit a screenshot, capture or DOM dump; MUST NOT leave the q110 key (110-03) | judgment | Non-authoritative verdict: holds for commits so far (e192ed97 and later add no image, html or json files). The q110 cleanup is checked in human item 1 |
| MUST NOT change the /stats pitch at any width (110-02) | test | **Superseded** by VIEW-18 (operator decision at UAT, 29eb2c96). Not a violation |
| MUST NOT change the filter dropdown on /cards, /stats, /matches or the trading card (110-01) | test | Enforced by human evidence: UAT test 1 passed in a real browser. Also byte-identical code. No longer flagged |
| MUST NOT truncate long tournament names (110-01) | judgment | Holds (unchanged) |
| MUST NOT leave phase-base PositionBreakdownTable.tsx in the tree (110-02) | judgment | Holds. `git status --porcelain` was clean at the start of this pass, and my red-check ran in a throwaway worktree that was removed |

### Deferred Items

None. The previous named residual (R1-IN-01, idle listener) was dissolved by 110-03.

### Advisory (New Scope, Unevidenced)

None blocking. The three re-review info items (IN-01 stale test comments, IN-02 wrong DOT_ALPHA premise, IN-03 All Time alignment) are recorded below. IN-03 is routed to human item 3 because it is a visible look choice.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | one cqw sizing, contains `phonePitchSizing(entry.pct / denom)` | ✓ VERIFIED | :225. No gate, prop or px formula |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | B-VIEW18 and rewritten STAT-17 | ✓ VERIFIED | Present, red-checked, passing |
| `frontend/src/features/player-detail/PlayerPitchView.tsx` | call site without the removed prop, `showName={false}` | ✓ VERIFIED | No `sizing=` |
| `frontend/src/features/player-detail/PlayerPitchView.test.tsx` | C1–C11 unchanged assertions | ✓ VERIFIED | 11/11 |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` / `.test.tsx` | filterRow and F1 (110-01) | ✓ VERIFIED | Unchanged since previous pass. 22/22 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| PitchView's PositionPitchCard call (/stats grid) | single cqw sizing | `phonePitchSizing(entry.pct / denom)` with no viewport input | ✓ WIRED | :225 and :314 |
| each pitch box | per-card cqw resolution | `[container-type:inline-size]` | ✓ WIRED | :215 |
| PlayerPitchView | same single sizing | `PositionPitchCard` import and render | ✓ WIRED | PlayerPitchView.tsx |
| `filterRow` | manager, session-viewer and token layouts | `{filterRow}` in both return branches | ✓ WIRED | Unchanged |

### Data-Flow Trace (Level 4)

Not applicable. This is a presentation-only change, and the data sources are unchanged since Phase 109.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| 110-03 scope | `git diff --name-only 29eb2c96 HEAD -- frontend backend` | the 4 planned files | ✓ PASS |
| Gate removed | comment-filtered negative grep on PositionBreakdownTable.tsx | 0 hits | ✓ PASS |
| Constants and PitchView untouched | awk region extract plus `diff` vs 29eb2c96 | empty | ✓ PASS |
| Red-first for new /stats tests | worktree with the pre-plan component and the HEAD test | 2 failed / 15 passed, `'47px'` assertions | ✓ PASS (red as expected) |
| Phase test files at HEAD | `npx vitest run` over 3 phase test files | 50/50 | ✓ PASS |
| Full gate | orchestrator after 110-03 | lint clean, 567/567, build OK | ✓ PASS (reported) |

### Probe Execution

Step 7c skipped: no PLAN declares a probe, and this is a UI phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VIEW-16 | 110-01 | Player-page Tournament dropdown not cropped at narrow widths; verified at 360px in a real browser | ✓ SATISFIED | Truths 1, 6–12. Checkpoint pass. Untouched by 110-03 |
| VIEW-17 | 110-02 | Player-page Pitch bubbles and labels sized relative to the pitch at 640px and wider | ✓ SATISFIED (code/unit, UAT test 2) / ? NEEDS HUMAN (post-110-03 re-check) | Truths 3, 13, 16, 25 |
| VIEW-18 | 110-03 | `/stats` Pitch cards card-relative at 640px and wider, with no switch to fixed px | ✓ SATISFIED (code/unit) / ? NEEDS HUMAN (browser) | Truths 4, 20–24 |

There are no orphaned requirements: REQUIREMENTS.md maps exactly VIEW-16, VIEW-17 and VIEW-18 to Phase 110, and each is claimed by one plan. One note: REQUIREMENTS.md already reads `[x]` / `Complete` for VIEW-18, although its real-browser proof (human item 1) has not run. That is premature but harmless. Reset it if item 1 fails.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| all 4 files modified by 110-03 | – | TBD / FIXME / XXX / TODO / HACK | none found | – |
| PlayerPitchView.test.tsx; PositionBreakdownTable.test.tsx | 162–163, 187–190; 260–279 | Re-review IN-01: comments still describe a deleted `useIsPhoneViewport` / "desktop formula"; `mockMatchMedia(true)` calls are now inert | ℹ️ Info | Assertions still valid. The comments mislead maintainers only |
| PositionBreakdownTable.tsx | 77–78 | Re-review IN-02: DOT_ALPHA comment says labels are "well under 18px", which is false on the player page (~27px max) | ℹ️ Info | The contrast conclusion still holds (4.5:1 is the stricter bar) |
| PlayerDetailPage.tsx | 196 | Re-review IN-03: All Time lone Select left-aligned from md up | ℹ️ Info | Human item 3 |

### Human Verification Required

UAT tests 1–3 from the previous round are done. Test 1 (SC-2) stays resolved. Test 2 (SC-3) needs a re-check because 110-03 rewrote the shared component. Test 3 (old SC-4) is superseded. Three items remain.

#### 1. VIEW-18: /stats pitch proportions at 640px and wider
**Test:** Follow 110-03-PLAN.md Task 2 human-check A: the q/L/C console functions, a q110 capture at 639px, and a comparison at each wider width.
**Expected:** WHERE: http://localhost:5173/stats, manager, default filter, "Actual Positions" section, Pitch toggle, % mode, DevTools Responsive at 639, then 640, 1024 and 1440px.
- `localStorage.getItem('q110') === q()` prints `true` at every width.
- `L()` shows a minimum of 7.00 or more and a maximum under 14.
- `C()` prints `[]`.
- Labels stay bold and legible. At 1024 and 1440 the grid is five across, so bubbles are about 15% smaller in pixels with the same proportions.
- A dot at exactly half the row maximum no longer prints its value. That is intended.

Afterwards run `localStorage.removeItem('q110')`, and confirm the working tree is clean.
**Why human:** jsdom cannot resolve cqw.

#### 2. VIEW-17 re-check: the player-page pitch is unchanged by 110-03
**Test:** Run the ratio one-liner R from 110-02-PLAN.md.
**Expected:** WHERE: http://localhost:5173/players/{id}, manager (a player with position minutes, from http://localhost:5173/roster), Pitch tab, default filter, DevTools Responsive at 390px, then 1024px. Both lists are identical: positions, ratios to 3 decimals and 'value' marks.
**Why human:** jsdom cannot resolve cqw.

#### 3. IN-03: All Time Select alignment from md up
**Test:** Look at the filter row with All Time selected.
**Expected:** WHERE: http://localhost:5173/players/{id}, manager, Card tab, filter Select set to "All Time", DevTools Responsive at 1024px. The Select sits at the left edge of the 357px column. Accept that look and note it in the IN-03 disposition, or ask for `md:justify-center` on the row at PlayerDetailPage.tsx:196.
**Why human:** This is a visual design choice, and it was never browser-checked.

### Gaps Summary

There are no gaps and no regressions. G-110-4 is closed in code. `PositionPitchCard` now has a single card-relative cqw sizing, and the viewport gate, sizing prop and desktop px formula were deleted rather than bypassed. I confirmed that independently with a negative grep, empty region diffs for the untouched constants and `PitchView`, a scope diff limited to the four planned files, and a reproduced red-first run of both re-pinned tests. The player page's tests are assertion-identical and green. The 110-02 truths and the prohibition that encoded "/stats unchanged" were reversed by the operator at UAT, and ROADMAP SC-4 was amended in `29eb2c96`. They are recorded as overrides, not failures. This was the phase's one gap-closure round (calibration rule 2).

The status stays `human_needed` for two real-browser backstops (VIEW-18 at 639/640/1024/1440, and the VIEW-17 re-check at 390/1024) plus one look decision (IN-03).

Housekeeping at close (not verifier work):
- Replace 110-UAT.md's round with the three items above.
- Disposition re-review IN-01 to IN-03.
- Move `.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md` to `completed/` by hand.
- Confirm the ROADMAP Phase 110 checkbox (still `[ ]`, which is correct for now) after UAT passes.

---

_Verified: 2026-09-28T03:00:58Z_
_Verifier: Claude (gsd-verifier)_
