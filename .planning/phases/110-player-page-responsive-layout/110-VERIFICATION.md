---
phase: 110-player-page-responsive-layout
verified: 2026-09-27T20:28:05Z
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
covered_digest: "v2:sha256:7dd0e8e948c1e123ad60aeb15a11944908fab5a15705493fb08906eafae7d218"
covered_files_note: "Per CLAUDE.md, REQUIREMENTS.md / ROADMAP.md / STATE.md are deliberately not listed; requirement evidence is in the report body."
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "D-05 real-browser proof: a long tournament name wraps onto two or more lines with no ellipsis, ends inside the menu, and its checkbox sits level with the first line (checkbox top within 4px of the label top)"
    reason: "Developer checked it in a real browser at the 110-01 blocking checkpoint. The name wraps, with no ellipsis and no overflow. The checkbox sits vertically centred between the two lines, as the planner predicted from items-center in the shared MultiSelectDropdown. The developer accepted that as-is and chose Branch A, so the shared component was not changed. Verbatim reply is in 110-01-SUMMARY.md, 'Checkpoint Resolution'."
    accepted_by: "jaime (developer, 110-01 Task 1 checkpoint)"
    accepted_at: "2026-09-27T20:03:13Z"
human_verification:
  - test: "SC-2: filter rows on /cards, /stats and /matches are unchanged. For each page, open every filter dropdown and compare against what you remember from before this phase."
    expected: "WHERE: http://localhost:5173/cards, http://localhost:5173/stats and http://localhost:5173/matches, signed in as the manager (no tab to pick), Chrome DevTools Responsive at 360px wide, then a desktop window 1280px or wider. Each filter row renders as before the phase. Each dropdown opens with its whole menu visible and no horizontal page scroll. Option checkboxes stay centred on their rows."
    why_human: "jsdom has no layout engine. Every file these pages render for their filter rows is byte-identical to the phase base (6e676b90). That makes a regression very unlikely, but SC-2 asks for a real-browser spot-check, and that has not been run yet. This is also the only enforcement of the test-tier prohibition 'MUST NOT change the filter dropdown on /cards, /stats, /matches', because Branch A never built test M1."
  - test: "SC-3: the ratio of bubble width to pitch width on the player page matches the 390px view. Run 110-02-PLAN.md's ratio one-liner R in the DevTools console at each width."
    expected: "WHERE: http://localhost:5173/players/{id} as the manager (pick a player with position minutes from http://localhost:5173/roster), Pitch tab, default filter, Chrome DevTools Responsive at 390, 640, 1024 and 1440px. Then once at http://localhost:5173/players/{id}?token={token} (from 'Get Link'), Pitch tab, 1024px. Every list matches the 390px list: same positions, same ratios to three decimals, same dots marked 'value'. No bubble shrinks to a fixed pixel size at 640px or wider."
    why_human: "jsdom cannot resolve cqw to pixels. C10 and C11 prove that the player page always takes the cqw branch. They cannot prove that the rendered ratio holds in a real browser (container-type resolution, the 357px cap)."
  - test: "SC-4: /stats' pitch is identical before and after the phase. Follow 110-02-PLAN.md's human-check step B: capture with p110() at HEAD, swap in the phase-base PositionBreakdownTable.tsx, capture again and compare, then restore."
    expected: "WHERE: http://localhost:5173/stats, signed in as the manager, position-minutes section, Pitch toggle, default filter, Chrome DevTools Responsive at 390px and 1024px. At both widths, localStorage.getItem('p110-390') === p110() and localStorage.getItem('p110-1024') === p110() print true. Afterwards, git status --porcelain -- frontend prints nothing and both localStorage keys are removed."
    why_human: "B-SC4 and the unchanged STAT-17 tests pin the /stats default path in jsdom. SC-4 explicitly requires a real-browser before/after comparison."
  - test: "WR-01 decision (code review, not a success-criterion failure). Confirm whether the Season/Tournament menu is narrower than its own 'Select all / Clear' action bar from md up, then decide: record it as a named residual, or fix it page-locally."
    expected: "WHERE: http://localhost:5173/players/{id} as the manager, any view tab (the filter row sits above Card/Stats/Pitch), filter set to By Season with a single season (e.g. '2025') selected, desktop window at 1024px. Open the Season dropdown. Expected per the review: the menu is about 81px wide and the action bar is about 167px, so the buttons spill past the menu border. If confirmed, pick one: (a) named residual, carried forward; or (b) a one-class page-local fix (md:min-w-[12rem] on the dropdown wrapper, or md:w-full on the row), which the shared MultiSelectDropdown does not need."
    why_human: "The reviewer measured this on a headless-Chrome replica of the box model, not in the live app. It was inherited unchanged from Phase 109 at md and up, and D-01 deliberately preserved that. No success criterion covers md and up, so this is a scope decision for the developer, not a verifier verdict."
---

# Phase 110: Player Page Responsive Layout Verification Report

**Phase Goal:** On `/players/{id}` (manager, session-viewer and token layouts), the Tournament filter dropdown is usable at narrow viewports, and the Pitch view's position bubbles scale with the pitch at wide viewports. This closes the two known layout rough edges on the player page.
**Verified:** 2026-09-27T20:28:05Z
**Status:** human_needed
**Re-verification:** No. This is the initial verification.

SC-1 was amended during execution (commit `988ba220`, with its REQUIREMENTS.md twin `a9225600`). The narrow real-browser width is now **360px**, not 320px, by operator decision at the 110-01 checkpoint. This report verifies against the amended wording.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC-1**: At 360px on `/players/{id}`, in the manager, session-viewer and token layouts, the open Tournament menu is not cropped on the right, because the filter row stacks below md the way `/matches` does | ✓ VERIFIED | Code: `filterRow` inner row is `flex w-full max-w-[357px] flex-col … md:flex-row` (PlayerDetailPage.tsx:194). The trigger is `w-full` and the wrapper is `w-full`, so the menu (pinned to trigger width) equals the column. At 360px that is 328px, starting at x=16, so its right edge is at 344 ≤ 360. Behaviour: the developer observed it in a real browser at the 110-01 blocking checkpoint (320/360/390/767/768px, all three layouts). Verbatim reply: "Dropdown check: pass" (110-01-SUMMARY.md) |
| 2 | **SC-2**: `/cards`, `/stats` and `/matches` filter rows are unmodified, spot-checked in a real browser | ? UNCERTAIN (human) | Code half holds. `git diff 6e676b90 HEAD` touches only 6 files. `multi-select-dropdown.tsx`, `CardsPage`, `StatsPage.tsx`, `MatchesPage.tsx` and `PlayerTradingCard.tsx` are byte-identical. The real-browser spot-check has not been run (Human item 1) |
| 3 | **SC-3**: at 640px and wider, player-page bubbles and labels are sized relative to the pitch width, with the proportions they have below 640px | ? UNCERTAIN (human, backstop) | Branch proven in jsdom. `PlayerPitchView.tsx:55` passes `sizing="fluid"`, which makes `phoneSizing = sizing === 'fluid' \|\| isPhone` true (PositionBreakdownTable.tsx:206). C10 and C11 pass. The real-browser ratio check is pending (Human item 2) |
| 4 | **SC-4**: `/stats`' own pitch renders identically at every width, confirmed by a real-browser comparison | ? UNCERTAIN (human, backstop) | `PitchView` calls `<PositionPitchCard … />` with no `sizing` (PositionBreakdownTable.tsx:328). The default `'viewport'` reduces `phoneSizing` to `isPhone`, and B-SC4 pins the desktop px path. The real-browser before/after is pending (Human item 3) |
| 5 | **SC-5**: `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | Run by me: lint exit 0; build exit 0 (`tsc -b && vite build`). My one full `npm run test` run had 561/567 passing. The other 6 were five `Test timed out in 5000ms` and one `findByText` under load, spread across 5 files: MatchEventTable, PlayerDetailPage (UX-07 token-layout test, which this phase did not change), PlayerTradingCard ×2, GetLinkDialog, PlayerTable. I re-ran those 5 files plus the two pitch test files with `--no-file-parallelism`: 7 files, 125/125 pass. This is the documented parallel flakiness on this box (MEMORY: frontend-vitest-parallel-flakiness). Both executor runs reported 564/567 green on the full suite |
| 6 | Below md the row stacks, with Select and dropdown each full column width. From md up the effective classes equal Phase 109's (row auto width, Select w-40, wrapper flex-1 min-w-0) | ✓ VERIFIED | Diff at PlayerDetailPage.tsx:194/196/204/216: `md:w-auto md:flex-row md:items-center`, `w-full md:w-40`, `w-full md:w-auto md:flex-1 md:min-w-0`. F1 passes |
| 7 | One rule serves both dropdown slots. With All Time, the lone Select spans the column | ✓ VERIFIED | Identical wrapper class string at lines 204 and 216. F1 covers the Tournament, Season and All Time states |
| 8 | One markup edit to `filterRow`, rendered by both return branches (manager/session-viewer and token) | ✓ VERIFIED | `{filterRow}` sits at lines 292 (the `isManager` branch; `isManager = !!user`, which covers the session viewer) and 340 (the token branch). No other hunk outside `filterRow` and its comment |
| 9 | F1 asserts which element carries which class, and a red run is quoted | ✓ VERIFIED | F1 locates the row as `combobox.parentElement` and checks that wrapper and Select share it. It asserts `w-40` is absent. It passes in my serial run. The red-first run is quoted in 110-01-SUMMARY (1 failed / 21 passed) |
| 10 | D-05: a long name wraps with no ellipsis, and its checkbox is level with the first line | PASSED (override) | Wrap with no ellipsis was observed at the checkpoint. The checkbox is centred rather than on the first line, which the developer waived (see `overrides`) |
| 11 | Shared `MultiSelectDropdown` stays byte-identical unless the checkpoint required the opt-in | ✓ VERIFIED | `git diff --quiet 6e676b90 HEAD -- frontend/src/components/ui/multi-select-dropdown.tsx` exits 0. Branch A was taken, so there is no `narrowColumn` and no `multi-select-dropdown.test.tsx` |
| 12 | VIEW-16 empty edge: an empty season/tournament list renders no dropdown, and the lone Select is full width | ✓ VERIFIED | The `sortedSeasons.length > 0` and `tournaments.length > 0` guards are unchanged (lines 203, 215). F1's All Time state pins the lone-Select classes |
| 13 | Player-page pitch takes the whole phone branch (dot, label, value, `showValue`) at every width via `sizing="fluid"` | ✓ VERIFIED | All four ternaries read `phoneSizing` (lines 251–254). C10 passes (27cqw dot, cqw fonts, no 25% printed). The red-first run is quoted (`expected '47px' to be '27cqw'`) |
| 14 | `/stats` passes no `sizing`, and the default is exactly the pre-phase viewport gate | ✓ VERIFIED | `sizing = 'viewport'` default (line 201). The only caller without the prop is PitchView:328. B-SC4 passes (47px, 8.5px, 7.5px, two 25% values) |
| 15 | No new sizing constants. `PHONE_PITCH_SIZING`, `phonePitchSizing`, `PHONE_MEDIA_QUERY`, `useIsPhoneViewport` and `PitchView` are unchanged, and the hook is still called unconditionally | ✓ VERIFIED | The diff has one hunk in PositionPitchCard's props/signature and one on the four ternaries. `const isPhone = useIsPhoneViewport();` is unchanged at line 202 |
| 16 | C11: identical dot and label styles on both sides of the 640px query | ✓ VERIFIED | C11 passes. It also asserts cqw, so both sides can't be px |
| 17 | Encoding edge: cqw resolves against the pitch box (`[container-type:inline-size]`) | ✓ VERIFIED | Line 234 carries the class. C10 asserts it on the dot's parent |
| 18 | Empty and ordering edges: C3, C4 and C8 are unchanged and green | ✓ VERIFIED | PlayerPitchView.test.tsx diff has 0 removed lines (additions only), and all 11 tests pass |
| 19 | No UI-SPEC produced (D-08) | ✓ VERIFIED | No `*UI-SPEC*` in the phase dir |

**Score:** 16/19 truths verified (15 VERIFIED + 1 PASSED override). The other 3 (SC-2, SC-3, SC-4) are real-browser-only and routed to human verification. None FAILED; 0 are present-but-behavior-unverified.

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT change the filter dropdown on /cards, /stats, /matches or the trading card (110-01) | test | **Flagged: unverified-prohibition, human review recommended.** Deterministic evidence holds: the shared component and all four callers are byte-identical. The planned wired test M1 was never built (Branch A), so no test enforces it. Covered by Human item 1 |
| MUST NOT truncate long tournament names (110-01) | judgment | Non-authoritative LLM-judge verdict: holds. The shared label markup is unchanged, and the developer observed wrapping with no ellipsis |
| MUST NOT commit screenshots or DOM dumps of a real player's page (110-01, 110-02) | judgment | Non-authoritative verdict: holds. The phase diff contains no image/html/json files outside `.planning/` |
| MUST NOT change the /stats pitch at any width (110-02) | test | Enforced: B-SC4 and the STAT-17 desktop-px test are wired and pass. The 110-02 default-mutation red-check confirms they bite. The browser half is Human item 3 |
| MUST NOT leave the phase-base PositionBreakdownTable.tsx in the working tree (110-02) | judgment | Holds: `git status --porcelain` is empty |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | `filterRow` with stacked-first classes, contains `md:flex-row` | ✓ VERIFIED | Line 194; rendered at 292 and 340 |
| `frontend/src/features/player-detail/PlayerDetailPage.test.tsx` | F1 | ✓ VERIFIED | Present and passing (22/22 serial) |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | `sizing` prop plus `phoneSizing` | ✓ VERIFIED | Lines 193, 201, 206, 251–254 |
| `frontend/src/features/player-detail/PlayerPitchView.tsx` | `sizing="fluid"` call site | ✓ VERIFIED | Line 55 |
| `frontend/src/features/player-detail/PlayerPitchView.test.tsx` | C10, C11 | ✓ VERIFIED | 11/11 pass |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | B-SC4 | ✓ VERIFIED | 17/17 pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `filterRow` constant | manager, session-viewer and token layouts | `{filterRow}` under `{viewControls}` in both return branches | ✓ WIRED | Lines 291–292 and 339–340 |
| view Select trigger | stacked full-width row | `w-full md:w-40` | ✓ WIRED | Line 196 |
| PlayerPitchView's PositionPitchCard call | phone sizing branch | `sizing="fluid"` → `phoneSizing` true | ✓ WIRED | PlayerPitchView.tsx:55 → PositionBreakdownTable.tsx:206 |
| PositionBreakdownTable's PitchView | viewport-gated default | prop omitted → `sizing = 'viewport'` | ✓ WIRED | Lines 201 and 328 |

### Data-Flow Trace (Level 4)

Not applicable. The phase changes presentation only (class strings and a sizing-branch selector). The data sources (`usePlayerStatsFilter` and the position-minutes query) are unchanged from Phase 109.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Lint | `npm run lint` | exit 0 | ✓ PASS |
| Type-check and build | `npm run build` | exit 0, built | ✓ PASS |
| Full unit suite (one run) | `npm run test` | 561/567. The 6 failures were load timeouts in 5 files | see SC-5 |
| Failing files plus phase tests, serial | `npx vitest run --no-file-parallelism <7 files>` | 7 files, 125/125 | ✓ PASS |
| F1 / C10 / C11 / B-SC4 | included in the serial run above | pass | ✓ PASS |

### Probe Execution

Step 7c skipped: no probe is declared in either PLAN, and this is a UI phase, not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VIEW-16 | 110-01 | Player-page Tournament dropdown not cropped at narrow widths; the filter moves onto its own row as on `/matches`; verified in a real browser at 360px | ✓ SATISFIED | Truths 1, 6–12. Real-browser proof taken at the 110-01 checkpoint |
| VIEW-17 | 110-02 | Pitch bubbles and labels sized relative to pitch width at 640px and wider; `/stats` unchanged | ✓ SATISFIED (code and unit) / ? NEEDS HUMAN (browser) | Truths 13–18. SC-3 and SC-4 browser halves pending |

Both requirement IDs mapped to Phase 110 are claimed by a plan. There are no orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (6 changed files) | – | TBD / FIXME / XXX / TODO / HACK | none found | – |
| PlayerDetailPage.tsx | 194, 204, 216 | WR-01: from md up, `md:w-auto` keeps the row content-sized, so the menu can be narrower than its action bar (about 81px vs about 167px with a single short season) | ⚠️ Warning (named residual candidate) | Inherited unchanged from Phase 109 and deliberately preserved by D-01. **Does not fail any success criterion.** SC-1 and VIEW-16 are scoped to narrow widths, where the row stacks full-width. No SC covers md and up. Replica-measured by the reviewer, not confirmed in the live app. Routed to Human item 4 as a decision. Not fixed here |
| PositionBreakdownTable.tsx | 202 | IN-01: `useIsPhoneViewport` listener is still live under `sizing="fluid"` | ℹ️ Info | Harmless; required by the rules of hooks |
| PlayerDetailPage.test.tsx | F1 | IN-02: F1 is a class-string change-detector | ℹ️ Info | The best jsdom can do. Layout proof rests on the checkpoint |
| frontend suite | – | 6 parallel-load timeouts in unchanged tests | ℹ️ Info | Known box flakiness. All pass serially. Not caused by this phase |

### Human Verification Required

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

#### 4. WR-01: decide whether it becomes a named residual or gets fixed
**Test:** Open the Season dropdown with a single short season selected.
**Expected:** WHERE: http://localhost:5173/players/{id} as the manager, any view tab, By Season with '2025' only, desktop 1024px. If the menu is narrower than its "Select all / Clear" bar, choose between a named residual and the one-class page-local fix.
**Why human:** This is a scope decision. It was measured on a replica, it is not a success-criterion failure, and it was inherited from Phase 109.

### Gaps Summary

There are no gaps. Both requirement IDs are implemented and wired. The stacked filter row is one constant rendered in both layout branches. The `sizing="fluid"` opt-in reaches all four sizing conditions, and `/stats`' default path reduces to exactly the pre-phase gate. Each behaviour is pinned by a test that was red-checked against the phase base.

The phase cannot be marked `passed` yet, because three roadmap criteria (SC-2, SC-3, SC-4) explicitly require real-browser evidence that jsdom cannot give, and none of those checks has been run. WR-01 is recorded for a developer decision. It does not block the phase, because no success criterion covers md and up and the behaviour predates Phase 110. Under CLAUDE.md calibration rule 2, recording it as a named residual is a legitimate close.

Housekeeping at close (not verifier work):
- Move `.planning/todos/pending/2026-09-27-tournament-dropdown-cropped-below-360px.md` to `completed/` by hand. It is still pending.
- Confirm the ROADMAP Phase 110 checkbox. It is still `[ ]`.

---

_Verified: 2026-09-27T20:28:05Z_
_Verifier: Claude (gsd-verifier)_
