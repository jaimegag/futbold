---
phase: 94-matches-view-rework
verified: 2026-09-13T02:00:00Z
status: gaps_found
score: 17/21 must-haves verified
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
covered_digest: "v1:sha256:7eed9894f7caf1632f0a4ee85b4dd16e4b81647231dfde88897d21a9713cb7ac"
behavior_unverified: 3
overrides_applied: 0
gaps:
  - truth: "E1/loading: the filter row is not rendered while either query is in flight; only the existing Loading matches text shows (94-01-PLAN.md must_haves.truths; restated in 94-UI-SPEC.md § UI Considerations, E1/loading)."
    status: failed
    reason: >
      MatchesPage.tsx's loading early-return (line 61) checks only the `matches` query's
      `isLoading` — it does not also check `tournamentsLoading` from the second (D-06 join)
      query. If the tournaments query resolves after the matches query, the component renders
      past the loading gate while tournament data is still unavailable. At that point
      `seasonById` is an empty map, `sortedRealSeasons` is `[]`, `filtersAvailable` is
      correctly `false` (so the filter row is hidden), but `resolveSeasonSelection`'s Rule 1
      also returns `[]` for an empty `sortedRealSeasons`, so `filterMatches` passes through
      every match unscoped. The result is the full, undifferentiated flat list — rendered with
      the real page title, subtitle and table, not the "Loading matches..." text the must-have
      promises — for however long the tournaments query lags behind the matches query. This is
      exactly the v3.5 flat-list problem UX-15 exists to eliminate, and it is reachable through
      ordinary query-timing variance, not sabotage. Independently confirmed by direct source
      inspection (not by trusting 94-REVIEW.md's WR-01, though it flagged the identical defect
      and the fix was never applied — no follow-up commit after `f88cffb` touches this line).
    artifacts:
      - path: "frontend/src/features/match/MatchesPage.tsx"
        issue: "Line 61: `if (isLoading) { ... }` — must also gate on `tournamentsLoading` per the plan's own must-have and the UI-SPEC's E1/loading resolution."
    missing:
      - "Change the loading gate to `if (isLoading || tournamentsLoading) { ... }` (the exact fix 94-REVIEW.md WR-01 already proposes)."
      - "Add a regression test in MatchesPage.test.tsx that resolves the tournaments query strictly after the matches query (two independently-controlled mocked promises, not the same-microtask resolution the current suite uses) and asserts the unscoped table is never rendered mid-flight — the current suite cannot catch this per 94-REVIEW.md's own note."
behavior_unverified_items:
  - truth: "E2/long-text: a long free-text season value in the Season trigger clips with an ellipsis (94-03-PLAN.md must_haves, verification: backstop)."
    test: "Stage a tournament with a long free-text `season` value (e.g. 60+ characters) and open the Season dropdown trigger with that value selected."
    expected: "The trigger text clips with a trailing ellipsis; the chevron is not pushed out; the text is not hard-clipped at both ends."
    why_human: "jsdom has no layout engine so no vitest test can observe overflow. The D-03 live-browser pass tested only short season values (2026/2025/2024/2023) plus a long TOURNAMENT name — it never exercised a long SEASON value, so this specific backstop truth has no direct observation, only the same shared min-w-0 fix proven for the Tournament trigger."
  - truth: "E4/long-text: long tournament and opponent names in the MatchTable columns and mobile card stack still truncate, and the card stack's existing inner-span shape is not regressed (94-03-PLAN.md must_haves, verification: backstop)."
    test: "At a sub-md viewport (e.g. 390px), render the match-cards stack with a match whose opponent name is 60+ characters."
    expected: "The opponent name truncates with an ellipsis inside the card, matching the pre-existing inner `<span className=\"truncate block\">` shape; MatchTable.tsx is otherwise unmodified by this phase."
    why_human: "94-03-SUMMARY.md's own 'D-03 Live-Browser Pass' section states plainly this was NOT verified: the browser window was resized to 498px outerWidth but innerWidth stayed 1728, so no sub-md layout ever rendered to observe. The evidence for this truth is declarative only (reading the source classes), which the SUMMARY itself calls weaker than a rendered check."
  - truth: "E1/overflow: below md the two filter groups stack full-width rather than shrinking side by side (94-02-PLAN.md must_haves.truths)."
    test: "Render /matches at a 390px viewport with filtersAvailable true."
    expected: "Season and Tournament controls stack vertically, each full-width, in the order Season then Tournament, each under its own Label caption."
    why_human: "Same tooling limitation as the E4 item above — the live-browser pass's window resize did not propagate to the page's layout viewport, so the sub-md breakpoint was never actually observed rendering. The `flex-col`/`md:flex-row` classes are present in the source (verifiable structurally) but the live rendering was not confirmed."
---

# Phase 94: Matches View Rework Verification Report

**Phase Goal:** The global `/matches` view remains usable as seasons and tournaments accumulate,
instead of presenting every match ever recorded as one flat list.
**Verified:** 2026-09-13
**Status:** gaps_found
**Re-verification:** No — initial verification.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: `/matches` no longer presents a flat undifferentiated list on arrival | ✓ VERIFIED (with a caveat — see #18) | Code: `resolveSeasonSelection` defaults to newest season (D-05); live pass confirmed `/matches` opened on season 2026, 5 of 13 staged matches, subtitle "5 matches". |
| 2 | SC2: a manager can find matches by season or by tournament without scanning the full history | ✓ VERIFIED | Two `MultiSelectDropdown` controls confirmed in code (`MatchesPage.tsx:172-195`) and live (`D-16 constrained options` — Tournament control offered only the 2 tournaments in season 2026 of 6 staged). |
| 3 | SC3: Phase 82's origin-aware back-navigation into `/matches` is preserved (widened, not replaced) | ✓ VERIFIED | `MatchTable.tsx` both `navigate` calls confirmed carrying `location.pathname + location.search` (grep count = 2); `resolveBackTarget` confirmed comparing only the pathname portion; live pass confirmed a `/matches?season=2023&tournament=6` round-trip preserved both params through Back. |
| 4 | D-01/D-02: scoped default + filter-as-escape-hatch, no separate "Show all" | ✓ VERIFIED | Code: `ALL_SEASONS_VALUE` sentinel written on Clear; no separate affordance found in `MatchesPage.tsx`. |
| 5 | D-04: `MatchTable` stays a dumb renderer, `MatchTableProps` still exactly 6 members | ✓ VERIFIED | `sed` extraction of the interface shows exactly 6 members; unchanged across all 3 plans. |
| 6 | D-05/D-06: newest-season default via client-side join, no backend change | ✓ VERIFIED | `buildTournamentSeasonMap`/`resolveSeasonSelection` confirmed in `matchesFilter.ts`; `git status --porcelain -- backend/` empty per 94-01-SUMMARY.md and re-confirmed no backend files in `covered_files`. |
| 7 | D-07: null-season matches form a `— No season` bucket, listed last, never default | ✓ VERIFIED | `buildSeasonOptions` appends `NO_SEASON_VALUE`/`NO_SEASON_LABEL` last, only when a null-season match exists; live pass confirmed `— No season` rendered last and `?season=__no_season__` selected exactly the 2 null-season matches. |
| 8 | D-08: real seasons sorted newest-first via `localeCompare` (StatsPage.tsx:48 rule) | ✓ VERIFIED | `matchesFilter.ts:56` — `[...realSeasons].sort((a,b) => b.localeCompare(a))`, non-mutating spread. Live pass confirmed order `2026, 2025, 2024, 2023`. |
| 9 | D-09: with no season data, or a zero-match newest candidate, fall back to all matches | ✓ VERIFIED | `resolveSeasonSelection` Rule 1 confirmed in code; unit-tested per 94-01-SUMMARY.md. |
| 10 | D-10: URL is the sole source of truth, no `useState` mirror | ✓ VERIFIED | `MatchesPage.tsx` has no season-named `useState`; `selectedSeasons`/`selectedTournamentIds` derived fresh every render from `searchParams`. |
| 11 | D-11: both `MatchTable` navigate calls carry `pathname + search` | ✓ VERIFIED | Confirmed both call sites (lines 174, 198) via direct grep. |
| 12 | D-12: `resolveBackTarget` label derives from the pathname portion; path-validation unchanged | ✓ VERIFIED | Confirmed via direct read of `MatchDetailPage.tsx:93-115` — `from.split('?')`, `isInAppPath` guard unchanged. |
| 13 | D-13: bare `/matches` never rewrites its URL; `?season=all` is the explicit everything state | ✓ VERIFIED | No `setSearchParams`/`navigate` call on mount exists in `MatchesPage.tsx`; `ALL_SEASONS_VALUE` handling confirmed in `resolveSeasonSelection` Rule 2. |
| 14 | D-14: rows stay one date-descending `MatchTable` instance, no per-tournament sections | ✓ VERIFIED | Exactly one `<MatchTable ...>` render call in `MatchesPage.tsx`. |
| 15 | D-15/D-16: two controls, AND'd, Tournament list constrained to season slice, impossible ids pruned | ✓ VERIFIED | `tournamentOptionsForSeasons`/`pruneTournamentSelection` confirmed in `matchesFilter.ts`; live pass confirmed a hand-edited impossible `?season=2026&tournament=6` was pruned rather than rendering zero rows. |
| 16 | D-17: filtered-to-zero renders MatchesPage's own empty state, `MatchTable` untouched | ✓ VERIFIED | `isFilteredEmpty` branch confirmed in code; `git diff --name-only -- MatchTable.tsx` empty per 94-03-SUMMARY.md; live pass confirmed the exact copy strings and MatchTable's absence. |
| 17 | D-18: subtitle reports the filtered count, including a zero count | ✓ VERIFIED | `subtitle={\`${filteredMatches.length} match...\`}` confirmed; live pass confirmed "0 matches" in the empty state. |
| 18 | E1/loading: the whole page waits for BOTH queries — only "Loading matches..." shows while either is in flight | ✗ FAILED | See Gaps below. `MatchesPage.tsx:61` gates only on the matches query's `isLoading`; a tournaments-query straggler renders the full unscoped flat list instead of the loading text. |
| 19 | E2/long-text: a long free-text Season value clips with an ellipsis in the trigger | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Shared `min-w-0` fix is present and proven for the Tournament trigger with a 75-char name; no long SEASON value was staged or observed live. |
| 20 | E4/long-text: long opponent/tournament names still truncate in the mobile card stack | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 94-03-SUMMARY.md states plainly this was not observed — the browser resize did not propagate to the page's layout viewport. |
| 21 | E1/overflow: filters stack full-width below `md` | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Same tooling limitation as #20 — classes are present in source (`flex-col`/`md:flex-row`) but never actually observed rendering at a sub-`md` width. |

**Score:** 17/21 truths verified (3 present, behavior-unverified; 1 failed)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/match/matchesFilter.ts` | Pure scoping helpers + URL constants | ✓ VERIFIED | All 12 named exports present (`SEASON_PARAM` … `pruneTournamentSelection`), no React/router import, wired into `MatchesPage.tsx`. |
| `frontend/src/features/match/MatchesPage.tsx` | Season+Tournament-scoped, URL-addressable view | ✓ VERIFIED, with the E1/loading defect noted above | `useSearchParams` present, no season-named `useState`, both filters and the empty-state branch wired and rendering real derived data. |
| `frontend/src/features/match/MatchTable.tsx` | Origin state carries full path+query | ✓ VERIFIED | Both navigate calls confirmed; `MatchTableProps` unchanged at 6 members. |
| `frontend/src/features/match/MatchDetailPage.tsx` | `resolveBackTarget` labels off pathname only | ✓ VERIFIED | Confirmed by direct read. |
| `frontend/src/components/ui/multi-select-dropdown.tsx` | Trigger span can truncate | ✓ VERIFIED | `flex-1 min-w-0 truncate text-left` present exactly once; live-measured real clipping (`scrollWidth 506` vs `clientWidth 206`). |
| `frontend/src/features/match/MatchesPage.test.tsx` | End-to-end + unit coverage | ✓ VERIFIED (existence/substance), ⚠️ gap in coverage | 30 tests exist and pass, covering essentially every rule in `matchesFilter.ts` and the render branches — but none exercises the tournaments-resolves-after-matches loading race (same gap as the code defect above; 94-REVIEW.md notes "the test suite can't catch this because both mocked queries resolve within the same microtask"). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `MatchesPage.tsx` | `matchesFilter.ts` | import of pure helpers | ✓ WIRED | Confirmed import block, all functions called with real data. |
| `MatchesPage.tsx` | `tournaments` API | second `useQuery` (D-06) | ✓ WIRED | `tournamentsApi.getAll` confirmed as `queryFn`; live pass confirmed real tournament rows flowing into the season join. |
| `MatchTable.tsx` | `MatchDetailPage.tsx` (`resolveBackTarget`) | `location.state.from` | ✓ WIRED | Confirmed both statically (grep) and live (D-11/D-12 round-trip with both `season` and `tournament` params preserved). |
| `MatchesPage.tsx` | `MatchTable.tsx` | `filteredMatches` prop | ✓ WIRED, DATA FLOWING | `filteredMatches` is the output of a real filter over live query data, not a static/hardcoded array; live pass confirmed row counts changing with each filter action. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `MatchesPage.tsx` | `filteredMatches` | `filterMatches(matches, seasonById, selectedSeasons, selectedTournamentIds)` over live `matchesApi.getAll()`/`tournamentsApi.getAll()` query data | Yes | ✓ FLOWING |
| `MatchesPage.tsx` | `seasonOptions`/`tournamentOptions` | Derived from the same live query data, not a hardcoded list | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `MatchesPage.test.tsx` exists and its own suite passes standalone | `npm run test -- src/features/match/MatchesPage.test.tsx` | `30 tests \| 30 passed` | ✓ PASS (independently re-run by this verifier, matches 94-03-SUMMARY.md's claim) |
| `MatchTableProps` unchanged at 6 members | `sed`/`grep` extraction | `6` | ✓ PASS |
| Both navigate calls carry `pathname + search` | `grep -c 'location.pathname + location.search'` | `2` | ✓ PASS |
| `min-w-0` present exactly once on the trigger span | `grep -c 'flex-1 min-w-0 truncate text-left'` | `1` | ✓ PASS |
| `futbold_demo` was actually dropped | `psql ... pg_database` | only `futbold` remains | ✓ PASS |
| No stray dev servers left running | `lsof -ti :8080 -ti :5173` | empty | ✓ PASS |
| No debt markers in touched files | `grep -E "TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER"` | no matches | ✓ PASS |

Full frontend gate (`npm run lint && npm run test && npm run build`) was already run independently by
the orchestrator at phase tail per the evidence-already-established note; not re-run here in full to
avoid a redundant full-suite pass, per the "run the full suite at most once" constraint. The
standalone `MatchesPage.test.tsx` re-run above corroborates that claim rather than replacing it.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| UX-15 | 94-01, 94-02, 94-03 | `/matches` remains usable as seasons/tournaments accumulate | ✗ BLOCKED | All three success criteria are substantively implemented and live-verified, but the requirement's own E1/loading must-have is falsified by a real, currently-unfixed code defect (see Gaps) that can transiently reproduce exactly the flat-list problem this requirement exists to close. REQUIREMENTS.md correctly still reads `Pending` — this is not a stale status. |

No orphaned requirements — REQUIREMENTS.md maps only UX-15 to Phase 94, and all three plans declare it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `frontend/src/features/match/MatchesPage.tsx` | 61 | Loading gate omits `tournamentsLoading` | 🛑 Blocker | Falsifies the E1/loading must-have; see Gaps. |
| `frontend/src/features/match/MatchesPage.tsx` | 174-193 | New `Label` captions have no `htmlFor`/`aria-labelledby` wiring to their `MultiSelectDropdown` triggers | ⚠️ Warning | Screen readers announce the trigger by its bare value ("2025, button") with no relationship to the caption that is the entire reason the UI-SPEC added a visible Label. Already recorded as WR-02 in 94-REVIEW.md; not fixed. Does not block a declared must-have truth (none of the must_haves mention `htmlFor`/ARIA), so not elevated to a gap, but it undercuts the caption's stated purpose for assistive-tech users. |
| `frontend/src/components/ui/multi-select-dropdown.tsx` | 116-121 | Option `id`/`htmlFor` pairs are the raw unprefixed filter value; two simultaneous instances (Season + Tournament, first time in this app) can collide if a season and tournament id ever share a string value | ⚠️ Warning | Latent, not live today (Radix unmounts closed popovers). Already recorded as WR-03 in 94-REVIEW.md; not fixed. Not tied to a declared must-have, so not a gap. |
| `frontend/src/features/match/matchesFilter.ts` | 154-157 | Stale docstring claims `selectedTournamentIds` is always empty | ℹ️ Info | Cosmetic/documentation only (IN-01 in 94-REVIEW.md). |
| `frontend/src/features/match/matchesFilter.ts` | 19-26 | `buildTournamentSeasonMap` trims for the blank-check but stores the untrimmed value | ℹ️ Info | Low-probability season-bucket duplication (IN-03 in 94-REVIEW.md); not exercised by any declared must-have. |

### Human Verification Required

### 1. Long free-text Season value truncation (E2/long-text)

**Test:** Stage a tournament with a 60+ character `season` value and select it in the Season filter.
**Expected:** The Season trigger clips with a trailing ellipsis; chevron stays in place; no hard clip at both ends.
**Why human:** jsdom cannot observe overflow; the D-03 live pass only exercised short season values (2023-2026) and a long TOURNAMENT name — the Season axis's long-text case was never directly observed.

### 2. Mobile card truncation of a long opponent name (E4/long-text)

**Test:** At a genuine 390px viewport, view `/matches` with a match whose opponent name is 60+ characters.
**Expected:** The opponent name in the card stack truncates with an ellipsis, matching the pre-existing inner-span shape.
**Why human:** 94-03-SUMMARY.md's own record states the browser resize during the D-03 pass did not propagate to the page's layout viewport (`innerWidth` stayed 1728 despite `outerWidth` becoming 498), so this was never actually rendered and observed — only inferred from the presence of the right Tailwind classes.

### 3. Sub-`md` filter stacking (E1/overflow)

**Test:** At a genuine sub-`md` viewport, confirm the Season and Tournament controls stack full-width, Season first.
**Expected:** Vertical stack, each full-width, each under its own Label.
**Why human:** Same tooling limitation as item 2 — never actually rendered at that breakpoint during the live pass.

## Gaps Summary

Phase 94 substantively delivers all three ROADMAP success criteria and UX-15's intent: `/matches`
opens scoped to the newest season, two AND'd filter controls (Season, Tournament) let a manager
narrow the view without scanning history, and the Phase 82 origin-aware Back navigation is widened
(not broken) to round-trip the applied scope. This is backed by real code (not stubs), a real client-
side join, real URL-driven state with no drift-prone component-state mirror, 30 passing targeted
tests, a clean D-06 backend boundary, and an independently-corroborated live-browser pass against a
staged `futbold_demo` (properly torn down — confirmed by this verifier directly against `psql` and
`lsof`, not merely by trusting the SUMMARY's claim).

The one blocking gap is real and was already caught (but not fixed) by the phase's own code review:
`MatchesPage.tsx`'s loading gate does not wait for the tournaments join query, so a normal, non-
adversarial timing variation between two parallel queries can transiently reproduce the exact
undifferentiated flat list UX-15 exists to eliminate — falsifying a must-have the plan itself
declared (E1/loading) rather than merely a nice-to-have. The fix is a one-line change
(`if (isLoading || tournamentsLoading)`) already spelled out in `94-REVIEW.md` WR-01; a follow-up
regression test should resolve the tournaments mock strictly after the matches mock (the current
suite resolves both in the same microtask and cannot catch this).

Three more items are honestly recorded as unverified rather than papered over: two `verification:
backstop` truths (long-text Season value, mobile card long-text) and one plain truth (sub-`md`
stacking) that the phase's own live-browser pass could not actually observe due to a browser-resize/
viewport-propagation tooling limitation, not a suspected code defect. These route to human
verification rather than blocking the phase, consistent with how the SUMMARY itself flagged them.

Two further code-review warnings (Label/trigger `htmlFor` association; potential duplicate DOM ids
across two simultaneous `MultiSelectDropdown` instances) are real but not tied to any declared
must-have truth — recorded as non-blocking anti-patterns for awareness, matching the code review's
own "0 blockers" classification for those two items specifically.

---

_Verified: 2026-09-13_
_Verifier: Claude (gsd-verifier)_
