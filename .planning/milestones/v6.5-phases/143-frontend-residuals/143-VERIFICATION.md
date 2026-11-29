---
phase: 143-frontend-residuals
verified: 2026-11-27T08:09:51Z
status: passed
score: 22/22 must-haves verified (4/4 roadmap success criteria)
covered_files:
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-01-PLAN.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-01-SUMMARY.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-02-PLAN.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-02-SUMMARY.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-03-PLAN.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-03-SUMMARY.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-BROWSER-CHECK.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-CONTEXT.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/143-UI-SPEC.md
  - .planning/milestones/v6.5-phases/143-frontend-residuals/COVERAGE.md
  - frontend/src/features/stats/AggregateStatsTable.test.tsx
  - frontend/src/features/stats/AggregateStatsTable.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/stats/StatsPage.tsx
  - frontend/src/features/stats/TopPerformersTable.test.tsx
  - frontend/src/features/stats/TopPerformersTable.tsx
  - frontend/src/features/stats/statsSorting.ts
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
covered_digest: "v4:sha256:46943bc55316995a2a80d96e6440588688eebf4f600177fa6bda267a44a2c05b"
covered_files_note: "After the v6.5 milestone archive (2026-11-29) these paths were repointed from .planning/phases/ to .planning/milestones/v6.5-phases/ and re-fingerprinted; every covered file is byte-identical to its blob at the commit that wrote the previous digest (121895ed)."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 20/20
  gaps_closed:
    - "G-143-2 (143-UAT.md test 2): macOS Voice Control activates the '+N more' toggle by its visible text on /stats and /tournaments/:id. Closed by plan 143-03 (a910f7e5): the name is exactly the visible text, the card and rank context is the aria-describedby description; operator re-check on futbold_demo replied 'approved'"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "WHERE: no URL (a record review). Read `git diff b49778f1 HEAD -- frontend/`, `git log b49778f1..HEAD` and .planning/phases/143-frontend-residuals/143-03-SUMMARY.md. Confirm plan 143-03's four judgment-tier prohibitions: (1) the toggle's visible text is still '+N more' / 'Show less' and the card and rank context still reaches the accessibility tree, as the description; (2) the Voice Control check and its demo backend ran against futbold_demo only, never the real futbold database (the SUMMARY records the B1 sessions-route proof); (3) no real player name in a fixture, test title, comment, SUMMARY or commit message; (4) the archived 105-CONTEXT.md is untouched."
    expected: "Fixtures use only fabricated names (Ada to Gia, Vic to Zoe, Abe to Dov, single letters A to D). The SUMMARY records phrases, outcomes, pids, ports and database names only. You recognise no real name, and you confirm the Voice Control session you ran was on the synthetic demo data."
    why_human: "Judgment-tier prohibitions are never passed on the verifier's own verdict. The verifier's verdict is clean (see Prohibitions), but it is non-authoritative, and the demo binding during the Voice Control check cannot be re-observed after teardown. Plan 01/02's six prohibitions were already signed off (143-UAT.md test 1: pass); these four are new in plan 03."
---

# Phase 143: Frontend Residuals Verification Report

**Phase Goal:** A manager's chosen `/stats` sort stays put when they clear every tournament or season and reselect one, and the Top Scorers / Top Assisters "+N more" button can be triggered by speaking the text printed on it.
**Verified:** 2026-11-27T08:09:51Z
**Status:** human_needed
**Re-verification:** Yes. The previous report (2026-11-26) was `human_needed` with no gaps; UAT then failed its optional Voice Control item, which became G-143-2, and gap-closure plan 143-03 fixed it.

**What remains for the operator:** one record review, the sign-off of plan 143-03's four judgment-tier prohibitions (Human Verification item 1). There is also a bookkeeping step, which is not a verification item. `143-UAT.md` still reads test 2 `result: issue` and G-143-2 `status: failed`. `/gsd-verify-work` owns that record: it should mark test 2 as passed on the operator's "approved" re-check and G-143-2 as resolved by 143-03 (a910f7e5). The SUMMARY did not record which expand phrase Voice Control accepted ("click plus 3 more" or "click 3 more"); add it to the UAT entry if you remember. The stale UAT row did not lower this verdict: the code, the tests and the operator approval together prove the truth.

The goal is achieved. Since the previous report, the only code change is the 143-03 commit (`TopPerformersTable.tsx` and its two test files). `git diff --quiet b49778f1 HEAD` is clean over all six STAT-28 files and both page components. I re-ran the full frontend gate myself, reproduced 143-03's red-check in a scratch copy outside the repo, and ran two mutations against the new wiring. Both mutations went red.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1: on desktop `/stats`, a non-default sort survives clearing every tournament and reselecting one; the same holds for seasons (STAT-28) | ✓ VERIFIED | Regression check. `StatsPage.tsx`, `AggregateStatsTable.tsx`, `statsSorting.ts` and their tests are byte-identical to the previous report's state (`git diff --stat 4569546d HEAD -- frontend/` lists only the three 143-03 files). `verify.artifacts` and `verify.key-links` for 143-01: 6/6 and 3/3. The STAT-28 tests are green in my full-suite run (727/727). The previous report reproduced their red-check at base e61b1648 |
| 2 | SC-2: at 390 and 360 the Sort-by select and direction button read the chosen sort after clear-and-reselect, the cards keep that order, nothing scrolls horizontally | ✓ VERIFIED | Browser record `143-BROWSER-CHECK.md` rows p-before/p-reselected at 390 and 360 (equal orderHash, pageOverX 0, sameLine true). The measured components are unchanged since that record |
| 3 | SC-3: on `/stats` each "+N more" toggle is named exactly by the text it shows ("+4 more"), with its card and rank in the accessible description, so a voice-control user can say it (STAT-29, G-143-2) | ✓ VERIFIED | `TopPerformersTable.tsx` has no `aria-label` (the only grep hit is the comment forbidding one). The name comes from the button's sole child `{toggleText}`, and `aria-describedby={toggleContextId}` points at `<span id={toggleContextId} hidden>{toggleContext}</span>`, a sibling outside the button. The STAT-29 / G-143-2 `it.each(['stats','section'])` test asserts name '+4 more' with description 'top scorers tied at 5 goals', and that every toggle is found by `{ name: textContent }`. `StatsPage.tsx:170` renders the default stats variant. Voice Control activation: operator re-check "approved" (row 21) |
| 4 | SC-4: on `/tournaments/:id` the same two toggles have the same property and still expand and collapse (STAT-29) | ✓ VERIFIED | `TournamentDetailPage.tsx` renders the same component with `variant="section"` and is unchanged (key link verified). The TournamentDetailPage STAT-29 / G-143-2 test runs both cards through expand and collapse by name '+1 more' / 'Show less' plus description, and it went red against the old source in my scratch run |
| 5 | Plan 01 tournament path: Assists ascending survives with header, phone select, button, status and card order | ✓ VERIFIED | Regression: code and test unchanged, green |
| 6 | Plan 01 season path: Games ascending survives | ✓ VERIFIED | Regression: unchanged, green; browser rows s-* |
| 7 | STAT-28 empty edge: an emptied selection alone never resets the sort | ✓ VERIFIED | Regression: unchanged, green |
| 8 | STAT-28 D-02 adjacency edge: reset only when the sorted column is absent; no React or TanStack warning | ✓ VERIFIED | Regression: unchanged, green. The previous report's red-check (effect removed → `expected 'none' to be 'descending'`) still applies to identical code |
| 9 | STAT-28 D-03 ordering edge: one SortingState serves headers, select, button and 4th tile; the 141 rules are unchanged | ✓ VERIFIED | Regression: unchanged |
| 10 | D-01 lifetime: page-only sort, starts at Goals descending, never written to URL or storage | ✓ VERIFIED | `grep -cE 'sessionStorage\|localStorage\|useSearchParams\|URLSearchParams'` over the three sort files: 0, 0, 0 |
| 11 | UI E2 long text (backstop): 'Min/Game' fits the trigger at 360 | ✓ VERIFIED | Non-inferable truth. The explicit evidence is the directly observed browser row p-long; the measured component is unchanged since |
| 12 | Plan 01 gate green; STAT-28 and D-02 red-checks held | ✓ VERIFIED | Gate re-run by me (row 20). Red-checks from the previous report, over unchanged code |
| 13 | G-143-2: on both variants every toggle's computed accessible name is exactly its visible text, '+N more' collapsed and 'Show less' expanded, with nothing after it | ✓ VERIFIED | Exact-name queries throughout both test files. Mutation A (re-adding `aria-label={`${toggleText} ${toggleContext}`}`) turns 12 of 65 tests red |
| 14 | G-143-2: the context moves word for word into the description: collapsed '{noun on N} tied at {value} {unit on value}', expanded '{noun on rank count} tied at …' (the D-04 locked examples survive as name plus description) | ✓ VERIFIED | `toggleContext` builds exactly the old label minus the visible-text prefix and the comma. The tests pin 'top scorers tied at 5 goals', 'top scorer tied at 1 goal', 'top assisters tied at 3 assists' and the expanded 'top scorers tied at 3 goals' (rank count, not hidden count). The added pluralisation test covers N = 1 with value 1 and value 3 |
| 15 | The description is a `hidden` span next to the button and outside it, id = one `useId()` per instance + card stat + rank value: unique, stable across expand and collapse, no grid cell | ✓ VERIFIED | Code lines 66, 137, 176-187. Tests assert `hasAttribute('hidden')`, `toggle.contains(el) === false`, distinct ids per toggle (3 distinct), and the same `aria-describedby` after expand and after collapse. Mutation B (span id ≠ describedby id) turns 12 of 65 tests red. Tailwind preflight `[hidden]:where(:not([hidden='until-found'])) { display: none !important; }` (preflight.css:396; `index.css` imports tailwindcss) keeps the span out of the grid |
| 16 | D-05 holds except for the name: visible text, aria-expanded, behaviour, no ordinal, no aria-controls, a plain BUTTON with no truncate; a rank of three or fewer renders no toggle and no description | ✓ VERIFIED | No `aria-controls` in the file; the only `truncate` is on the player-name span; the D-13 button-identity test passes; Behavior Test 1 asserts `card.querySelector('[hidden]')` is null for exactly three tied players. `toggleText` and `toggleContext` are `undefined` when `hiddenCount <= 0` |
| 17 | Idempotency: expand gives 'Show less' with aria-expanded true; collapse restores '+N more' with aria-expanded false, on both pages | ✓ VERIFIED | Both STAT-29 / G-143-2 tests click twice and assert name, text, aria-expanded and description at each step |
| 18 | D-07: `StatsPage.tsx` and `TournamentDetailPage.tsx` unchanged; one component change covers both pages | ✓ VERIFIED | `git diff --quiet b49778f1 HEAD` over both: clean. 143-03 key links 3/3 |
| 19 | D-06 records: the component comments state the G-143-2 rule; 143-CONTEXT.md and 143-UI-SPEC.md section B record the amendment; the archived 105-CONTEXT.md is untouched | ✓ VERIFIED | Comment lines 116-121 and 170-174. `143-CONTEXT.md:55` "G-143-2 amendment (operator, 2026-11-26)"; `143-UI-SPEC.md:124` "### B. … accessible name and description (STAT-29, G-143-2)". No remaining reference to the old combined name ("more top scorers tied", "Show less, top") in `frontend/src`, `docs/` or `README.md`. `git diff --quiet e61b1648 HEAD -- .planning/milestones/v5.4-phases/105-top-performers-podium-cleanup/105-CONTEXT.md`: clean |
| 20 | Every rewritten assertion was red against the unchanged source, and the CLAUDE.md frontend gate is green | ✓ VERIFIED | My runs at HEAD: `npm run lint` clean; `npx tsc -p tsconfig.test.json --noEmit` exit 0; full `npx vitest run` 53 files, 727 passed; `npm run build` built (chunk-size warning only). Red-check (base b49778f1 source, HEAD tests, scratch copy): 12 failed / 53 passed of 65, every failure `Unable to find an accessible element with the role "button" and name "+N more" and description "…"`. This matches the SUMMARY's 11 + 1 |
| 21 | Operator-verified on synthetic futbold_demo: Voice Control's click command for the visible text expands the rank and "click show less" collapses it, on /stats and /tournaments/1 | ✓ VERIFIED (human evidence) | Operator replied "approved" for both pages at the 143-03 Task 2 checkpoint, recorded in `143-03-SUMMARY.md` (coverage D2, `kind: manual`, `status: pass`). The demo binding was proven by the B1 sessions route before the check. I cannot re-observe it. The expand phrase used was not recorded |
| 22 | Teardown: both demo servers stopped, futbold_demo dropped, local/143 removed, real futbold present | ✓ VERIFIED | My own read-only check: `psql -l` lists `futbold` and no `futbold_demo`; `local/143` is absent; no listener on :8080 or :5173 |

**Score:** 22/22 truths verified (0 present, behavior-unverified)

Dedup note: 143-02's truths are folded into rows 13-20 in their G-143-2-amended form. D-04's "collapsed name '+N more {noun} tied at …'" and D-05's "expanded name 'Show less, …'" are superseded for the name only by the operator decision recorded in 143-CONTEXT.md. Their words now live in the description, and the "name starts with the visible text" property now holds as equality.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/stats/TopPerformersTable.tsx` | Name = visible text; hidden described-by span; G-143-2 comments | ✓ VERIFIED | 143-03 `verify.artifacts` 5/5 (`aria-describedby={toggleContextId}` present) |
| `frontend/src/features/stats/TopPerformersTable.test.tsx` | Exact name plus description lookups; STAT-29 / G-143-2 per variant | ✓ VERIFIED | Contains `description: 'top scorers tied at 5 goals'` |
| `frontend/src/features/tournament/TournamentDetailPage.test.tsx` | STAT-29 / G-143-2 on `/tournaments/:id` | ✓ VERIFIED | Contains `'top scorer tied at 2 goals'` |
| `.planning/phases/143-frontend-residuals/143-CONTEXT.md` | G-143-2 amendment | ✓ VERIFIED | Line 55 |
| `.planning/phases/143-frontend-residuals/143-UI-SPEC.md` | Section B restated | ✓ VERIFIED | Line 124 |
| STAT-28 artifacts (`statsSorting.ts`, `StatsPage.tsx`, `AggregateStatsTable.tsx`, both tests, `143-BROWSER-CHECK.md`) | as 143-01 | ✓ VERIFIED | 143-01 `verify.artifacts` 6/6; unchanged since the previous report |
| `.planning/phases/143-frontend-residuals/COVERAGE.md` | No-API declaration | ✓ VERIFIED | |

`verify.artifacts` on 143-02-PLAN.md reports 2/4: the `contains` literals `+${hiddenCount} more ${plural(card.noun, hiddenCount)} ${tiedAt}` and `+4 more top scorers tied at 5 goals` are absent. This is the G-143-2 supersession, made on purpose, not a stub. Plan 143-03's artifact contract replaces those literals and passes 5/5.

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| TopPerformersTable.tsx (button) | TopPerformersTable.tsx (hidden span) | `aria-describedby={toggleContextId}` ↔ `id={toggleContextId}` | ✓ WIRED | `verify.key-links` pattern found. Behaviourally pinned: mutation B goes red |
| StatsPage.tsx | TopPerformersTable.tsx | `<TopPerformersTable data={aggregateStats} />` | ✓ WIRED | Unchanged |
| TournamentDetailPage.tsx | TopPerformersTable.tsx | `variant="section"` | ✓ WIRED | Unchanged |
| StatsPage.tsx | AggregateStatsTable.tsx | `sorting` / `onSortingChange` | ✓ WIRED | 143-01 key links 3/3 |
| StatsPage.tsx, AggregateStatsTable.tsx | statsSorting.ts | `DEFAULT_SORTING` import | ✓ WIRED | |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TopPerformersTable toggle | `toggleText` (name), `toggleContext` (description) | `rank.players` / `rank.value` from `rankPlayers(data, …)`, where `data` is the `statsApi.getAggregateStats` query result on both pages | Yes | ✓ FLOWING |
| AggregateStatsTable | `sorting` | `StatsPage` `useState`, user-driven | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full frontend suite at HEAD (run once) | `npx vitest run` | 53 files, 727 passed | ✓ PASS |
| Lint, test type-check, build | `npm run lint`; `npx tsc -p tsconfig.test.json --noEmit`; `npm run build` | clean, exit 0, built | ✓ PASS |
| 143-03 red-check | `git archive b49778f1 frontend` into the scratchpad, HEAD test files copied in, node_modules symlinked; vitest on the two files | 12 failed / 53 passed (65), all "Unable to find … name '+N more' and description '…'" | ✓ PASS |
| HEAD component in the same copy | as above with the HEAD component | 65/65 | ✓ PASS |
| Mutation A: name gains context again | `aria-label={`${toggleText} ${toggleContext}`}` added | 12 failed | ✓ PASS (caught) |
| Mutation B: describedby id mismatch | span `id={toggleContextId + "x"}` | 12 failed | ✓ PASS (caught) |
| Consumers and history unchanged | `git diff --quiet` over StatsPage, TournamentDetailPage, the STAT-28 files and 105-CONTEXT.md | clean | ✓ PASS |
| Teardown held | `psql -l`; `ls local/143`; `lsof` on :8080 and :5173 | futbold only; absent; none | ✓ PASS |

The scratch copies were deleted after the runs; `git status --porcelain` was empty before this report was written. No server was started and no browser was opened.

### Probe Execution

Not applicable. No plan declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| STAT-28 | 143-01 | Sort column and direction survive clearing and reselecting tournaments or seasons, on cards and table | ✓ SATISFIED | Rows 1, 2, 5-12 |
| STAT-29 | 143-02, 143-03 | The "+N more" toggle's accessible name starts with its visible text, so a voice-control user can say "click plus 4 more", on `/stats` and `/tournaments/:id` | ✓ SATISFIED | Rows 3, 4, 13-21. The name now equals the visible text, which still satisfies "starts with", and Voice Control activation is operator-confirmed |

REQUIREMENTS.md maps exactly STAT-28 and STAT-29 to Phase 143. Both are claimed by plans, and no requirement is orphaned. (REQUIREMENTS.md is deliberately not in `covered_files`, per CLAUDE.md.)

### Prohibitions

Plan 143-01/02's six judgment-tier prohibitions were signed off by the operator in 143-UAT.md test 1 (`result: pass`). Plan 143-03 adds four:

| Prohibition (143-03) | Tier | Disposition |
|----------------------|------|-------------|
| Must not satisfy G-143-2 by changing the visible text or dropping the context from the accessibility tree | judgment | Non-authoritative verdict: clean. Tests pin `textContent` '+4 more' / 'Show less' and the description strings. Human item 1 |
| Must not run the Voice Control check, or start or rebind a backend, against the real futbold database | judgment | Non-authoritative verdict: clean on the record. The SUMMARY records the B1 sessions-route proof (all :8080 sessions on futbold_demo) before the check and again before teardown. This cannot be re-observed. Human item 1 |
| Must not put a real player name in a fixture, test title, comment, SUMMARY or commit message | judgment | Non-authoritative verdict: clean. Count-only scan of the added lines in `git diff b49778f1 HEAD -- frontend/ .planning/phases/143-frontend-residuals/` plus the commit messages since b49778f1 (1,003 lines), parsed in filter-repo `regex:`/`literal:` form: `134-expressions.txt` 186 patterns, 0 matching; `135-expressions.txt` 196 patterns, 0 matching, 0 uncompilable. Positive control: the matcher hit 10/10 literal patterns on a file of their own texts. The regex side has no positive control in this run. Human item 1 |
| Must not edit the archived 105-CONTEXT.md | judgment | Non-authoritative verdict: clean (`git diff --quiet` vs e61b1648). Human item 1 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| 143-03's three source and test files | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found |
| 143-02-PLAN.md | frontmatter | `contains` literals superseded by G-143-2 | ℹ️ Info | The plan text is history; 143-03's contract replaces it. No action |
| TournamentDetailPage.test.tsx | ~735 | `getAllByRole(..., { name: textContent })` containment is implied by the line above it | ℹ️ Info | Redundant but harmless; the code review considered it and did not raise it |

Code review of the 143-03 diff: `143-REVIEW.md`, status clean, 0 findings (commit 66cb9fbb).

### Named residual carried forward

**R-143-01** (from the previous report, unchanged): the "+N more" toggle's tap area is its `text-xs` text box, with no padding or min-height. 143-03 did not change the button's class list. The goal is about speech, and Voice Control matches by name, not by hit area. The reason for carrying it is unchanged: the UI-SPEC put it out of scope as new visual scope, and the WCAG 2.5.8 spacing exception very likely holds. Candidate follow-up: `py-1` or a 24px min-height, checked at 390 and 360.

### Human Verification Required

#### 1. Sign off plan 143-03's four judgment-tier prohibitions (record review)

**Test:** WHERE: no URL (a record review). Read `git diff b49778f1 HEAD -- frontend/`, `git log b49778f1..HEAD` and `.planning/phases/143-frontend-residuals/143-03-SUMMARY.md`.
**Expected:** The visible text is still '+N more' / 'Show less' and the context is the description. The Voice Control session you ran was on futbold_demo. Only fabricated names appear (Ada to Gia, Vic to Zoe, Abe to Dov, A to D). 105-CONTEXT.md is untouched.
**Why human:** Judgment-tier prohibitions are never auto-passed. The verifier's verdict is clean, including a count-only scan against the phase 134/135 privacy expression lists (0 matches), but it is non-authoritative.

### Gaps Summary

No gaps. G-143-2 is closed in code and confirmed by the operator. The toggle's accessible name is now exactly its visible text on both pages, the card and rank context reaches screen readers as the `aria-describedby` description, and the rewritten tests failed against the old source and catch both plausible regressions (context back in the name, a broken id link). STAT-28 is unchanged and green. The phase waits only on the operator's sign-off of 143-03's four prohibitions. Separately, `/gsd-verify-work` should mark the UAT record's test 2 and G-143-2 as resolved.

---

_Verified: 2026-11-27T08:09:51Z_
_Verifier: Claude (gsd-verifier)_
