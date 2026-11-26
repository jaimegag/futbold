---
phase: 143-frontend-residuals
verified: 2026-11-26T08:06:07Z
status: human_needed
score: 20/20 must-haves verified (4/4 roadmap success criteria)
covered_files:
  - .planning/phases/143-frontend-residuals/143-01-PLAN.md
  - .planning/phases/143-frontend-residuals/143-01-SUMMARY.md
  - .planning/phases/143-frontend-residuals/143-02-PLAN.md
  - .planning/phases/143-frontend-residuals/143-02-SUMMARY.md
  - .planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md
  - .planning/phases/143-frontend-residuals/COVERAGE.md
  - frontend/src/features/stats/AggregateStatsTable.test.tsx
  - frontend/src/features/stats/AggregateStatsTable.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/statsSorting.ts
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
covered_digest: "v4:sha256:249254fd6f571cbe055253e9e1ca811691ba9b2850178c56193787d4fb899f22"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "WHERE: no URL (a record review). Read the phase diff (git diff e61b1648 HEAD -- frontend/), the phase commit messages (git log e61b1648..HEAD) and .planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md. Confirm the six judgment-tier prohibitions: no real player name in a fixture, test title, comment or commit message (both plans); no player name, screenshot or DOM dump in the browser record, and /stats never opened against the real futbold database; no sort persistence beyond the page; the visible '+N more' text and the card/rank context in the toggle name kept; the archived 105-CONTEXT.md untouched."
    expected: "Fixtures use only fabricated names (Abe, Bea, Cleo, Dov, Eve; Ada to Gia). The record holds layout numbers, labels and order hashes only, with the futbold_demo datasource line in Setup. You recognise no real name anywhere in the diff or the messages."
    why_human: "Judgment-tier prohibitions are never passed on the verifier's own verdict. The verifier's verdict is clean (see Prohibitions), but it is not authoritative, and the datasource binding during the browser check cannot be observed again after teardown."
  - test: "WHERE: http://localhost:5173/stats signed in as the manager, on synthetic futbold_demo data only (never the real futbold database), at a width where the Top Scorers card shows a '+N more' toggle (any width; desktop is fine). Turn on macOS Voice Control (or iOS Voice Control on a phone) and say 'click plus 4 more' (use the number the button shows). Then say 'click show less'."
    expected: "The first phrase expands that rank's list and the button reads 'Show less'. The second collapses it again. The same works on http://localhost:5173/tournaments/:id for a tournament whose Top Performers section shows a toggle."
    why_human: "The accessible name is proven in code and tests ('+4 more top scorers tied at 5 goals' starts with the visible '+4 more'). Whether the speech engine turns the spoken 'plus' into the '+' it matches against is the external tool's behavior, which jsdom cannot exercise. Optional for the code property; the only direct check of the goal's 'by speaking' wording."
---

# Phase 143: Frontend Residuals Verification Report

**Phase Goal:** A manager's chosen `/stats` sort stays put when they clear every tournament or season and reselect one, and the Top Scorers / Top Assisters "+N more" button can be triggered by speaking the text printed on it.
**Verified:** 2026-11-26T08:06:07Z
**Status:** human_needed
**Re-verification:** No (initial verification)

The goal is achieved in the code. Both requirements are wired end to end, every test I re-ran is green, and I reproduced the red-checks myself in throwaway copies outside the repo instead of trusting the SUMMARY quotes. The status is `human_needed`, not `passed`, for two reasons only: the six judgment-tier prohibitions need the operator's sign-off (the same handling as Phases 141 and 142), and there is an optional real voice-control check. No gap was found.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1: on desktop `/stats`, a non-default sort survives clearing every tournament and reselecting one; the same holds for seasons (STAT-28) | ✓ VERIFIED | `StatsPage.tsx:22` holds `useState<SortingState>(DEFAULT_SORTING)` above the `isEmptySelection` branch (line 143), and lines 164-165 pass `sorting`/`onSortingChange`. The two STAT-28 tests pass at HEAD and fail at base e61b1648 with `expected 'none' to be 'ascending'` (my own run). Browser rows 1024 t-before/t-reselected (Assists ascending, orderHash 9c486fec both) and s-before/s-reselected (Games ascending, 2b65b966 both) |
| 2 | SC-2: at 390 and 360 the Sort-by select and direction button read the chosen sort after clear-and-reselect, the cards keep that order, and nothing scrolls horizontally | ✓ VERIFIED | Browser rows p-before/p-reselected at 390 and 360: name 'Sort by Minutes', dir 'Sorted ascending. Switch to descending', status 'Sorted by Minutes, ascending', orderHash e1d170e6 before and after, cardsMatchTable true, pageOverX 0, controls height 36, sameLine true, rightOut -16. `AggregateStatsTable.tsx` has not changed since that record (c47af66f), and `StatsPage.tsx` only in a comment (06d1585d) |
| 3 | SC-3: on `/stats` the "+N more" toggle's accessible name starts with its visible text | ✓ VERIFIED | `TopPerformersTable.tsx`: `toggleText` (`+${hiddenCount} more` / `Show less`) feeds both the button text and `toggleLabel`, so the prefix holds by construction. The STAT-29 `it.each` test (stats variant) asserts '+4 more top scorers tied at 5 goals', text '+4 more' and a case-sensitive `startsWith` over every toggle. `StatsPage.tsx:170` renders `<TopPerformersTable data={aggregateStats} />` (default stats variant) |
| 4 | SC-4: on `/tournaments/:id` the same two toggles have the same property and still expand and collapse | ✓ VERIFIED | `TournamentDetailPage.tsx` renders the same component with `variant="section"` (key link verified) and is byte-identical to base. The TournamentDetailPage STAT-29 test covers both cards through a full expand-collapse cycle, and it fails at base on '+1 more top scorer tied at 2 goals' (my own run) |
| 5 | Plan 01 tournament path: Assists ascending survives with the header, phone select, button, status and card order | ✓ VERIFIED | The STAT-28 tournament test asserts all five after the reselect, plus `cardOrder()` equal to `tableOrder()` |
| 6 | Plan 01 season path: Games ascending survives | ✓ VERIFIED | STAT-28 season test; browser rows s-* |
| 7 | STAT-28 empty edge (E1-E3): an emptied selection alone never resets the sort | ✓ VERIFIED | The state sits in the always-mounted page; the D-02 test changes tab while the selection is empty and no reset happens until a table with fewer columns mounts. Rows t-cleared, s-cleared and p-cleared show noFilter true with no table and no controls |
| 8 | STAT-28 adjacency edge (D-02): a reset happens only when the sorted column is absent, decided by the column set; % Min → By Season → back is Goals descending, with no React or TanStack warning | ✓ VERIFIED | `AggregateStatsTable.tsx`: `validIds`/`sortValid`/`effectiveSorting` are derived at render, and a `useEffect` calls `onSortingChange(DEFAULT_SORTING)`. The D-02 test asserts Goals descending on both legs and that `console.error` never carries 'Cannot update a component' or 'does not exist'. Red-check reproduced: with the effect removed (scratch copy) it fails at `StatsPage.test.tsx:363` with `expected 'none' to be 'descending'`. Browser rows d02-season and d02-back |
| 9 | STAT-28 ordering edge (D-03): one SortingState serves the headers, select, button and 4th tile; the 141 rules are unchanged | ✓ VERIFIED | `enableSortingRemoval: false`, `enableMultiSort: false`, `getFirstSortDir()` in `handleSortColumnChange`, and the direction toggle flips only `current`. `grep -c useState<SortingState>` in AggregateStatsTable is 0. The 26 existing table tests run unchanged through `ControlledStatsTable`: the diff has 0 changed `expect(` lines, and 1 `<AggregateStatsTable` element remains |
| 10 | D-01 lifetime: the sort lives for the page only, starts at Goals descending, and is never written to URL or storage | ✓ VERIFIED | `grep -cE 'sessionStorage\|localStorage\|useSearchParams\|URLSearchParams'` over the three sort files prints 0. Browser row p-fresh (360): 'Sort by Goals', descending, after the 390 iframe chose Minutes ascending |
| 11 | UI E2 long text (backstop): 'Min/Game' fits the trigger at 360 without clipping the button | ✓ VERIFIED | Non-inferable truth, so I required explicit evidence, which is the directly observed browser row p-long: triggerOverX 0, valueOverX 0, sameLine true, rightOut -16, height 36, name 'Sort by Min/Game'. The measured component is unchanged since the record |
| 12 | Plan 01 frontend gate green; STAT-28 tests red against base; D-02 red with no reset effect | ✓ VERIFIED | My runs: `npm run lint` exit 0; `npx tsc -p tsconfig.test.json --noEmit` exit 0; `npm run build` exit 0; the 7 affected test files 130/130 (`--no-file-parallelism`). Red-checks reproduced (rows 1 and 8). The full-suite figure (53 files, 726 tests) is the orchestrator's; I did not re-run the whole suite |
| 13 | STAT-29 / D-04 form: the three locked examples verbatim, visible text '+{N} more' | ✓ VERIFIED | The test file asserts '+4 more top scorers tied at 5 goals', '+1 more top scorer tied at 1 goal' and '+2 more top assisters tied at 3 assists' as computed accessible names |
| 14 | STAT-29 encoding edge: on both variants every collapsed toggle's label starts with its exact text, case-sensitively | ✓ VERIFIED | The `it.each(['stats','section'])` loop checks `/^\+\d+ more$/` and `aria-label.startsWith(text)` |
| 15 | STAT-29 idempotency: expand gives 'Show less, …' with aria-expanded true; collapse restores the name with aria-expanded false, on both pages | ✓ VERIFIED | Both STAT-29 tests click twice and assert the name, text and aria-expanded at each step |
| 16 | STAT-29 empty edge: a rank of three or fewer players has no toggle, and the label is built only when hiddenCount > 0 | ✓ VERIFIED | `toggleText` is `undefined` when `hiddenCount <= 0`, so `toggleLabel` is too; the button renders only under `hiddenCount > 0`. The test 'renders no control for exactly 3 tied players…' passes |
| 17 | Zero-one-many pluralisation (noun on N, unit on value) | ✓ VERIFIED | `plural(card.noun, hiddenCount)` and `plural(card.unit, rank.value)`; covered by the locked examples |
| 18 | D-05: the expanded form is unchanged, with no ordinal, no aria-controls, and a plain button with no truncate | ✓ VERIFIED | The expanded label renders 'Show less, {noun pluralised on players.length} tied at …', the same output as base (the tests that expect it pass at both base and HEAD). There is no `aria-controls` in the file; the only `truncate` is on the player-name span; the D-13 button-identity test passes |
| 19 | D-06: the comment states the new rule, and the archived 105-CONTEXT.md is byte-identical | ✓ VERIFIED | The comment above the button cites "STAT-29 (reverses 105 D-04)" and the label-in-name rule; 'knowingly accepts' count 0; `git diff --quiet e61b1648 HEAD -- …/105-CONTEXT.md` is clean |
| 20 | Plan 02 gate green; STAT-29 tests red against the old label | ✓ VERIFIED | Gate as in row 12. At base my run gave 10 TopPerformersTable failures and the TournamentDetailPage STAT-29 failure, all 'Unable to find an accessible element with the role "button" and name "+…"' |

**Score:** 20/20 truths verified (0 present, behavior-unverified)

Dedup note: Plan 01's "SC-2 / UI E2-E3 overflow" truth is folded into row 2, and Plan 02's "D-07 / SC-4" truth into row 4, with the roadmap wording kept.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/statsSorting.ts` | `DEFAULT_SORTING` (Goals descending) | ✓ VERIFIED | Imported by StatsPage and AggregateStatsTable |
| `frontend/src/features/stats/StatsPage.tsx` | Page-level SortingState | ✓ VERIFIED | Line 22; passed to the table at lines 164-165 |
| `frontend/src/features/stats/AggregateStatsTable.tsx` | Controlled sort, render-derived `effectiveSorting`, reset effect | ✓ VERIFIED | `onSortingChange(DEFAULT_SORTING)` appears once, in the effect |
| `frontend/src/features/stats/StatsPage.test.tsx` | STAT-28 tournament and season tests and the D-02 test | ✓ VERIFIED | 15 `it(` blocks; the fixture is typed `AggregateStat[]` (IN-02) |
| `frontend/src/features/stats/AggregateStatsTable.test.tsx` | `ControlledStatsTable` harness | ✓ VERIFIED | 0 assertion lines changed vs base |
| `.planning/phases/143-frontend-residuals/143-BROWSER-CHECK.md` | 16 rows, `Verdict: PASS` | ✓ VERIFIED | 16 rows by the plan's own grep; verdict line present; datasource line present |
| `frontend/src/features/stats/TopPerformersTable.tsx` | Collapsed label starts with the visible text | ✓ VERIFIED (pattern drift, not a stub) | `verify.artifacts` reports `Missing pattern: +${hiddenCount} more ${plural(card.noun, hiddenCount)} ${tiedAt}`. Cause: the post-review IN-01 refactor (f2ae339c) builds the same string as `${toggleText} ${plural(card.noun, hiddenCount)} ${tiedAt}` with `toggleText = \`+${hiddenCount} more\``. The output is identical, proven by the passing locked-example tests. The plan's `contains` literal is stale, not the code |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | Locked examples and STAT-29 per variant | ✓ VERIFIED | |
| `frontend/src/features/tournament/TournamentDetailPage.test.tsx` | STAT-29 on `/tournaments/:id` | ✓ VERIFIED | |
| `.planning/phases/143-frontend-residuals/COVERAGE.md` | One-line no-API declaration | ✓ VERIFIED | |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| StatsPage.tsx | AggregateStatsTable.tsx | `sorting={sorting}` / `onSortingChange={setSorting}` | ✓ WIRED | verify.key-links: pattern found |
| AggregateStatsTable.tsx | statsSorting.ts | `DEFAULT_SORTING` import | ✓ WIRED | Used in `effectiveSorting` and the effect |
| StatsPage.tsx | statsSorting.ts | `DEFAULT_SORTING` import | ✓ WIRED | Initial state |
| StatsPage.tsx | TopPerformersTable.tsx | `<TopPerformersTable data={aggregateStats} />` | ✓ WIRED | |
| TournamentDetailPage.tsx | TopPerformersTable.tsx | `variant="section"` | ✓ WIRED | Page source unchanged since base (D-07) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| AggregateStatsTable | `sorting` | `StatsPage` `useState`, updated by header clicks, the select and the direction button through `onSortingChange` | Yes. User-driven state, observed changing in the browser record | ✓ FLOWING |
| TopPerformersTable toggle | `toggleLabel` | `rank.players` from `aggregateStats` (the `statsApi.getAggregateStats` query) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Affected suites green at HEAD | `npx vitest run --no-file-parallelism src/features/stats src/features/tournament/TournamentDetailPage.test.tsx` | 7 files, 130 passed | ✓ PASS |
| STAT-28 and STAT-29 tests red at base | Base frontend from `git archive e61b1648` into the scratchpad, HEAD test files copied in, node_modules symlinked | 13 failed / 66 passed: both STAT-28 tests (`expected 'none' to be 'ascending'`), 10 TopPerformersTable tests and the TournamentDetailPage STAT-29 test (name lookups for '+…'). The D-02 test passes at base, as the plan predicts | ✓ PASS |
| D-02 red without the reset effect | HEAD frontend archive with the `useEffect` block removed | 1 failed / 14 passed, `StatsPage.test.tsx:363 expected 'none' to be 'descending'` | ✓ PASS |
| Lint, test type-check, build | `npm run lint`; `npx tsc -p tsconfig.test.json --noEmit`; `npm run build` | exit 0, 0, 0 | ✓ PASS |
| No persistence | grep for storage and URL-param APIs over the sort files | 0 | ✓ PASS |
| History and shared files unchanged | `git diff --quiet e61b1648 HEAD -- 105-CONTEXT.md TournamentDetailPage.tsx frontend/src/components statsFilterOptions.ts PositionBreakdownTable.tsx scripts` | clean | ✓ PASS |
| Teardown held | futbold_demo in `psql -l`; `local/143`; :8080 and :5173 listeners | absent, absent, none | ✓ PASS |

Both scratch copies were deleted after the runs; `git status --porcelain` is empty. No server was started and no browser was opened.

### Probe Execution

Not applicable. No phase plan declares a probe, and the phase is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| STAT-28 | 143-01 | Sort column and direction survive clearing and reselecting tournaments or seasons, on cards and table | ✓ SATISFIED | Rows 1, 2 and 5-12 |
| STAT-29 | 143-02 | The "+N more" accessible name starts with its visible text, on `/stats` and `/tournaments/:id` | ✓ SATISFIED | Rows 3, 4 and 13-20 |

REQUIREMENTS.md maps exactly STAT-28 and STAT-29 to Phase 143, and both are claimed by a plan. No orphaned requirement.

### Prohibitions

| Prohibition | Tier | Disposition |
|-------------|------|-------------|
| 143-01: no sort persistence beyond the page (URL, session or local storage) | judgment | Non-authoritative LLM verdict: clean (grep 0; state is plain `useState`). Human item 1 |
| 143-01: no player name, screenshot or DOM dump of /stats in the repo; /stats never opened on the real DB | judgment | Non-authoritative verdict: clean. The record holds JSON measurements only, 0 image references, and the futbold_demo `ps eww` line in Setup. The binding cannot be re-observed. Human item 1 |
| 143-01 and 143-02: no real player name in fixtures, titles, comments or commit messages | judgment | Non-authoritative verdict: clean. The phase's added frontend lines, its commit messages and the browser record were scanned count-only against `local/134-expressions.txt` (186 patterns) and `local/135-expressions.txt` (196 patterns): 0 matching patterns. The scanner hits 78 patterns on a control file, so it does detect. Human item 1 |
| 143-02: visible text not changed and context not dropped to satisfy label-in-name | judgment | Non-authoritative verdict: clean. Tests pin text '+4 more' and the full name with noun and 'tied at'. Human item 1 |
| 143-02: archived 105-CONTEXT.md not edited | judgment | Non-authoritative verdict: clean (`git diff --quiet` vs base). Human item 1 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all 8 phase source and test files) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found |
| 143-02-PLAN.md | frontmatter | Artifact `contains` literal and two Task 1 grep gates (new collapsed form, expanded form) no longer match after the IN-01 refactor | ℹ️ Info | Plan text is history; behavior is unchanged and test-proven. No action |

### Code-review fixes (06d1585d, f2ae339c, c9fd5f8f)

- **WR-01 (06d1585d):** the `keepPreviousData` comment in `StatsPage.tsx:53-55` and the 141 WR-01 describe title in the test now name the dimmed-rows property, and say the sort survives an unmount because the page owns it. The test's assertions are unchanged. Correct.
- **IN-01 (f2ae339c):** a single `toggleText` feeds both the visible text and the label. Its output is identical to before, and the 64 TopPerformers/Tournament tests pass. It strengthens SC-3: the prefix now holds by construction.
- **IN-02 (c9fd5f8f):** `renderStatsPage(..., aggregateRows: AggregateStat[] = [])` and `STAT28_ROWS: AggregateStat[]`; test type-check exit 0.

### The "+N more" tap target (UI auditor's Priority Fix 1): a named residual, not a goal gap

**Decision: named residual, carried with a written reason (CLAUDE.md rule 2(b)). It is not a gap and not a human-verification item.**

- **Not a goal gap.** The goal says the button "can be triggered by speaking the text printed on it". Voice control finds a control by its accessible name (WCAG 2.5.3 label-in-name), and how big the hit area is plays no part in that. The name property is verified (rows 3, 4 and 13-15).
- **Not introduced or changed here.** The button's class list (`col-start-3 justify-self-start text-xs text-muted-foreground hover:text-foreground`) is byte-identical to base e61b1648. 143-UI-SPEC.md line 68 puts it explicitly out of scope: "Touch-target size of the `+N more` button is deliberately unchanged (out of scope; the fix is its accessible name only)."
- **Why carrying it is acceptable rather than a rule 2(b) defect fixed now.** The toggle is the only interactive element in `TopPerformersTable.tsx`. The player names, ordinals and values around it are plain spans, and the next rank row is 8px away and also non-interactive. So the WCAG 2.5.8 (AA) spacing exception, a 24px circle on the target that intersects no other target, is very likely met, and the small target is a touch-comfort enhancement rather than a conformance failure. Enlarging it is a visual and spacing change the UI-SPEC excluded, so it is new scope, not a defect in what this phase shipped. That conclusion comes from reading the code; nobody has measured it in a browser.
- **Record:** NAMED RESIDUAL R-143-01, "`+N more` toggle tap area is its `text-xs` text box (no padding or min-height)". Candidate follow-up: `py-1` or a 24px min-height, checked at 390 and 360. If the operator would rather close it now, it is a one-class change plus one browser measurement, and the CLAUDE.md "fix found defects by default" rule would apply.

### Human Verification Required

#### 1. Judgment-tier prohibitions (names, record hygiene, persistence, label context, history)

**Test:** WHERE: no URL (a record review). Read `git diff e61b1648 HEAD -- frontend/`, `git log e61b1648..HEAD`, and `143-BROWSER-CHECK.md`.
**Expected:** Only fabricated names (Abe, Bea, Cleo, Dov, Eve; Ada to Gia). The record holds numbers, labels and hashes, with the futbold_demo datasource line. No storage or URL persistence. The toggle text stays '+N more' and its name keeps '{noun} tied at {value} {unit}'. 105-CONTEXT.md is untouched.
**Why human:** Judgment-tier prohibitions are never auto-passed. The verifier's verdict is clean, including a count-only scan against the phase-134/135 privacy expression lists (0 matches), but it is non-authoritative.

#### 2. Real voice control (optional)

**Test:** WHERE: http://localhost:5173/stats on synthetic futbold_demo data only, any width with a Top Scorers '+N more' toggle. Turn on macOS or iOS Voice Control, say "click plus 4 more" (the number shown), then "click show less". Repeat on a `/tournaments/:id` page that shows a toggle.
**Expected:** The list expands, then collapses.
**Why human:** The speech engine's mapping of spoken "plus" to "+" is external behavior. The code-side label-in-name property is fully verified.

### Gaps Summary

No gaps. Both requirements are delivered and wired, and I proved them independently. STAT-28 holds because the sort moved into the always-mounted `StatsPage`, with the D-02 column-gone reset kept as a post-commit effect over a render-derived sort. STAT-29 holds because the toggle's name and its visible text come from one value. I reproduced every red-check outside the repo, the browser record's 16 rows all meet the plan's pass rules and measure code unchanged since, and the review fixes are correct. One named residual (R-143-01, the toggle tap target) is carried with a written reason. The phase waits only on the operator's prohibition sign-off and an optional voice-control check.

---

_Verified: 2026-11-26T08:06:07Z_
_Verifier: Claude (gsd-verifier)_
