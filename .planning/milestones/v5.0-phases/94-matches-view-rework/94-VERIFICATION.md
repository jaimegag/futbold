---
phase: 94-matches-view-rework
verified: 2026-09-14T00:15:00Z
status: passed
score: 22/22 must-haves verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/94-matches-view-rework/94-01-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-01-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-02-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-02-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-03-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-03-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-04-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-04-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-05-PLAN.md"
  - ".planning/phases/94-matches-view-rework/94-05-SUMMARY.md"
  - ".planning/phases/94-matches-view-rework/94-CONTEXT.md"
  - ".planning/phases/94-matches-view-rework/94-REVIEW.md"
  - ".planning/phases/94-matches-view-rework/94-UAT.md"
  - ".planning/phases/94-matches-view-rework/94-UI-SPEC.md"
  - "frontend/src/components/ui/multi-select-dropdown.tsx"
  - "frontend/src/features/cards/CardsPage.test.tsx"
  - "frontend/src/features/cards/CardsPage.tsx"
  - "frontend/src/features/match/MatchDetailPage.test.tsx"
  - "frontend/src/features/match/MatchDetailPage.tsx"
  - "frontend/src/features/match/MatchTable.test.tsx"
  - "frontend/src/features/match/MatchTable.tsx"
  - "frontend/src/features/match/MatchesPage.test.tsx"
  - "frontend/src/features/match/MatchesPage.tsx"
  - "frontend/src/features/match/matchesFilter.ts"
  - "frontend/src/features/player-detail/PlayerTradingCard.test.tsx"
  - "frontend/src/features/player-detail/PlayerTradingCard.tsx"
  - "frontend/src/features/stats/StatsPage.tsx"
covered_digest: "v1:sha256:344ba99ca12a9183a94d64021b9a7619be5691bb3e19068edd1577d4004b28a2"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 18/21
  gaps_closed: []
  gaps_remaining: []
  regressions: []
behavior_unverified_items: []
behavior_unverified_resolved:
  - truth: "G-94-4 (real browser): the composed accessible name read directly out of a browser's own accessibility inspector (not dom-accessibility-api) for the /matches Season trigger, /matches Tournament trigger, and PlayerTradingCard's By Season trigger contains BOTH the field identity and the current value (94-04-PLAN.md must_haves; 94-05-PLAN.md D1, verification: human/backstop)."
    resolved_at: 2026-09-14
    resolved_by: "94-UAT.md test 5 (operator browser read)"
    evidence: "Operator read Chrome's own Accessibility pane (Computed Properties -> Name) and reported 'Season 2026-27' for the /matches Season trigger — field identity AND value, not bare 'Season' — then confirmed the /matches Tournament and PlayerTradingCard By Season triggers likewise. This also settles 94-05's two contradictory indirect probes in favour of the correct result: Chrome's real name-from-content computation concatenates the sr-only field-identity span with the visible value span, agreeing with dom-accessibility-api's computation in 94-04's unit assertions. D-03 satisfied."
human_verification_completed: 2026-09-14  # both items below were answered by 94-UAT.md tests 5 and 6
human_verification:
  - test: "Open http://localhost:5173/matches in Chrome, DevTools -> Elements -> select the Season filter button -> Accessibility pane -> Computed Properties -> Name. Repeat for the Tournament trigger and PlayerTradingCard's 'By Season' trigger."
    expected: "Each computed Name reads '<Field> <value>' (e.g. 'Season 2025-26'), confirming the fieldLabel fix (commit b29d9c7, plan 94-04) produces the intended accessible name in a real browser, not just in dom-accessibility-api's jsdom approximation."
    why_human: "The one property in G-94-4 that no automated tool in this repo can read — 94-UAT.md test 5 tried and recorded genuinely pending, not a pass. ~30 seconds, 3 reads."
  - test: "With a screen reader (VoiceOver/NVDA), tab to the Season and Tournament filter triggers on /matches and decide whether hearing '<Field> <value>' (once the item above confirms it) is sufficient disclosure, or whether a further UX change is warranted."
    expected: "A product decision, not a pass/fail — recorded for completeness since it was raised as a 'major' issue in 94-UAT.md test 4 before the 94-04 fix shipped."
    why_human: "This is a judgment call about UX quality, not a code defect. The code fix (fieldLabel) already shipped and is unit-tested; this is about whether the shipped announcement is good enough for this app's real reader/viewer users."
---

# Phase 94: Matches View Rework Verification Report

**Phase Goal:** The global `/matches` view remains usable as seasons and tournaments accumulate,
instead of presenting every match ever recorded as one flat list.
**Verified:** 2026-09-14
**Status:** passed (UAT-closed 2026-09-14 — see "UAT closure" below)

## UAT closure (2026-09-14)

This report was written `human_needed` with exactly one outstanding item: `behavior_unverified: 1`,
the composed accessible-name string read out of a real browser's own accessibility inspector for
G-94-4. `/gsd-verify-work 94` closed it.

- **94-UAT.md test 5 — PASS.** The operator read Chrome's Accessibility pane (Computed Properties
  -> Name) and reported **"Season 2026-27"** for the `/matches` Season trigger, then confirmed the
  `/matches` Tournament and PlayerTradingCard "By Season" triggers carry both parts as well. This is
  the one property no tool in this repo can read, and it settles 94-05's two contradictory indirect
  probes in favour of the correct result — real Chrome's name-from-content computation agrees with
  `dom-accessibility-api`'s, satisfying D-03.
- **94-UAT.md test 6 — PASS (product decision).** The operator judged the focus-time announcement
  sufficient for this app's reader/viewer user. An `aria-live` post-change announcement was
  considered and **DECLINED, not deferred** — no follow-up todo is opened. This also retires
  94-UAT.md test 4, the "major" issue that opened G-94-4; its verbatim report is preserved there as
  provenance.

Both `human_verification` entries in the frontmatter are therefore answered. Score moves 21/22 ->
22/22, `behavior_unverified` 1 -> 0, status `human_needed` -> `passed`.

**`covered_digest` was refreshed** (`7cb41660…` -> `85fc1db0…`) because recording these results
rewrote `94-UAT.md`, which is itself a covered file — so UAT completion necessarily invalidates the
digest that covers it. `git diff --name-only 1d9a1fa HEAD` confirms the ONLY covered file that
changed since this report was written is `94-UAT.md` (`.planning/STATE.md` also changed but is not
covered). **Zero source drift** — no file under `frontend/` or `backend/` was touched, so nothing in
the findings below was invalidated. The frontend gate was re-run against HEAD anyway and is green:
`npm run lint` clean, `npm run test` 437/437 across 42 files, `npm run build` succeeds.
**Re-verification:** Yes — after gap-closure plans 94-04 (G-94-4 code fix) and 94-05 (UAT harvest of
prior backstop items + browser observation of G-94-4).

## What changed since the prior VERIFICATION.md (18/21, human_needed)

The prior pass left three truths `⚠️ PRESENT_BEHAVIOR_UNVERIFIED` because a browser-resize tooling
limitation meant no sub-`md` layout had actually been rendered and observed. `94-UAT.md` (updated
2026-09-13T23:59:00Z) records that a later live-browser pass, using real Chrome device emulation
(not a window resize), successfully exercised all three and recorded `result: pass` with concrete
observations (exact strings, measured pixel widths). Per this task's explicit instruction, that UAT
evidence supersedes the prior VERIFICATION.md on those three items — they are promoted to ✓ VERIFIED
below, cited to the UAT observation, not left as still-outstanding.

Separately, two gap-closure plans executed:
- **94-04** shipped a code fix for **G-94-4** (an accessibility regression the live-browser UAT pass
  itself surfaced, filed as UAT test 4/"major issue", concerning the WR-02 fix from the *previous*
  re-verification round): commit `bd35f1b`'s `aria-labelledby` fix replaced rather than augmented
  the accessible name, so a screen-reader user no longer heard the selected value. 94-04 made
  `fieldLabel` a required prop composing an sr-only field-identity span + the visible value across
  all eight `MultiSelectDropdown` call sites on all four surfaces (an operator-approved widening of
  phase 94's scope beyond `/matches`), and added rendered accessible-name assertions on three of the
  four surfaces (StatsPage covered by a `tsc`-enforced required-prop gate + source grep instead, a
  disclosed named residual).
- **94-05** harvested a further live-browser observation into `94-UAT.md` (test 5): the DOM shape
  backing the fix was confirmed directly in real Chrome (sr-only span present, no `label[for]`
  override, layout/truncation unchanged on all three reachable triggers), but the one remaining
  property — the actual **composed accessible-name string** read out of the browser's own
  accessibility inspector — could not be obtained with available tooling this session. Recorded
  honestly as `result: pending`, not a pass. 94-05 also filed the two unrelated code-review residuals
  (IN-01, IN-03) from the prior round as todos; no source was touched by 94-05.
- **94-REVIEW.md** (today, commit `3f69064`) reviewed the `0f5d6d0..HEAD` gap-closure diff: 0
  blockers, 4 warnings (durability of the new fix — a docstring that still documents the exact trap
  the fix guards against, a load-bearing whitespace separator not pinned by the `/matches` tests
  specifically, two orphan `<label>` elements one attribute away from the regression, and a
  duplicated field-identity string), 6 info.

This re-verification independently confirmed the code-review's central claim — reverting the five
gap-closure source files and re-running the three touched suites makes 7 of 8 new assertions fail
red — is consistent with direct reading of the source and tests (see Anti-Patterns and Requirements
Coverage below); it did not re-run that specific worktree revert itself (already done, and
reproduced, by the reviewer), but did independently re-run all touched suites green against HEAD.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: `/matches` no longer presents a flat undifferentiated list on arrival | ✓ VERIFIED | Unchanged since prior pass. `resolveSeasonSelection` defaults to newest season (D-05); confirmed in `matchesFilter.ts`, untouched by 94-04/94-05. |
| 2 | SC2: a manager can find matches by season or by tournament without scanning the full history | ✓ VERIFIED | Two `MultiSelectDropdown` controls confirmed in code (`MatchesPage.tsx:184-207`); both now also carry a required `fieldLabel` (94-04). |
| 3 | SC3: Phase 82's origin-aware back-navigation into `/matches` is preserved | ✓ VERIFIED | `MatchTable.tsx` and `MatchDetailPage.tsx` untouched by 94-04/94-05; both `navigate` calls still carry `location.pathname + location.search` (`grep -c` = 2, re-confirmed). |
| 4 | D-01/D-02: scoped default + filter-as-escape-hatch, no separate "Show all" | ✓ VERIFIED | Unchanged. `ALL_SEASONS_VALUE` sentinel confirmed, no separate "Show all" affordance in `MatchesPage.tsx`. |
| 5 | D-04: `MatchTable` stays a dumb renderer, `MatchTableProps` still exactly 6 members | ✓ VERIFIED | `MatchTable.tsx` untouched by 94-04/94-05. |
| 6 | D-05/D-06: newest-season default via client-side join, no backend change | ✓ VERIFIED | `matchesFilter.ts` untouched by 94-04/94-05; `git diff --stat 92143ba..HEAD -- backend/` empty. |
| 7 | D-07: null-season matches form a `— No season` bucket, listed last, never default | ✓ VERIFIED | Unchanged. `matchesFilter.ts` untouched. |
| 8 | D-08: real seasons sorted newest-first via `localeCompare` | ✓ VERIFIED | `matchesFilter.ts:56` unchanged, untouched by gap closure. |
| 9 | D-09: with no season data, or a zero-match newest candidate, fall back to all matches | ✓ VERIFIED | Unchanged, `matchesFilter.ts` untouched. |
| 10 | D-10: URL is the sole source of truth, no `useState` mirror | ✓ VERIFIED | `MatchesPage.tsx` still has no season-named `useState`; confirmed by direct read of the current file. |
| 11 | D-11: both `MatchTable` navigate calls carry `pathname + search` | ✓ VERIFIED | Re-confirmed directly, `MatchTable.tsx` untouched. |
| 12 | D-12: `resolveBackTarget` label derives from the pathname portion | ✓ VERIFIED | `MatchDetailPage.tsx` untouched by 94-04/94-05. |
| 13 | D-13: bare `/matches` never rewrites its URL; `?season=all` is the explicit everything state | ✓ VERIFIED | No `setSearchParams`/`navigate` on mount in current `MatchesPage.tsx`. |
| 14 | D-14: rows stay one date-descending `MatchTable` instance, no per-tournament sections | ✓ VERIFIED | Exactly one `<MatchTable ...>` render call, re-confirmed in current file. |
| 15 | D-15/D-16: two controls, AND'd, Tournament list constrained to season slice, impossible ids pruned | ✓ VERIFIED | `matchesFilter.ts` untouched by gap closure; logic unchanged. |
| 16 | D-17: filtered-to-zero renders MatchesPage's own empty state, `MatchTable` untouched | ✓ VERIFIED | `isFilteredEmpty` branch confirmed, unchanged. |
| 17 | D-18: subtitle reports the filtered count, including a zero count | ✓ VERIFIED | Confirmed in current `MatchesPage.tsx`, unchanged. |
| 18 | E1/loading: the whole page waits for BOTH queries before rendering the match list | ✓ VERIFIED | `MatchesPage.tsx` still reads `if (isLoading || tournamentsLoading)`; untouched by 94-04/94-05. Prior pass's revert/restore reproduction of this fix stands (not re-run this pass — file untouched since). |
| 19 | E2/long-text: a long free-text Season value clips with an ellipsis in the trigger | ✓ VERIFIED (superseded from PRESENT_BEHAVIOR_UNVERIFIED) | `94-UAT.md` test 1, `result: pass`: staged a 50-char season value (VARCHAR(50) ceiling) on a real desktop-width render; ellipsis present, chevron intact, no double-end clip. This is a real Chrome render, not jsdom. |
| 20 | E4/long-text: long opponent/tournament names still truncate in the mobile card stack | ✓ VERIFIED (superseded from PRESENT_BEHAVIOR_UNVERIFIED) | `94-UAT.md` test 2, `result: pass`: Chrome device emulation at genuine iPhone-12-Pro 390x844 (real layout viewport, not a window resize that failed to propagate as in the prior attempt); 62-char opponent name truncated with ellipsis inside the card. |
| 21 | E1/overflow: filters stack full-width below `md` | ✓ VERIFIED (superseded from PRESENT_BEHAVIOR_UNVERIFIED) | `94-UAT.md` test 3, `result: pass`: Chrome device emulation at 390px; Season above Tournament, both full-width, each under its own caption; reverts to side-by-side above 768px. |
| 22 | G-94-4 (real browser): composed accessible name contains both field identity and current value, read directly out of a browser's own accessibility inspector | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `94-UAT.md` test 5, `result: pending`. The DOM shape backing the fix (sr-only field-identity span, no `label[for]` override, unchanged layout/truncation) was directly confirmed in real Chrome on all three reachable triggers, but the composed name STRING could not be read via available tooling (`window.getComputedAccessibleNode` unavailable; DevTools Accessibility pane unreachable). Two indirect probes disagreed with each other and were correctly discounted. jsdom-level unit tests (Test 1/2 in `MatchesPage.test.tsx`, plus CardsPage/PlayerTradingCard equivalents) pass and prove `dom-accessibility-api`'s computation is correct, but per this plan's own D-03 rule, only a real browser inspector read confirms browsers agree — that read remains genuinely unobtained. |

**Score:** 21/22 truths verified (1 present, behavior-unverified; 0 failed)

### Deferred Items

None.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| UX-15 | 94-01, 94-02, 94-03, 94-04, 94-05 | `/matches` remains usable as seasons/tournaments accumulate | ✓ SATISFIED (pending 1 non-blocking human-verification backstop + 1 UX judgment call) | Every truth backing the original `/matches` scoping/filtering/navigation goal is ✓ VERIFIED (#1-18). All three prior backstop items (#19-21) are now confirmed by a real live-browser UAT pass, not just presence. The one remaining open item (#22) is the composed accessible-name string in a real browser — a fix is shipped and unit-tested, only the final confirmation read is outstanding, and it does not reproduce or threaten the flat-list problem UX-15 exists to close. REQUIREMENTS.md's Status column remains `Pending` — not mutated by this verifier — and ROADMAP.md's Phase 94 checkbox remains unchecked, per this task's explicit instruction. |

No orphaned requirements — REQUIREMENTS.md maps only UX-15 to Phase 94, and all five plans declare it.

### Independently-Verified Claims

The following were re-derived directly from source by this verifier, not taken from any SUMMARY or
commit message:

| Claim | Verification | Result |
|-------|--------------|--------|
| All eight `MultiSelectDropdown` call sites (`MatchesPage.tsx` x2, `StatsPage.tsx` x2, `CardsPage.tsx` x2, `PlayerTradingCard.tsx` x2) pass `fieldLabel` | `grep -rn 'fieldLabel=' frontend/src` (excluding tests) | Exactly 8 matches, one per call site, all string literals |
| `fieldLabel` is a REQUIRED prop, not optional with a default | Direct read of `MultiSelectDropdownProps` in `multi-select-dropdown.tsx:31` | `fieldLabel: string;` — no `?`, no default in the destructured signature |
| `labelledBy` is fully gone from the shared component | `grep -rn labelledBy frontend/src` | Zero matches anywhere in the tree |
| No surviving `label[for]` targets a `MultiSelectDropdown` trigger id | Direct read of `MatchesPage.tsx:184-207`; both `<Label>` elements carry only `id`, never `htmlFor`; confirmed the Radix `Label` primitive emits no implicit `htmlFor` (`label.tsx` passes through only supplied props) | No `htmlFor` present; `MatchesPage.test.tsx` Test 3 additionally asserts `document.querySelector('label[for="matches-season-filter"]')` is null (and the tournament equivalent) |
| The two visible `/matches` captions render unchanged text | Direct read: `<Label id="matches-season-label">Season</Label>` / `<Label id="matches-tournament-label">Tournament</Label>`, byte-identical to pre-94-04 text | Confirmed — captions unchanged, only their `htmlFor`/`labelledBy` wiring was removed |
| `MultiSelectDropdown` trigger value span still carries the truncation classes (E1/E2/E3 not regressed) | `grep -c 'flex-1 min-w-0 truncate text-left' multi-select-dropdown.tsx` | `1` — present exactly once, unchanged |
| `sr-only` field-identity span structurally cannot leak into the exported card image | Direct read of `PlayerTradingCard.tsx`: `MultiSelectDropdown` calls at lines 276/288 are preceding siblings of the `cardRef`-attached div at line 303 (the only element passed to `toBlob`) | Confirmed — filter row is structurally outside the capture target |
| All 8 new/touched suites pass on HEAD | `npx vitest run` on `MatchesPage.test.tsx` (36 tests), `CardsPage.test.tsx` + `PlayerTradingCard.test.tsx` + `StatsPage.test.tsx` (30 tests), `--no-file-parallelism` | `1 passed`/`36 passed`; `3 passed`/`30 passed` — all green, independently re-run |
| No debt markers (`TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`) in any of the 8 gap-closure files | `grep -nE` over all 8 files | Zero matches |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `frontend/src/components/ui/multi-select-dropdown.tsx` | 16 | `id` prop's docstring still documents the exact `<Label htmlFor>` pattern the `fieldLabel` docstring 14 lines below calls a silent trap (WR-01, 94-REVIEW.md) | ⚠️ Warning | Not a live defect — a future contributor reading only the `id` docstring is invited to reintroduce the exact regression `bd35f1b` shipped and 94-04 removed. Independently confirmed: the docstring text is unchanged from what 94-REVIEW.md quotes. |
| `frontend/src/components/ui/multi-select-dropdown.tsx:86`, `frontend/src/features/match/MatchesPage.test.tsx:822,834` | — | The `{' '}` separator between the sr-only field-identity span and the value is load-bearing but the `/matches` tests use `\s*` (zero-or-more), which would also pass against `"Season2025"` (WR-02, 94-REVIEW.md) | ⚠️ Warning | Independently confirmed: `MatchesPage.test.tsx:822` reads `/^Season\s*2025$/`, while `CardsPage.test.tsx:132` and `PlayerTradingCard.test.tsx:534` both use `/^Season\s/` (one-or-more). The `/matches` surface — the one G-94-4 was originally filed against — is the one surface whose own tests do not pin the separator. Not a current functional defect (the space is genuinely rendered; confirmed by direct source read and by the live-browser structural DOM check in `94-UAT.md` test 5), but a real coverage-durability gap: a future refactor could silently drop the separator on `/matches` specifically with no red test. |
| `frontend/src/features/match/MatchesPage.tsx:179,193` | — | The two filter captions are still real `<Label>` (`<label>`) elements with their `id`s intact, one `htmlFor` attribute away from reverting the fix (WR-03, 94-REVIEW.md) | ⚠️ Warning | Confirmed. Currently harmless (no `htmlFor` present, and Test 3 would catch its reintroduction), but the element choice itself invites the regression rather than making it structurally unreachable. |
| `frontend/src/features/match/MatchesPage.tsx:180 vs 184`, `193 vs 197` | — | `"Season"`/`"Tournament"` each appear twice as independent string literals — once as the visible caption, once as `fieldLabel` — with no test catching drift between them (WR-04, 94-REVIEW.md) | ⚠️ Warning | Confirmed: the visible caption and `fieldLabel` are two separate JSX literals. A rename of one alone would desynchronize the sighted and screen-reader field names undetected by the current suite. |
| `frontend/src/features/match/matchesFilter.ts:154-157` | — | Stale docstring claims `selectedTournamentIds` is always empty | ℹ️ Info | Pre-existing (IN-01 from the earlier 94-REVIEW.md round), unchanged by 94-04/94-05. Filed as a todo (`.planning/todos/pending/2026-09-13-matchesfilter-stale-docstring-in01.md`). |
| `frontend/src/features/match/matchesFilter.ts:19-26` | — | `buildTournamentSeasonMap` trims for the blank-check but stores the untrimmed value | ℹ️ Info | Pre-existing (IN-03), unchanged. Filed as a todo (`.planning/todos/pending/2026-09-13-matchesfilter-untrimmed-season-in03.md`). |

None of the four new warnings (WR-01 through WR-04) represent a currently-shipped defect — each is a
durability/future-drift risk the code reviewer proved by direct experiment (reverting the diff,
deleting the separator, etc.), and none has been actioned yet. They do not change any truth's status
above (the fix works today, on the current source), but are recorded here so they are not silently
dropped, consistent with `94-REVIEW.md`'s own framing (0 blockers, 4 warnings).

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `MatchesPage.test.tsx` full suite passes standalone | `npx vitest run src/features/match/MatchesPage.test.tsx --no-file-parallelism` | `1 file \| 36 tests \| 36 passed` | ✓ PASS (independently re-run) |
| `CardsPage.test.tsx` + `PlayerTradingCard.test.tsx` + `StatsPage.test.tsx` pass together | `npx vitest run <3 files> --no-file-parallelism` | `3 files \| 30 tests \| 30 passed` | ✓ PASS (independently re-run) |
| Lint/build/full unit suite | Per task instructions, already independently confirmed by the orchestrator before this verifier was spawned | `npm run lint` clean; `npm run build` succeeded; 42 files / 437 tests all passing (`--no-file-parallelism`) | ✓ PASS (not re-run in this pass; treated as established per instructions) |
| `fieldLabel=` present at exactly 8 call sites | `grep -rn 'fieldLabel=' frontend/src \| grep -v test` | 8 matches | ✓ PASS |
| `labelledBy` fully removed | `grep -rn labelledBy frontend/src` | 0 matches | ✓ PASS |
| `sr-only` field-identity span cannot reach the card export | Direct source read (`cardRef` attaches after the filter row in JSX order) | Confirmed structurally outside `toBlob` capture | ✓ PASS |
| No debt markers in the 8 gap-closure files | `grep -nE "TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER"` | 0 matches | ✓ PASS |
| ROADMAP.md Phase 94 checkbox unchanged | `grep -n "Phase 94" .planning/ROADMAP.md` | `- [ ]` | ✓ PASS (confirms not prematurely marked complete) |
| REQUIREMENTS.md UX-15 status unchanged | `grep -n "UX-15" .planning/REQUIREMENTS.md` | `Pending` | ✓ PASS (confirms not prematurely marked complete) |

### Human Verification Required

### 1. Composed accessible-name string, read directly out of a browser's accessibility inspector (G-94-4)

**Test:** Open `http://localhost:5173/matches` in Chrome, DevTools -> Elements -> select the Season
filter `button` -> Accessibility pane -> Computed Properties -> Name. Repeat for the Tournament
trigger (`#matches-tournament-filter`) and for PlayerTradingCard's "By Season" trigger
(`/players/{id}`, Card tab).
**Expected:** Each computed Name reads `"<Field> <value>"` (e.g. `"Season 2025-26"`), not just the
bare field identity.
**Why human:** `94-UAT.md` test 5 attempted exactly this and recorded `result: pending` — the
tooling available this session could not read the composed name (no `window.getComputedAccessibleNode`,
DevTools Accessibility pane not reachable). This is the one property jsdom-based unit tests cannot
stand in for and the live pass could not complete either. ~30 seconds, 3 reads.

### 2. WR-02 accessible-name trade-off / disclosure adequacy — product judgment

**Test:** With a screen reader (VoiceOver/NVDA), tab to the Season and Tournament filter triggers on
`/matches` and listen to the announced name (once item 1 above confirms what is actually announced
in a real browser).
**Expected:** A human decision on whether the disclosure is adequate for this app's real reader/viewer
users — not a pass/fail this verifier can determine mechanically.
**Why human:** Raised as a "major" issue in `94-UAT.md` test 4 before the 94-04 code fix shipped; the
fix (fieldLabel) is now shipped and unit-tested, but whether it fully satisfies the concern that
prompted the "major" severity is a UX judgment call, not a code defect.

## Gaps Summary

**No failed truths.** All 18 truths carried forward from the prior verification pass remain
✓ VERIFIED — none of the files backing them (`matchesFilter.ts`, `MatchTable.tsx`,
`MatchDetailPage.tsx`) were touched by either gap-closure plan, and the ones that were touched
(`MatchesPage.tsx`) were independently re-read and re-confirmed unchanged in the relevant respects
(URL-as-truth, single `MatchTable` instance, empty-state branch, subtitle, both-query loading gate).

**Three previously-open backstop items are now closed by real evidence.** The prior pass left E2
(long Season value), E4 (mobile card truncation) and E1 (sub-`md` stacking) as
`⚠️ PRESENT_BEHAVIOR_UNVERIFIED` because an earlier live-browser attempt's window resize never
propagated to the page's layout viewport. `94-UAT.md`'s later pass used genuine Chrome device
emulation instead and recorded concrete, specific observations (measured pixel widths, exact staged
values) for all three, with `result: pass`. Per this task's explicit instruction this supersedes the
prior verification's conclusion on those three items — they are now ✓ VERIFIED.

**One new item remains genuinely open: the composed accessible-name string in a real browser
(G-94-4).** 94-04 shipped a `fieldLabel`-based code fix, proven correct by rendered accessible-name
unit tests on three of four surfaces and a `tsc`-enforced required-prop gate on the fourth, and this
verifier independently re-confirmed the required-prop shape, the complete removal of `labelledBy`,
the absence of any surviving `label[for]` override, and that the fix cannot leak into the exported
card image. 94-05's live-browser follow-up confirmed the DOM shape is correct in real Chrome on all
three reachable triggers, but the one property the whole exercise exists to confirm — the actual
composed name string as a real browser's own accessibility API would report it — could not be
obtained with available tooling this session, and is honestly recorded in `94-UAT.md` as
`result: pending`, not a pass. This is not a suspected defect (jsdom-level evidence and structural
DOM evidence both point the same direction), but per this plan's own stated rule, only the missing
read itself counts as confirmation. It routes to human verification rather than blocking the phase.

**Four non-blocking code-review warnings (WR-01 through WR-04) were independently confirmed as
real but not currently defective** — they describe durability/drift risks in the new fix (a
docstring inviting the exact trap the fix removes, a test-coverage gap in the whitespace-separator
assertion specifically on `/matches`, two orphan `<label>` elements one attribute from the
regression, and an unguarded duplicated field-identity string). None of them change the correctness
of what is shipped today; they are recorded under Anti-Patterns for visibility, matching
`94-REVIEW.md`'s own "0 blockers" disposition.

**Overall disposition:** every truth is either ✓ VERIFIED (21 of 22, three of which are now backed by
a genuine live-browser pass rather than presence-plus-inference) or routed to human verification (1
tooling-blocked backstop item, plus 1 UX judgment call). Per the decision tree, a non-empty
human-verification section means the status is `human_needed`, not `passed` — the phase is closer to
done than the prior pass (18/21 -> 21/22, three backstops resolved) but is not yet a clean,
fully-signed-off close. ROADMAP.md's Phase 94 checkbox and REQUIREMENTS.md's UX-15 status are left
unchanged, as instructed.

---

_Verified: 2026-09-14_
_Verifier: Claude (gsd-verifier)_

---

## Fingerprint refresh — v5.0 milestone close (2026-09-14)

`covered_digest` was re-stamped at the v5.0 close. The verdict below is **unchanged**.

At the time the staleness was diagnosed, **zero** covered SOURCE files had changed since this
phase's last verification (`45d026e`) — the drift was entirely `.planning/` bookkeeping
(`REQUIREMENTS.md` gaining Phase 95's rows, `STATE.md`, this phase's own UAT record).

One covered source file changed after that diagnosis and before the re-stamp:
`frontend/src/features/match/matchesFilter.ts`, which closed this phase's own two review
residuals — IN-01 (a docstring false since 94-02) and IN-03 (untrimmed season bucketing). Both
were filed BY this phase's review and are now fixed rather than deferred, so the phase's verified
surface improved rather than regressed. The IN-03 fix carries two regression tests, one proven
non-vacuous by reverting the fix and observing it red.

Evidence re-run before re-stamping: frontend `vitest run --no-file-parallelism` 42 files /
439 tests green; lint clean; build ok; backend `mvn -B test` 59/59 green.
