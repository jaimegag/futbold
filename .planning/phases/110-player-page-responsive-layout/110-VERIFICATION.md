---
phase: 110-player-page-responsive-layout
verified: 2026-09-27T20:43:03Z
status: human_needed
score: 16/19 must-haves verified
covered_files:
  - .planning/phases/110-player-page-responsive-layout/110-01-PLAN.md
  - .planning/phases/110-player-page-responsive-layout/110-01-SUMMARY.md
  - .planning/phases/110-player-page-responsive-layout/110-02-PLAN.md
  - .planning/phases/110-player-page-responsive-layout/110-02-SUMMARY.md
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  - frontend/src/features/player-detail/PlayerPitchView.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
covered_digest: "v2:sha256:a965423db1cd1de6cecbf8cd1c02af4b303900d09a8a9a60cf0f0f1a5dbcd2ac"
covered_files_note: "Per CLAUDE.md, REQUIREMENTS.md / ROADMAP.md / STATE.md are deliberately not listed; requirement evidence is in the report body. Digest recomputed via verification.fingerprint after commit 9f2774e9."
behavior_unverified: 0
overrides_applied: 3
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
re_verification:
  previous_status: human_needed
  previous_score: 16/19
  gaps_closed: []
  resolved_since_previous:
    - "WR-01 (human item 4, developer decision): fixed in 9f2774e9. From md up the filter row keeps its 357px width. Live-measured by the orchestrator at desktop width, so the human item is dropped"
    - "IN-02: F1 now pins the absence of md:w-auto"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "SC-2: filter rows on /cards, /stats and /matches are unchanged. For each page, open every filter dropdown and compare against what you remember from before this phase."
    expected: "WHERE: http://localhost:5173/cards, http://localhost:5173/stats and http://localhost:5173/matches, signed in as the manager (no tab to pick), Chrome DevTools Responsive at 360px wide, then a desktop window 1280px or wider. Each filter row renders as before the phase. Each dropdown opens with its whole menu visible and no horizontal page scroll. Option checkboxes stay centred on their rows."
    why_human: "jsdom has no layout engine. Every file these pages render for their filter rows is byte-identical to the phase base (6e676b90), and the WR-01 fix touched only PlayerDetailPage.tsx and its test. That makes a regression very unlikely, but SC-2 asks for a real-browser spot-check, and that has not been run yet. This is also the only enforcement of the test-tier prohibition 'MUST NOT change the filter dropdown on /cards, /stats, /matches', because Branch A never built test M1."
  - test: "SC-3: the ratio of bubble width to pitch width on the player page matches the 390px view. Run 110-02-PLAN.md's ratio one-liner R in the DevTools console at each width."
    expected: "WHERE: http://localhost:5173/players/{id} as the manager (pick a player with position minutes from http://localhost:5173/roster), Pitch tab, default filter, Chrome DevTools Responsive at 390, 640, 1024 and 1440px. Then once at http://localhost:5173/players/{id}?token={token} (from 'Get Link'), Pitch tab, 1024px. Every list matches the 390px list: same positions, same ratios to three decimals, same dots marked 'value'. No bubble shrinks to a fixed pixel size at 640px or wider."
    why_human: "jsdom cannot resolve cqw to pixels. C10 and C11 prove that the player page always takes the cqw branch. They cannot prove that the rendered ratio holds in a real browser (container-type resolution, the 357px cap)."
  - test: "SC-4: /stats' pitch is identical before and after the phase. Follow 110-02-PLAN.md's human-check step B: capture with p110() at HEAD, swap in the phase-base PositionBreakdownTable.tsx, capture again and compare, then restore."
    expected: "WHERE: http://localhost:5173/stats, signed in as the manager, position-minutes section, Pitch toggle, default filter, Chrome DevTools Responsive at 390px and 1024px. At both widths, localStorage.getItem('p110-390') === p110() and localStorage.getItem('p110-1024') === p110() print true. Afterwards, git status --porcelain -- frontend prints nothing and both localStorage keys are removed."
    why_human: "B-SC4 and the unchanged STAT-17 tests pin the /stats default path in jsdom. SC-4 explicitly requires a real-browser before/after comparison."
---

# Phase 110: Player Page Responsive Layout Verification Report

**Phase Goal:** On `/players/{id}` (manager, session-viewer and token layouts), the Tournament filter dropdown is usable at narrow viewports, and the Pitch view's position bubbles scale with the pitch at wide viewports. This closes the two known layout rough edges on the player page.
**Verified:** 2026-09-27T20:43:03Z
**Status:** human_needed
**Re-verification:** Yes. This follows the post-review fix in commit `9f2774e9` (WR-01 and IN-02). The previous pass was at 2026-09-27T20:28:05Z: human_needed, 16/19.

SC-1 was amended during execution (commit `988ba220`, with its REQUIREMENTS.md twin `a9225600`). The narrow real-browser width is now **360px**, not 320px, by operator decision at the 110-01 checkpoint. This report verifies against the amended wording.

## What changed since the previous pass

Commit `9f2774e9` touches two files, `PlayerDetailPage.tsx` (+4/−2, one class removed plus a comment) and `PlayerDetailPage.test.tsx` (+4/−1). Here is the checked effect:

- **Row class string, before:** `flex w-full max-w-[357px] flex-col gap-2 mb-4 mx-auto md:w-auto md:flex-row md:items-center`
- **After:** `flex w-full max-w-[357px] flex-col gap-2 mb-4 mx-auto md:flex-row md:items-center` (PlayerDetailPage.tsx:196)
- **Below md (SC-1 / VIEW-16), no regression.** The only removed token is `md:`-prefixed. The unprefixed `w-full`, `max-w-[357px]` and `flex-col` that produce the stacked full-column layout are all still there. The Select trigger (`w-full md:w-40`, line 198) and both dropdown wrappers (`w-full md:w-auto md:flex-1 md:min-w-0`, lines 206 and 218) are byte-unchanged. `md:w-auto` on those wrappers is a separate token on a different element and is harmless: `md:flex-1` sizes them in the row.
- **From md up, D-01's intent holds.** `md:flex-row md:items-center` is unchanged, so the controls are still side by side. What changed is width. The row is now 357px (capped) rather than content-sized, so the dropdown wrapper gets `357 − 160 (md:w-40) − 8 (gap-2) = 189px`. That matches the orchestrator's live measurement below.
- **Scope.** `git diff --stat 9f2774e9~1 HEAD -- frontend` lists only those two files. `multi-select-dropdown.tsx` is still byte-identical to the phase base (`git diff --quiet 6e676b90 HEAD -- …` exits 0). No other page is touched.
- **Live evidence (orchestrator, Chrome, desktop ≥ md, http://localhost:5173/players/16, manager layout).** Tournament and Season triggers are both 189px, with "Season 2026-27" as the default single selection. Menu overflowX is 0, and "Clear" sits 12px inside the menu edge. Before the fix: Season trigger 107px, menu 101px, Clear 47px past the edge, overflowX 50. This is directly observed behaviour, so WR-01 needs no further human item.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC-1**: At 360px on `/players/{id}`, in the manager, session-viewer and token layouts, the open Tournament menu is not cropped on the right, because the filter row stacks below md the way `/matches` does | ✓ VERIFIED (regression-checked) | Unprefixed classes are unchanged by 9f2774e9 (see above). The trigger is `w-full` and the wrapper is `w-full`, so the menu (pinned to trigger width) equals the column: 328px at 360px, right edge 344 ≤ 360. The developer observed this in a real browser at the 110-01 checkpoint (320/360/390/767/768px, all three layouts): "Dropdown check: pass" (110-01-SUMMARY.md) |
| 2 | **SC-2**: `/cards`, `/stats` and `/matches` filter rows are unmodified, spot-checked in a real browser | ? UNCERTAIN (human) | Code half holds and was re-checked. The phase diff is still exactly 6 files. `multi-select-dropdown.tsx`, `CardsPage`, `StatsPage.tsx`, `MatchesPage.tsx` and `PlayerTradingCard.tsx` are byte-identical. The real-browser spot-check has not been run (Human item 1) |
| 3 | **SC-3**: at 640px and wider, player-page bubbles and labels are sized relative to the pitch width, with the proportions they have below 640px | ? UNCERTAIN (human, backstop) | Not touched by 9f2774e9. `PlayerPitchView.tsx:55` passes `sizing="fluid"`, so `phoneSizing` is true (PositionBreakdownTable.tsx:206). C10 and C11 pass. The real-browser ratio check is pending (Human item 2) |
| 4 | **SC-4**: `/stats`' own pitch renders identically at every width, confirmed by a real-browser comparison | ? UNCERTAIN (human, backstop) | Not touched by 9f2774e9. PitchView omits `sizing`, and the `'viewport'` default reduces to `isPhone`. B-SC4 passes. The real-browser before/after is pending (Human item 3) |
| 5 | **SC-5**: `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Re-run by me after 9f2774e9, in one run each: lint exit 0, build exit 0 (`tsc -b && vite build`), test exit 0 with **46 files / 567 tests passed** in a single parallel run. This matches the orchestrator's post-fix gate |
| 6 | Below md the row stacks, with Select and dropdown each full column width. From md up it is side by side with Select w-40 and wrapper flex-1 min-w-0 (row width: see override) | PASSED (override) | Below md: VERIFIED, classes unchanged. From md up: `md:flex-row`, `md:w-40`, `md:flex-1 md:min-w-0` are unchanged. The plan's "row width auto" clause is deliberately superseded by the WR-01 fix, which was developer-approved as the one gap-closure round (see `overrides`) |
| 7 | One rule serves both dropdown slots. With All Time, the lone Select spans the column | ✓ VERIFIED | Identical wrapper class strings at lines 206 and 218. F1 covers the Tournament, Season and All Time states |
| 8 | One markup edit to `filterRow`, rendered by both return branches (manager/session-viewer and token) | ✓ VERIFIED | `{filterRow}` sits at lines 294 (the `isManager` branch) and 342 (the token branch). 9f2774e9 edits only inside `filterRow` and its comment |
| 9 | F1 asserts which element carries which class, and a red run is quoted | PASSED (override) | Element-ownership assertions are unchanged and pass. The `md:w-auto` clause is now inverted (`toBe(false)`, IN-02) and red-checked by the orchestrator. The original red-first run is quoted in 110-01-SUMMARY |
| 10 | D-05: a long name wraps with no ellipsis, and its checkbox is level with the first line | PASSED (override) | Unchanged from the previous pass. The developer waived the centred checkbox at the checkpoint |
| 11 | Shared `MultiSelectDropdown` stays byte-identical unless the checkpoint required the opt-in | ✓ VERIFIED | `git diff --quiet 6e676b90 HEAD -- frontend/src/components/ui/multi-select-dropdown.tsx` exits 0 (re-run) |
| 12 | VIEW-16 empty edge: an empty season/tournament list renders no dropdown, and the lone Select is full width | ✓ VERIFIED | The guards at lines 205 and 217 are unchanged. F1's All Time state passes |
| 13 | Player-page pitch takes the whole phone branch at every width via `sizing="fluid"` | ✓ VERIFIED | Regression check: the file was not touched by 9f2774e9, and C10 passes in the full run |
| 14 | `/stats` passes no `sizing`, and the default is exactly the pre-phase viewport gate | ✓ VERIFIED | Regression check: not touched, B-SC4 passes |
| 15 | No new sizing constants, and the hook is still called unconditionally | ✓ VERIFIED | Regression check: not touched |
| 16 | C11: identical dot and label styles on both sides of the 640px query | ✓ VERIFIED | Passes in the full run |
| 17 | Encoding edge: cqw resolves against the pitch box (`[container-type:inline-size]`) | ✓ VERIFIED | Regression check: not touched |
| 18 | Empty and ordering edges: C3, C4 and C8 are unchanged and green | ✓ VERIFIED | Passes in the full run |
| 19 | No UI-SPEC produced (D-08) | ✓ VERIFIED | No `*UI-SPEC*` in the phase dir |

**Score:** 16/19 truths verified: 13 VERIFIED plus 3 PASSED (override). The other 3 (SC-2, SC-3, SC-4) are real-browser-only and routed to human verification. None FAILED; 0 are present-but-behavior-unverified.

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT change the filter dropdown on /cards, /stats, /matches or the trading card (110-01) | test | **Flagged: unverified-prohibition, human review recommended.** Deterministic evidence still holds: the shared component and all four callers are byte-identical, and 9f2774e9 is page-local. Test M1 was never built (Branch A). Covered by Human item 1 |
| MUST NOT truncate long tournament names (110-01) | judgment | Non-authoritative LLM-judge verdict: holds. The shared label markup is unchanged. The wider md-up menu (189px floor) only gives names more room |
| MUST NOT commit screenshots or DOM dumps of a real player's page (110-01, 110-02) | judgment | Non-authoritative verdict: holds. 9f2774e9 adds no image/html/json files. The orchestrator's live check is recorded as text only |
| MUST NOT change the /stats pitch at any width (110-02) | test | Enforced: B-SC4 and the STAT-17 desktop-px test are wired and pass. The browser half is Human item 3 |
| MUST NOT leave the phase-base PositionBreakdownTable.tsx in the working tree (110-02) | judgment | Holds: `git status --porcelain` was empty before this report was written |

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | IN-01: `useIsPhoneViewport` listener is still live under `sizing="fluid"` | Named residual (not a later phase) | 110-REVIEW-DISPOSITION.md: `deferred`, CLAUDE.md calibration rule 2. It is info-level: one idle listener, no visible effect. It is not a gap |

### Advisory (New Scope, Unevidenced)

None. The re-verification evidence gate found no new Blocker in the files 9f2774e9 modified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | `filterRow` with stacked-first classes, contains `md:flex-row` | ✓ VERIFIED | Line 196; rendered at 294 and 342 |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | F1 | ✓ VERIFIED | Present, `md:w-auto` absence pinned, passing |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | `sizing` prop plus `phoneSizing` | ✓ VERIFIED | Unchanged since previous pass |
| `frontend/src/features/player-detail/PlayerPitchView.tsx` | `sizing="fluid"` call site | ✓ VERIFIED | Unchanged since previous pass |
| `frontend/src/features/player-detail/PlayerPitchView.test.tsx` | C10, C11 | ✓ VERIFIED | Pass |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | B-SC4 | ✓ VERIFIED | Pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `filterRow` constant | manager, session-viewer and token layouts | `{filterRow}` under `{viewControls}` in both return branches | ✓ WIRED | Lines 294 and 342 |
| view Select trigger | stacked full-width row | `w-full md:w-40` | ✓ WIRED | Line 198 |
| PlayerPitchView's PositionPitchCard call | phone sizing branch | `sizing="fluid"` → `phoneSizing` true | ✓ WIRED | Unchanged |
| PositionBreakdownTable's PitchView | viewport-gated default | prop omitted → `sizing = 'viewport'` | ✓ WIRED | Unchanged |

### Data-Flow Trace (Level 4)

Not applicable. The phase changes presentation only, and so does the fix (one class token). The data sources are unchanged from Phase 109.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Lint | `npm run lint` | exit 0 | ✓ PASS |
| Type-check and build | `npm run build` | exit 0 | ✓ PASS |
| Full unit suite (one run) | `npm run test` | 46 files, 567/567 | ✓ PASS |
| Fix scope | `git diff --stat 9f2774e9~1 HEAD -- frontend` | 2 files, both PlayerDetailPage.* | ✓ PASS |
| Shared component untouched | `git diff --quiet 6e676b90 HEAD -- …/multi-select-dropdown.tsx` | exit 0 | ✓ PASS |
| WR-01 at desktop (orchestrator, live Chrome) | measure trigger/menu widths on /players/16 | triggers 189px, overflowX 0, Clear 12px inside the edge | ✓ PASS (observed) |

### Probe Execution

Step 7c skipped: no probe is declared in either PLAN, and this is a UI phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VIEW-16 | 110-01 | Player-page Tournament dropdown not cropped at narrow widths; filter moves onto its own row as on `/matches`; verified in a real browser at 360px | ✓ SATISFIED | Truths 1, 6–12. Below-md classes are unchanged by the fix. The fix also closes the same crop class from md up (WR-01), live-confirmed |
| VIEW-17 | 110-02 | Pitch bubbles and labels sized relative to pitch width at 640px and wider; `/stats` unchanged | ✓ SATISFIED (code and unit) / ? NEEDS HUMAN (browser) | Truths 13–18. SC-3 and SC-4 browser halves pending |

There are no orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| PlayerDetailPage.tsx, PlayerDetailPage.test.tsx | – | TBD / FIXME / XXX / TODO / HACK | none found | – |
| PositionBreakdownTable.tsx | 202 | IN-01: idle `matchMedia` listener under `sizing="fluid"` | ℹ️ Info | Named residual (deferred by the developer) |
| PlayerDetailPage.test.tsx | F1 | F1 is still a class-string change-detector (inherent to jsdom) | ℹ️ Info | The md-up layout proof now rests on the orchestrator's live measurement; the below-md proof rests on the checkpoint |

WR-01 is no longer listed: it was fixed in 9f2774e9 and live-confirmed.

### Human Verification Required

The previous item 4 (WR-01 decision) is **dropped**. The developer chose the fix, and the orchestrator measured its effect directly in Chrome at desktop width (evidence above). A further visual check would only repeat that measurement. Items 1–3 remain unchanged.

#### 1. SC-2: other pages' filter rows unchanged
**Test:** Open every filter dropdown on each page.
**Expected:** WHERE: http://localhost:5173/cards, http://localhost:5173/stats, http://localhost:5173/matches, as the manager, at 360px (DevTools Responsive) and at desktop 1280px or wider. Rows look as before, menus are fully visible, there is no horizontal page scroll, and checkboxes are centred.
**Why human:** jsdom has no layout engine. This also stands in for the unbuilt test-tier M1 prohibition check.

#### 2. SC-3: player-page ratio check
**Test:** Run the ratio one-liner R from 110-02-PLAN.md's human-check (step A).
**Expected:** WHERE: http://localhost:5173/players/{id} as the manager, Pitch tab, default filter, at 390/640/1024/1440px, then once at http://localhost:5173/players/{id}?token={token}, Pitch tab, 1024px. Every list is identical to the 390px list (positions, ratios to 3 decimals, 'value' marks).
**Why human:** jsdom cannot resolve cqw.

#### 3. SC-4: /stats before/after
**Test:** Follow 110-02-PLAN.md's human-check step B (p110 capture, base-file swap, compare, restore).
**Expected:** WHERE: http://localhost:5173/stats as the manager, position-minutes section, Pitch toggle, at 390px and 1024px. Both comparisons print `true`. `git status --porcelain -- frontend` is clean afterwards and the localStorage keys are removed.
**Why human:** SC-4 requires a real-browser comparison.

### Gaps Summary

There are no gaps and no regressions. The WR-01 fix removes one `md:`-prefixed class from the filter row. The below-md stacking that SC-1/VIEW-16 depends on is untouched. The side-by-side layout from md up (D-01's intent) is kept. The only change is that the row holds its 357px cap, so the dropdown and its menu are 189px wide whatever label is selected. That was live-measured, and it closes the crop class VIEW-16 targets at desktop widths too. The shared `MultiSelectDropdown` and every other page are byte-unchanged. The full frontend gate is green in a single parallel run.

Two plan-truth clauses ("row width auto" and "F1 asserts md:w-auto") no longer hold as written. Both deliberately encoded the pre-fix behaviour and are superseded by the developer-approved gap-closure round. They are recorded as overrides, not failures.

The phase stays `human_needed` only for SC-2, SC-3 and SC-4, the three roadmap criteria that explicitly require real-browser evidence.

Housekeeping at close (not verifier work):
- `110-UAT.md` still lists test 4 (WR-01 decision) as pending. Remove it, or mark it resolved by 9f2774e9, so UAT matches this report.
- Move `.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md` to `completed/` by hand.
- Confirm the ROADMAP Phase 110 checkbox after UAT.

---

_Verified: 2026-09-27T20:43:03Z_
_Verifier: Claude (gsd-verifier)_
