---
phase: 94-matches-view-rework
verified: 2026-09-13T13:00:00Z
status: human_needed
score: 18/21 must-haves verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/94-matches-view-rework/94-01-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-01-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-02-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-02-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-03-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-03-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-CONTEXT.md"
  - ".planning/phases/94-matches-view-rework/94-REVIEW.md"
  - ".planning/phases/94-matches-view-rework/94-UI-SPEC.md"
  - "frontend/src/components/ui/multi-select-dropdown.tsx"
  - "frontend/src/features/match/MatchDetailPage.test.tsx"
  - "frontend/src/features/match/MatchDetailPage.tsx"
  - "frontend/src/features/match/MatchTable.test.tsx"
  - "frontend/src/features/match/MatchTable.tsx"
  - "frontend/src/features/match/MatchesPage.test.tsx"
  - "frontend/src/features/match/MatchesPage.tsx"
  - "frontend/src/features/match/matchesFilter.ts"
covered_digest: "v1:sha256:f1f9451e9b87c193f965932350bc21072e0585dfffd2d4f4751a9f4c03f5a7d7"
behavior_unverified: 3
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 17/21
  gaps_closed:
    - "E1/loading: MatchesPage.tsx now gates on `if (isLoading || tournamentsLoading)` (commit bd35f1b), backed by a regression test that independently controls both query promises and asserts the exact matches-settled/tournaments-pending window. Re-verified directly: reverted the fix locally, re-ran the named test, confirmed it fails red on the same assertion the fix protects (`Loading matches...` no longer present); restored the fix and confirmed it passes green again. Not taken on the SUMMARY's word."
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "E2/long-text: a long free-text season value in the Season trigger clips with an ellipsis (94-03-PLAN.md must_haves, verification: backstop)."
    test: "Stage a tournament with a long free-text `season` value (e.g. 60+ characters) and open the Season dropdown trigger with that value selected."
    expected: "The trigger text clips with a trailing ellipsis; the chevron is not pushed out; the text is not hard-clipped at both ends."
    why_human: "jsdom has no layout engine so no vitest test can observe overflow. The D-03 live-browser pass tested only short season values (2026/2025/2024/2023) plus a long TOURNAMENT name — it never exercised a long SEASON value, so this specific backstop truth has no direct observation, only the same shared min-w-0 fix proven for the Tournament trigger. Unchanged by the gap-closure commit."
  - truth: "E4/long-text: long tournament and opponent names in the MatchTable columns and mobile card stack still truncate, and the card stack's existing inner-span shape is not regressed (94-03-PLAN.md must_haves, verification: backstop)."
    test: "At a sub-md viewport (e.g. 390px), render the match-cards stack with a match whose opponent name is 60+ characters."
    expected: "The opponent name truncates with an ellipsis inside the card, matching the pre-existing inner `<span className=\"truncate block\">` shape; MatchTable.tsx is otherwise unmodified by this phase."
    why_human: "94-03-SUMMARY.md's own 'D-03 Live-Browser Pass' section states plainly this was NOT verified: the browser window was resized to 498px outerWidth but innerWidth stayed 1728, so no sub-md layout ever rendered to observe. Unchanged by the gap-closure commit — MatchTable.tsx was not touched by bd35f1b."
  - truth: "E1/overflow: below md the two filter groups stack full-width rather than shrinking side by side (94-02-PLAN.md must_haves.truths)."
    test: "Render /matches at a 390px viewport with filtersAvailable true."
    expected: "Season and Tournament controls stack vertically, each full-width, in the order Season then Tournament, each under its own Label caption."
    why_human: "Same tooling limitation as the E4 item above — the live-browser pass's window resize did not propagate to the page's layout viewport, so the sub-md breakpoint was never actually observed rendering. The `flex-col`/`md:flex-row` classes are unchanged by the gap-closure commit and still present in source."
human_verification:
  - test: "Stage a tournament with a 60+ character `season` value and select it in the Season filter."
    expected: "The Season trigger clips with a trailing ellipsis; chevron stays in place; no hard clip at both ends."
    why_human: "jsdom cannot observe overflow; the D-03 live pass only exercised short season values (2023-2026) and a long TOURNAMENT name — the Season axis's long-text case was never directly observed."
  - test: "At a genuine 390px viewport, view /matches with a match whose opponent name is 60+ characters."
    expected: "The opponent name in the card stack truncates with an ellipsis, matching the pre-existing inner-span shape."
    why_human: "94-03-SUMMARY.md's own record states the browser resize during the D-03 pass did not propagate to the page's layout viewport (innerWidth stayed 1728 despite outerWidth becoming 498), so this was never actually rendered and observed — only inferred from the presence of the right Tailwind classes."
  - test: "At a genuine sub-md viewport, confirm the Season and Tournament controls stack full-width, Season first."
    expected: "Vertical stack, each full-width, each under its own Label."
    why_human: "Same tooling limitation as item 2 — never actually rendered at that breakpoint during the live pass."
  - test: "With a screen reader (VoiceOver/NVDA), tab to the Season and Tournament filter triggers and listen to the announced name."
    expected: "Decide whether announcing only the field identity (\"Season\", \"Tournament\") without the currently selected value is acceptable for this app, or whether the lost value disclosure needs a follow-up (e.g. an aria-live region, or a differently-shaped self-referencing label once tooling can verify it)."
    why_human: "This is a judgment call about a disclosed, deliberate accessibility trade-off (WR-02 fix in commit bd35f1b), not a code defect — see Anti-Patterns and Gaps Summary below. Automated tooling (dom-accessibility-api) confirms what name IS computed; it cannot judge whether the trade-off is acceptable for this app's actual users."
---

# Phase 94: Matches View Rework Verification Report

**Phase Goal:** The global `/matches` view remains usable as seasons and tournaments accumulate,
instead of presenting every match ever recorded as one flat list.
**Verified:** 2026-09-13
**Status:** human_needed
**Re-verification:** Yes — after gap closure (commit `bd35f1b`).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: `/matches` no longer presents a flat undifferentiated list on arrival | ✓ VERIFIED (with a caveat — see #18) | Code: `resolveSeasonSelection` defaults to newest season (D-05); live pass confirmed `/matches` opened on season 2026, 5 of 13 staged matches, subtitle "5 matches". Unchanged by gap closure. |
| 2 | SC2: a manager can find matches by season or by tournament without scanning the full history | ✓ VERIFIED | Two `MultiSelectDropdown` controls confirmed in code (`MatchesPage.tsx:172-195`, now `id`/`labelledBy`-wired) and live (`D-16 constrained options`). Unchanged by gap closure. |
| 3 | SC3: Phase 82's origin-aware back-navigation into `/matches` is preserved (widened, not replaced) | ✓ VERIFIED | `MatchTable.tsx` untouched by bd35f1b; both `navigate` calls still confirmed carrying `location.pathname + location.search` (grep count = 2). |
| 4 | D-01/D-02: scoped default + filter-as-escape-hatch, no separate "Show all" | ✓ VERIFIED | Code: `ALL_SEASONS_VALUE` sentinel written on Clear; no separate affordance found in `MatchesPage.tsx`. Unchanged. |
| 5 | D-04: `MatchTable` stays a dumb renderer, `MatchTableProps` still exactly 6 members | ✓ VERIFIED | `sed` extraction of the interface shows exactly 6 members; `MatchTable.tsx` untouched by bd35f1b. |
| 6 | D-05/D-06: newest-season default via client-side join, no backend change | ✓ VERIFIED | `buildTournamentSeasonMap`/`resolveSeasonSelection` confirmed in `matchesFilter.ts`; `git diff --stat` for `bd35f1b` shows zero files under `backend/`. |
| 7 | D-07: null-season matches form a `— No season` bucket, listed last, never default | ✓ VERIFIED | `buildSeasonOptions` appends `NO_SEASON_VALUE`/`NO_SEASON_LABEL` last, only when a null-season match exists. Unchanged by gap closure. |
| 8 | D-08: real seasons sorted newest-first via `localeCompare` (StatsPage.tsx:48 rule) | ✓ VERIFIED | `matchesFilter.ts:56` — `[...realSeasons].sort((a,b) => b.localeCompare(a))`, non-mutating spread; `matchesFilter.ts` untouched by bd35f1b. |
| 9 | D-09: with no season data, or a zero-match newest candidate, fall back to all matches | ✓ VERIFIED | `resolveSeasonSelection` Rule 1 confirmed in code; unit-tested per 94-01-SUMMARY.md. |
| 10 | D-10: URL is the sole source of truth, no `useState` mirror | ✓ VERIFIED | `MatchesPage.tsx` has no season-named `useState`; `selectedSeasons`/`selectedTournamentIds` derived fresh every render from `searchParams`. Unchanged. |
| 11 | D-11: both `MatchTable` navigate calls carry `pathname + search` | ✓ VERIFIED | Confirmed both call sites via direct grep; `MatchTable.tsx` untouched by bd35f1b. |
| 12 | D-12: `resolveBackTarget` label derives from the pathname portion; path-validation unchanged | ✓ VERIFIED | `MatchDetailPage.tsx` untouched by bd35f1b; confirmed via prior direct read (`from.split('?')`, `isInAppPath` guard unchanged). |
| 13 | D-13: bare `/matches` never rewrites its URL; `?season=all` is the explicit everything state | ✓ VERIFIED | No `setSearchParams`/`navigate` call on mount exists in `MatchesPage.tsx`; `ALL_SEASONS_VALUE` handling confirmed in `resolveSeasonSelection` Rule 2. |
| 14 | D-14: rows stay one date-descending `MatchTable` instance, no per-tournament sections | ✓ VERIFIED | Exactly one `<MatchTable ...>` render call in `MatchesPage.tsx`. |
| 15 | D-15/D-16: two controls, AND'd, Tournament list constrained to season slice, impossible ids pruned | ✓ VERIFIED | `tournamentOptionsForSeasons`/`pruneTournamentSelection` confirmed in `matchesFilter.ts` (untouched by bd35f1b); live pass confirmed pruning behavior pre-fix, logic unchanged. |
| 16 | D-17: filtered-to-zero renders MatchesPage's own empty state, `MatchTable` untouched | ✓ VERIFIED | `isFilteredEmpty` branch confirmed in code, unchanged by bd35f1b; `MatchTable.tsx` untouched. |
| 17 | D-18: subtitle reports the filtered count, including a zero count | ✓ VERIFIED | `subtitle={\`${filteredMatches.length} match...\`}` confirmed, unchanged by bd35f1b. |
| 18 | E1/loading: the whole page waits for BOTH queries — only "Loading matches..." shows while either is in flight | ✓ VERIFIED | `MatchesPage.tsx:65` now reads `if (isLoading || tournamentsLoading)` (commit bd35f1b). Behavioral test `MatchesPage.test.tsx` "does not render the match list while the tournaments join query is still in flight" independently controls both query promises and asserts the loading text is still shown, and neither match's opponent name is rendered, in the exact window where matches has settled but tournaments has not. **Independently reproduced by this verifier**: reverted the fix locally (`if (isLoading)`), re-ran the named test — it failed exactly at the "Loading matches..." assertion; restored the fix, re-ran — passed. This is real behavioral evidence, not presence-only. |
| 19 | E2/long-text: a long free-text Season value clips with an ellipsis in the trigger | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Unchanged by gap closure. Shared `min-w-0` fix is present and proven for the Tournament trigger with a 75-char name; no long SEASON value was staged or observed live. |
| 20 | E4/long-text: long opponent/tournament names still truncate in the mobile card stack | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Unchanged by gap closure — `MatchTable.tsx` untouched by bd35f1b. 94-03-SUMMARY.md states plainly this was not observed — the browser resize did not propagate to the page's layout viewport. |
| 21 | E1/overflow: filters stack full-width below `md` | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Unchanged by gap closure. Same tooling limitation as #20 — classes are present in source (`flex-col`/`md:flex-row`) but never actually observed rendering at a sub-`md` width. |

**Score:** 18/21 truths verified (3 present, behavior-unverified; 0 failed)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/match/matchesFilter.ts` | Pure scoping helpers + URL constants | ✓ VERIFIED | Untouched by bd35f1b; all 12 named exports still present, wired into `MatchesPage.tsx`. |
| `frontend/src/features/match/MatchesPage.tsx` | Season+Tournament-scoped, URL-addressable view | ✓ VERIFIED | E1/loading defect closed (`if (isLoading || tournamentsLoading)`); `useSearchParams` present, no season-named `useState`; filters and empty-state branch wired and rendering real derived data; Label/trigger association now wired via `id`/`htmlFor`/`aria-labelledby`. |
| `frontend/src/features/match/MatchTable.tsx` | Origin state carries full path+query | ✓ VERIFIED | Untouched by bd35f1b; both navigate calls confirmed; `MatchTableProps` unchanged at 6 members. |
| `frontend/src/features/match/MatchDetailPage.tsx` | `resolveBackTarget` labels off pathname only | ✓ VERIFIED | Untouched by bd35f1b. |
| `frontend/src/components/ui/multi-select-dropdown.tsx` | Trigger span can truncate; supports named association | ✓ VERIFIED | `flex-1 min-w-0 truncate text-left` still present exactly once (unchanged); new `id`/`labelledBy` props wired to the trigger button; option `id`/`htmlFor` pairs now `useId()`-namespaced per instance. |
| `frontend/src/features/match/MatchesPage.test.tsx` | End-to-end + unit coverage | ✓ VERIFIED | 33 tests exist and pass (was 30). New coverage: the tournaments-resolves-after-matches loading race (independently reproduced red/green by this verifier), the Label/trigger `aria-labelledby`+`htmlFor` association, and per-instance option-id namespacing. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `MatchesPage.tsx` | `matchesFilter.ts` | import of pure helpers | ✓ WIRED | Unchanged by bd35f1b. |
| `MatchesPage.tsx` | `tournaments` API | second `useQuery` (D-06) | ✓ WIRED | `tournamentsApi.getAll` confirmed as `queryFn`; `tournamentsLoading` (destructured from this same query) now also gates the render, closing the E1/loading gap. |
| `MatchTable.tsx` | `MatchDetailPage.tsx` (`resolveBackTarget`) | `location.state.from` | ✓ WIRED | Unchanged by bd35f1b. |
| `MatchesPage.tsx` | `MatchTable.tsx` | `filteredMatches` prop | ✓ WIRED, DATA FLOWING | Unchanged by bd35f1b. |
| `Label` (Season/Tournament captions) | `MultiSelectDropdown` trigger | `id`/`htmlFor` + `aria-labelledby` | ✓ WIRED | New in bd35f1b. Test `MatchesPage.test.tsx` "points each caption at its own trigger via htmlFor/id" asserts the real DOM association (not just text presence) and that the two captions point at two distinct triggers. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `MatchesPage.tsx` | `filteredMatches` | `filterMatches(matches, seasonById, selectedSeasons, selectedTournamentIds)` over live `matchesApi.getAll()`/`tournamentsApi.getAll()` query data | Yes | ✓ FLOWING |
| `MatchesPage.tsx` | `seasonOptions`/`tournamentOptions` | Derived from the same live query data, not a hardcoded list | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `MatchesPage.test.tsx` full suite passes standalone | `npx vitest run src/features/match/MatchesPage.test.tsx` | `1 file \| 33 tests \| 33 passed` | ✓ PASS (independently re-run by this verifier) |
| **Regression test genuinely guards E1/loading (not vacuous)** | Reverted `if (isLoading \|\| tournamentsLoading)` → `if (isLoading)`, re-ran the single named test | Test failed: `getByText('Loading matches...')` threw `TestingLibraryElementError: Unable to find an element` — the full match table rendered instead | ✓ PASS (confirms the test is a real guard, not a false positive) |
| Same test, fix restored | `git diff` empty vs committed state after restoring; re-ran the single named test | `1 passed` | ✓ PASS |
| Full frontend suite | `npm run test` | `Test Files 42 passed (42)` / `Tests 430 passed (430)` | ✓ PASS (independently re-run by this verifier, matches 94-03-SUMMARY.md's/commit message's claim exactly) |
| Lint | `npm run lint` | clean, no output | ✓ PASS |
| Build (type-check + bundle) | `npm run build` | `tsc -b && vite build` succeeded, `✓ built in 2.07s` (pre-existing chunk-size advisory only, unrelated) | ✓ PASS |
| `MatchTableProps` unchanged at 6 members | `sed`/`grep` extraction | `6` | ✓ PASS |
| Both navigate calls carry `pathname + search` | `grep -c 'location.pathname + location.search'` | `2` | ✓ PASS |
| `min-w-0` present exactly once on the trigger span | `grep -c 'flex-1 min-w-0 truncate text-left'` | `1` | ✓ PASS |
| No debt markers in touched files | `grep -E "TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER"` over the three files bd35f1b touched | no matches | ✓ PASS |
| Zero backend files touched by phase 94 (cumulative) | `git diff --stat d3a9243..bd35f1b -- backend/` | empty | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| UX-15 | 94-01, 94-02, 94-03 | `/matches` remains usable as seasons/tournaments accumulate | ✓ SATISFIED (pending 3 non-blocking human-verification backstops) | The one code defect that falsified a declared must-have (E1/loading) is fixed and independently re-verified with a real revert/restore test run — see Observable Truths #18. The remaining 3 open items (#19–21) are all `verification: backstop`/tooling-limited truths that were never observable in this project's live-browser pass due to a window-resize/viewport-propagation limitation, not suspected defects — none of them reproduce the flat-list problem UX-15 exists to close. REQUIREMENTS.md's own Status column is a separate enum surface (Pending/In Progress/Gaps Found/Complete per CLAUDE.md) and is not mutated by this verifier; the milestone owner should move it forward once the 3 human-verification items are resolved or explicitly accepted as residuals. |

No orphaned requirements — REQUIREMENTS.md maps only UX-15 to Phase 94, and all three plans declare it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `frontend/src/features/match/MatchesPage.tsx` | 65 | ~~Loading gate omits `tournamentsLoading`~~ — **RESOLVED** in bd35f1b | — | Closed. Gate now reads `if (isLoading || tournamentsLoading)`, independently re-verified via revert/restore. |
| `frontend/src/features/match/MatchesPage.tsx` | 179, 193 | ~~New `Label` captions have no `htmlFor`/`aria-labelledby` wiring~~ — **ADDRESSED WITH A DISCLOSED TRADE-OFF**, not a clean resolution | ⚠️ Warning (downgraded from the prior "not fixed" state, but re-flagged for a different reason) | `aria-labelledby` + `htmlFor`/`id` now correctly relate each caption to its own trigger (verified by a real DOM-association test, not text presence). **However**, `aria-labelledby` fully replaces the trigger's accessible name rather than augmenting it: a screen-reader user tabbing to the control now hears only "Season"/"Tournament" and no longer hears the currently selected value ("2025"/"All tournaments") as part of the accessible name — that information previously *was* conveyed (with no field-identity context) and is now silently dropped from the name computation, though it remains visible sighted-only as the button's text content. The code comment and commit message both disclose this honestly and explain why the spec-correct self-referencing form (`aria-labelledby` pointing at both the caption and the trigger, producing "Season 2025") was not shipped — `dom-accessibility-api` (this repo's test-time accessible-name computation) drops the self-reference and computes just "Season", making that form unverifiable in this suite. This verifier's own judgment: this is a genuine trade-off, not a strict regression — the pre-fix state had no field-identity relationship at all — but it is also not a complete fix of the original WR-02 defect; it trades one accessibility gap (no field identity) for a different one (no value disclosure in the accessible name). Routed to human verification below rather than silently accepted, since neither this verifier nor the automated suite can weigh whether that trade-off is acceptable for this app's real users. |
| `frontend/src/components/ui/multi-select-dropdown.tsx` | ~90, ~136 | ~~Option `id`/`htmlFor` pairs are the raw unprefixed filter value~~ — **RESOLVED** in bd35f1b | — | Closed cleanly, no trade-off. `useId()`-derived `instanceId` now prefixes every option's `id`/`htmlFor` pair; test "namespaces option checkbox ids per instance so two mounted dropdowns cannot collide" asserts no bare option value appears as an id and all ids are unique. |
| `frontend/src/features/match/matchesFilter.ts` | 154-157 | Stale docstring claims `selectedTournamentIds` is always empty | ℹ️ Info | Unchanged by bd35f1b (file not touched). Cosmetic/documentation only (IN-01 in 94-REVIEW.md). |
| `frontend/src/features/match/matchesFilter.ts` | 19-26 | `buildTournamentSeasonMap` trims for the blank-check but stores the untrimmed value | ℹ️ Info | Unchanged by bd35f1b (file not touched). Low-probability season-bucket duplication (IN-03 in 94-REVIEW.md); not exercised by any declared must-have. |

### Human Verification Required

### 1. Long free-text Season value truncation (E2/long-text)

**Test:** Stage a tournament with a 60+ character `season` value and select it in the Season filter.
**Expected:** The Season trigger clips with a trailing ellipsis; chevron stays in place; no hard clip at both ends.
**Why human:** jsdom cannot observe overflow; the D-03 live pass only exercised short season values (2023-2026) and a long TOURNAMENT name — the Season axis's long-text case was never directly observed. Unchanged by the gap-closure commit.

### 2. Mobile card truncation of a long opponent name (E4/long-text)

**Test:** At a genuine 390px viewport, view `/matches` with a match whose opponent name is 60+ characters.
**Expected:** The opponent name in the card stack truncates with an ellipsis, matching the pre-existing inner-span shape.
**Why human:** 94-03-SUMMARY.md's own record states the browser resize during the D-03 pass did not propagate to the page's layout viewport (`innerWidth` stayed 1728 despite `outerWidth` becoming 498), so this was never actually rendered and observed — only inferred from the presence of the right Tailwind classes. `MatchTable.tsx` was not touched by the gap-closure commit.

### 3. Sub-`md` filter stacking (E1/overflow)

**Test:** At a genuine sub-`md` viewport, confirm the Season and Tournament controls stack full-width, Season first.
**Expected:** Vertical stack, each full-width, each under its own Label.
**Why human:** Same tooling limitation as item 2 — never actually rendered at that breakpoint during the live pass. Unchanged by the gap-closure commit.

### 4. WR-02 accessible-name trade-off acceptability (new, from this re-verification)

**Test:** With a screen reader (VoiceOver/NVDA), tab to the Season and Tournament filter triggers and listen to the announced name.
**Expected:** A human decision on whether announcing only the field identity ("Season", "Tournament") without the currently selected value is acceptable for this app, or whether the lost value disclosure needs a follow-up.
**Why human:** This is a judgment call about a disclosed, deliberate trade-off (see Anti-Patterns above), not a code defect this verifier can pass/fail mechanically. Automated tooling confirms what accessible name IS computed (`aria-labelledby` correctly points captions at their own triggers, verified by a real DOM test) — it cannot judge whether the resulting UX is acceptable.

## Gaps Summary

**The phase's one blocking gap is closed.** `MatchesPage.tsx`'s loading gate now waits for both the
matches query and the tournaments join query (`if (isLoading || tournamentsLoading)`, commit
`bd35f1b`), closing the E1/loading must-have that the prior verification pass falsified. This
verifier did not take the SUMMARY's or commit message's claim on trust: the fix was reverted locally,
the exact named regression test was re-run and confirmed to fail red at the same assertion the fix
protects, then the fix was restored and the test re-confirmed green. The regression test itself is
correctly shaped — it independently controls both query promises and asserts inside the specific
matches-settled/tournaments-still-pending window, which is the one earlier test suites (and an
earlier, since-discarded version of this same test) could not distinguish from the initial
both-pending render.

The two non-blocking code-review warnings the operator chose to fold into the same commit are handled
with different outcomes. **WR-03** (duplicate option DOM ids across two simultaneous
`MultiSelectDropdown` instances) is cleanly resolved via a `useId()`-derived per-instance prefix, with
a real test asserting no bare option value survives as an id and all ids are unique. **WR-02** (no
caption-to-trigger association) is addressed but with a disclosed, deliberate trade-off rather than a
clean fix: `aria-labelledby` now correctly names each trigger after its own caption ("Season",
"Tournament" — verified by a real DOM-association test, not text presence), but doing so replaces
rather than augments the trigger's accessible name, so a screen-reader user no longer hears the
currently selected value ("2025", "All tournaments") as part of that name. The commit is explicit and
technically honest about why the spec-correct self-referencing form was not shipped (an
unverifiable-in-this-suite tooling limitation with `dom-accessibility-api`). This verifier's judgment
is that this is a genuine trade-off — not a strict regression, since the pre-fix state had no
field-identity relationship at all — but also not a complete resolution of the original defect; one
accessibility gap was swapped for a different one. It is routed to human verification (item 4) rather
than silently accepted or silently flagged as failing, since deciding whether that trade-off is
acceptable for this app's real users is a product judgment call, not a mechanical check.

Three items remain honestly recorded as unverified, unchanged from the prior pass: two `verification:
backstop` truths (long-text Season value, mobile card long-text) and one plain truth (sub-`md`
stacking) that the phase's own live-browser pass could not actually observe due to a browser-resize/
viewport-propagation tooling limitation, not a suspected code defect. None of the files backing these
three truths (`MatchTable.tsx`, the Tailwind classes in `MatchesPage.tsx`'s filter row) were touched
by the gap-closure commit, so their status is unchanged. These route to human verification rather than
blocking the phase.

**Overall disposition:** no failed truths remain. Every truth is either ✓ VERIFIED (18 of 21, one of
which — E1/loading — is now backed by real behavioral evidence rather than presence alone) or routed
to human verification (3 pre-existing backstop items, plus 1 new judgment-call item on the WR-02
trade-off). Per the decision tree, a non-empty human-verification section means the status is
`human_needed`, not `passed` — the phase is not blocked, but it is not yet a clean, fully-signed-off
close either.

---

_Verified: 2026-09-13_
_Verifier: Claude (gsd-verifier)_
