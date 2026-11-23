---
phase: 141-mobile-stats-sort
verified: 2026-11-23T22:47:56Z
status: human_needed
score: 36/36 must-haves verified
covered_files:
  - ".planning/phases/141-mobile-stats-sort/141-01-PLAN.md"
  - ".planning/phases/141-mobile-stats-sort/141-01-SUMMARY.md"
  - ".planning/phases/141-mobile-stats-sort/141-02-PLAN.md"
  - ".planning/phases/141-mobile-stats-sort/141-02-SUMMARY.md"
  - ".planning/phases/141-mobile-stats-sort/141-BROWSER-CHECK.md"
  - ".planning/phases/141-mobile-stats-sort/141-CONTEXT.md"
  - ".planning/phases/141-mobile-stats-sort/141-REVIEW.md"
  - "frontend/src/features/stats/AggregateStatsTable.test.tsx"
  - "frontend/src/features/stats/AggregateStatsTable.tsx"
  - "frontend/src/features/stats/StatsPage.tsx"
covered_digest: "v4:sha256:f817dbc7e9b0a2dafb2d04edbc02cef273ef2f87137de5de73ef29733f85b366"
covered_files_note: "141-REVIEW-DISPOSITION.md is left out on purpose, so recording the WR-01/IN dispositions does not stale this report. Any code or prose fix for WR-01 touches a covered file and correctly stales it."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "WHERE: no URL (a decision, not a screen). Choose the WR-01 disposition and triage IN-01 to IN-04 in 141-REVIEW-DISPOSITION.md. All five findings are still 'open'. CLAUDE.md rule 2(b) says found defects are fixed in this phase by default, or carried as a NAMED RESIDUAL with a written reason. WR-01 options: (a) add placeholderData: keepPreviousData to the aggregate useQuery in StatsPage.tsx, with a StatsPage.test.tsx regression test; (b) lift sorting into StatsPage; (c) accept the reset and correct the D-05 premise in 141-CONTEXT.md and the test name 'D-05: a sort on a column that still exists survives the tab change' (prose only)."
    expected: "141-REVIEW-DISPOSITION.md shows no 'open' row. Each finding is 'fixed' (with its regression test where behaviour changed) or 'skipped'/'deferred' with a written reason."
    why_human: "The review leaves the WR-01 fix choice to the operator, and the choice sets scope (a StatsPage change versus a prose correction). The verifier cannot pick it."
  - test: "WHERE: no URL (a record review). Confirm the two judgment-tier prohibitions: no real player name in the Phase 141 test fixtures, test titles, comments or commit messages (Plan 01), and no player name, screenshot or DOM dump in 141-BROWSER-CHECK.md (Plan 02)."
    expected: "Fixtures use Abe, Bea, Cleo, Dov and Eve only. The browser record holds measurements, labels and FNV-1a hashes only."
    why_human: "Judgment-tier prohibition. The verifier's verdict (clean: 0 matches against the local P01-P18 and team-form list over the whole phase diff, the commit messages and the phase docs) is non-authoritative."
  - test: "WHERE: http://localhost:5173/stats on a real phone (or a device-mode tab at 390x844 portrait, rotated to 844x390 landscape), By Tournament tab, the 'Sort by' control row above the player cards. Tap the select, choose Assists, tap the direction button, then rotate the device to landscape (past md) and back to portrait."
    expected: "Touch opens the listbox inside the screen and selects Assists. The button flips to ascending. After each rotation the table (landscape) or the cards (portrait) show Assists ascending in the same order, and the control reads 'Sort by Assists' with the ascending arrow."
    why_human: "Plan 02 measured in desktop Chrome through resized same-origin iframes, driven by element.click(). Touch input on the Radix Select and a real orientation change were not observed."
---

# Phase 141: Mobile Stats Sort Verification Report

**Phase Goal:** A manager on a phone can put the `/stats` player cards in the order they want. A "Sort by" select and a direction toggle sit above the cards, and they drive the same sort the desktop table's column headers drive, so the order never changes when the screen is resized or rotated across `md`.
**Verified:** 2026-11-23T22:47:56Z
**Status:** human_needed
**Re-verification:** No. This is the initial verification.

The goal is met in the code. All four roadmap success criteria and all 32 plan truths hold. Unit tests prove them, and the real-browser record shows them on the real page.
The status is `human_needed` for three reasons:
- all five code-review findings are still `open`, and CLAUDE.md rule 2(b) needs a disposition for each;
- the two judgment-tier prohibitions need a human sign-off;
- touch input and a real orientation change were never observed.

## Goal Achievement

### Observable Truths

Must-haves merged:
- the 4 roadmap success criteria (SC-1 to SC-4);
- the 22 Plan 01 truths;
- the 10 Plan 02 truths, with Plan 02's SC-1 to SC-4 restatements folded into the roadmap rows.

The total is 36.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | At 390/360 a "Sort by" select above the cards lists every visible desktop column (5, or 7 with Min/Game and % Min); choosing one reorders the cards; no horizontal scroll (STAT-25) | ✓ VERIFIED | `AggregateStatsTable.tsx:202-241`: the control row sits before the `stats-cards` stack, and its options come from `getSortOptions(columns)`. Tests "STAT-25: lists exactly the five…" and "…all seven…" pass. BROWSER-CHECK rows `390/360 open` list the 7 options with `listboxInside:true`, `min-game` gives `monotonic:true` and `cardsMatchTable:true`, and every row has `pageOverX:0` |
| SC-2 | A toggle beside the select flips asc/desc, the cards reverse, and the direction shows without opening the select (STAT-26) | ✓ VERIFIED | `handleSortDirectionToggle` (l.184). The icon, `aria-label` and sr-only `role=status` are at l.224-239. Test "STAT-26: the direction button flips the order…" passes. BROWSER-CHECK `390/360 pct-asc` reads `dir:"Sorted ascending. Switch to descending"` and `status:"Sorted by % Min, ascending"` |
| SC-3 | First load: Goals descending, the select reads Goals, the toggle reads descending, matching the desktop default (STAT-27) | ✓ VERIFIED | `DEFAULT_SORTING = [{id:'goals', desc:true}]` (l.69). Test "STAT-27: defaults to Goals descending…" passes. BROWSER-CHECK `390/360 default` reads `name:"Sort by Goals"` and `header:{Goals, descending}` |
| SC-4 | One sort: the select's Assists survives widening past md; a desktop header click survives narrowing, in the select, the toggle and the card order (STAT-27) | ✓ VERIFIED | One `useReactTable` instance feeds `BrandTable` (l.195) and the card list (l.249). There is no second state. Test "STAT-27: a desktop header click drives the phone select" passes. BROWSER-CHECK x1→x2 keeps hash `9c486fec` with Assists ascending, and x3→x4 keeps hash `642d4a28` with "Sort by Minutes" descending |
| P1-1 | STAT-25 control row: testid, `md:hidden flex items-center gap-2 mb-2`, directly above and outside the stack, options from getSortOptions, reorders both views | ✓ VERIFIED | l.203. Test "the control row sits directly above and outside the card stack…" checks `nextElementSibling === cards` and `md:hidden`. The "choosing Assists…" test checks both views |
| P1-2 | Exactly 5 or 7 options, no placeholder or "none" option, value always a listed column (D-01, D-05) | ✓ VERIFIED | `Select value={current.id}` comes from `effectiveSorting`, which is always valid. The option-list tests assert exact equality |
| P1-3 | Direction button (outline, icon), ArrowDown/ArrowUp, both aria-labels, sr-only status | ✓ VERIFIED | l.224-239. The STAT-26 test asserts the lucide classes, the labels and the status text |
| P1-4 | Defaults: accessible name "Sort by Goals" (aria-labelledby), button descending, status, desktop aria-sort descending, 4th tile Mins | ✓ VERIFIED | `aria-labelledby={prefixId valueId}` at l.209. STAT-27 and D-04 tests (Goals → `Mins` tile) |
| P1-5 | D-02: one SortingState, no sync effect; select → desktop aria-sort; header → select | ✓ VERIFIED | There is no `useEffect` in the file. Tests "choosing Assists…" (Goals header reads `none`) and "a desktop header click drives the phone select" |
| P1-6 | D-01: `enableSortingRemoval: false`, header cycles desc↔asc, never none | ✓ VERIFIED | l.167. The D-01 test passes, and SUMMARY records it red when the line is removed |
| P1-7 | Single column: `enableMultiSort: false`, shift-click replaces | ✓ VERIFIED | l.169. The shift-click test passes |
| P1-8 | D-03: first direction from `getFirstSortDir()`; explicit `sortDescFirst` on every column | ✓ VERIFIED | l.180, and l.78-123 (Player `false`, the rest `true`). The "choosing Player sorts ascending" test |
| P1-9 | Re-selecting the current column changes nothing | ✓ VERIFIED | Test "D-03: re-selecting…" passes. Note IN-01: Radix suppresses a same-value change, so the l.179 guard is unreachable and the test proves Radix's behaviour. The truth still holds |
| P1-10 | Button moves only desc↔asc; two presses restore; never unsorted | ✓ VERIFIED | The STAT-26 test presses twice and gets the start order back |
| P1-11 | D-04: 4 tiles; Min/Game or % Min tile with shared formatters; same className as tile 1; IN-02 comment updated | ✓ VERIFIED | `fourthTile` (l.58-66), comment l.267-270. The D-04 test asserts `50.0`, `42.5`, `—`, `61.3%` and className equality |
| P1-12 | Precision: desktop cells and the tile share the formatters; numeric sort (9.5 before 42.5) | ✓ VERIFIED | `formatMinPerGame`/`formatPctMinutes` are used in both the cells (l.113, l.124) and the tile. D-04 checks `desktopCell === tile`, and D-06 ascending gives Eve (9.5) before Bea (42.5) |
| P1-13 | A press negates `desc` only; the id never changes | ✓ VERIFIED | l.185 `[{ id: current.id, desc: !current.desc }]` |
| P1-14 | D-06 nulls last both ways; fixture orders as stated | ✓ VERIFIED | `?? undefined` plus `sortUndefined: 'last'` (l.108-123). The D-06 test asserts both stated orders (see IN-02 for the multi-null caveat) |
| P1-15 | D-05: a vanished column resets to Goals descending in the same render, with no "does not exist" error; not restored; Assists survives a flag change | ✓ VERIFIED | `effectiveSorting` plus the guarded render-time reset (l.154-159), and `state: { sorting: effectiveSorting }` (l.170). Both D-05 tests pass. The Assists-survives part is a component-level contract. On the real page it holds only on a cache hit (WR-01, see below) |
| P1-16 | Ties keep input order (Goals desc: Cleo, Eve, Abe, Dov, Bea) | ✓ VERIFIED | Asserted in the STAT-27 default test |
| P1-17 | A press reverses the values, not the ties (Bea, Dov, Eve, Abe, Cleo) | ✓ VERIFIED | Asserted in the STAT-26 test |
| P1-18 | Cards and desktop rows always share order | ✓ VERIFIED | Both render `table.getRowModel().rows`. Every test asserts `tableOrder() == cardOrder()`, and the browser rows all read `cardsMatchTable:true` |
| P1-19 | The control row is a sibling before the stack, outside it; the button count equals the row count; empty text unchanged | ✓ VERIFIED | The adjacency test, plus the pre-existing WR-02 card tests (still green) |
| P1-20 | Zero rows: no control row, empty text only, default sort still Goals desc; rows arriving show "Sort by Goals" | ✓ VERIFIED | The zero-rows rerender test |
| P1-21 | One row: the control renders and the button flips | ✓ VERIFIED | Test "STAT-26: with one row…" |
| P1-22 | Gate green; ≥25 tests in the file; D-01, multiSort, D-05 and D-06 tests red-checked | ✓ VERIFIED | Re-run by the verifier: `npm run lint` exit 0; `npm run test` 53 files / 701 tests passed on the first parallel run; `npm run build` built. `grep -c "it("` gives 25, with no `.only` or `.skip`. Red-checks are recorded in 141-01-SUMMARY, and commit `ab1577e0` fixed the D-05 test so it can go red |
| P2-1 | D-05 in the real page (both aggregates cached): Min/Game, then By Season, gives "Sort by Goals" with 5 options | ✓ VERIFIED | BROWSER-CHECK `tab-reset` reads `name:"Sort by Goals"` with options `[Player…Minutes]`, preceded by "Sort by Min/Game" |
| P2-2 | Synthetic data: backend bound to futbold_demo before /stats opened | ✓ VERIFIED | BROWSER-CHECK Setup quotes the `ps eww` line `SPRING_DATASOURCE_URL=…/futbold_demo` and the dataset shape. `scripts/seed-demo.{sql,sh}` are unchanged since `4b1037ea` (git diff --quiet) |
| P2-3 | Record holds layout facts only (no name, screenshot or DOM dump) | ✓ VERIFIED | Read in full: measurements, labels and hashes only. The name scan gave 0 matches |
| P2-4 | Widths 390/360 and 1024 only; 320 never measured | ✓ VERIFIED | `grep -c 320` gives 0 |
| P2-5 | Teardown: futbold_demo dropped, local/141 removed, seed scripts unchanged, ports restored | ✓ VERIFIED | `psql -lqt` lists no futbold_demo; `local/141` is absent; nothing listens on :8080 or :5173 (which matches the recorded pre-check state) |
| P2-6 | Any failing row fixed under rule 2(b) | ✓ VERIFIED | Vacuously true: all 13 rows passed, and no source change was made in Plan 02 (`git diff` shows only the two Plan 01 files) |
| P2-7 | (backstop) The control row fits one line at 390/360; "Sort by Min/Game" not clipped; no page scroll | ✓ VERIFIED | Directly observed in a real browser: every phone row reads `height:36`, `sameLine:true`, `triggerOverX:0`, `valueOverX:0`, `pageOverX:0`, including both `min-game` rows |
| P2-8 | (backstop) At 360 the 4th tile shows MIN/GAME and % MIN and up to 100.0% without clipping or wrapping | ✓ VERIFIED | `360 min-game` gives `labelOverX:0, labelWraps:0`. `360 pct-asc` gives `widest:"100.0%"`, `valueOverX:0`, `labelWraps:0` |
| P2-9 | (backstop) Crossing md and back keeps order, column and direction | ✓ VERIFIED | x1 to x4: identical hashes across each crossing, and header and select agree |
| P2-10 | (backstop) A press below md and a header click above md land on one state; the crossing is CSS-only, with no remount | ✓ VERIFIED | x1 (a press below md) shows in x2's header, and x3 (a header click) shows in x4's select. The BrandTable wrapper is `hidden md:block` and the stack is `md:hidden`. Resizing changes no query key, so StatsPage never unmounts the table |

**Score:** 36/36 truths verified (0 present but behaviour-unverified)

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| MUST NOT change the sort behaviour of any other table | test | ✓ Enforced. `enableSortingRemoval`/`enableMultiSort` appear only at `AggregateStatsTable.tsx:167,169`. `PlayerTable.test.tsx` is unedited since `4b1037ea` and its removal-cycle test (third header click gives `aria-sort none`) passes (re-run: 87/87 across AggregateStatsTable, PlayerTable and StatsPage tests) |
| MUST NOT visually rank players (no highlight on the sorted tile) | test | ✓ Enforced by the D-04 assertion `tilesOf('Abe')[3].className === tilesOf('Abe')[0].className`. No rank or accent markup in the card |
| MUST NOT put a real player name in fixtures, titles, comments or commits | judgment | Non-authoritative LLM verdict: clean. **Unverified prohibition: human review recommended** (human item 2) |
| MUST NOT put a name, screenshot or DOM dump in the repo, or open /stats on the real DB | judgment | Non-authoritative LLM verdict: clean (record read, datasource line present). **Unverified prohibition: human review recommended** (human item 2) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/AggregateStatsTable.tsx` | Control row, shared sort, D-01 to D-06 | ✓ VERIFIED | `verify.artifacts` 2/2 passed; 296 lines, substantive; rendered by `StatsPage.tsx:141` |
| `frontend/src/features/stats/AggregateStatsTable.test.tsx` | 15 new tests in "mobile sort control (Phase 141)" | ✓ VERIFIED | 25 tests total, all passing |
| `.planning/phases/141-mobile-stats-sort/141-BROWSER-CHECK.md` | 13 M rows, Verdict PASS, Teardown | ✓ VERIFIED | 13 rows present, `Verdict: PASS` line present |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| AggregateStatsTable (select, button) | the same useReactTable instance | `sorting: effectiveSorting` | ✓ WIRED | `verify.key-links` 4/4 (Plan 01) |
| AggregateStatsTable | `components/ui/select.tsx` | import | ✓ WIRED | l.12 |
| SortableHeader | AggregateStatsTable | `getToggleSortingHandler` | ✓ WIRED | `SortableHeader.tsx:32`, unchanged |
| StatsPage | AggregateStatsTable | `showPctMinutes={tab === 'by-tournament'}`, no key | ✓ WIRED | `StatsPage.tsx:141-146` |
| BROWSER-CHECK | AggregateStatsTable DOM contract | `stats-sort-controls` | ✓ WIRED | `verify.key-links` 2/2 (Plan 02) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| AggregateStatsTable cards and control | `data` → `table.getRowModel().rows` | `StatsPage` `useQuery(queryKeys.stats.aggregate…)` → `statsApi.getAggregateStats` | Yes. Measured against futbold_demo served by the :8080 backend (12 players) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Lint | `cd frontend && npm run lint` | exit 0, no output | ✓ PASS |
| Phase tests and shared-table guard | `npx vitest run …/AggregateStatsTable.test.tsx …/PlayerTable.test.tsx …/StatsPage.test.tsx` | 3 files, 87 tests passed | ✓ PASS |
| Full unit suite | `npm run test` | 53 files, 701 tests passed (first parallel run) | ✓ PASS |
| Type-check and build | `npm run build` | `✓ built` (chunk-size advisory only) | ✓ PASS |

### Probe Execution

Not applicable. The phase declares no `scripts/*/tests/probe-*.sh` probe and is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| STAT-25 | 141-01, 141-02 | A "Sort by" select below md listing every visible desktop column | ✓ SATISFIED | SC-1, P1-1, P1-2, P2-7 |
| STAT-26 | 141-01, 141-02 | A direction toggle beside the select | ✓ SATISFIED | SC-2, P1-3, P1-10 |
| STAT-27 | 141-01, 141-02 | One shared sort state (default Goals desc); resizing or rotating across md keeps the order | ✓ SATISFIED | SC-3, SC-4, P2-9, P2-10 |

REQUIREMENTS.md maps exactly STAT-25, STAT-26 and STAT-27 to Phase 141, and both plans claim all three. No requirement is orphaned.

### Code Review WR-01 Assessment (requested)

WR-01 is real. `StatsPage.tsx:136-147` renders `AggregateStatsTable` only when `!isLoading`, and the aggregate query has no `placeholderData`. So any change to a query key that is not yet cached (the first visit to a tab, or a filter change) unmounts the table, and the sort falls back to Goals descending.

**It does not contradict any success criterion or requirement:**
- SC-1 to SC-4 and STAT-25 to STAT-27 cover choosing, flipping, the default, and keeping one sort across a resize or rotation over `md`.
- A resize or rotation is a CSS-only swap (`hidden md:block` / `md:hidden`). It changes no query key, so it never reaches the `isLoading` branch. BROWSER-CHECK x1 to x4 show this.
- The goal's promise ("the order never changes when the screen is resized or rotated across md") holds.

**It does not violate the locked decision D-05 either, but it falsifies D-05's stated premise.**
- What D-05 decides holds on both paths. A vanished column resets to Goals descending and is not remembered: on a cache hit through the render-time reset, and on a cache miss through the remount.
- The premise is wrong only some of the time. 141-CONTEXT D-05 says "the component instance and its state persist across tabs". That is true only on a cache hit.
- Plan 01's truth "A sort on a column that still exists (Assists) survives the flag change" is verified as a component contract. On the real page it holds only when the target key is already cached. The test named "…survives the tab change" overstates this.
- So WR-01 is a WARNING, not a gap against the goal.

Under CLAUDE.md rule 2(b), WR-01 and IN-01 to IN-04 must still each be fixed in this phase, or carried as a NAMED RESIDUAL with a written reason. All five are `open` in 141-REVIEW-DISPOSITION.md, so this is human item 1.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `AggregateStatsTable.tsx` / `.test.tsx` | — | TBD, FIXME, XXX, TODO, HACK or PLACEHOLDER | None found | — |
| `AggregateStatsTable.tsx` | 179 | Unreachable re-select guard (IN-01) | ℹ️ Info | No behaviour impact. The D-03 test proves Radix's suppression, not the guard |
| `AggregateStatsTable.tsx` | 112, 123 | `sortUndefined:'last'` comparator inconsistent for 2+ nulls (IN-02) | ℹ️ Info | Order among several `—` rows depends on the engine. The fixture has one null row |
| `AggregateStatsTable.tsx` | 154 | Validity keyed on string headers (IN-03) | ℹ️ Info | A future non-string header would silently reset the sort |
| `AggregateStatsTable.tsx` | 58-66 | ids and labels duplicated in `fourthTile` (IN-04) | ℹ️ Info | A header rename would not reach the tile label |

The render-time `setSorting` (l.157-159) is not a defect. It is guarded and stops after one extra pass, because `DEFAULT_SORTING` is always valid. The review confirms it, and lint accepts it.

### Human Verification Required

#### 1. Disposition of WR-01 and IN-01 to IN-04

**WHERE:** no URL (a decision). The file is `.planning/phases/141-mobile-stats-sort/141-REVIEW-DISPOSITION.md`.
**Test:** Choose WR-01's fix: (a) `keepPreviousData` in StatsPage, with a regression test; (b) lift the sort into StatsPage; or (c) accept the reset and correct the D-05 premise and the test name. Then triage the four Info items.
**Expected:** No `open` rows. Each finding is `fixed`, or `skipped`/`deferred` with a written reason (rule 2(b)).
**Why human:** The review leaves the choice to the operator, and the options differ in scope.

#### 2. Judgment-tier prohibitions (names and record hygiene)

**WHERE:** no URL (a record review). The material is the Phase 141 diff (`git diff 4b1037ea HEAD`), its commit messages, and `141-BROWSER-CHECK.md`.
**Test:** Confirm that no real player name appears and that the browser record holds no screenshot or DOM dump.
**Expected:** Fabricated fixture names only (Abe, Bea, Cleo, Dov, Eve). The record holds measurements, labels and hashes only.
**Why human:** Judgment-tier. The verifier's clean verdict (0 matches against the local name list) is non-authoritative.

#### 3. Real touch device and orientation change

**WHERE:** http://localhost:5173/stats, By Tournament tab, the "Sort by" control row above the player cards. Use a real phone at 390x844 portrait, or a device-mode tab, rotated to landscape.
**Test:** Tap the select, choose Assists, tap the direction button, rotate to landscape (past md), then rotate back.
**Expected:** The listbox opens on touch inside the screen. Each orientation shows Assists ascending in the same order, and the control reads "Sort by Assists" with the up arrow.
**Why human:** Plan 02 drove resized iframes in desktop Chrome with `element.click()`. Touch on the Radix Select and a real orientation change were not observed.

### Gaps Summary

No gaps. Every roadmap success criterion, plan truth, artifact and key link is verified in code, and the frontend gate is green (re-run by the verifier: lint clean, 701/701 tests, build green). The real-browser record directly shows the layout and cross-md behaviour that jsdom cannot.

The phase cannot be marked `passed` while three things are open:
- the five code-review findings are undispositioned (CLAUDE.md rule 2(b));
- the two judgment-tier prohibitions need a human sign-off;
- touch input and a real orientation change were never observed.

WR-01 does not break any success criterion or requirement. It falsifies the D-05 premise and overstates one test's name, and needs the operator's fix choice.

---

_Verified: 2026-11-23T22:47:56Z_
_Verifier: Claude (gsd-verifier)_
